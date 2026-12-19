/**
 * `workspace.ts` — the pure browser-side logic behind the single-page
 * workspace (PLAN.md Phase 2). Everything here is a plain function over
 * `SessionState` / `Profile`, so the React components in `src/components/`
 * hold no rules of their own and the rules are unit tested without a DOM.
 *
 * State lives in `localStorage` through `session.ts` and is resent each turn
 * (PRD: no user data server-side). Profile text is only ever read and written
 * through `parseProfile` / `serializeProfile`; nothing here string-edits
 * markdown.
 */

import { isRetiredQuery } from "./boards";
import type { Card, Field, FieldStatus, Profile, Query, Role } from "./profile";
import {
  activeCardSkills,
  activeCards,
  activeSkills,
  normalizeInputText,
  parseProfile,
  rejectSkill,
  restoreSkill,
  rolesForField as profileRolesForField,
  selectedRoles as profileSelectedRoles,
  serializeProfile,
  setCardExcluded,
  setFieldStatus,
  setQueryStatus,
  setResumeInput,
  upsertCard,
} from "./profile";
import type {
  QueryFeedback,
  SessionState,
  TurnInput,
  TurnResponse,
} from "./session";
import { MAX_MESSAGE_CHARS, MAX_PROFILE_MD_CHARS, appendMessage } from "./session";

// ---------------------------------------------------------------------------
// Reading the profile out of session state
// ---------------------------------------------------------------------------

export interface ProfileView {
  profile: Profile;
  /** Parser warnings; always shown to the user rather than discarded. */
  warnings: string[];
}

export function profileView(state: SessionState): ProfileView {
  const { profile, warnings } = parseProfile(state.profileMd);
  return { profile, warnings };
}

/** Applies a pure profile edit and writes the markdown back into the session. */
export function updateProfile(
  state: SessionState,
  edit: (profile: Profile) => Profile,
): SessionState {
  const { profile } = parseProfile(state.profileMd);
  return { ...state, profileMd: serializeProfile(edit(profile)) };
}

/**
 * Keeps the pasted resume in the profile (technical-plan.md D56). Called when
 * either button on the Resume page is pressed, before the turn is sent, so a
 * read that fails still leaves the text to come back to.
 *
 * Nothing is recorded, and the same `state` object is returned, when the
 * paste is longer than `MAX_MESSAGE_CHARS` (the turn cannot carry it either)
 * or when recording it would take the profile past `MAX_PROFILE_MD_CHARS`. So
 * the stored resume is never what makes a session too large to send or to
 * load again.
 */
export function recordResume(state: SessionState, resume: string): SessionState {
  const typed = normalizeInputText(resume);
  if (typed.length > MAX_MESSAGE_CHARS) return state;
  const next = updateProfile(state, (p) => setResumeInput(p, typed));
  return next.profileMd.length > MAX_PROFILE_MD_CHARS ? state : next;
}

export function toggleCardExcluded(state: SessionState, cardId: string, excluded: boolean): SessionState {
  return updateProfile(state, (p) => setCardExcluded(p, cardId, excluded));
}

/** Removes a skill: it stops reaching every prompt (technical-plan.md D53). */
export function rejectProfileSkill(state: SessionState, skill: string): SessionState {
  return updateProfile(state, (p) => rejectSkill(p, skill));
}

/** Brings a removed skill back into use (technical-plan.md D53). */
export function restoreProfileSkill(state: SessionState, skill: string): SessionState {
  return updateProfile(state, (p) => restoreSkill(p, skill));
}

/**
 * Saves an edited experience. `card.skills` is what the editor showed and the
 * person left there: the card's skills in use (`activeCardSkills`), edited.
 * Only the difference touches the Skills list, so the card and the list never
 * disagree about what reaches the next step:
 * - a skill typed in that is not in use joins the skills in use, and typing
 *   back one that was removed restores it;
 * - a skill deleted from the card is removed, unless another card left in
 *   still has it;
 * - every other skill stays where it is, so saving does not reorder the list
 *   or bring back skills removed elsewhere. Those removed skills stay on the
 *   card, hidden, so restoring one from the Skills list shows it here again.
 */
export function saveCardEdit(state: SessionState, card: Card): SessionState {
  return updateProfile(state, (p) => {
    const keyOf = (skill: string) => skill.trim().toLowerCase();
    const before = p.cards.find((c) => c.id === card.id);
    const shownBefore = before ? activeCardSkills(p, before) : [];
    const shownKeys = new Set(shownBefore.map(keyOf));
    const typedKeys = new Set(card.skills.map(keyOf));
    const hidden = (before?.skills ?? []).filter(
      (s) => !shownKeys.has(keyOf(s)) && !typedKeys.has(keyOf(s)),
    );
    let next = upsertCard(p, { ...card, skills: [...card.skills, ...hidden] });

    const inUse = new Set(activeSkills(next).map(keyOf));
    for (const skill of card.skills) {
      if (!shownKeys.has(keyOf(skill)) && !inUse.has(keyOf(skill))) next = restoreSkill(next, skill);
    }

    const elsewhere = new Set(
      activeCards(next)
        .filter((c) => c.id !== card.id)
        .flatMap((c) => activeCardSkills(next, c).map(keyOf)),
    );
    for (const skill of shownBefore) {
      if (!typedKeys.has(keyOf(skill)) && !elsewhere.has(keyOf(skill))) next = rejectSkill(next, skill);
    }
    return next;
  });
}

