import { describe, expect, it } from "vitest";

import type { Card, Field, Profile, Query } from "./profile";
import { activeCardSkills, activeCards, emptyProfile, parseProfile, serializeProfile, activeSkills } from "./profile";
import type { QueryFeedback } from "./session";
import {
  MAX_MESSAGE_CHARS,
  MAX_PROFILE_MD_CHARS,
  buildTurnRequest,
  clearSession,
  exportSession,
  importSession,
  loadSession,
  memoryStore,
  newSessionState,
  saveSession,
  startOver,
  type SessionState,
} from "./session";
import {
  appendUserMessage,
  applyQueryFeedback,
  applyTurnResponse,
  buildSelectedRolesTurnInput,
  canWriteQueries,
  EXPORT_FILENAME,
  exploreChatText,
  feedbackChatText,
  MAX_FEEDBACK_REASON,
  normalizeFeedbackReason,
  profileView,
  liveQueryForRole,
  recordResume,
  rejectProfileSkill,
  restoreProfileSkill,
  saveCardEdit,
  rolesForField,
  selectedRoles,
  setProfileFieldStatus,
  toggleCardExcluded,
  unassignedRoles,
  updateProfile,
} from "./workspace";

function card(id: string, overrides: Partial<Card> = {}): Card {
  return {
    id,
    title: `Card ${id}`,
    highlights: ["Built a data pipeline in Python.", "Cut reporting time in half."],
    skills: ["Python", "data pipelines"],
    excluded: false,
    extra: {},
    ...overrides,
  };
}

function field(id: string): Field {
  return {
    id,
    name: "Grid software",
    status: "candidate",
    explored: false,
    sector: "",
    summary: "",
    chips: [],
    evidence: [],
    fit: "Your pipeline work in C1 transfers directly.",
    uncertain: "Unclear how much power-systems depth is expected.",
    sources: ["https://example.org/grid"],
    extra: {},
  };
}

function stateWith(profile: Profile): SessionState {
  return { ...newSessionState(), profileMd: serializeProfile(profile) };
}

describe("profile edits through session state", () => {
  const base = stateWith({
    ...emptyProfile(),
    cards: [card("C1"), card("C2")],
    skills: { confirmed: [], inferred: ["Python", "stakeholder comms"], excluded: [], extra: {} },
  });

  it("excludes and re-includes a card without deleting it", () => {
    const excluded = toggleCardExcluded(base, "C1", true);
    expect(profileView(excluded).profile.cards).toHaveLength(2);
    expect(activeCards(profileView(excluded).profile).map((c) => c.id)).toEqual(["C2"]);
    const restored = toggleCardExcluded(excluded, "C1", false);
    expect(activeCards(profileView(restored).profile)).toHaveLength(2);
  });

  it("removes an inferred skill and restores it", () => {
    // Untouched inferred skills are in use (technical-plan.md D53).
    expect(activeSkills(profileView(base).profile)).toEqual(["Python", "stakeholder comms"]);

    const removedState = rejectProfileSkill(base, "stakeholder comms");
    const removed = profileView(removedState).profile;
    expect(removed.skills.excluded).toContain("stakeholder comms");
    expect(removed.skills.inferred).not.toContain("stakeholder comms");
    expect(activeSkills(removed)).toEqual(["Python"]);

    const restored = profileView(restoreProfileSkill(removedState, "Stakeholder Comms")).profile;
    expect(restored.skills.excluded).toEqual([]);
    expect(activeSkills(restored)).toEqual(["Python", "stakeholder comms"]);
  });

  it("keeps the stored markdown canonical after an edit", () => {
    const edited = updateProfile(base, (p) => p);
    expect(serializeProfile(parseProfile(edited.profileMd).profile)).toBe(edited.profileMd);
  });

  it("surfaces parser warnings rather than discarding them", () => {
    const broken: SessionState = { ...newSessionState(), profileMd: "## Experience Cards\n\n- no card here\n" };
    expect(profileView(broken).warnings.length).toBeGreaterThan(0);
  });
});

