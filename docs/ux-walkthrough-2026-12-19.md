# UX walkthrough: 2026-12-19

Branch: `phase-2k` (latest PR). Notes taken live during the walkthrough, to review and plan in a later session.

## Notes

<!-- One bullet per observation: screen, what was seen, what to change. -->

### Resume page

1. **"Review my skills" doesn't say where it leads.** The secondary button
   beside "Find climate roles" (`reviewSkillsLabel` in `src/lib/screens.ts`,
   "Review my skills" / "Review my skills first") doesn't tell people what the
   Skills & experience page does, and a button label is too short to explain
   it. **Later:** add a "How this works" section that explains it. Deferred
   until the backend is further along: today everything runs through the
   Anthropic API, so for now the section would only be a placeholder.
   - Open: where does the section go (Resume page only, or reachable from
     every page)? Does the button label change too? *(details deferred to the review session)*

### While the model works (Pending screen)

2. **Add a typical-duration estimate next to the elapsed timer.** The pending
   screen shows "Working · 0:42. Nothing to do until this finishes."
   (`src/components/shell/Pending.tsx`). Also say how long this usually
   takes.
   - Open: should the estimate differ per step (reading the resume vs.
     finding roles vs. writing searches)? Where would the numbers come from
     (hard-coded, or measured from `llm_usage` durations)? *(details
     deferred to the review session)*
