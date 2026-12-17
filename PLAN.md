# Plan — Climate Career Exploration Tool

The roadmap for the alpha: what is built, what is next, what is parked.
[PRD.md](PRD.md) says why; [docs/technical-plan.md](docs/technical-plan.md)
says how (architecture, the rules in force, what each gate verified); the
decision history is [docs/decisions.md](docs/decisions.md), read rarely.
Claude Code sessions execute phases by the rules in [AGENTS.md](AGENTS.md).

Status legend: `[TODO]` `[IN PROGRESS]` `[DONE]` `[SKIPPED: reason]`

**Who** column: `Claude` is done by Claude Code sessions (the model in
brackets is the worker tier from AGENTS.md); **`YOU`** means the step needs
your hands or your decision and nothing moves until you act. Gates are rows
in each phase's table. Every phase also starts with your kickoff prompt
(AGENTS.md); that is not listed per phase.

## Waiting on you

- **Phase 2k (straight to climate roles), now, G2k.1:** built on `phase-2k`,
  PR into `dev` open. Claude walked every screen in a browser at laptop and
  phone width on a fictional resume (2026-12-17). Next: try it on your own
  resume, run `/code-review` in a fresh session, merge, then open the dev
  site on a real phone. Testers start from scratch
  after the release, so tell them when it ships.
- **Phase 2l (a UX research agent), not urgent:** needs a working session
  with you before anything is built.

- **Phase 2d (the demo on 2026-12-01), now, G2d.3:** the demo is live at
  `https://climate-job-search.vercel.app`; 2d.3 and G2d.1 are done, and
  PR #7 merged on 2026-11-26. If you changed Vercel's production branch,
  set it back to `main`. Then G2d.2, the demo on 2026-12-01.
- **Phase 2e (a spend cap per access code), now, G2e.2:** steps 2e.0 to
  2e.6 are done on `phase-2e` (cap chosen: $5 per code) and the PR is open.
  G2e.1 is done: `/code-review` (finding 1 fixed, D70), 2e.8 (D71: no
  operator passcode; every call, scripts included, is charged to an access
  code; your local code is `ACCESS_CODE` in `.env.local`) and
  `/security-review` (no notable issues). 2e.7 is done (the migration is
  in production, RLS 35/35). Next: G2e.2 (merge PR #8, issue codes with
  `pnpm codes:add --cap 5 --count <n>` in your own terminal, one of them
  for yourself, and delete `APP_PASSCODE` from Vercel). Merging signs everyone out once and the shared passcode stops being what fellows type,
  so choose the merge date against the demo on 2026-12-01: either issue
  codes before it or merge after it.
- **Phase 2h (roles as occupations), now, G2h.2:** steps 2h.1 (D72) and
  2h.2 (D73) are done, G2h.1 is done (you ran the full flow on your own
  resume on 2026-11-27), and `/code-review` ran on 2026-11-27: its fixes
  are D74, committed on `phase-2h`, and the PR is open. Next: merge it.
  It changes what fellows see on the Roles screen, and a fellow's roles
  ticked before the merge are un-ticked by their next "Find climate
  roles" run (D72), so choose the merge date against the demo on
  2026-12-01.
- **Phase 2i (dev and prod environments), at G2i.2:** `/code-review`
  passed on 2026-12-03 with nothing to fix, and no migration is new since
  production's. Next: merge the `phase-2i` → `dev` PR (these plan
  updates), then the release PR `dev` → `main` with a merge commit
  (`gh pr merge <n> --merge`, never a squash). Then check production as
  `docs/deploy.md` "A release" step 4 says: no "Test version" marker, and
  a production code still enters.
- **2c.2 (after the demo):** set up dataset access in a separate session
  (O*NET first; then BLS, ILOSTAT and the OECD data API; ESCO is a proposed
  addition for the EU side, strike it if you disagree). Then kick off 2c.3
  in a fresh session
  (`Execute Phase 2c per PLAN.md. Commit each step on branch phase-2c. Stop
  at the gate.`); it stops at G2c.2.
- **2c.6 (before it runs, not urgent):** decide how the Climatebase job
  list reaches the repo. The PRD forbids scraping Climatebase, so no worker
  may fetch it; the step is written for a list you supply.
- **Phase 2j (after Phase 2c, not urgent):** nothing to do yet; keep
  running `/ux-review` locally by hand. When it starts, 2j.3 (the cloud
  environment) and G2j are yours.

## Goal

An alpha that 5–8 Climatebase fellows can try on a hosted URL. **Alpha done**
means: a fellow pastes a resume, sees their skills and highlights, picks the
climate areas that interest them, picks roles from the climate fields
offered, reaches a search list, and runs two searches on LinkedIn, all in one
sitting. Cost per session is logged anonymously. (Decided 2026-11-18 after
the first browser run: the feedback loop — rating a search and seeing it
revised — is its own later milestone, `docs/backlog.md` §4, not part of the
alpha.)

**In:** paste resume → skills (accepted unless removed) and editable
experience cards; one optional interest question with multi-select pills;
climate fields as headings with roles beneath, each role with fit reasoning
and example companies; tick roles → one LinkedIn search per role, with open
and copy; everything about the user, the pasted resume included, stored
only in the browser, in the profile; an evaluation harness with a
plain-model baseline.

**Out (per the PRD):** scraping, a job index, model training, alert
ingestion, application tracking, accounts, any server-side user data.
**Out of the alpha by decision:** query feedback and revision (kept in code,
no UI path), Indeed and Climatebase searches, marking fields, seniority, the
retraining question, per-field follow-up questions, job-alert steps.

## Phases

The sections below are in label order, which is not quite execution order.
Phase 2d was added on 2026-11-25 and runs before Phase 2c continues; 2c
keeps its letter because its branch, decisions (D59, D60) and research paths
already carry it. Phase 2e (a spend cap per access code) was planned on
2026-11-26 and waits only for PR #7. Phase 2f (the evaluation foundation)
runs alongside 2c after the demo; 2g needs both. On 2026-11-26 the
evaluation foundation and the arm comparison were relabelled from 2e and 2f
to 2f and 2g to make room; nothing had been built or branched under the old
letters. Phase 2h (roles as occupations) was planned and built on
2026-11-27 after the `phase-2e` merge; it waits at G2h.1 and has to land
before 2f.3 freezes the discovered profiles. Phase 2i (dev and prod
environments, D75) was planned on 2026-11-30 once fellows were using
`main`; later phases branch from `dev` and merge into it. Phase 2j (agent
browser runs against dev from a cloud session) was noted on 2026-12-03 and
starts after Phase 2c, when expected outputs for test resumes can be
written. Phase 2k (straight to climate roles, from the first testers and a UX
consultation) was planned and built on 2026-12-17. Phase 2l (a UX research
agent) was noted the same day and starts with a session with the user.

### Phase 0 — Foundations `[DONE]`

| Step | What | Who | Status |
|---|---|---|---|
| 0.1 | Next.js + TypeScript scaffold, lint, tests, passcode gate, repo conventions | Claude | `[DONE]` |
| 0.2 | `profile.md` contract (`profile.ts`) and the per-turn session payload (`session.ts`) | Claude | `[DONE]` |
| 0.3 | `llm.ts`: the one Claude wrapper — streaming, structured outputs, web tools with blocked domains, usage logging | Claude | `[DONE]` |
| 0.4 | Supabase: reference tables, `llm_usage`, RLS, seed script, typed reads, local stack | Claude | `[DONE]` |
| G0 | Gate: tests, `/code-review`, fixes applied (2026-09-12) | Claude | `[DONE]` |

### Phase 1 — Discovery `[DONE]`

| Step | What | Who | Status |
|---|---|---|---|
| 1.1 | `cards.ts`: pasted text → experience cards with candidate skills, confirm/correct flow | Claude | `[DONE]` |
| 1.2 | `elicit.ts`: progressive preference questions, one per turn, with answer pills | Claude | `[DONE]` |
| 1.3 | Reference collection: 30 climate fields, 89 role profiles, 65 example posts in `data/*.yaml` | Claude | `[DONE]` |
| 1.4 | `discover.ts`: profile + reference data + web search → ranked fields and roles with cited fit reasoning (web search removed by D44) | Claude | `[DONE]` |
| G1 | Gate: `/code-review`; four profile-corruption bugs found and fixed with tests (2026-09-12) | Claude | `[DONE]` |
| G1.u | Trial run of `pnpm try:cards` and `pnpm try:discover` on your own resume | **`YOU`** | `[SKIPPED: covered by G2b.1, which runs both on your resume in the browser]` |

### Phase 2a — Exploration, queries, the feedback loop, and the first UI `[DONE]`

Steps 2a.1–2a.5 are called 2.1–2.5 ("Phase 2", branch `phase-2`) in
commits, code comments and the technical plan; the `a` was added once
Phase 2b existed.

| Step | What | Who | Status |
|---|---|---|---|
| 2a.1 | Workspace shell: chat with streaming and pills, Profile tab, browser persistence | Claude | `[DONE]` |
| 2a.2 | `explore.ts`: field drill-down with reference-first evidence and LinkedIn guidance links | Claude | `[DONE]` |
| 2a.3 | `queries.ts`: per-board queries, alert steps, and revision from good/bad-fit feedback | Claude | `[DONE]` |
| 2a.4 | Fields and Queries tabs with accept/reject/unsure, copy, and "Tried it" feedback | Claude | `[DONE]` |
| 2a.5 | Integration: one `POST /api/turn` endpoint, end-to-end run of the full loop | Claude | `[DONE]` |
| G2a | Gate: full loop ran locally (about 7 minutes and $1.00 per session); `/security-review` found nothing at high or medium (2026-09-12) | Claude | `[DONE]` |
| G2a.u1 | Browser run with two real job-board searches | **`YOU`** | `[SKIPPED: folded into G2b.1; the 2a UI it would test is gone]` |
| G2a.u2 | Vercel preview deploy (needs a linked project) | **`YOU`** | `[SKIPPED: folded into 3.3]` |

Post-phase changes: location and work mode became board filters rather
than chat questions (D36); the chat stays readable during slow turns.

### Phase 2b — Exploration-first UI `[DONE]`