describe("turn bookkeeping", () => {
  it("replaces the profile and keeps no assistant message (D49)", () => {
    const afterUser = appendUserMessage(newSessionState(), "here is my resume");
    const afterTurn = applyTurnResponse(afterUser, {
      message: "I made three cards.",
      profileMd: serializeProfile({ ...emptyProfile(), cards: [card("C1")] }),
      pills: [{ label: "Looks right", value: "looks right" }],
    });
    expect(afterTurn.messages.map((m) => m.role)).toEqual(["user"]);
    expect(profileView(afterTurn).profile.cards).toHaveLength(1);
  });

  it("leaves the state untouched when the turn returns no profile", () => {
    const before = stateWith({ ...emptyProfile(), cards: [card("C1")] });
    expect(applyTurnResponse(before, { message: "Tell me more." })).toBe(before);
  });
});

describe("acceptance: reload, export round-trip, start over", () => {
  const store = () => memoryStore();

  function busyState(): SessionState {
    const withProfile = stateWith({ ...emptyProfile(), cards: [card("C1")] });
    return applyTurnResponse(appendUserMessage(withProfile, "hello"), { message: "hi there" });
  }

  it("restores the same state after a reload", () => {
    const s = store();
    const state = busyState();
    saveSession(state, s);
    expect(loadSession(s)).toEqual(state);
  });

  it("round-trips through the exported file", () => {
    const state = busyState();
    const imported = importSession(exportSession(state));
    expect(imported.ok).toBe(true);
    if (imported.ok) expect(imported.value).toEqual(state);
    expect(EXPORT_FILENAME).toBe("profile-session.json");
  });

  it("reports an unreadable import instead of throwing", () => {
    const result = importSession("not json at all");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
  });

  it("clears everything on start over", () => {
    const s = store();
    saveSession(busyState(), s);
    const fresh = startOver();
    clearSession(s);
    expect(fresh.messages).toEqual([]);
    expect(fresh.profileMd).toBe("");
    const reloaded = loadSession(s);
    expect(reloaded.messages).toEqual([]);
    expect(reloaded.profileMd).toBe("");
    saveSession(fresh, s);
    expect(loadSession(s)).toEqual(fresh);
  });
});

// ---------------------------------------------------------------------------
// Fields, roles and searches
// ---------------------------------------------------------------------------

function query(id: string, overrides: Partial<Query> = {}): Query {
  return {
    id,
    board: "linkedin",
    query: '"grid software" AND (engineer OR developer)',
    fieldIds: ["F1"],
    roleId: "",
    status: "untried",
    reason: "",
    extra: {},
    ...overrides,
  };
}

