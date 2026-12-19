"use client";

/**
 * The exploration-first shell (technical-plan.md D37, D38, D42): one centred
 * column, no rail (technical-plan.md D49). It owns the
 * browser session (`localStorage` through `session.ts` — nothing is stored
 * server-side), the single in-flight turn and its abort controller, and the
 * screen state, which is derived in `screens.ts` rather than tracked here.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import type { SessionState, StepName, TurnInput } from "@/lib/session";
import { clearSession, buildTurnRequest, loadSession, saveSession, startOver } from "@/lib/session";
import { toggleClimateInterest } from "@/lib/climate-areas";
import type { Card, Profile } from "@/lib/profile";
import {
  activeCards,
  parseProfile,
  serializeProfile,
  setCardExcluded,
  setRoleSelected,
} from "@/lib/profile";
import type { LogLine, NavStep, View } from "@/lib/screens";
import {
  FIND_ROLES_PILL,
  NO_EXPERIENCE_TEXT,
  appendLogLines,
  currentScreen,
  formatElapsed,
  hasLiveQueries,
  navStepFor,
} from "@/lib/screens";
import { TURN_DROPPED_TEXT, sendTurn } from "@/lib/turn-stream";
import {
  applyTurnResponse,
  buildSelectedRolesTurnInput,
  recordResume,
  rejectProfileSkill,
  restoreProfileSkill,
  saveCardEdit,
} from "@/lib/workspace";

import Header from "./Header";
import Pending from "./Pending";
import ProfileDrawer from "./ProfileDrawer";
import ResumeScreen from "./ResumeScreen";
import RoleBoard from "./RoleBoard";
import { saveSessionExport } from "./save-file";
import Searches from "./Searches";
import SkillsExperience from "./SkillsExperience";

/**
 * Wall clock, read through a module-level helper: the turn runner is not a
 * render-phase function, but the purity lint cannot tell, and the timestamp
 * only ever labels the elapsed counter or a copy.
 */
function nowMs(): number {
  return Date.now();
}

/** One request in a run. */
interface Turn {
  step: StepName;
  input: TurnInput;
}

/** A finished run; on failure `state` holds whatever its earlier turns landed. */
type RunResult = { ok: true } | { ok: false; state: SessionState };

const DISCOVER_TURN: Turn = { step: "discover", input: { kind: "message", content: FIND_ROLES_PILL.value } };

export interface AppShellProps {
  /** The test-version marker from `testVersionLabel`, read on the server (D75). */
  testVersion: string | null;
}