Rebuild the UI on the Claude Design handoff in
`docs/design_handoff_climate_career_exploration/` (D37–D43). The field board
is the spine, the rail is the assistant, there is no free-text composer.
Steps 2b.8–2b.13 revise that after the first browser run (2026-11-17):
one column, no rail, roles rather than fields as the unit of choice, one
LinkedIn search per role, no feedback loop yet. Steps 2b.14–2b.19 apply the
second walkthrough (2026-11-19): less on every screen, by the principles in
`docs/design-language.md`, and searches back on Opus 5.5.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2b.1 | `profile.ts`: new known keys (`Sector`, `Fit level`, `Summary`, `Chips`, `Evidence`, `Ask` on fields; `Selected` on roles; `Years` on cards), helpers (`setRoleSelected`, `setQueryText`, `addOtherPreference`), fixtures regenerated | Claude (Fable) | Round-trip tests pass with every new key; fixture diff reviewed by hand | `[DONE]` |
| 2b.2 | `discover.ts` and `cards.ts`: fit level, sector, summary, chips, evidence lines and an ask per field; years per card; first-run notes read into preferences | Claude (Fable) | `pnpm try:discover` prints every field with a fit level, sector, one evidence line per cited card and an ask | `[DONE]` |
| 2b.3 | `queries.ts`, `session.ts`, `turn.ts`: per-field, role-driven generation via a field-id turn input; the twelve-query batch and the `GENERATE_QUERIES_TEXT` convention retired | Claude (Fable) | `pnpm try:queries` on a field with two selected roles prints exactly three queries, one per board, each naming that field only | `[DONE]` |
| 2b.4 | Shell, tokens and fonts, header nav, read-only profile drawer, rail (questions with pills, asks, log, errors, "Change an answer"), First run, Highlights (Edit form, Exclude), Pending | Claude (Opus) | A paste reaches Highlights, the three questions answer by pills, "Match fields" runs discovery behind the pending screen | `[DONE]` |
| 2b.5 | Field board, expanded card, Searches and Feedback screens, with accept / keep-the-old-one on the revised query | Claude (Opus) | In the browser: mark, expand, tick roles, get searches, copy, give feedback, see the revision and keep or accept it | `[DONE]` |
| 2b.6 | Integration: remove the tabs and `ChatPane`, end-to-end run, CLAUDE.md conventions and `docs/data-flow.md` verified against the code | Claude (Fable) | Full loop runs locally; `pnpm test`, `pnpm lint`, `pnpm build` pass | `[DONE]` |
| 2b.7 | Discovery fix after your first gate run: Opus 5.5 at `medium`, no web tools in discovery (D44); every call streamed, 3-minute deadline, cancelled on browser disconnect (D45) | Claude | Discovery finishes on the videographer fixture (226s → 65s, $0.69 → $0.20); tests, lint, build pass | `[DONE]` |
| G2b.1 | Browser run of the whole loop on your own resume: paste → Highlights → questions → field board → expand, tick roles → searches → run two on a real board → feedback → revision | **`YOU`** | You reach a revised query with no error and report anything that felt off | `[DONE]` (2026-11-17: loop worked, LinkedIn returned accurate results; UX findings in `docs/ux-review-2026-11-17.md` and your notes → 2b.8–2b.13) |
| 2b.8 | `profile.ts`, `queries.ts`, `session.ts`, `turn.ts`, `workspace.ts`: one LinkedIn query per selected role. Queries get a `Role` key (`- **Role:** R3`, the role it was written for; `Fields` keeps the role's field). `QUERY_BOARDS` becomes `["linkedin"]`; the generate schema returns exactly one draft per selected role (keyed by role id, like the per-board schema today). The `queries` turn takes no field: the server writes for every role with `Selected: yes` across all fields, replacing each role's untried query (same supersede/retire rules). `canWriteQueriesFor` becomes `canWriteQueries(profile)`: at least one selected role. `revise` stays dispatchable but nothing in the browser sends it. Fixtures regenerated, round-trip tests, `pnpm try:queries <profile.md>` prints one LinkedIn query per selected role | Claude (Fable) | `pnpm try:queries` on a profile with three selected roles in two fields prints exactly three LinkedIn queries, each naming its role id; tests pass | `[DONE]` |
| 2b.9 | Prompts: `cards.ts` skills become areas of expertise (3–6 words, domain level: "recommendation systems", "fairness evaluation", "two-sided marketplace design", not tool names or STAR verbs); `discover.ts` role titles carry no seniority ("data scientist", never "Director of Data Science"; a post-check strips a fixed list of level words and dedupes) and the word "companies" replaces "employers" in prompt and `Role.companies` stays; `elicit.ts` drops `seniority` from `ELICIT_ORDER` (key kept on the profile, filled only when the cards infer it from the resume; nothing reads it) and rewrites the two remaining questions for pills only (no "type your own"). Prompts cite cards by id as before; the UI converts ids to titles (2b.11) | Claude (Fable) | `pnpm try:cards` on `userdata/` resume prints expertise-level skills; `pnpm try:discover` prints no title containing a level word; `elicit.test.ts` covers the two-question order | `[DONE]` |
| 2b.10 | `llm.ts`: model per step. `MODEL` becomes `MODEL_BY_STEP: Record<StepName, string>` (`queries` and `revise` on `claude-sonnet-5-5` at `medium`, every other step unchanged on `claude-opus-5-5`), `PRICE_PER_MTOK` keyed by model (Sonnet 5.5: $2 in, $10 out, cache read $0.10, cache write 1.25× in), the usage row's existing `model` column records which ran, `EFFORT_BY_STEP.queries = "medium"`. Adaptive thinking, structured outputs and the deadline are unchanged on Sonnet 5.5 (it defaults to `high` effort, so effort must stay explicit). Technical plan §1 table and D44 wording updated; new decision appended | Claude (Opus) | `llm.test.ts` asserts the model and price per step; `pnpm smoke:llm` row shows `claude-sonnet-5-5` for a `queries` call | `[DONE]` |
| 2b.11 | Shell, part 1 — one column, no rail. Remove `Rail.tsx` and `showRail`; `Header.tsx` gets "Your profile" (opens the drawer) and "Start over" (confirm dialog → clears local storage → first run) next to the nav, which reads 1 Highlights · 2 Roles · 3 Searches. Highlights: a "Your expertise" block first (the Skills section: confirmed and inferred, inferred ones with confirm / remove); cards below collapsed to title, years, one-line result, skills, with S/A/R behind "Details" and Edit / Exclude kept; then the two preference questions inline with pills (the per-field ask moves into the role group in 2b.12); then the one button, "Find climate roles" (the `GO_PILL` label), gated as today but with the note naming what is missing on this screen, not "the assistant rail". Pending shows status, elapsed and the log in the main column. Errors and parser warnings are a banner at the top of the main column; the post-turn assistant message is dropped. `ProfileDrawer.tsx` renders a readable summary (preferences, expertise, highlight titles with excluded ones struck, selected roles, searches) with Export (raw `profile.md` and the JSON) and Import behind it. Copy pass across every string per `docs/ux-review-2026-11-17.md` §3: nothing the user cannot see on screen is named ("Hold tight…", "Examine", "Matching fields · 5 of 5 in", "Add info in chat", "Sector move", "Adjacent role" all go). Every input gets an info icon whose tooltip says what the input changes (exclude a card → not matched on; remove a skill → not matched on; a question answer → used to rank roles). `screens.ts` logic and tests updated; `AppShell.tsx` owned by this step | Claude (Opus) | In the browser: paste → Highlights shows expertise, collapsed cards, two questions, one button; "Start over" returns to first run; the drawer reads as prose; `grep` finds none of the listed strings; tests, lint, build pass | `[DONE]` |
| 2b.12 | Shell, part 2 — Roles and Searches screens. `FieldBoard.tsx` + `FieldCard.tsx` → `RoleBoard.tsx` + `RoleGroup.tsx`: one centred column, one group per discovered field in rank order (name, sector, fit label, one-line summary, "draws on: <card titles>"), its uncertainty and optional ask inline; under it one row per role: checkbox, title, one-line why with card ids rendered as card titles (pure helper `citationsToTitles` in `screens.ts`), "Example companies: …", source links. No Interesting / Unsure / Not for me, no rank numbers, no per-card "Write searches" button. One sticky footer button, "Write LinkedIn searches for N roles" (disabled with a note until one role is ticked, info icon: "each ticked role becomes one LinkedIn search"). `Searches.tsx` + `QueryCard.tsx`: one card per selected role (role title, field name, the query), "Open on LinkedIn" primary, "Copy" secondary, the LinkedIn alert steps in a disclosure; no verdict buttons, no `F1` badge; a "Change roles" link back. `Feedback.tsx` deleted; `boards.ts` keeps all four boards' steps (data) but the UI reaches only LinkedIn. `screens.ts`: `View` loses `feedback`, group/order helpers for roles, tests | Claude (Opus) | In the browser: tick three roles in two fields → one turn → three LinkedIn cards, each opening LinkedIn with the query; the Roles screen shows no rating row and the row text stays inside its card; tests, lint, build pass | `[DONE]` |
| 2b.13 | Integration: full loop live on the `userdata/` resume and the videographer fixture; `docs/technical-plan.md` §2 rewritten for the one-column flow, decisions appended (one column no rail; roles not fields as the unit of choice; one LinkedIn query per role on Sonnet 5.5; feedback loop out of the UI, `revise` kept like `explore`; seniority out of questions and titles), §6 verification entry; `docs/data-flow.html` updated (queries box: one per role, LinkedIn; revise arrow marked "no UI path" like explore); CLAUDE.md "turn endpoint" and "LLM calls" paragraphs checked against the code; `docs/backlog.md` cross-checked against what 2b.8–2b.12 left out | Claude (Fable) | Loop runs locally end to end; every doc named here agrees with the code; tests, lint, build pass | `[DONE]` |
| G2b.4 | Second browser run on the revised UI with your resume: paste → expertise and cards → two questions → Roles → tick → Searches → open two on LinkedIn. **TODO (yours):** open "Your profile" after each step and check how the profile changes — what cards wrote, what the questions wrote, what discovery wrote, what the searches wrote — and note anything that looks wrong or surprising | **`YOU`** | You reach the Searches screen with no error, two LinkedIn runs return relevant results, and the profile check is written up (a few lines is enough) | `[DONE]` (2026-11-19: loop worked and reads much better; searches from Sonnet 5.5 were too general; change list → 2b.14–2b.19, principles in `docs/design-language.md`. The profile check was not done and moves to G2b.5) |
| 2b.14 | `llm.ts`: searches back on Opus 5.5 (D52, reverses D46). `MODEL_BY_STEP.queries` and `.revise` become `claude-opus-5-5`; `EFFORT_BY_STEP` stays `medium` for both. Keep the `ModelId` union and the Sonnet 5.5 row in `PRICE_PER_MTOK` so a later switch is a one-line table change; rewrite the two table comments. Update `llm.test.ts` (and `scripts/smoke-llm.ts` if it asserts the model). Docs in the same commit: append D52 to `docs/technical-plan.md` §5 and add "(Superseded by D52)" to D46 and to the D2 note; fix the §1 LLM table row, the CLAUDE.md "Model per step" and "Effort per step" bullets, and the model named in `docs/data-flow.html` (the intro list and the API 4 box). Also commit the already-written `docs/design-language.md` and the CLAUDE.md lines that point to it | Claude (Opus) | `llm.test.ts` asserts all six steps run on `claude-opus-5-5` at their listed effort; `grep -rn sonnet src/lib/llm.ts` shows only the type union and the price row; tests, lint, build pass | `[DONE]` |
| 2b.15 | Skills are accepted unless removed (D53). **Lib:** `profile.ts` gets a pure `activeSkills(p)`: `confirmed` then `inferred`, deduplicated case-insensitively, minus anything in `excluded`. The file format does not change (the three buckets stay, no fixture regeneration). Every prompt reads `activeSkills`, not `skills.confirmed`: `renderPreferencesForDiscover` in `discover.ts` (line label `- Skills:`), and in `queries.ts` the `# Confirmed skills` block (heading becomes `# Skills`, empty text `(none)`), the `Areas of expertise` line, and the words "confirmed skills" in `REVISE_SYSTEM_PROMPT` (becomes "skills"). Today an untouched skill reaches neither prompt, so this changes what discovery and the searches see. `cards.ts`: delete `confirmSkill` (nothing calls it after this step), add `restoreSkill` (`moveSkill(p, skill, "inferred")`), fix the header comment. `workspace.ts`: delete `confirmProfileSkill`, add `restoreProfileSkill`. `profile-summary.ts`: one skills list with no "inferred" marker, removed ones struck; rename the `expertise` section key to `skills` and its title to "Skills". **UI:** in `Highlights.tsx` the block is headed "Skills" with the one note "Inferred from your resume."; one row of tiles from `activeSkills`, each with a single × (`aria-label="Remove <skill>"`); removed skills follow as muted, struck tiles with a + (`aria-label="Add <skill> back"`) so a mis-click is not final. No ✓, no info icon; `INFO_TIPS.removeSkill` deleted; `onConfirmSkill` replaced by `onRestoreSkill` through `AppShell.tsx` and `ProfileDrawer.tsx` updated for the summary change. Append D53 | Claude (Fable) lib, then Claude (Opus) UI | Unit tests: `activeSkills` (order, dedupe, removal); the discover and queries render tests show an untouched inferred skill in the prompt text and a removed one absent; a `grep -rn` over `src` finds none of `confirmSkill`, `Your expertise`, `Keep or remove`, `Confirmed skills`; tests, lint, build pass | `[DONE]` |
| 2b.16 | One interest question, multi-select, optional; no retraining question (D54). **`elicit.ts`:** `CLIMATE_AREAS = ["Circular Economy", "Built Environment", "Transportation", "Energy", "Food & Agriculture", "Carbon Removal"]` in this order; `pillsFor("climateInterests")` returns exactly these six (label and value the same) and takes no context. Delete `NOT_SURE_PILL`, `DEFAULT_CLIMATE_AREAS`, `MAX_INTEREST_CHIPS`, `humanizeSectorGroup` and `sectorGroups` on `ElicitContext`; keep `OPEN_TO_SUGGESTIONS` and `isOpenToSuggestions`, which still normalise a value typed in the notes box. `ELICIT_ORDER = ["climateInterests"]`; `retrainingAppetite` joins the never-asked keys (still a `PreferenceKey`, still filled from the notes box, still read by discovery). New pure `toggleClimateInterest(p, value)`: adds the value when absent, removes it when present (case-insensitive), source `stated`, adding one drops `open to suggestions`, values that are not one of the six (from notes) are kept. `QUESTIONS.climateInterests` = "Which area of climate work interests you most? Pick as many as you like." `inferPreferences` stops writing climate interests: remove `climateInterests` from `InferredPreferencesSchema`, its bullet from `INFER_SYSTEM`, and the block that applies it. **`discover.ts`:** rule 5 of `DISCOVER_SYSTEM_PROMPT` is replaced with exactly: "5. Respect preferences. Location, work mode and retraining appetite are constraints when stated. Climate interests set the order, never the list: when the person names areas, rank fields in those areas first where the fit is comparable, and still include a strong fit outside them. With no interests stated, rank on fit alone. Do not use excluded cards; they are not shown to you." Rule 7 and the `summary` schema description gain one clause: the summary is shown directly under the field's name, so it says what the name does not and never repeats or paraphrases it (the Roles screen keeps the summary, 2b.18). The prompt wording in this row is the default; the Fable worker may sharpen it but not change what it asks for. **`turn.ts`, `reference.ts`:** drop the `sectorGroups` dependency and delete `listSectorGroups` if nothing else calls it. **`screens.ts`:** `QUESTION_LABELS.climateInterests` = "Which area of climate work interests you most?"; new `INTEREST_NOTE` = "Pick as many as you like. Your picks decide which roles are listed first; roles in other areas still appear."; `findRolesGate` is enabled with one active highlight whatever the answer, its enabled note is "You can come back and change any of this." (no time estimate) and its only disabled note is "Include at least one highlight above first."; `QuestionContext`, `QuestionView.answer` and `INFO_TIPS.answer` deleted. **UI:** `Highlights.tsx` shows the one question as a heading, `INTEREST_NOTE`, and six `aria-pressed` toggle pills; no info icon and no "Your answer: …" line. `AppShell.tsx` loses the `sectorGroups` state and calls `toggleClimateInterest`. **Script:** `scripts/try-discover.ts` drops `--retraining`, and `--interest` takes a comma-separated list of area names; CLAUDE.md commands row updated. Append D54 | Claude (Fable) lib and the live check, then Claude (Opus) UI | `elicit.test.ts` covers the six pills in order, toggle on / off / several at once and the one-question order; `screens.test.ts` covers the gate with and without an answer; `pnpm try:discover <profile.md> --interest="Energy,Carbon Removal"` passes its existing checks and the worker reports the field order (picked areas first, at least one field outside them still listed); a `grep -rn` over `src` finds none of `retraining you're open to`, `Not sure yet — show`, `sectorGroups`; tests, lint, build pass | `[DONE]` |
| 2b.17 | Top bar, the Resume page, "Start over" (D55) and inputs kept in the profile (D56). **Inputs (lib):** `profile.ts` gets an eighth section, `## Inputs`, between `## Queries` and `## Session Notes`, holding what the person typed, as typed: `### Resume` and `### Notes`, every line written as a `> ` quote so pasted markdown (`## Skills`, `- **Key:** value`) can never be read as profile structure; an unknown `###` block under it survives a round trip, so a later input gets a place without a format change. `Profile.inputs = { resume, notes }`, a pure `setInputs(p, { resume, notes })`, the header comment and its example updated, fixtures regenerated, round-trip tests. `workspace.ts`: `recordStartInputs(state, resume, notes)`, which the browser calls when Start is pressed, before the turn is sent, so a failed read keeps what was typed. The cards turn still takes its text from the message and returns `inputs` unchanged. **No prompt reads `inputs`:** the raw resume carries contact details, and the cards are what every later step reasons from; tests put a marker string in `inputs` and assert it is absent from the elicit, discover, explore, queries and revise prompt text. `scripts/try-cards.ts` records the inputs the way Start does. The drawer's readable summary does not repeat the resume (the Resume page shows it, the export carries it). Any decision in `docs/technical-plan.md` that says the pasted text is not kept gets "(Superseded by D56)". **`screens.ts`:** `Screen` value `firstRun` is renamed `resume`; `NAV_STEPS = ["resume", "highlights", "roles", "searches"]` with labels "Resume", "Highlights", "Roles", "Searches" (no numbers); `View` becomes the same four values. `currentScreen`: busy → `pending` when cards exist, else `resume`; no cards → `resume`; otherwise the navigated view when `navStepEnabled` allows it, defaulting to `highlights` before fields exist and `roles` after. `navStepEnabled("resume")` is always true, the other three as today. Delete `showNav` (the nav is always shown, steps not yet reached are disabled) and `START_OVER_CONFIRM`. This fixes the Highlights item, which today lands on Roles once fields exist. **`AppShell.tsx`:** `onNavigate` sets the view to the step; a successful cards turn sets the view to `highlights`, discovery to `roles`, searches to `searches`. On Highlights with fields already present the button still reads "Find climate roles" and its note reads "Running this again updates your roles." **`Header.tsx`:** remove the green `cc-mark` box (and its CSS) and the "Start over" button; "Your profile" stays. **`FirstRun.tsx` → `ResumeScreen.tsx`** (`git mv`), two states. *Nothing pasted yet* (both boxes start from `profile.inputs`, which is empty unless an earlier Start failed): headline "Your experience already fits climate work. Find out where."; lead "Explore the climate fields that could most use your skills, pick the ones that interest you, and get searches to run on job boards."; the resume box has one visible label, "Paste your resume or bio", and no placeholder; the notes box has one visible label, "What else should shape your results? Where you want to work, what you care about, anything you want to avoid.", marked "Optional", and no placeholder (the `cc-visually-hidden` class these labels use has no CSS rule, which is why label and placeholder both showed; delete the class name); beside Start, "You can change anything later."; the link under the card, "No account, nothing stored.", becomes "No account. Your resume and profile are saved only in this browser." *Resume already read (cards exist):* heading "Your resume"; the stored resume in a read-only box (`aria-label="Your resume or bio"`); the stored notes, when there are any, in a second read-only box labelled "Your notes"; a profile saved before this step has no stored resume and shows the one line "This profile was saved without its resume text." in place of the boxes; then "To use a different resume, start over." with a "Start over" button, the only one in the app. Editing the resume and reading it again is not built (`docs/backlog.md` §1). **`StartOverDialog.tsx`** (new, a native `<dialog>` opened with `showModal()`, no `window.confirm`): title "Start over?"; body "This clears your resume, highlights, answers, roles and searches from this browser. Download your profile first if you want to pick up where you left off."; buttons "Download profile" (the same JSON the drawer's Export writes, which Import reads back; move `saveFile` out of `ProfileDrawer.tsx` into a small shared module), "Start over" (the existing `onStartOver`) and "Cancel". Update the `docs/design-language.md` reference block to the lead above ("could most use"). Append D55 and D56 | Claude (Fable) lib, then Claude (Opus) UI | `profile.test.ts` round-trips a resume containing `## Skills`, `### C1: x`, `- **Key:** v`, a `> quoted` line, blank lines and CRLF, and the text comes back as typed; the prompt tests show the marker absent from all five prompts; `screens.test.ts` covers: Highlights reachable after fields exist, Resume always enabled, steps ahead disabled, each view resolved; a `grep -rn` over `src` finds none of `1 Highlights`, `cc-mark`, `window.confirm`, `not from the word`, `About a minute`, `visually-hidden`, `FirstRun`, `nothing stored`; tests, lint, build pass | `[DONE]` |
| 2b.18 | Highlights, Roles and Searches: say each thing once (D57). **Highlights:** the line under "Your highlights" becomes "Every suggested field and role is tied to at least one highlight. Skills sum up what you know across them and shape your searches."; delete `highlightsCountNote` and the exclude info icon; cards no longer show `years`, the editor loses its "Years" input (an existing value is kept on save), and `profile-summary.ts` drops years from highlight lines. `Years` stays on the card in `profile.md` and the cards prompt still fills it. The S/A/R "Details" disclosure is unchanged (`docs/backlog.md` §1). **Roles:** in `RoleGroup.tsx` the head is the field name, then one row: the fit label ("Strong overlap"), the move label, and a "Based on" disclosure button (`aria-expanded`). Expanded, it lists one line per cited highlight: its title and, where the field has an evidence line for that card, that sentence run through `citationsToTitles`. Under that row the two-sentence summary stays: it says what the work is and why the person fits, which the title does not (2b.16 tells discovery not to restate the name in it). Removed from the head: the sector line, which restates the title, and the whole follow-up question (question, textarea, "Save answer", "Change"). The "Not sure yet:" line stays. In `screens.ts`, `RoleGroupView.drawsOn: string[]` becomes `basedOn: { title: string; evidence: string }[]`; `summary` stays; `ask`, `askAnswer`, the `askAnswer` helper and `INFO_TIPS.fieldAsk` are deleted; the `onAnswerAsk` prop chain goes from `RoleBoard.tsx` and `AppShell.tsx`. Discovery still writes `Sector` and `Ask` to the profile and `addOtherPreference` stays in `profile.ts`; no screen shows them (`docs/backlog.md` §2, §4). In `docs/design-language.md`, the field example under principle 3 and the list under principle 12 are reworded to match: the sector line went, the summary stayed. **Footer button:** `writeSearchesLabel(0)` is "Write LinkedIn searches" and `selectedRolesNote` returns "Tick at least one role first." at zero and nothing otherwise, so "N roles ticked" is gone; no info icon. The same in the "no search yet" block of `Searches.tsx`. **Searches:** delete the "Get new matches by email" disclosure from `QueryCard.tsx`; `ALERT_STEPS` stays in `boards.ts` as data. **Info icons:** with the last caller gone, delete `InfoTip.tsx`, `INFO_TIPS` and their CSS. Append D57 | Claude (Opus) | `screens.test.ts` covers `basedOn` (titles, evidence, deduplication) and both button states; `RoleGroup.tsx` no longer reads `field.sector`; a `grep -rn` over `src` finds none of `Draws on`, `Get new matches`, `roles ticked`, `InfoTip`, `Save answer`, `cc-years`, `used to match roles`; tests, lint, build pass | `[DONE]` |
| 2b.19 | Integration. Live loop through the try scripts on the `userdata/` resume and the videographer fixture: `try:cards` → `try:discover --interest=…` → `try:queries --tick`. **Search quality check:** every query pairs the role's title variants with terms specific to its field; a query whose climate half is only generic terms ("green jobs", "climate careers", "sustainability") fails the check. The reference failure, from Sonnet 5.5, for the field "climate talent and job matching platforms": `("data science manager" OR "manager of data science" OR "analytics manager") AND ("green jobs" OR "climate careers" OR "workforce development" OR "talent marketplace")`. If Opus 5.5 with the skills now in the prompt (2b.15) still writes queries like it, the worker reports three examples and patches nothing; the orchestrator then briefs a separate Fable worker on the `queries.ts` prompt (its own commit and decision, before this step's) and the check is run again. **Docs:** `docs/technical-plan.md` §2 rewritten for the four-item nav, the Resume page, the one question and the simplified Roles and Searches screens, plus a §6 verification entry with cost per run; `docs/data-flow.html` (profile-writing clicks: skill remove / add back and interest toggle added, the per-field answer click removed; `inferPreferences` no longer writes climate interests; Start writes `Inputs`, which no call reads); CLAUDE.md "turn endpoint" paragraph (one question, the shell description, the browser-safe module list), the `profile.md` section and the sentence on what lives in `localStorage` checked against the code; each example in `docs/design-language.md` checked against the screen it describes; `docs/backlog.md` cross-checked against what 2b.14–2b.18 left out | Claude (Fable) runs the loop and the search check, then Claude (Opus) reconciles the docs | Loop runs locally end to end on both inputs; every query passes the search quality check, after a prompt fix if one was needed; every doc named here agrees with the code; tests, lint, build pass | `[DONE]` |
| G2b.5 | Third browser run with your resume: Resume → Highlights (remove a skill, add it back, exclude a highlight, pick two areas) → Roles (open a "Based on", tick roles) → Searches → open two on LinkedIn; use each top-bar item to go back, and try "Start over" with the download. **Carried from G2b.4:** open "Your profile" after each step and note what the cards, the interest picks, discovery and the searches each wrote, and anything that looks wrong | **`YOU`** | You reach the Searches screen with no error, two LinkedIn runs return specific, relevant results, and the profile check is written up (a few lines is enough) | `[DONE]` (2026-11-21: third run found no issues) |
| G2b.2 | `/code-review` and `/security-review` (the turn input shape, the abort path and the model-per-step table changed) | **`YOU`** open a fresh session; Claude (Opus) reviews and fixes | Findings fixed and committed on `phase-2b` | `[DONE]` |
| G2b.3 | Merge PR #5 | **`YOU`** | `phase-2b` merged to `main` | `[DONE]` |
Order: 2b.1 first; 2b.2, 2b.3 and 2b.4 in parallel (2b.4 builds against the
2b.1 fixtures); 2b.5 after 2b.3 and 2b.4; 2b.6 last. 2b.1–2b.6 landed
2026-09-20 and the loop ran live through the try scripts (about $0.90,
docs/technical-plan.md §6). Your first browser run then found discovery
never finishing (one non-streamed call hitting the 300s request timeout);
2b.7 fixed it 2026-09-24 and was committed 2026-11-15.