describe("fields tab helpers", () => {
  const profile: Profile = {
    ...emptyProfile(),
    fields: [field("F1"), { ...field("F2"), name: "Heat pumps" }],
    roles: [
      {
        id: "R1",
        title: "Grid engineer",
        fieldId: "F1",
        companies: ["Acme"],
        why: "",
        selected: false,
        sources: [],
        extra: {},
      },
      {
        id: "R2",
        title: "Installer lead",
        fieldId: "F9",
        companies: [],
        why: "",
        selected: false,
        sources: [],
        extra: {},
      },
    ],
  };

  it("sets a field status without touching the rest of the profile", () => {
    const next = setProfileFieldStatus(stateWith(profile), "F1", "accepted");
    const parsed = parseProfile(next.profileMd).profile;
    expect(parsed.fields.map((f) => f.status)).toEqual(["accepted", "candidate"]);
    expect(parsed.fields).toHaveLength(2);
  });

  it("groups roles under their field and keeps the orphans visible", () => {
    expect(rolesForField(profile, "F1").map((r) => r.id)).toEqual(["R1"]);
    expect(rolesForField(profile, "F2")).toEqual([]);
    expect(unassignedRoles(profile).map((r) => r.id)).toEqual(["R2"]);
  });

  it("builds the explore message the server parses the field id out of", () => {
    expect(exploreChatText(field("F1"))).toBe("Explore F1: Grid software");
  });

  it("offers searches once any role under a field is ticked", () => {
    const withStatus = (status: Field["status"], selected: boolean) => ({
      ...profile,
      fields: [{ ...field("F1"), status }],
      roles: profile.roles.map((r) => ({ ...r, selected })),
    });
    expect(canWriteQueries(profile)).toBe(false);
    expect(canWriteQueries(withStatus("accepted", false))).toBe(false);
    // A field's status is not consulted; R2's field (F9) is not in the profile, so R2 does not count.
    expect(canWriteQueries(withStatus("rejected", true))).toBe(true);
    expect(canWriteQueries(withStatus("candidate", true))).toBe(true);
    expect(canWriteQueries(withStatus("accepted", true))).toBe(true);
    expect(selectedRoles(withStatus("accepted", true)).map((r) => r.id)).toEqual(["R1"]);
    expect(rolesForField(withStatus("accepted", true), "F1", true).map((r) => r.id)).toEqual(["R1"]);
  });

  it("lists selected roles in field order, then role order", () => {
    const role = (id: string, fieldId: string, selected: boolean) => ({ ...profile.roles[0]!, id, fieldId, selected });
    const p: Profile = {
      ...profile,
      roles: [role("R1", "F2", true), role("R2", "F1", true), role("R3", "F1", false), role("R4", "F1", true), role("R5", "F2", true)],
    };
    expect(selectedRoles(p).map((r) => r.id)).toEqual(["R2", "R4", "R1", "R5"]);
    expect(selectedRoles(profile)).toEqual([]);
  });

  it("builds the selectedRoles turn input, which carries no payload", () => {
    expect(buildSelectedRolesTurnInput()).toEqual({ kind: "selectedRoles" });
  });

  it("picks a role's live query: LinkedIn, not retired, untried or judged, newest wins", () => {
    const p: Profile = {
      ...profile,
      queries: [
        query("Q1", { roleId: "R1", status: "bad", reason: "agency jobs" }),
        query("Q2", { roleId: "R2" }),
        query("Q3", { roleId: "R1" }),
        query("Q4", { roleId: "R1", extra: { Retired: "yes" } }),
        query("Q5", { roleId: "R1", board: "indeed" }),
        query("Q6"),
      ],
    };
    expect(liveQueryForRole(p, "R1")?.id).toBe("Q3");
    expect(liveQueryForRole(p, "R2")?.id).toBe("Q2");
    // A judged query is still live when nothing newer replaced it.
    expect(liveQueryForRole({ ...p, queries: p.queries.slice(0, 2) }, "R1")?.id).toBe("Q1");
    expect(liveQueryForRole(p, "R9")).toBeUndefined();
    // A query written before searches were per role has no role and belongs to none.
    expect(liveQueryForRole(p, "")).toBeUndefined();
  });
});