export default function AppShell({ testVersion }: AppShellProps) {
  const router = useRouter();
  const [state, setState] = useState<SessionState | null>(null);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState("0:00");
  const [errorText, setErrorText] = useState<string | undefined>(undefined);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState<View | undefined>(undefined);
  const [goal, setGoal] = useState<NavStep>("roles");
  const [copiedAt, setCopiedAt] = useState<Record<string, number>>({});
  const [now, setNow] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const shownScreen = useRef<string | undefined>(undefined);

  // `localStorage` is read after mount so the server and first client render
  // agree (Next 16 hydration).
  useEffect(() => {
    // The first render has to match the server's (storage-free) output, so the
    // restore can only happen after mount — the documented exception to the
    // "no setState in an effect" rule.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadSession());
  }, []);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // "copied N min ago" is client state only (D41); one slow ticker keeps it true.
  useEffect(() => {
    const tick = () => setNow(nowMs());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!busy) return;
    const tick = () => setElapsed(formatElapsed(nowMs() - startedAt));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [busy, startedAt]);

  function persist(next: SessionState) {
    setState(next);
    saveSession(next);
  }

  /** Applies a `workspace.ts` session update and saves it. */
  function writeSession(update: (current: SessionState) => SessionState) {
    setState((current) => {
      if (current === null) return current;
      const next = update(current);
      saveSession(next);
      return next;
    });
  }

  function writeProfile(mutate: (profile: Profile) => Profile) {
    setState((current) => {
      if (current === null) return current;
      const { profile } = parseProfile(current.profileMd);
      const next = { ...current, profileMd: serializeProfile(mutate(profile)) };
      saveSession(next);
      return next;
    });
  }

  /**
   * Runs one or more turns back to back as a single wait: one clock, one log,
   * one abort controller, and one screen (`goalStep`) at the end. Each turn
   * starts from the session the one before it returned, which is saved as it
   * lands, so a later failure keeps the earlier work. `from` is the session to
   * start with (the pasted resume has just been written to it,
   * technical-plan.md D56). Returns undefined when nothing ran or the run was
   * cancelled.
   */
  async function run(goalStep: NavStep, turns: readonly Turn[], from: SessionState): Promise<RunResult | undefined> {
    if (busy) return undefined;
    const runStartedAt = nowMs();
    const controller = new AbortController();
    abortRef.current = controller;
    persist(from);
    setGoal(goalStep);
    setBusy(true);
    setErrorText(undefined);
    setLog([]);
    setStartedAt(runStartedAt);

    let session = from;
    let failed: string | undefined;
    for (const turn of turns) {
      const result = await sendTurn(buildTurnRequest(session, turn.step, turn.input), { signal: controller.signal });
      if (controller.signal.aborted) return undefined;
      if (!result.ok) {
        if (result.kind === "unauthorized") {
          abortRef.current = null;
          setBusy(false);
          router.push("/enter");
          return undefined;
        }
        failed = result.message;
        break;
      }

      let answered = false;
      try {
        for await (const event of result.events) {
          if (event.type === "delta") {
            setLog((lines) => appendLogLines(lines, event.text, nowMs() - runStartedAt));
          } else if (event.type === "error") {
            failed = event.message;
          } else if (event.type === "final") {
            answered = true;
            session = applyTurnResponse(session, event.response);
          }
        }
      } catch {
        failed = TURN_DROPPED_TEXT;
      }
      // "Start over" cancelled this run and has already reset the screen.
      if (controller.signal.aborted) return undefined;
      // A stream that closes with neither a final nor an error line (a cut at
      // maxDuration, a proxy closing the body) is a failed turn, not a success.
      if (failed === undefined && !answered) failed = TURN_DROPPED_TEXT;
      if (answered) persist(session);
      // Only reading the resume can find no experience; a later turn after
      // every card was left out is still a success.
      if (
        failed === undefined &&
        turn.step === "cards" &&
        activeCards(parseProfile(session.profileMd).profile).length === 0
      ) {
        failed = NO_EXPERIENCE_TEXT;
      }
      if (failed !== undefined) break;
    }

    abortRef.current = null;
    setErrorText(failed);
    setBusy(false);
    return failed === undefined ? { ok: true } : { ok: false, state: session };
  }

  const profileMd = state?.profileMd ?? "";
  const parsed = parseProfile(profileMd);
  const profile = parsed.profile;
  const screenInput = {
    hasCards: profile.cards.length > 0,
    hasFields: profile.fields.length > 0,
    hasQueries: hasLiveQueries(profile),
    busy,
    goal,
    view,
  };
  const screen = currentScreen(screenInput);
  // The post-turn assistant message is stored but never shown: there is no
  // rail to show it in, and the screens say what happened (technical-plan.md D49).

  // A new screen starts at its top with focus on it, so a keyboard or screen
  // reader user is not left on a button that no longer exists.
  useEffect(() => {
    const previous = shownScreen.current;
    shownScreen.current = screen;
    if (previous === undefined || previous === screen) return;
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screen]);

  /**
   * Reads the pasted resume and goes on to `goalStep`: straight to climate
   * roles, or to Skills & experience for someone who wants to check first
   * (decisions.md 2026-12-17-default-1). The paste is kept in the profile
   * before the run, so a failed read keeps it (technical-plan.md D56). If the
   * resume was read but finding roles failed, the person lands on Skills &
   * experience, whose button tries again.
   */
  async function onReadResume(resume: string, goalStep: "experience" | "roles") {
    if (state === null) return;
    const read: Turn = { step: "cards", input: { kind: "message", content: resume.trim() } };
    const turns = goalStep === "roles" ? [read, DISCOVER_TURN] : [read];
    const result = await run(goalStep, turns, recordResume(state, resume));
    if (result !== undefined) setView(result.ok ? goalStep : "experience");
  }

  // Discovery never auto-starts: the person presses "Find climate roles" (D38).
  async function onFindRoles() {
    if (state === null) return;
    const result = await run("roles", [DISCOVER_TURN], state);
    if (result?.ok) setView("roles");
  }

  function onNavigate(step: NavStep) {
    if (busy) return;
    setView(step);
  }

  // One turn writes a search for every ticked role and replaces a role's
  // untried one (technical-plan.md D47).
  async function writeSearches() {
    if (state === null) return;
    const result = await run("searches", [{ step: "queries", input: buildSelectedRolesTurnInput() }], state);
    if (result?.ok) setView("searches");
  }

  /**
   * "Start over", after the Resume page's dialog (technical-plan.md D55):
   * clears this browser's copy.
   */
  function onStartOver() {
    abortRef.current?.abort();
    abortRef.current = null;
    clearSession();
    setBusy(false);
    setDrawerOpen(false);
    setErrorText(undefined);
    setLog([]);
    setView("resume");
    setCopiedAt({});
    persist(startOver());
  }

  return (
    <main className="cc-page">
      <div className="cc-shell">
        <Header
          input={screenInput}
          current={navStepFor(screen, goal)}
          profileOpen={drawerOpen}
          onNavigate={onNavigate}
          onToggleProfile={() => setDrawerOpen((open) => !open)}
          testVersion={testVersion}
        />
        {drawerOpen && state !== null ? (
          <ProfileDrawer
            state={state}
            profileMd={profileMd}
            importDisabled={busy}
            onImport={(next) => {
              // A running turn would overwrite the import when it lands.
              if (!busy) persist(next);
            }}
            onClose={() => setDrawerOpen(false)}
          />
        ) : null}
        <div className="cc-body">
          <div className="cc-main" ref={mainRef} tabIndex={-1}>
            {errorText !== undefined || parsed.warnings.length > 0 ? (
              <div className="cc-banner" role="alert">
                {errorText !== undefined ? <p>{errorText}</p> : null}
                {parsed.warnings.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </div>
            ) : null}
            {screen === "resume" ? (
              <ResumeScreen
                // Remount once the stored session loads, so the box starts from it.
                key={state === null ? "loading" : "loaded"}
                profile={profile}
                onToggleInterest={(area) => writeProfile((p) => toggleClimateInterest(p, area))}
                onReadAndFindRoles={(resume) => void onReadResume(resume, "roles")}
                onReadAndReview={(resume) => void onReadResume(resume, "experience")}
                onFindRoles={() => void onFindRoles()}
                onReview={() => setView("experience")}
                onOpenProfile={() => setDrawerOpen(true)}
                onDownloadProfile={() => {
                  if (state !== null) saveSessionExport(state);
                }}
                onStartOver={onStartOver}
              />
            ) : null}
            {screen === "experience" ? (
              <SkillsExperience
                profile={profile}
                onExclude={(cardId, excluded) =>
                  writeProfile((p) => setCardExcluded(p, cardId, excluded))
                }
                onEditCard={(card: Card) => writeSession((s) => saveCardEdit(s, card))}
                onRemoveSkill={(skill) => writeSession((s) => rejectProfileSkill(s, skill))}
                onRestoreSkill={(skill) => writeSession((s) => restoreProfileSkill(s, skill))}
                onFindRoles={() => void onFindRoles()}
              />
            ) : null}
            {screen === "pending" ? <Pending elapsed={elapsed} log={log} /> : null}
            {screen === "roles" ? (
              <RoleBoard
                profile={profile}
                onRole={(roleId, selected) =>
                  writeProfile((p) => setRoleSelected(p, roleId, selected))
                }
                onWriteSearches={() => void writeSearches()}
                onRefine={() => setView("experience")}
              />
            ) : null}
            {screen === "searches" ? (
              <Searches
                profile={profile}
                copiedAt={copiedAt}
                now={now}
                onCopy={(key) => setCopiedAt((current) => ({ ...current, [key]: nowMs() }))}
                onWriteSearches={() => void writeSearches()}
                onChangeRoles={() => setView("roles")}
              />
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