Order for the 2026-11-17 revision: 2b.8, 2b.9 and 2b.10 in parallel
(disjoint files: 2b.8 owns `profile.ts`, `queries.ts`, `session.ts`,
`turn.ts`, `workspace.ts`; 2b.9 owns `cards.ts`, `discover.ts`, `elicit.ts`;
2b.10 owns `llm.ts`); 2b.11 after 2b.8 (it needs the new query shape and
the field-less `queries` input); 2b.12 after 2b.11 (both touch
`screens.ts` and `AppShell.tsx`, so they run in sequence); 2b.13 last. Each
step is one commit on `phase-2b`; PR #5 grows. Unit tests cover the pure
logic (`screens.ts`, `queries.ts` validation, `profile.ts` round trips);
prompt behaviour is checked by the try scripts and G2b.4, not by tests.

Order for the 2026-11-19 revision: 2b.14 and 2b.15 may run in parallel
(2b.14 owns `llm.ts` and its docs; 2b.15 touches neither), then 2b.16,
2b.17 and 2b.18 strictly in sequence because all three edit `screens.ts`,
`AppShell.tsx` and `Highlights.tsx`; 2b.19 last. Each step is one commit on
`phase-2b` and appends its own decision (D52–D57; 2b.17 has two) to
`docs/technical-plan.md` §5 in that commit. Where the Who column names two
workers, the Fable worker goes first on the `src/lib` part (the profile
format, prompts and what they read), the Opus worker follows on screens and
components, and the step is still one commit. The on-screen copy in each row
is final: workers use it verbatim and read `docs/design-language.md` before
touching a string the row does not spell out. Prompt wording in a row is the
default, and the Fable worker may sharpen it. Two live calls are needed before the
gate, both through the try scripts with the local Supabase stack up: 2b.16
(discovery, about $0.20) and 2b.19 (the loop on two inputs, about $1).
2b.14–2b.19 landed 2026-11-20 and the loop ran live on two inputs for $0.64
(docs/technical-plan.md §6).