describe("query feedback", () => {
  const profile: Profile = {
    ...emptyProfile(),
    fields: [{ ...field("F1"), status: "accepted" }],
    queries: [query("Q1"), query("Q2", { board: "other" })],
  };
  const feedback: QueryFeedback = {
    queryId: "Q1",
    verdict: "bad",
    reason: "  Mostly senior roles in the wrong country.  ",
  };

  // The Phase 2.4 acceptance check: feedback on a query changes the profile
  // text and triggers a revision turn.
  it("writes the verdict and the reason into the profile text", () => {
    const next = applyQueryFeedback(stateWith(profile), feedback);
    expect(next.profileMd).toContain("Mostly senior roles in the wrong country.");
    const parsed = parseProfile(next.profileMd).profile;
    const q1 = parsed.queries.find((q) => q.id === "Q1");
    expect(q1?.status).toBe("bad");
    expect(q1?.reason).toBe("Mostly senior roles in the wrong country.");
    expect(q1?.changedAt).toBeDefined();
    // The other query is untouched and nothing is ever deleted.
    expect(parsed.queries.map((q) => q.id)).toEqual(["Q1", "Q2"]);
    expect(parsed.queries[1]?.status).toBe("untried");
  });

  it("builds a revision turn carrying the feedback", () => {
    const next = applyQueryFeedback(stateWith(profile), feedback);
    const request = buildTurnRequest(next, "revise", { kind: "feedback", feedback });
    expect(request.step).toBe("revise");
    expect(request.input.kind).toBe("feedback");
    if (request.input.kind === "feedback") {
      expect(request.input.feedback.queryId).toBe("Q1");
      expect(request.input.feedback.verdict).toBe("bad");
    }
    // The revision turn resends the already-updated profile text.
    expect(request.profileMd).toBe(next.profileMd);
  });

  it("shows the verdict in the chat bubble, with the reason when there is one", () => {
    expect(feedbackChatText(feedback, "LinkedIn")).toBe(
      "Tried Q1 on LinkedIn: bad fit — Mostly senior roles in the wrong country.",
    );
    const good: QueryFeedback = { queryId: "Q2", verdict: "good", reason: "   " };
    expect(feedbackChatText(good, "Work on Climate")).toBe("Tried Q2 on Work on Climate: good fit");
  });

  it("trims and caps the reason at what the request schema accepts", () => {
    const long = "x".repeat(MAX_FEEDBACK_REASON + 100);
    expect(normalizeFeedbackReason(long)).toHaveLength(MAX_FEEDBACK_REASON);
    expect(normalizeFeedbackReason("  hi  ")).toBe("hi");
  });
});

describe("recordResume (technical-plan.md D56)", () => {
  it("writes what was typed into the profile and leaves the rest alone", () => {
    const base = stateWith({ ...emptyProfile(), cards: [card("C1")] });
    const once = recordResume(base, "Resume line\r\n## Skills\r\n");
    expect(profileView(once).warnings).toEqual([]);
    expect(profileView(once).profile.inputs).toEqual({ resume: "Resume line\n## Skills", extra: {} });
    expect(profileView(once).profile.cards).toEqual(profileView(base).profile.cards);
    expect(profileView(once).profile.skills).toEqual(profileView(base).profile.skills);

    const twice = recordResume(once, "second paste");
    expect(profileView(twice).profile.inputs).toEqual({ resume: "second paste", extra: {} });
  });

  it("records nothing when the resume is longer than a message can be", () => {
    const base = newSessionState();
    const atLimit = recordResume(base, "x".repeat(MAX_MESSAGE_CHARS));
    expect(profileView(atLimit).profile.inputs.resume).toHaveLength(MAX_MESSAGE_CHARS);
    expect(recordResume(base, "x".repeat(MAX_MESSAGE_CHARS + 1))).toBe(base);
    // An earlier recording is kept, not cleared, when a later paste is too long.
    expect(recordResume(atLimit, "x".repeat(MAX_MESSAGE_CHARS + 1))).toBe(atLimit);
  });

  it("never takes the profile past its cap", () => {
    // The quoting's worst case: every line one character long, so each doubles.
    const worst = `${"a\n".repeat(MAX_MESSAGE_CHARS / 2 - 1)}a`;
    expect(worst.length).toBeLessThanOrEqual(MAX_MESSAGE_CHARS);
    const recorded = recordResume(newSessionState(), worst);
    expect(profileView(recorded).profile.inputs.resume).toBe(worst);
    expect(recorded.profileMd.length).toBeLessThanOrEqual(MAX_PROFILE_MD_CHARS);

    const nearlyFull = stateWith({ ...emptyProfile(), sessionNotes: "n".repeat(MAX_PROFILE_MD_CHARS - 1000) });
    expect(nearlyFull.profileMd.length).toBeLessThanOrEqual(MAX_PROFILE_MD_CHARS);
    expect(recordResume(nearlyFull, "x".repeat(2000))).toBe(nearlyFull);
    expect(profileView(recordResume(nearlyFull, "short")).profile.inputs.resume).toBe("short");
  });
});