/** Cards in file order, excluded ones included: the Skills & experience screen lists them all. */
export function allCards(profile: Profile): Card[] {
  return profile.cards;
}

// ---------------------------------------------------------------------------
// Turn bookkeeping
// ---------------------------------------------------------------------------

export function appendUserMessage(state: SessionState, content: string): SessionState {
  return appendMessage(state, { role: "user", content });
}

/**
 * Folds a completed turn into state: a returned `profileMd` replaces the
 * stored profile text wholesale — the server sends the whole file, never a
 * patch. The assistant message is not kept: no screen shows it
 * (technical-plan.md D49) and no step reads it back, so storing it would
 * only grow what `localStorage` holds and each turn uploads.
 */
export function applyTurnResponse(state: SessionState, response: TurnResponse): SessionState {
  if (response.profileMd === undefined) return state;
  return { ...state, profileMd: response.profileMd };
}

// ---------------------------------------------------------------------------
// Export / import
// ---------------------------------------------------------------------------

/** The name the Export button gives the downloaded file. */
export const EXPORT_FILENAME = "profile-session.json";

// ---------------------------------------------------------------------------
// Fields and roles
// ---------------------------------------------------------------------------

/** Sets a field's status. A local edit, no server call; no screen calls it while fields are unmarked headings (technical-plan.md D50). */
export function setProfileFieldStatus(
  state: SessionState,
  fieldId: string,
  status: FieldStatus,
): SessionState {
  return updateProfile(state, (p) => setFieldStatus(p, fieldId, status));
}

/**
 * The user message an Explore button posts. The server (step 2.5) pulls the
 * `F\d+` back out of this text, so the shape is part of the protocol.
 */
export function exploreChatText(field: Field): string {
  return `Explore ${field.id}: ${field.name}`;
}

/** The roles from the Role Shortlist that belong to a field, in file order; `profile.ts` owns the rule. */
export function rolesForField(profile: Profile, fieldId: string, selectedOnly = false): Role[] {
  return profileRolesForField(profile, fieldId, selectedOnly);
}

/** Roles whose `fieldId` names no field in the profile; shown ungrouped. */
export function unassignedRoles(profile: Profile): Role[] {
  const known = new Set(profile.fields.map((f) => f.id));
  return profile.roles.filter((r) => !known.has(r.fieldId));
}

// ---------------------------------------------------------------------------
// Searches
// ---------------------------------------------------------------------------

/**
 * The turn input the "write searches" button sends: one `queries` turn for
 * every selected role (technical-plan.md D47). It carries no payload; the
 * server reads `Selected: yes` from the profile sent with the turn.
 */
export function buildSelectedRolesTurnInput(): TurnInput {
  return { kind: "selectedRoles" };
}

/**
 * Every ticked role, in field order and then role order: the roles a
 * `queries` turn writes for. `profile.ts` owns the rule (a field's status is
 * not consulted; a ticked role under no field is left out).
 */
export function selectedRoles(profile: Profile): Role[] {
  return profileSelectedRoles(profile);
}

/** Searches can be written once at least one role is selected; `generateQueries` enforces the same. */
export function canWriteQueries(profile: Profile): boolean {
  return selectedRoles(profile).length > 0;
}

/**
 * The one search to show for a role: its newest (last in file order)
 * LinkedIn query that is not retired, whether still untried or already
 * judged. Undefined when none has been written for the role yet.
 */
export function liveQueryForRole(profile: Profile, roleId: string): Query | undefined {
  if (roleId === "") return undefined;
  return profile.queries
    .filter((q) => q.roleId === roleId && q.board === "linkedin" && !isRetiredQuery(q))
    .at(-1);
}

/** The longest "why" the feedback box keeps (`QueryFeedbackSchema`'s cap). */
export const MAX_FEEDBACK_REASON = 5000;

/** Trims the user's "why" and caps it at what the request schema accepts. */
export function normalizeFeedbackReason(reason: string): string {
  return reason.trim().slice(0, MAX_FEEDBACK_REASON);
}

/**
 * "Tried it" feedback, applied locally first: the Queries section of the
 * profile text carries the new status and the user's own words before the
 * revision turn is sent, so the edit survives a failed request.
 */
export function applyQueryFeedback(state: SessionState, feedback: QueryFeedback): SessionState {
  return updateProfile(state, (p) =>
    setQueryStatus(p, feedback.queryId, feedback.verdict, normalizeFeedbackReason(feedback.reason)),
  );
}

/** The chat bubble shown for a "Tried it" turn; `board` is the display label. */
export function feedbackChatText(feedback: QueryFeedback, board: string): string {
  const verdict = feedback.verdict === "good" ? "good fit" : "bad fit";
  const reason = normalizeFeedbackReason(feedback.reason);
  const tail = reason === "" ? "" : ` — ${reason}`;
  return `Tried ${feedback.queryId} on ${board}: ${verdict}${tail}`;
}