Four gaps the walkthrough notes left open, as you settled them
(2026-11-20):

1. **The resume is kept in the profile.** What the person types (the resume
   and the notes box today, any later input after that) goes into its own
   `## Inputs` section of `profile.md`, next to the selections already kept
   there, so the Resume page can show it back and every earlier page can be
   revisited. It stays in the browser like the rest of the profile, and no
   prompt reads it (2b.17, D56).
2. **The interest question is optional, with no "Not sure yet" pill.** With
   multi-select and "interests rank, never filter", picking nothing means
   "rank on fit alone", so the button no longer waits for an answer.
3. **Under a field title: "Strong overlap", the move label, "Based on" and
   the two-sentence summary.** The one-line sector goes because it restates
   the title. The summary stays, and discovery is told not to repeat the
   field's name in it (2b.16, 2b.18).
4. **The AGENTS.md model policy applies unchanged.** Fable workers take the
   profile format, the prompts and what they read, and integration; Opus
   workers take `llm.ts`, screens, components and docs. Steps that need both
   name both in the Who column.

Not in 2b, by decision: a composer (D42), explore and example posts (D39),
an editable profile drawer (D42), re-ranking on a per-field answer (D43),
a layout below ~900px, a dark scheme; after the 2026-11-17 run: query
feedback and revision in the UI, Indeed and Climatebase queries, marking
fields, the seniority question, file upload; and after the 2026-11-19
walkthrough: the retraining question, per-field follow-up questions, the
sector line under a field, job-alert steps, re-reading an edited resume, and
a rethink of the STAR layout of highlights. All of these are in `docs/backlog.md`.

Decided 2026-11-18 (your answers to the three open points): fields are
headings only on the Roles screen, with no marking; the alpha ends at the
LinkedIn runs; the seniority question is dropped, not just seniority in
titles. **Revisit later:** how the user tells us whether a field interests
them at all, now that the Interesting / Unsure / Not for me row is gone
(`docs/backlog.md` §2).

### Phase 2c — Reference data research `[PAUSED: resumes at 2c.2 after G2d.2]`

Replaces the placeholder reference collection in `data/*.yaml` with
researched industry and occupation data. The placeholder files are ignored
throughout: no worker reads them as a starting point. Agreed 2026-11-23.
Paused 2026-11-25 for Phase 2d. Since 2d the app reads no catalogue at
run time (D61): 2c.8 still writes the researched data into `data/*.yaml`,
which the evaluation's catalogue arm reads, and whether the app switches to
it is decided from the evaluation (spec after the demo).

**Scope.** US plus EU. Professional career switchers only (trades are in
`docs/backlog.md` §2). Adaptation and resilience are tagged inside each
area, not an area of their own.

**Areas (ten).** The six `CLIMATE_AREAS` (Circular Economy, Built
Environment, Transportation, Energy, Food & Agriculture, Carbon Removal)
plus four added for the research: Climate Finance (including climate risk,
insurance and carbon markets); Industry & Materials (steel, cement,
chemicals, hydrogen, industrial heat); Nature & Water (conservation,
forestry, oceans, water systems); Corporate Sustainability & Climate
Services (carbon accounting, disclosure, climate data and software, policy
and advocacy). No area was cut at G2c.1; whether Climate Finance and
Corporate Sustainability stay is decided at G2c.2, once the dataset
exploration shows whether occupation data can see them. Which of the four
become pills in the UI is decided outside this phase.

**Rules for every worker.**
- Research output goes to `docs/research/`, never straight into `data/`.
- The 2c.1 source survey is archived in `docs/archive/2c.1-source-survey/`
  (gitignored, local only; the committed copy is in git history at
  `9bad65f`). It surveyed reports, which D60 set aside, so no worker reads
  it as a starting point. What later steps need from it is written into
  their rows below.
- Datasets, not reports (D60). Fields and roles come from datasets read
  through their API or an MCP server. No worker extracts figures or lists
  from an analysis page or a report; a report is named only as how a
  dataset was found.
- Every row carries its geography (US, EU or both) and a retrieval date.
- Every claim carries a URL. A script checks that each URL resolves and is
  not on a blocked domain before a gate; an Opus worker spot-checks a
  sample of claims against their sources.
- Company career pages may be read in a bounded way: at most 10 companies
  per field, recording title, function and URL only, no posting text.
- Companies are chosen by fixed criteria, set in the 2c.4 brief and reused
  unchanged in 2c.5: US and EU; a mix of startups, scale-ups, incumbents
  and nonprofits; a public careers page; named on at least one published
  list.
- LinkedIn's Green Skills Report is not used.