describe("saveCardEdit", () => {
  const base = () => stateWith({ ...emptyProfile(), cards: [card("C1"), card("C2")], skills: { confirmed: [], inferred: ["Python", "data pipelines"], excluded: ["SQL"], extra: {} } });

  it("replaces the card in place and leaves the other cards alone", () => {
    const edited = { ...card("C1"), title: "Data engineer", highlights: ["Typed over, in my own words, with commas"] };
    const p = profileView(saveCardEdit(base(), edited)).profile;
    expect(p.cards.map((c) => c.id)).toEqual(["C1", "C2"]);
    expect(p.cards[0]).toEqual(edited);
    expect(p.cards[1]).toEqual(card("C2"));
  });

  it("puts a skill typed in among the skills in use", () => {
    const p = profileView(saveCardEdit(base(), { ...card("C1"), skills: ["Python", "grid modelling"] })).profile;
    expect(activeSkills(p)).toContain("grid modelling");
    expect(p.cards[0]!.skills).toEqual(["Python", "grid modelling"]);
  });

  it("restores a removed skill typed back in, whatever its case", () => {
    const p = profileView(saveCardEdit(base(), { ...card("C1"), skills: ["Python", "sql"] })).profile;
    expect(p.skills.excluded).toEqual([]);
    expect(activeSkills(p).map((s) => s.toLowerCase())).toContain("sql");
  });

  // The editor shows `activeCardSkills`, so a removed skill is not in what it saves.
  const withRemoved = () =>
    stateWith({
      ...emptyProfile(),
      cards: [{ ...card("C1"), skills: ["Python", "demand forecasting"] }, { ...card("C2"), skills: ["data pipelines"] }],
      skills: { confirmed: [], inferred: ["Python", "data pipelines"], excluded: ["demand forecasting"], extra: {} },
    });

  it("does not bring back a skill removed elsewhere when only the title changes", () => {
    const p = profileView(saveCardEdit(withRemoved(), { ...card("C1"), title: "Fixed typo", skills: ["Python"] })).profile;
    expect(p.skills.excluded).toEqual(["demand forecasting"]);
    expect(activeSkills(p)).not.toContain("demand forecasting");
    expect(activeCardSkills(p, p.cards[0]!)).toEqual(["Python"]);
    // Kept on the card, hidden, so restoring it from the Skills list shows it again.
    expect(p.cards[0]!.skills).toContain("demand forecasting");
  });

  it("leaves the Skills list order alone when the skills are unchanged", () => {
    const before = profileView(withRemoved()).profile.skills;
    const p = profileView(saveCardEdit(withRemoved(), { ...card("C2"), skills: ["data pipelines"] })).profile;
    expect(p.skills).toEqual(before);
  });

  it("removes a skill deleted from the card when no other card has it", () => {
    const p = profileView(saveCardEdit(withRemoved(), { ...card("C2"), skills: [] })).profile;
    expect(activeSkills(p)).not.toContain("data pipelines");
    expect(p.skills.excluded).toContain("data pipelines");
    expect(p.cards[1]!.skills).toEqual([]);
  });

  it("keeps a skill deleted from one card while another card still has it", () => {
    const shared = stateWith({
      ...emptyProfile(),
      cards: [{ ...card("C1"), skills: ["Python"] }, { ...card("C2"), skills: ["Python"] }],
      skills: { confirmed: [], inferred: ["Python"], excluded: [], extra: {} },
    });
    const p = profileView(saveCardEdit(shared, { ...card("C1"), skills: [] })).profile;
    expect(activeSkills(p)).toEqual(["Python"]);
    expect(p.cards[0]!.skills).toEqual([]);
  });
});