**Sequencing.** 2c runs before 3.1, so the evaluation judges discovery on
the researched data.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2c.1 | Source survey: one worker per source family (US federal; EU; international bodies; NGO and academic; climate-tech taxonomies and company lists). Each fills the same scorecard per source: coverage of the areas, granularity, last update and cadence, format and licence, geography, trades-versus-professional skew, and whether an official US–EU occupation crosswalk exists | Claude (Sonnet, low effort) | Scorecards under `docs/archive/2c.1-source-survey/`; every URL resolves and none is on a blocked domain (checked by script) | `[DONE]` (2026-11-23: 31 scorecards in five files; `pnpm research:check-links` passes with 10 sites refusing automated checks (D59); 10 claims spot-checked, 4 corrected; recommendation in `docs/archive/2c.1-source-survey/recommendation.md`) |
| G2c.1 | Pick the backbone source per area and cut any area the survey showed to be thin | **`YOU`** with the orchestrator's recommendation (`docs/archive/2c.1-source-survey/recommendation.md`) | Choices recorded here | `[DONE]` (2026-11-23: datasets first, read through their APIs; the O*NET database is the main starting point, extending to BLS and ILOSTAT, with the OECD's derived datasets explored as a separate step (D60). This replaces the per-area report backbone in the recommendation. No area cut; the Climate Finance and Corporate Sustainability choice moves to G2c.2) |
| 2c.2 | Dataset access, by API or an MCP server. First the O*NET database (https://www.onetcenter.org/database.html) through O*NET Web Services: it is the main starting point. Then the BLS public data API, ILOSTAT, and the OECD data API for 2c.3b. Proposed addition: the ESCO API, the EU counterpart joined to O*NET by the official crosswalk. Keys live in `.env.local`, never committed | **`YOU`**, in a separate session | Each source answers one test query from this repo; O*NET alone is enough to start 2c.3 | `[TODO]` |
| 2c.3 | Dataset exploration, starting from O*NET: catalogue the tables that matter (occupations, tasks, alternate and reported titles, the green tags as a hint only), then what BLS and ILOSTAT add (employment by occupation and industry) and, if connected, ESCO (its O*NET crosswalk is a CSV at https://esco.ec.europa.eu/en/use-esco/other-crosswalks). The green tags are a hint only because the survey found them unchanged since about 2012. For each source: the finest industry and occupation level, geography and latest year. Answers two questions: can the data name roles at the level the app shows, and can it tie a role to a climate field, since O*NET is keyed by occupation, not by field. Ends in a proposed pull spec (which tables, which codes, which filters). If no dataset can name fields, the spec says so and proposes a taxonomy dataset (the EU Taxonomy) for that layer | Claude (Sonnet explores, Opus writes the spec) | Catalogue and pull spec under `docs/research/datasets/` | `[TODO]` |
| 2c.3b | OECD derived datasets, explored on their own: what the OECD data API offers beyond the O*NET and BLS data it is built from (for example green-task measures by country or region), and whether any of it is worth adding to the pull spec. A side step: it can run alongside 2c.3 and does not hold up G2c.2 | Claude (Sonnet, low effort) | A short note under `docs/research/datasets/` saying "add these tables" or "nothing to add" | `[TODO]` |
| G2c.2 | Finalise the data to pull; decide whether Climate Finance and Corporate Sustainability stay | **`YOU`** with the orchestrator's pull spec | Spec approved or corrected, recorded here | `[TODO]` |
| 2c.4 | Pilot two areas end to end, Energy (best data) and Carbon Removal (worst), from data pulled under the approved spec: fields, a field × function matrix of roles, top companies, real titles from a bounded career-page read. Appends the career-page decision to `docs/technical-plan.md` §5 | Claude (Sonnet gathers, Opus reconciles) | Both areas written up under `docs/research/areas/` in one agreed format; empty matrix cells say "none found" or "not looked" | `[TODO]` |
| G2c.3 | Review the pilot format before the fan-out | **`YOU`** | Format approved or corrected | `[TODO]` |
| 2c.5 | Remaining areas in the approved format, one worker per area | Claude (Sonnet gathers, Opus reconciles) | Every area written up; link check passes | `[TODO]` |
| 2c.6 | Verification against Climatebase jobs: check whether each posted job fits one of the researched roles, to catch what the datasets missed. The list is pre-filtered for fellows and not comprehensive, so it tests for gaps, not for coverage. **No worker fetches climatebase.org** (PRD hard constraint; it is a blocked domain). You supply a bounded list of titles and employers, kept in gitignored `userdata/` and never committed, seeded or cited. A role found only this way is sourced elsewhere before it enters the reference set. Appends the decision to `docs/technical-plan.md` §5 | **`YOU`** supply the list; Claude (Sonnet matches, Opus reviews the misses) | `docs/research/verification.md`: the share of jobs that fit a role, and each miss marked "add a role", "add a field" or "out of scope" | `[TODO]` |
| 2c.7 | Synthesis: one consolidated reference set, the 2c.6 misses resolved, and a schema recommendation (occupation codes on roles, a companies table, or the current three files unchanged) | Claude (Fable) | `docs/research/synthesis.md` | `[TODO]` |
| G2c.4 | Approve the reference set and decide the schema | **`YOU`** | Decision recorded in `docs/decisions.md` | `[TODO]` |
| 2c.8 | Implement the first round of research into `data/*.yaml` (and the schema, if it changes) | Claude (Opus) | `pnpm seed` and `pnpm db:check-rls` pass; `try:discover` cites only catalogue URLs | `[TODO]` |

2c.8 is a fit for the `Workflow` tool (a deterministic fan-out with a
schema per area); it runs that way only if you opt in ("use a workflow for
step 2c.8"). The schema decision is deliberately left to G2c.4. Steps after
G2c.1 were renumbered on 2026-11-23 when the dataset steps (2c.2, 2c.3) and
the verification step (2c.6) were added; none had started.

### Phase 2d — Memory-only discovery, hosted demo `[IN PROGRESS]`

Agreed 2026-11-25 for the demo, first set for 2026-11-28 and moved to 2026-12-01. Discovery runs on Claude Fable
5.2 at `medium` and names fields, roles and example companies from the
model's own knowledge: no web search, no dataset, no reference catalogue in
the prompt, no source URL. What it finds is written to the person's profile
in the browser, as today; nothing about the person is stored anywhere else.
Searches stay on Opus 5.5 (D52). The app is deployed to a hosted URL for the
demo (3.3 pulled forward). This is the **baseline arm** for the evaluation
that follows the demo: the pipeline is held constant and only what the model
is given changes (nothing → the O*NET-based catalogue from 2c → whatever
comes after). A model-generated shared catalogue was considered and
rejected: it would be a middle arm (model plus model-written data), not the
floor.

**What happens to the catalogue code.** The app stops reading the reference
tables; Supabase stays for `llm_usage`. The catalogue path in `discover.ts`
(reading the tables, rendering them into the prompt, restricting sources to
their URLs) is kept behind an option the try scripts and the later
evaluation reach, like `explore` and `revise` (D39, D47). `data/*.yaml`,
`pnpm seed`, `pnpm db:check-rls` and `reference.ts` are unchanged; 2c.8 still
writes the researched data into them, for the catalogue arm.

**Decided:** run-time discovery on `claude-fable-5-2` at `medium`; the
interest pills stay the six `CLIMATE_AREAS`, and the prompt frames climate
work by the ten 2c areas (the six among them by their exact names) so
coverage does not depend on the pills; the demo is a hosted URL; the
per-session spend cap stays in 3.3 (the passcode is the demo's guard; watch
`llm_usage`).

**Rules for every worker.**

- Model memory only in the app. Discovery's prompt carries the cards, the
  skills, the preferences, the fields already on file and the ten areas,
  nothing else; no tools. Nothing from `docs/research/`, the 2c.1 survey or
  `data/*.yaml` goes into it.
- No URL from memory, ever (D44): the memory-mode output schema has no
  `sources`, and the validator still removes any URL that appears in free
  text. The profile's `Sources` key and the Roles screen's source links stay
  for the catalogue arm; the app writes none.
- Example companies are shown as plain text, never as links. The prompt
  asks for well-known organisations the model is sure exist, US and EU, and
  tells it to name an organisation type ("a utility's grid-planning team")
  rather than guess a name.
- Role titles carry no level (D48) and the post-check stays; `Ref` is never
  written in memory mode.
- Role profiles, never personal profiles (D6).
- Deploy touches auth and Supabase production: no secret in the repo, the
  publishable key only in the app, `db:check-rls` run against production before the
  URL is shared.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2d.1 | Model table. `llm.ts`: `ModelId` gains `claude-fable-5-2`; `PRICE_PER_MTOK` row ($8 in, $40 out, cache read $0.20, cache write $10); `MODEL_BY_STEP.discover = "claude-fable-5-2"`, `EFFORT_BY_STEP.discover = "medium"`; the other five steps unchanged. Adaptive thinking, structured outputs, streaming, the 3-minute deadline and `LlmRefusalError` are unchanged on Fable 5.2 (no server-side fallback: a refusal surfaces as today's error banner). The "every step on Opus 5.5" test becomes a per-step table assertion. CLAUDE.md "Model per step" and "Effort per step" bullets and the §1 LLM row in the same commit | Claude (Opus) | `llm.test.ts` asserts the model, effort and price per step; `pnpm smoke:llm` unchanged; tests, lint, build pass | `[DONE]` |
| 2d.2 | Memory-only discovery. `discover.ts`: `DiscoverOptions.catalogue?: ReferenceReader` replaces `reference`; absent means memory mode, which is what `turn.ts` passes (it no longer imports or touches `reference.ts`; `ReferenceReadError` leaves `turnErrorMessage`). Memory mode has its own byte-stable system prompt (`DISCOVER_SYSTEM_PROMPT_MEMORY`): the ten areas as the frame, "name real fields and roles you know well", the companies rule above, rules 3–7 as today with every mention of the catalogue removed, the interest rule 5 unchanged in substance; the catalogue prompt is renamed `DISCOVER_SYSTEM_PROMPT_CATALOGUE` and is otherwise untouched. `buildDiscoverMessage` takes the catalogue as an optional argument and leaves the `# Reference catalogue` block out when there is none. The memory-mode output schema drops `ref` and `sources` on fields and roles (less output, a faster turn); `validateOutput` in memory mode skips the catalogue filter and strips any URL found in `fit`, `why` or `summary` (counted in `dropped`). `scripts/try-discover.ts` gains `--catalogue` (reads Supabase, runs the catalogue arm) and defaults to memory mode like the app. Live loop on the `userdata/` resume and the videographer fixture: `try:cards` → `try:discover --interest=…` → `try:queries --tick`, the 2b.19 search-quality check applied again; recorded: duration against the 3-minute deadline, cost per run, fields and roles count, no level word, interest order held. If a discovery call runs past 150s on either input, the worker raises the deadline for `discover` only (a per-step entry, not the global constant) and reports it | Claude (Fable) | Loop runs on both inputs in memory mode; every field cites a card; no `Ref`, no `Sources` written; every query passes the 2b.19 check; `try:discover --catalogue` still runs on the local stack; the discover tests cover both message shapes; tests, lint, build pass | `[DONE]` (2026-11-25: both loops passed in memory mode for $0.82, discovery 61.5s and 78.8s, so the deadline is unchanged; the catalogue arm still runs. The serializer keeps the bare `- **Sources:**` label for an empty list, as it always has; no entry and no `Ref` is written) |
| 2d.3 | Hosted demo (3.3 pulled forward, minus the spend cap and the feedback link). You create the Vercel project linked to this repo and a Supabase production project, set the env vars from CLAUDE.md in Vercel (server-only ones never `NEXT_PUBLIC_`), choose the passcode. Claude: `supabase db push` of the three migrations to production (no seed needed: the app reads no reference table; the empty tables keep `db:check-rls` meaningful), `pnpm db:check-rls` against production with the service key from your shell, never from the repo; a production build; `/enter` → passcode → full loop on the production URL through the try-script profile; `llm_usage` rows land in production; the Vercel function `maxDuration` matches `MAX_DURATION_SECONDS`. Written up in `docs/technical-plan.md` §1 "Hosting" and a short `docs/deploy.md` (what is where, how to rotate the passcode, how to read `llm_usage`) | **`YOU`** create and link the projects, set the secrets, choose the passcode; Claude (Opus) does the rest | The production URL works from a clean browser: passcode, paste, Highlights, Roles, Searches; a wrong passcode is refused; `db:check-rls` passes against production; no secret in git | `[DONE]` (2026-11-25: the runbook `docs/deploy.md` is written. Database half done on Supabase project `thqugwlqlpflgtndymus`: the three migrations are applied and the RLS shape holds, technical-plan.md §6. Later that day: the Vercel project was paused, which had blocked every production deployment since 2026-09-18; unpaused and `phase-2d` promoted, the production domain serves `512b2db`. Checked from outside: a wrong or empty passcode is refused with 401 and no cookie, a forged session cookie is refused, `/` redirects to `/enter`, `/api/turn` answers 401 unauthenticated; no secret-shaped string in tracked files. Not done by Claude: the loop behind the passcode, since the production passcode must not land in a transcript. The user's G2d.1 run then worked end to end, but left only the `cards` and `elicit` rows in `llm_usage`: the insert for the last call of a turn was lost, likely to the function being suspended. Fixed in code by D64 (`after()` in the turn route). 2026-11-26: with `d65a92f` promoted, a second run left all four rows, `cards`, `elicit`, `discover`, `queries`, $0.334 for the loop; technical-plan.md §6) |
| 2d.4 | Docs. `docs/technical-plan.md`: §1 "LLM" and "Grounding" rows (discovery on Fable 5.2 `medium`, model knowledge only in the app, catalogue kept as an arm) and the "Reference data" row (not read by the app since D61), D61 (memory-only discovery as the baseline arm: why not a generated catalogue, no URLs, companies as text, the catalogue path kept behind an option, 2c.8 feeds the evaluation arm and the app switches only if the evaluation says so; supersedes the D44 sentence on catalogue URLs), D62 (`discover` on Fable 5.2 at `medium`, the price row, the deadline if 2d.2 changed it), §6 entry with the 2d.2 figures; `docs/data-flow.html`: API 3 box (Fable 5.2, no catalogue read, no `Ref`/`Sources` written), the "Reference collection" box marked "not read by the app (D61); evaluation arm", the intro list; CLAUDE.md: the "Discovery has no web tools" bullet, the turn-endpoint paragraph, the Supabase section intro (tables kept, not read at run time), the `try:discover` command row (`--catalogue`); `docs/backlog.md` cross-check (the "Interest areas and the catalogue do not line up" item becomes an evaluation-arm item) | Claude (Opus) | Every doc named here agrees with the code; tests, lint, build pass | `[DONE]` (the §1 "Hosting" row points to `docs/deploy.md`; the production write-up is in technical-plan.md §6, "the 2d.3 production database") |
| G2d.1 | Browser run on the production URL with your resume: paste → Highlights → two areas → Roles (read the companies: anything you know to be wrong goes into the gate notes) → Searches → open two on LinkedIn. Then open "Your profile" and confirm no `Ref` and no source line was written | **`YOU`** | You reach Searches with no error; two LinkedIn runs return specific results; notes written (a few lines) | `[DONE]` (2026-11-26, on `d65a92f`: reached Searches with no error; the LinkedIn searches worked well. LinkedIn still mixes in promoted posts that match the person's LinkedIn profile rather than the query, though much fewer of them; logged in `docs/backlog.md` §3) |
| G2d.2 | The demo (2026-12-01) | **`YOU`** | Demo given; what to change goes into `docs/backlog.md` or a dated `docs/demo-2026-12-01.md` | `[TODO]` |
| G2d.3 | `/code-review` and `/security-review` (2d.3 touched auth and Supabase production; 2d.2 changed a prompt's input shape); merge PR #7 | **`YOU`** open a fresh session; Claude (Opus) reviews and fixes | Findings fixed and committed on `phase-2d`; merged to `main` (does not wait for G2d.2) | `[DONE]` 2026-11-26: PR #7 merged (`/code-review` fixes in `4cbd0e8`); `/security-review` run, no notable issues found |

Order: 2d.1 first (one commit, minutes); then 2d.2 and 2d.3 in parallel
(disjoint: 2d.2 owns `discover.ts`, `turn.ts`, `try-discover.ts` and their
tests; 2d.3 owns deployment config and `docs/deploy.md`; 2d.3's Claude half
waits until your projects exist); 2d.4 last. Each step is one commit on
`phase-2d`, PR #7. The kickoff session stops at G2d.1. Live calls: 2d.2
(two loops, about $1.50 with discovery on Fable) and 2d.3 (one loop on
production, about $0.75). If Fable refuses or times out on an input, the
worker reports it with the stop reason and does not change the prompt to
get past it.

Not in 2d, by decision: the per-session spend cap, the feedback form link
and the pilot kit (3.3, 3.4); alternate titles per role for the search
prompt; selecting the catalogue per run (`docs/backlog.md` §6, decided with
the evaluation); removing the catalogue code or the reference tables.

### Phase 2e — A spend cap per access code `[IN PROGRESS]`

Planned 2026-11-26. Each invited person gets their own access code, and each
code has a dollar cap on the model calls made under it, so one person cannot
use up the pilot's credits. It replaces the per-session cap planned for 3.3:
the session id is made in the browser and "Start over" makes a new one, so a
cap keyed on it stops nobody. The phase runs on branch `phase-2e`, cut from
`main` after PR #7 merges; it does not wait for 2c or 2f.

**How it works.**

- **Codes.** A code is generated, never chosen: 16 random characters (80
  bits), shown as `XXXX-XXXX-XXXX-XXXX`. The database holds only a key
  derived from it, the first 32 hex characters of its SHA-256, so a code
  cannot be read back from the database. A code this long cannot be guessed,
  which is why no server secret goes into the key and rotating
  `PASSCODE_COOKIE_SECRET` cannot reset anyone's total.
- **One table, `access_codes`.** Columns: `code_key` (32 hex, CHECK on the
  shape), `cap_usd`, `spent_usd`, `disabled`, `created_at`. No label, no
  name, no session id, no time of last use: nowhere to put free text. Who
  holds which code is known only to you and is written nowhere in the repo
  or the database.
- **How the app reaches it.** The app still holds only the publishable key
  and the table is closed to it (RLS on, no grants, no policies). Two
  `SECURITY DEFINER` functions are the only way in: `access_code_budget(key)`
  returns the cap, the total and the disabled flag, or no row for an unknown
  key; `access_code_add_spend(key, usd)` adds a non-negative amount. Anyone
  can call them with the public key, but only with a 32-hex key they cannot
  guess, and the worst a tester can do with their own is use up their own
  budget.
- **Entry.** `/api/enter` normalises what was typed, derives the key and
  asks `access_code_budget`. A known code that is not disabled gets a session
  cookie carrying its key: `v2.<expiry>.<key>.<hmac>`. A code that has
  reached its cap is still let in, because the person's profile is in their
  browser and they must be able to read and export it; it is the next model
  call that is refused. `OPERATOR_PASSCODE` stays as an optional operator
  passcode for you and for local work; its sessions carry no key and are not
  metered.
- **Metering.** The key travels from the signed cookie, never from the
  request body, through `runTurn` into `llm.ts`. Before each logical call
  `llm.ts` reads the budget and refuses with a typed error when the total
  has reached the cap, the code is disabled or unknown, or the budget cannot
  be read (it fails closed). After the call, at the point where the usage
  row is recorded, it adds `costUsd` to the total; an aborted call is added
  too, since it is billed (D45). The write is tracked with the usage row, so
  the turn route's `after()` waits for both (D64, D65). A call with no key
  (the operator passcode, the `try:*` scripts) is not metered.
- **What the cap guarantees.** The check is before a call and the charge
  after it, so a code can go over by the calls already in flight when it
  crosses the cap: one call in ordinary use, cents. A failed charge is a
  `console.warn` with the error code and undercounts. Keep an
  organisation-level spend limit in the Claude Console as the backstop for
  both.
- **`llm_usage` is not touched.** No column is added and no row is linked to
  a code; it stays anonymous as D22 describes.

**The data rule changes (approved by you as written, 2026-11-26).** CLAUDE.md says
"The only server-side write is the anonymous `llm_usage` row". After this
phase it reads: "There are two server-side writes: the anonymous `llm_usage`
row, and one running dollar total per access code (`access_codes.spent_usd`).
Neither holds content or identity. An access-code row is a derived key, a
cap, a total, a disabled flag and a creation time." What you gain is the
cap. What changes is that you can see how much each code has spent, and you
know who holds each code.

**Rules for every worker.**

- The CLAUDE.md hard constraints, verbatim in each brief, with the data rule
  above in its new wording.
- `access_codes` and `llm_usage` never gain a content or identity column.
  Nothing logs a code, a key or a request body; a failed write logs the
  error code only.
- The key reaches `llm.ts` only from the signed cookie. `TurnRequest` gains
  no field.
- No new Supabase client: the app uses `anonClient().rpc(...)`;
  `serviceClient()` is used by `scripts/access-codes.ts` and
  `scripts/check-rls.ts` only.
- Each step appends its own decision to `docs/decisions.md` in the same
  commit (D67–D71 were numbered; a later one takes a dated id).
- Any user-facing string is checked against `docs/design-language.md`
  first.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2e.0 | Approve the changed data rule above (approved as written, 2026-11-26) and choose the cap per code. Chosen 2026-11-26: **$5 per code**, about fifteen full loops at the $0.334 measured on 2026-11-26, so six codes cost $30 at most. The cap is never written into code: it is the `--cap 5` you pass to `pnpm codes:add` at G2e.2 | **`YOU`** | You kick off the phase with the cap in the prompt | `[DONE]` |
| 2e.1 | Table and ledger. A new migration `supabase/migrations/<timestamp>_access_codes.sql`: the table with its CHECKs, RLS on with every grant revoked from `anon` and `authenticated`, the two functions (`SECURITY DEFINER`, `set search_path = ''`, execute granted to `anon` and `authenticated` and revoked from `public`; `access_code_add_spend` rejects a null, negative or NaN amount and does nothing for an unknown key), and table and column comments in the manner of `llm_usage`. `pnpm db:reset && pnpm db:types`. New `src/lib/budget.ts`: a `BudgetLedger` interface (`read(codeKey)` → cap, total, disabled, or `null`; `addSpend(codeKey, usd)`), `supabaseBudgetLedger()` over `anonClient().rpc`, `memoryBudgetLedger()` for tests, and a pure `budgetVerdict` (allowed, exhausted, inactive) with unit tests. `scripts/check-rls.ts` gains a group: anon cannot select, insert, update or delete `access_codes`; both functions run for anon; an unknown key reads as no row and adds nothing; a negative amount is refused; the row it creates through the service role is cleaned up. The decision: the table, why no label, why the per-session cap is dropped | Claude (Opus) | `pnpm db:check-rls` passes on the local stack with the new group; `database.types.ts` regenerated and committed; `pnpm test`, `pnpm lint`, `pnpm build` pass | `[DONE]` 2026-11-26: `db:check-rls` 35/35 (15 in the new group), 506 tests, D67 |
| 2e.2 | Codes and their script. New `src/lib/access-code.ts`, Web Crypto only so it runs in the proxy: `generateAccessCode()`, `normalizeAccessCode()` (trim, upper-case, drop dashes and spaces), `accessCodeKey()` (SHA-256, first 32 hex), `isAccessCodeKey()`, with unit tests. New `scripts/access-codes.ts` on `serviceClient()` and three commands in `package.json`: `pnpm codes:add --cap <usd> [--count <n>]` prints each new code once beside the first 8 characters of its key and stores only the key; `pnpm codes:list` prints key prefix, cap, total, disabled and created; `pnpm codes:set <key-prefix> [--cap <usd>] [--disable\|--enable]`. `--cap` is required: no default cap is written into code | Claude (Opus) | On the local stack `codes:add --cap 1 --count 2` prints two codes, `codes:list` shows two rows at $0, `codes:set` changes a cap and disables a code; a code typed in lower case with spaces derives the same key; tests, lint and build pass | `[DONE]` 2026-11-26: the three commands run on the local stack, 516 tests |
| 2e.3 | The gate. `passcode.ts`: `SESSION_VERSION` becomes `v2`, the token carries a scope (a code key, or a fixed marker for the operator passcode), and `verifySession` becomes `readSession`, returning the session (`{ codeKey: string \| null }`) or `null`; every caller and test is renamed with it. `proxy.ts` uses it and is otherwise unchanged. `/api/enter`: the operator passcode is compared first, in constant time, when `APP_PASSCODE` is set (it no longer has to be); otherwise the code is normalised, its key derived and `BudgetLedger.read` asked; an unknown or disabled code gets today's 401; an unreachable ledger gets a 503 with a plain sentence; the form field is renamed from `passcode` to `code`. `src/app/enter/page.tsx` asks for "your access code". The decision: codes hashed with no server secret, the v2 cookie, the unmetered operator passcode | Claude (Opus) | `passcode.test.ts` and the enter route's tests cover: a v1 cookie is refused, a v2 cookie round-trips its key, a tampered key fails the HMAC, a known code enters, a disabled or unknown code is refused, a capped-out code still enters, the operator passcode enters with no key; tests, lint and build pass | `[DONE]` 2026-11-26: 530 tests, D68; the proxy's API 401 now reads "Access code required." |
| 2e.4 | Metering in `llm.ts`. `CallRequest` gains an optional `codeKey`; `CreateLlmOptions` gains `budget?: BudgetLedger`, defaulting to `supabaseBudgetLedger()`. In `runCall`, after the session-id and tool checks and before any request: with a key, read the budget and throw a new `LlmBudgetError` whose `reason` is `exhausted`, `inactive` or `unavailable`. In `recordOnce`: with a key, add `costUsd` through the ledger, tracked in the same pending set as the usage row so `usageWritesSettled` waits for it; a failure is a `console.warn` with the error code. No key: neither happens. The decision: the check per logical call, failing closed, the overshoot bound | Claude (Opus) | `llm.test.ts` with the memory ledger: a call under the cap runs and the total rises by its `costUsd`; a call at the cap makes no API request; an aborted call is still charged; an unreadable ledger refuses; a keyless call never touches the ledger; `usageWritesSettled` resolves only after the charge; tests, lint and build pass | `[DONE]` 2026-11-26: 548 tests, D69; a hung budget read is bounded by `BUDGET_READ_TIMEOUT_MS` (5s) and refuses as `unavailable` |
| 2e.5 | The turn. `turn.ts`: `withSignal` becomes `withCallContext` (signal and key), `runTurn` takes the key, and `turnErrorMessage` gains one sentence per `LlmBudgetError` reason, each saying that what the person has is still in their browser. `/api/turn` reads the session from the cookie with `readSession` (read the Next 16 docs for cookies in a route handler first), answers 401 without one, and passes the key on. Then one run on the local stack with the real ledger: a code capped at $0.01, `/api/enter` and two `cards` turns by `curl`, about $0.05 | Claude (Opus) | `turn.test.ts` and `route.test.ts` cover the key reaching every step's calls and the three sentences; in the local run the first turn completes, `codes:list` shows a total above the cap, and the second turn returns the budget sentence without a model call; tests, lint and build pass | `[DONE]` 2026-11-26: 571 tests. Local run: a `cards` turn completed ($0.0418), `codes:list` showed $0.080389 against the $0.01 cap, the next turn was refused in 0.016s with the budget sentence and no new `llm_usage` row. With the cap at $0.01 from the start the first turn was refused between its two calls, so the cap was raised for that turn and set back (verification log) |
| 2e.6 | Docs. CLAUDE.md: the data rule in its new wording everywhere it is stated, the commands table (`codes:*`), the environment table (`APP_PASSCODE` optional, operator only), "Passcode gate" (codes, the v2 token, `readSession`), "Supabase" (the fourth table, the fourth service-role script, the two functions), "LLM calls" (`codeKey`, `LlmBudgetError`, the ledger). `docs/technical-plan.md`: §1 "Access" and "Cost telemetry", the §3 module map (`budget.ts`, `access-code.ts`, `scripts/access-codes.ts`), a note on D4 and D5 pointing at the new decisions. `docs/data-flow.html`: the new store, the read before each call and the write after it. `docs/deploy.md`: issuing codes, reading totals, raising a cap, disabling a code, what the operator passcode is for. `docs/backlog.md` §5: the spend-control item, with showing cost in the UI left open. `.env.example` | Claude (Opus) | `grep -rn "only server-side write" CLAUDE.md docs src` returns nothing stale; every command in the docs runs as written on the local stack; tests, lint and build pass | `[DONE]` 2026-11-26: the grep returns nothing; `codes:add`, `codes:list`, `codes:set` and `db:check-rls` (35/35) ran as written on the local stack; 571 tests, lint and build pass. Also dated notes on D8, and README.md |
| G2e.1 | `/code-review` and `/security-review` (the phase touches auth, input handling and Supabase); PR for `phase-2e` | **`YOU`** open a fresh session; Claude (Opus) reviews and fixes | Findings fixed and committed on `phase-2e` | `[DONE]` 2026-11-27: PR #8 open; `/code-review` finding 1 fixed (D70), then 2e.8 (D71); `/security-review` run after 2e.8, no notable issues found |
| 2e.8 | Meter everything: no operator passcode, and the scripts need a code (decided at G2e.1 after the code review; supersedes D68's operator passcode and D70). **Gate:** `/api/enter` accepts only a known, not-disabled access code; it reads neither `OPERATOR_PASSCODE` nor `APP_PASSCODE`. `passcode.ts` loses `OPERATOR_SCOPE` and `isValidPasscode`; `Session` becomes `{ codeKey: string }`, `signSession` requires a key, and `readSession` refuses the `operator` scope (no `SESSION_VERSION` bump: production only ever had v1 cookies, and local operator cookies are refused by the scope check). `/api/turn`, `turn.ts` (`CallContext`), `proxy.ts` and `llm.ts` comments follow, with no null-key branch left. **Calls:** `llm.ts` refuses any call without a `codeKey` with `LlmBudgetError` reason `inactive`, before any request, so no call anywhere is unmetered; tests pass a key to a memory ledger instead of calling keyless. **Scripts:** `try:cards`, `try:discover` (both modes), `try:explore`, `try:queries` and `smoke:llm` read `ACCESS_CODE` (server-only, scripts only) from the environment through one new helper, `scripts/script-access-code.ts`: normalise, shape-check, derive the key, and exit non-zero with a plain sentence when it is missing or malformed; the key reaches every call through `withCallContext`, and the step modules stay unaware of it. The code, its key, cap and total are never printed. `smoke:llm` also reads the code's total back and fails unless it rose. Every script now needs the local Supabase stack. **Local setup:** `.env.example` drops `OPERATOR_PASSCODE` and gains `ACCESS_CODE`; issue one local code with `pnpm codes:add --cap 5` (the same cap as everyone, raised for agents only by a later decision) and put it in `.env.local` in place of `OPERATOR_PASSCODE`; the same code is what you and agents type at `/enter`. **Docs, same commit:** D71 in the technical plan (with dated notes on D5, D68 and D70 and the §1 "Access" row); CLAUDE.md (environment table, commands table: which scripts need the stack and `ACCESS_CODE`, the Playwright flow, the gate section, the LLM calls section's keyless-call wording); `.claude/skills/ux-review/SKILL.md`; README's local run; `docs/deploy.md` (operator sections removed, Vercel table, rotating access); `docs/data-flow.html`; this file's G2e.2 row. Live calls: one `pnpm smoke:llm`, about $0.01 | Claude (Opus) | `grep -rn "OPERATOR_PASSCODE\|OPERATOR_SCOPE\|isValidPasscode" src scripts` finds nothing; `route.test.ts`: a value in `APP_PASSCODE` or `OPERATOR_PASSCODE` does not enter; `passcode.test.ts`: an `operator` cookie is refused and `signSession` throws without a key; `llm.test.ts`: a keyless call makes no API request and throws `LlmBudgetError` `inactive`; each `try:*` script exits non-zero with `ACCESS_CODE` unset; `pnpm smoke:llm` passes with the local code and `codes:list` shows its total risen; tests, lint and build pass | `[DONE]` |
| 2e.7 | Production, before the merge. `supabase db push` of the one new migration, then `pnpm db:check-rls` against production with the service key from your shell, never from the repo. The migration only adds, so the deployed app keeps working | Claude (Opus), in a session where your CLI is linked to the production project | The migration is applied and `db:check-rls` passes against production | `[DONE]` 2026-11-27: only `20261126090000_access_codes.sql` pushed; `check-rls.ts` 35/35 against production with the real secret key, run from your shell (verification log) |
| G2e.2 | Merge and issue codes. Merge the PR. In your own terminal, never in a Claude session: `pnpm codes:add --cap 5 --count <n>` against production, and keep the list of who has which code outside the repo. Delete `APP_PASSCODE` and, if set, `OPERATOR_PASSCODE` from Vercel (neither is read, 2e.8, D71); do not set `ACCESS_CODE` there (scripts only). Issue yourself a production code the same way, `--cap 5`: there is no operator passcode. Then one check on the production URL with a code capped at $0.50: run loops until it is refused | **`YOU`** | A turn is refused with the budget sentence, your profile is still there, `codes:list` shows the total just over $0.50, and a wrong code is refused at `/enter` | `[TODO]` |

Order: 2e.1 to 2e.6 in sequence on `phase-2e`, one commit each, no
worktrees: each step builds on the one before (2e.2 on the table, 2e.3 on
both, 2e.5 on 2e.3 and 2e.4). The kickoff session stops at G2e.1. 2e.8
runs between G2e.1's `/code-review` and its `/security-review`, so the
security review covers it. 2e.7 runs after the review fixes and before the
merge. Live calls: 2e.5 only, about
$0.05. Deploying this signs everyone out once, because the cookie version
changes; people come back in with their new code.

Not in 2e, by decision: showing a person their remaining budget or the
session's cost (`docs/backlog.md` §5); caps that reset by month; a cheaper
model or effort once a code is near its cap; a web page for issuing codes
(the script is the only writer); rate limiting on `/api/enter` (an 80-bit
code makes guessing pointless); any change to `llm_usage`.

### Phase 2f — Evaluation foundation `[TO SPEC]`

Agreed in outline 2026-11-25; the rows are the proposed shape and are
filled in with you in a spec session after the demo. **In plain terms:**
build the measuring instrument. A runner that puts any step through many
fictional resumes and keeps everything it saw, a Python toolkit that scores
the results, a check that the automatic grader agrees with you, and, in
production, a record of how every model call ended without a word of its
content.

**Two kinds of logging, kept apart.**

- **Production: outcomes, never content.** The existing `llm_usage` row
  gains how the call ended: an outcome from a closed vocabulary, the HTTP
  status when the API answered, the error class when it did not, the retry
  count and Anthropic's request id. A failed call writes a row with zero
  tokens. The table's rule stands: no prompt, completion, resume, chat text
  or user identifier, ever, enforced by CHECK constraints on the new columns
  too. Debugging a user's report runs their exported profile through the
  runner locally; production holds nothing to replay.
- **Evaluation: record and replay, dev only.** The runner stores every
  request and raw response under `evals/runs/`, gitignored, for synthetic
  profiles and for `userdata/` locally. Scoring re-reads a run instead of
  paying for the system again. The recording hook is injected into
  `llm.ts`, so the recorded call is the real code path; nothing in a route
  can switch it on.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2f.1 | Call outcomes in production. `llm_usage` gains `outcome` (`ok`, `timeout`, `cancelled`, `refusal`, `truncated`, `pause_limit`, `output_invalid`, `api_error`; CHECK), `http_status` (smallint, null when no response), `error_code` (closed vocabulary of the SDK error class names and the `Llm*Error` names; CHECK), `retries` (smallint), `request_id` (Anthropic's `request-id` header, 1–80 chars; it identifies the API request, not a person). `llm.ts` writes one row per logical call whether it succeeded or not; `USAGE_ROW_KEYS` and its guard test updated; the route's console line carries outcome, status and request id and still never the message. New migration, `db:types`, `db:check-rls`. Decision appended: outcome and status codes are not content | Claude (Opus) | A forced timeout, a refusal fixture and a 429 from a stubbed client each write a row with the right outcome and zero tokens; `smoke:llm` reads back `outcome = ok`; tests, lint, build pass | `[TO SPEC]` |
| 2f.2 | Runner with record and replay. `evals/runner/` (TypeScript): `pnpm eval:run --step <name> --arm memory or catalogue --profiles <dir> --out evals/runs/<id>` runs one step over every profile in the directory through the real lib functions and `llm.ts`, with a `recorder` injected through `createLlm` that keeps per call the system prompt hash, the messages, the raw response text, usage, cost, duration, outcome, git sha and the model table, as JSONL; `--replay <run>` re-emits a stored run without calling the API. End-to-end mode chains the steps and freezes the output of each stage as the input of the next. `evals/runs/` gitignored; a committed summary per run holds counts and cost only | Claude (Opus) | A run over the fixtures produces JSONL that a schema test accepts; replay reproduces the profiles byte for byte; no route imports anything under `evals/` | `[TO SPEC]` |
| 2f.3 | Synthetic corpus. 30–40 fictional resumes across the function vocabulary and both geographies, generated by Claude as invented people (no real individual, D6), reviewed by you for plausibility, frozen per stage under `evals/profiles/`: the resume text, the cards profile, the discovered profile. Real resumes stay in `userdata/`, run locally, never committed | Claude (Opus) generates; **`YOU`** review | Corpus committed with a manifest (function, geography, seniority, notes); every profile passes the try-script checks | `[TO SPEC]` |
| 2f.4 | Python evaluation package. `evals/python/` managed with `uv`: a JSONL schema check, the structural checks per step ported from the try scripts (card completeness, level-free titles, one search per selected role, the 2b.19 search-specificity check), a rubric judge per step and an end-to-end judge calling Claude through the Python SDK with no tools (a dev-only path like D59; its own decision), aggregation and a report per run. `evals/CLAUDE.md` holds the conventions | Claude (Fable) writes the rubrics; Claude (Opus) the package | `uv run eval score <run>` prints a per-step table and writes the report; the judge never sees the judged step's prompt text | `[TO SPEC]` |
| 2f.5 | Judge calibration. You label a sample of discovery and search outputs with the rubric; agreement between judge and labels is measured; the rubric is revised until agreement clears the threshold set in the spec | **`YOU`** label; Claude (Fable) revises | Agreement figure recorded in `docs/eval-spec.md` | `[TO SPEC]` |
| 2f.6 | Batch mode in `llm.ts` for the runner (Message Batches, half price, no streaming), reachable only from the runner | Claude (Opus) | A corpus run completes through batches at the logged cost | `[TO SPEC]` |
| 2f.7 | Baseline run: the memory arm over the corpus, step level and end to end, scored; numbers and cost in `docs/technical-plan.md` §6 | Claude (Opus) | The baseline table is the first entry in `docs/eval-spec.md` results | `[TO SPEC]` |
| 2f.8 | Golden resumes in `pnpm test`. A fixed set of 5–8 fictional resumes from the 2f.3 corpus, each committed with its expected outputs (areas of expertise per card, fields, roles) and its recorded model responses from a 2f.2 run. A vitest suite replays the recordings through the real lib code (`cards.ts` verbatim matching, the discover validator, `profile.ts`), with no API call, and asserts each resume still produces its expected outputs, so a code change that breaks them fails `pnpm test`. Re-recording is an explicit command whose diff you review; a prompt change is judged by the eval, not by this suite. Widens the "unit tests cover pure logic only" rule in CLAUDE.md to replayed recordings; decision appended. Shares expected outputs with 2j.1 rather than writing a second set | Claude (Opus); **`YOU`** review the expected outputs | `pnpm test` runs the golden suite offline in under 10s; a deliberate break in `verbatimSlice` or the discover validator fails it | `[TO SPEC]` |
| G2f | Review the baseline and the spec | **`YOU`** | Spec and thresholds approved | `[TO SPEC]` |

### Phase 2g — Arm comparison `[TO SPEC]`

After 2f and 2c. **In plain terms:** the experiment. The same resumes go
through each version of the app, model alone, model with the researched
catalogue, model with the catalogue plus occupation codes, and through a
plain frontier assistant with web search as the PRD asks; the scores decide
which data layer and prompts the app ships, and the eval then drives prompt
changes.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2g.1 | Arms beyond memory: `catalogue` from `data/*.yaml` (the 2c.8 output), `catalogue+codes` if 2c.7 adds occupation codes, and the plain-assistant arm from the old 3.2 recorded in the same JSONL shape | Claude (Opus) | Every arm runs over the corpus through the runner | `[TO SPEC]` |
| 2g.2 | Comparison: step level for discovery, end to end for the loop, pairwise judging between arms on the same profile, cost and latency per arm | Claude (Opus) runs; Claude (Fable) writes the analysis | Report in `docs/eval-spec.md` results | `[TO SPEC]` |
| 2g.3 | Prompt hill-climbing on the eval for the arm that ships, with a held-out split | Claude (Fable) | Scores on the held-out split recorded | `[TO SPEC]` |
| G2g | Decide the data layer and prompts the app ships; record the decision in `docs/decisions.md` | **`YOU`** | Decision recorded | `[TO SPEC]` |

### Phase 2h — Roles as occupations `[IN PROGRESS]`

Decided 2026-11-27 after reading generated roles. **In plain terms:** a
role stops being a job title and becomes an occupation. "Data Scientist"
and "Data Science Manager" are one role, "Data science". The field it sits
under is the industry, so a role reads as occupation and industry: data
science in carbon finance. Whether someone manages people or does the work
themselves is not something the Roles screen asks; the person decides that
when they read the postings.

**What changes and what does not.**

- **A role's title is the occupation alone**, written as the name of the
  work in sentence case: "Data science", "Product management", "Policy
  analysis", "Wind turbine service". Someone who manages people doing an
  occupation is in that occupation: "Data Scientist", "Data Science
  Manager" and "Head of Data Science" are all "Data science". Where
  managing is the work itself, the occupation is named for it: "Product
  Manager" is "Product management", "Project Manager" is "Project
  management". No level word (D48 stands) and no focus after a comma or in
  brackets.
- **The industry stays the field and is not written into the title.** The
  Roles screen already lists roles under their field's heading, and the
  Searches cards and the profile drawer already show the field's name
  beside the role, so no component changes. `profile.md`'s format does not
  change: a role's title is still one string.
- **The same occupation may sit under more than one field.** A role is the
  pair, so the discovery prompt's "Do not repeat the same role across
  fields" goes.
- **One to three roles per field, down from two to four.** With the two
  tracks merged, a floor of two invites padding.
- **A search covers both tracks.** It is built from the titles employers
  post for the occupation, practitioner and people-manager alike:
  `("data scientist" OR "data science manager" OR …) AND (field terms)`.
- **Stored profiles are not migrated.** A role stored under a job title
  does not match the occupation that replaces it (roles are matched by
  title within a field), so the next "Find climate roles" run lists the
  occupation as a new, unticked role and marks the old one dropped (D58).
  Until then an old-title role can still be ticked and searched, so the
  search prompt has to read both forms.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2h.1 | Discovery writes occupations. `discover.ts`: both system prompts (memory and catalogue, so the two evaluation arms name roles the same way; a catalogue role keeps its `ref` and takes the occupation as its title) and both role schemas' `title` description ask for the occupation by the rules above; "Do not repeat the same role across fields" becomes "the same occupation may sit under more than one field, each with its own why"; "2-4 per field" becomes "1-3". Level stripping, the rank drop and the per-field dedupe in `validateOutput` stay as they are. One new pure helper, unit-tested, reports a title that still ends in "Manager"; `validateOutput` leaves such a role in place, because code cannot repair it ("Product Manager" and "Data Science Manager" resolve differently), and `pnpm try:discover` exits non-zero on one. A unit test pins what happens to a ticked old-title role when a run returns its occupation instead. **Same commit:** D72 in the technical plan (or the next free number) with a dated note on D48; a principle in `docs/design-language.md` (a role label is an occupation in sentence case; the industry comes from the field); the discovery box in `docs/data-flow.html`; the `try:discover` row in CLAUDE.md; the role example in `profile.ts`'s header comment. Live calls: about eight `discover` runs at $0.23 each | Claude (Fable) | `pnpm try:discover` passes on the three fixture profiles (`data-scientist.md`, `videographer.md`, `web-designer.md`) and on a copy of the data-scientist profile rewritten in the scratchpad so its cards describe leading a team (fictional, never committed): no title ends in "Manager" or carries a level word, and the team-lead profile gets "Data science", not a people-manager title; tests, lint and build pass | `[DONE]` |
| 2h.2 | Searches from an occupation. `queries.ts`: step 1 of the build order (the title group) starts from the occupation and writes two to four job titles employers post for it, joined with OR, including the people-manager title where the occupation has one; a role still stored as a job title, with or without a focus after a comma, is read as its occupation. `NO_LEVEL_WORDS` is unchanged: "manager" is not a level word, so "data science manager" is already allowed in a query. The made-up example shape is updated to match. **Same commit:** D73 in the technical plan (or the next free number): a search covers both tracks; the searches box in `docs/data-flow.html` if it describes the title group. Live calls: about five `queries` runs at $0.04 each | Claude (Fable) | `pnpm try:queries --tick` passes on two of 2h.1's output profiles with two roles ticked in each, with no level-word warning, and every title group holds at least two titles, a people-manager title among them where the occupation has one (the worker quotes the four searches in its report); one run on the old-title fixture `src/lib/__fixtures__/queries/engineer.md` still passes; tests, lint and build pass | `[DONE]` |
| G2h.1 | Try it on your own resume in the browser: "Find climate roles", read the list, tick three roles, write the searches and open two on LinkedIn | **`YOU`** | You confirm the roles read as occupations and the searches return practitioner and manager postings, or you list what reads wrong | `[DONE]` 2026-11-27: full flow run, results as expected |
| G2h.2 | `/code-review`; PR for `phase-2h`. No `/security-review`: the phase touches no auth, input handling or Supabase | **`YOU`** open a fresh session; Claude (Opus) reviews and fixes; the merge is yours | Findings fixed and committed on `phase-2h`; PR merged | `[IN PROGRESS]` 2026-11-27: review done, fixes committed (D74), PR open; the merge is yours |

Order: 2h.1 then 2h.2 on `phase-2h`, one commit each, no worktrees; 2h.2's
check reads 2h.1's output. The branch is cut from `main` after the
`phase-2e` merge: 2e.8 changed the same `try:*` scripts, and they need
`ACCESS_CODE`. Live calls come to about $2, charged to your local code
(`discover` $0.23 and `queries` $0.04 a run, measured 2026-11-26). 2h has
to merge before 2f.3 freezes the discovered profiles, and 2f.4's
"level-free titles" check gains the ends-in-"Manager" check when that
phase is specced.

Not in 2h, by decision: rewriting the titles in stored profiles; a choice
between managing and practising, or any seniority choice, on the Roles
screen ("Seniority as a choice" stays in `docs/backlog.md`); the titles in
`data/example_roles.yaml`, which stay job titles because they describe
role profiles; any change to `profile.md`'s format or to a component.

### Phase 2i — Dev and prod environments `[IN PROGRESS]`

Decided 2026-11-30 (D75). **In plain terms:** fellows use what `main`
serves, so changes get a place to be tried first. A long-lived `dev`
branch has its own URL, its own database and its own secrets. Phase
branches merge into `dev`; a release is a PR from `dev` into `main`.
Dev is for the operator alone, behind Vercel's login
(decisions.md 2026-12-03-default-3).

Nothing in this phase changes what the production domain serves until
G2i.2, so everything before it is safe to do before the demo on
2026-12-01. Merge G2i.2 after the demo.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2i.1 | Cut `dev` from `main` and push it; cut `phase-2i` from `dev`. Commit this plan, D75, and the session types (D76, AGENTS.md) as the phase's first commit | Claude (orchestrator) | Both branches are on the remote | `[DONE]` |
| 2i.2 | Create the Supabase dev project (a new project, separate from production) and hand Claude its URL and publishable key; keep the secret key in your own shell | **`YOU`** | The dev project exists | `[DONE]` |
| 2i.3 | Push `supabase/migrations/` to the dev project and run the RLS check against it, the way `docs/deploy.md` does for production (the secret key read from your shell, never echoed). Note whether the plan pauses idle projects | Claude (Opus) guides; **`YOU`** run the commands that need the secret key | `db:check-rls` passes against dev | `[DONE]` |
| 2i.4 | The test-version marker: `APP_ENV=dev` makes the gate and the nav say this is the test version; unset shows nothing. The decision of what to show is a pure function in `src/lib/screens.ts` with unit tests; wording follows `docs/design-language.md`, which gains the principle in the same commit. `.env.example` and CLAUDE.md's variable table list `APP_ENV` | Claude (Opus) | `pnpm test`, `pnpm lint` and `pnpm build` pass; with `APP_ENV=dev` set locally the marker shows, and without it nothing does | `[DONE]` |
| 2i.5 | Docs for the new flow: a "Dev and prod" section in `docs/deploy.md` (what is where, how a release runs, migrations to dev first, issuing dev codes, the fallback); AGENTS.md (phase branches and worktrees are cut from `dev`, PRs use `--base dev`, a release is a `dev` → `main` PR with a merge commit, the hotfix path); CLAUDE.md where it names `main` or production | Claude (Opus) | A reader of AGENTS.md alone would open the next phase's PR against `dev` | `[DONE]` |
| 2i.6 | Vercel, in the dashboard. Environment variables, Preview environment: the dev Supabase URL and publishable key, a new `PASSCODE_COOKIE_SECRET`, `APP_ENV=dev`, and production's `ANTHROPIC_API_KEY` extended to Preview (decisions.md 2026-12-03-default-2); no other production value in Preview. Domains: assign the dev domain to the `dev` branch. Deployment Protection: unchanged, Vercel Authentication on, no exception (decisions.md 2026-12-03-default-3) | **`YOU`**, with Claude giving the clicks one screen at a time | The dev domain serves the `dev` branch | `[DONE]` |
| 2i.7 | Issue dev access codes in your own terminal, against the dev project (`codes:add` prints the database host first; check it is dev) | **`YOU`** | You hold one dev code | `[DONE]` |
| G2i.1 | PR `phase-2i` → `dev`, merged. Then: without a Vercel login the dev URL asks for one; logged in to Vercel, it opens the gate with the marker; a dev code enters; a production code is refused; one "Find climate roles" run works and adds a row to dev's `llm_usage`, not production's; a PR preview URL still asks for a Vercel login | **`YOU`** merge and try it in your browser; Claude (Opus) checks with `curl` that the dev domain and a PR preview both answer with Vercel's login redirect | All six hold | `[DONE]` |
| G2i.2 | `/code-review` on the phase. No `/security-review`: the phase changes no auth, input handling or Supabase code. Then the first release: PR `dev` → `main`, merge commit | **`YOU`** open a fresh session for the review; Claude (Opus) reviews and fixes; the merge is yours, after the demo. Review passed 2026-12-03, nothing to fix; release PR open | Production shows no marker and a production code still enters | `[TODO]` |

Order: 2i.1 first. 2i.2 and 2i.3 (yours, in the dashboard and your
terminal) run alongside 2i.4 and 2i.5 (Claude's, on `phase-2i`, one commit
each, no worktrees: 2i.5 documents what 2i.4 added). 2i.6 needs 2i.2's
values; 2i.7 needs 2i.3. No live model call is needed before G2i.1, whose
one run costs about $0.30 on a dev code.

Not in 2i, by decision: branch protection rules on GitHub; a CI pipeline;
copying production's codes, totals or usage rows into dev; any way to move
a profile between the two sites; a third environment.

### Phase 2j — Agent browser runs in the cloud `[TODO: after Phase 2c]`

Agreed 2026-12-03. **In plain terms:** Claude drives the isolated
Playwright browser against the hosted dev site from a Claude Code cloud
session (claude.ai/code), so a UX review of a release runs on a fresh
cloud machine instead of your laptop. Scheduled after Phase 2c: once the
O*NET-based data is in, it is clear what results a test resume should
produce, so the test data and its expected outputs are written then.
Until then you run `/ux-review` locally by hand.

**Dev only.** Production gets no agent runs: the agent types the access
code into its transcript, and every production call adds a row to the
testers' `llm_usage`. A deterministic smoke test after each deploy
(GitHub Actions, no model calls) was discussed on 2026-12-03 and is not
in this phase.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2j.1 | Test data: fictional resumes (no real individual, D6), each with the outputs it should produce (areas of expertise, fields, roles), written against the reference data from 2c. Committed, so a cloud clone has them; real resumes in `userdata/` never leave your machine. If 2f.3's corpus exists by then, extend it under `evals/profiles/` rather than build a second one | Claude (Fable) drafts; **`YOU`** review the expected outputs | Resumes and expected outputs committed; each resume passes `try:cards` | `[TODO]` |
| 2j.2 | Playwright MCP in a committed `.mcp.json` (project scope; cloud sessions load it, local `claude mcp add` registrations do not carry over): `--isolated --headless`, allowed origins `http://localhost:3000` and `https://climate-job-search-dev.vercel.app`, and `--executable-path` to the cloud machine's preinstalled Chrome if it is not found by itself. CLAUDE.md "Looking at the UI" updated | Claude (Opus) | Locally, the browser still opens only those two origins | `[TODO]` |
| 2j.3 | The cloud environment, in claude.ai: personal, not shared (its variables are readable by everyone who uses it); network access Limited, with the dev domain under Allowed domains; a dev access code (`codes:add --cap 5` against dev) as an environment variable. Dev stays behind Vercel Authentication (decisions.md 2026-12-03-default-3), so this step also decides how the cloud browser gets past it (candidate: Vercel's Protection Bypass for Automation), recorded as a decision | **`YOU`**, with Claude giving the clicks one screen at a time | A cloud session reaches the dev gate and a dev code enters | `[TODO]` |
| 2j.4 | `/ux-review` gains a dev-URL mode: runs against the dev domain with the 2j.1 test data instead of a `userdata/` resume, and compares what each screen shows with the expected outputs. Report only, as now | Claude (Opus) | One cloud run writes `docs/ux-review-<date>.md` | `[TODO]` |
| G2j | Run `/ux-review` against dev from a cloud session and review the report | **`YOU`** | Report reviewed; the run cost recorded here | `[TODO]` |

### Phase 2k — Straight to climate roles `[IN PROGRESS]`

From a UX consultation and the first testers, agreed 2026-12-17. **In plain
terms:** a person pastes a resume, picks climate areas and goes straight to
climate roles; checking what was read is optional, and shows their own words.
Decisions: 2026-12-17-default-1 to -6. One session, one branch, no
front-end / backend split, at the user's request.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2k.1 | Format and flow. Cards hold verbatim resume lines and inferred skills, no STAR; no notes box; nothing inferred about what the person wants (`elicit` deleted); a removed skill reaches no prompt; `SESSION_VERSION` 2. Resume page: areas and two buttons, main one reads and finds roles in one run. "Highlights" becomes "Skills & experience". Hover, focus, contrast, touch and phone layout. Docs: `user-experience.md`, design-language 8 and 15–19 | Claude (Fable), tests by Claude (Opus) | `pnpm test`, `pnpm lint`, `pnpm build` pass; `try:cards` and `try:discover` pass on the fixture resumes | `[DONE]` |
| G2k.1 | Try it on your own resume on this machine; `/code-review` in a fresh session; merge the PR into `dev`; then open the dev site on your phone | **`YOU`**; Claude (Opus) reviews and fixes | Merged | `[TODO]` |

### Phase 2l — A UX research agent `[TO SPEC: with you]`

Asked for by the user on 2026-12-17. **In plain terms:** as the alpha grows,
an agent helps run user research: prepares sessions, gathers what people say
and do, and turns it into findings that `docs/user-experience.md` can use.
It starts with a working session with the user; nothing is built before it.

To settle in that session: what it does and does not do (draft interview
guides, summarise notes, spot patterns, propose changes); what it reads, and
how testers consent, given that no user data is kept server-side; how it
asks for what worked as well as what did not; how many people make a
finding; where findings live.

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 2l.1 | Working session: answer the questions above | **`YOU`** with Claude (Fable) | This phase has steps | `[TODO]` |

### Phase 3 — Evaluation and pilot readiness `[TODO]`

| Step | What | Who | Done when | Status |
|---|---|---|---|---|
| 3.1 | `evals/`: four synthetic profiles, structural checks, an LLM-judge rubric (grounded, sources real, non-generic, titles level-free, one search per role). The feedback-loop eval and the "revision responsive" criterion return with the feedback milestone (`docs/backlog.md` §4). The result decides whether discovery needs a larger catalogue or bounded search (D44) | Claude (Fable) | `pnpm eval` prints a scored table and cost per run | `[TODO]` |
| 3.2 | Baseline arm: the same profiles given to plain Opus 5.5 (the app's model) with web search, transcripts saved side by side | Claude (Opus) | Transcripts under `evals/baseline/` | `[TODO]` |
| 3.3 | Deploy: Vercel production, Supabase production seeded, env vars, passcode, feedback form link (the spend cap moved to Phase 2e, per access code) | **`YOU`** create and link the Vercel and Supabase projects, set the secrets and choose the passcode; Claude (Opus) does the rest | Production URL works from a clean browser | `[TODO]` |
| 3.4 | Pilot kit: in-app intro (what it does, what stays in your browser, how to export), feedback template, known limitations | Claude (Opus) drafts; **`YOU`** review | You approve the intro, template and limitations | `[TODO]` |
| G3.1 | `/code-review` and `/security-review` (3.3 touches auth and Supabase) | **`YOU`** open a fresh session; Claude (Opus) reviews and fixes | Findings fixed and committed | `[TODO]` |
| G3.2 | Invite the fellows | **`YOU`** | Invitations sent with the URL and passcode | `[TODO]` |

Decided 2026-11-25: 3.1 and 3.2 are replaced by Phases 2f and 2g above.
The rows below are kept until that spec lands and will shrink to the pilot
work (3.3's remainder, 3.4, the gates).

Phase 3 runs after Gate 2b so the pilot uses the new UI. 3.1, 3.2 and 3.3
can run in parallel; 3.4 after them. 3.1 can use a multi-agent workflow
only if you opt in ("use a workflow for step 3.1"); otherwise it runs as
ordinary workers.

## Backlog

The backlog lives in [docs/backlog.md](docs/backlog.md): unordered, unsized,
uncommitted. Promote an item into a phase above (and record the design
decision in the technical plan) before building it.
