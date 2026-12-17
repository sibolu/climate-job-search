# Technical plan — Climate Career Exploration Tool

The implementation reference for this repo. [PLAN.md](../PLAN.md) is the
roadmap (phases, status, backlog); [PRD.md](../PRD.md) is the why; this file is
the how. It is written for contributors and for Claude Code workers who need
the detail behind a step, and it is long on purpose — read the section you
need, not the whole file (AGENTS.md's context budget applies).

Contents:

1. [Architecture](#1-architecture)
2. [UI shape](#2-ui-shape)
3. [Repo layout](#3-repo-layout)
4. [Risks specific to this project](#4-risks-specific-to-this-project)
5. [Decisions](#5-decisions) — where the rules in force are stated, and
   the few stated nowhere else. The history (D1–D76, then dated ids) is in
   [decisions.md](decisions.md), which is reference and read rarely.
6. [Verification log](#6-verification-log) — what each gate checked and
   found, so a later change that breaks one of these is a regression, not a
   new opinion.

**Adding a decision.** Append it to [decisions.md](decisions.md) under a
dated id (`2026-12-03-frontend-1`), in the same commit as the change it
describes, and in that commit write the rule it creates where the work
happens: CLAUDE.md, §1–§5 here, or the phase in PLAN.md. Decisions live in
the repo, never in Claude's private memory.

---

## 1. Architecture

Defaults. A decision that changes one edits the row, in the same commit.

| Concern | Choice | Why |
|---|---|---|
| Language | TypeScript, Next.js (App Router), `pnpm` | Vercel is built for Next.js. Evals also in TS so prompts have one home |
| Hosting | Vercel for app and route handlers. Supabase Postgres for the `llm_usage` table, the `access_codes` table (D67) and the reference tables (seeded, not read by the app since D61). Setup in `docs/deploy.md` | Existing subscriptions |
| Access | One generated access code per invited person, each with a dollar cap; `/api/enter` checks it and sets a signed cookie carrying the code's derived key, checked in `src/proxy.ts`. There is no operator passcode: every session, the operator's included, carries a code key, and every model call, the scripts' included, is charged to one. No accounts (D68, D71) | Gates the pilot and caps each person's spend without identifying anyone |
| LLM | Anthropic TS SDK, model per step: `claude-fable-5-2` for `discover`, `claude-opus-5-5` for every other step, `queries` and `revise` included. Adaptive thinking, every call streamed, 3-minute deadline per call, cancelled when the browser disconnects (`maxDuration` 800s) | Effort per call (chat, discovery and queries `medium`, `explore` `high`), set explicitly on every model. See D44, D45, D52, D62 |
| Grounding | In the app, the model's own knowledge only: discovery gets the cards, skills and preferences, no catalogue, no URLs (D61). The reference catalogue is kept as an evaluation arm behind `DiscoverOptions.catalogue`, reached only by `pnpm try:discover --catalogue`. No web tools in any step the UI reaches (D44); `explore.ts` keeps `web_search_20260209` / `web_fetch_20260209` with `blocked_domains` for linkedin.com, indeed.com, climatebase.org | Memory-only is the baseline arm; the app switches to the catalogue only if the evaluation says so (D61); hard constraint still enforced in code |
| Session state | `profile.md` text + chat messages, in `localStorage`. Sent to the route handler on every turn. Export and import in the profile drawer, "Start over" on the Resume page (D55). The resume and notes as typed are kept in `profile.md` under `## Inputs` (D56) | PRD's "single .md the user keeps"; server is stateless |
| Reference data | Supabase tables `climate_fields`, `example_roles`, `example_job_posts`, seeded from `data/*.yaml` in the repo. Publishable key with select-only RLS. Not read by the app since D61; the catalogue arm of the evaluation reads it | The PRD's one allowed collection, reproducible from the repo |
| Cost telemetry | `llm_usage` table: random per-browser session id, model, tokens, cost, duration, step name. No content, no identity, not linked to a code. Separately, `access_codes` keeps one running dollar total and a cap per code: every call made under a code is checked against it before it runs and adds its cost after (D67, D69) | Cost per session and per step, the evidence behind model choices (D46 moved `queries` and `revise` to Sonnet 5.5; D52 moved them back). See D4. The per-code total is what stops spend |
| Resume input | Plain-text paste (textarea). PDF upload deferred | User asked for text; removes a parsing surface |
| Structured steps | `output_config.format` structured outputs for cards, fields, queries | Deterministic shapes for the UI |
| Tests | `vitest`; prompt behaviors covered by evals, not unit tests | Unit tests for parsers and pure logic only |

---

## 2. UI shape

One centred column. The visual spec is still the Claude Design handoff in
`docs/design_handoff_climate_career_exploration/` (D37): colours, type,
spacing and interaction states come from its README. Its layout (assistant
rail, field board, feedback screen) was replaced after the first browser
run (D49, D50, D51). Works from phone width up, light-only. What each page
is for is in [user-experience.md](user-experience.md).

- **Header:** a four-item nav (Resume, Skills & experience, Roles, Searches; no
  numbers, steps not yet reached disabled, every reached step a link back)
  and "Your profile", which opens the drawer. No product mark, no rail, no
  tabs, no composer (D42, D49, D55).
- **Resume:** before a paste, a box for a resume or bio, one optional
  question ("Which areas of climate work interest you?", six area pills
  toggled with no model call; picks rank roles, never filter them: D54), and
  two buttons side by side. "Find climate roles" is the main one: it runs
  `cards` and then `discover` as one wait. "Review my skills first" runs
  `cards` and stops at Skills & experience. The paste is kept in the profile
  first (D56). After, the stored text read-only, the same question and
  buttons, and the app's only "Start over", behind a dialog that offers the
  profile download first (D55).
- **Skills & experience:** an optional stop. "Skills" first: one row of
  tiles, accepted unless removed, each with a single remove control; removed
  skills stay visible, struck, with a control to add them back (D53). Then
  one card per experience: title, the person's own resume lines (three, then
  "Show N more"), its skills, and Edit / Leave out. Then "Find climate
  roles", which needs at least one experience included, and says so when
  there is none.
- **Pending:** the status line, elapsed time and the live log in the main
  column while a turn runs. Real phases, no estimates.
- **Roles:** one group per discovered field, in rank order. The field is a
  heading, not a choice: name; one row with the fit label, the move type
  and a "Based on" disclosure listing each cited experience's title with
  its evidence line; the two-sentence summary; the uncertainty (D57). The
  sector line and the per-field question are not shown. Under it, one
  row per role: checkbox, title, the one-line why with card ids rendered as
  card titles, example companies and source links. No field marks, no rank
  numbers (D50). Under the heading, a link back to Skills & experience, which
  most people skipped. One sticky button, "Write LinkedIn searches" ("… for N
  roles" once any is ticked, with "Tick at least one role first." beside
  it at zero), runs `queries` for every ticked role (D47).
- **Searches:** one card per ticked role: role title, field name, the
  query, "Open on LinkedIn" (a link the person clicks; the app never
  fetches LinkedIn), "Copy", and
  "Change roles" back to the Roles screen. No verdicts and no feedback
  screen (D51). A role ticked after the last write shows a note and the
  write button instead of a card.
- **Errors and parser warnings** render as a banner at the top of the main
  column. The assistant message a turn returns is not shown.
- **Profile drawer:** a read-only summary in plain language (preferences,
  skills and experience titles with removed or excluded ones struck through, selected
  roles, searches). Behind an "Export" disclosure: download `profile.md`,
  download the session JSON, import, and the raw file (D49).

Policy lives in pure, unit-tested modules, and the components in
`src/components/shell/` only render: `screens.ts` decides which screen
shows, nav gating, the Resume page's view and what stops a paste being
read, the interest question's label, note and pressed pills, the "Find climate
roles" gate, log lines, role groups, `citationsToTitles`, the write-searches
label and the search cards;
`profile-summary.ts` decides what the drawer shows; `workspace.ts` holds
the profile edits and the turn inputs.

---

## 3. Repo layout

Each module is owned by the step that created it (PLAN.md step number in
parentheses). Do not create a later step's file early.

```
src/
  lib/
    passcode.ts     # operator-passcode check, v2 session cookie sign/read (0.1; 2e.3, D68)
    access-code.ts  # generate/normalise access codes, derive their key; Web Crypto only (2e.2; D68)
    budget.ts       # BudgetLedger over access_code_budget / access_code_add_spend (2e.1; D67)
    profile.ts      # profile.md schema, parse/serialize — the contract (0.2)
    session.ts      # browser session state + per-turn payload (0.2)
    __fixtures__/   # canonical profile.md fixtures used by the round-trip tests
    llm.ts          # client wrapper, model config, usage logging, web tools (0.3);
                    # per-code budget check before a call, charge after (2e.4; D69)
    supabase.ts     # anonClient() / serviceClient() (0.4)
    database.types.ts  # GENERATED by `pnpm db:types`; do not hand-edit (0.4)
    reference-schema.ts # data/*.yaml shapes + blocked-source rules (0.4)
    reference.ts    # typed reads from the Supabase reference tables (0.4)
    cards.ts        # pasted text → experience cards (1.1)
    climate-areas.ts # the six climate areas and the toggle (D54; 2026-12-17-default-3)
    discover.ts     # fields/roles discovery, no web tools, memory-only in the app (1.4; D44, D61)
    explore.ts      # field drill-down, example posts, LinkedIn guidance; no UI path (2.2; D39)
    queries.ts      # one LinkedIn query per selected role, and revision from feedback (2.3/2b.8; D47)
    boards.ts       # client-safe board labels, alert steps, query extra keys (2.4; D32)
    workspace.ts    # browser-side step policy, profile edits and turn inputs for the UI (2.1/2.4/2b.8)
    screens.ts      # pure screen state for the shell: gates, role groups, search cards (2b.4/2b.11/2b.12)
    profile-summary.ts # readable profile summary for the drawer (2b.11; D49)
    turn-stream.ts  # NDJSON wire codec + sendTurn (2.1)
    turn.ts         # server dispatcher: TurnRequest → TurnResponse; passes the cookie's code key on (2.5; D31; 2e.5)
  components/shell/ # AppShell, Header, ProfileDrawer, ResumeScreen, StartOverDialog,
                    # ClimateInterests, SkillsExperience, Pending, RoleBoard, RoleGroup, Searches, QueryCard
                    # (2b.4/2b.11/2b.12/2b.17); save-file.ts, the browser download
                    # helper the drawer and the Start over dialog share (2b.17; D55)
  app/
    api/turn/       # the one turn endpoint (NDJSON stream; 2.5)
    api/enter/      # access-code (or operator-passcode) check, sets the session cookie (2e.3; D68)
    page.tsx        # the single-page workspace
  proxy.ts          # session-cookie gate (Next 16's name for middleware.ts; D7)
supabase/
  config.toml          # local stack config (supabase init)
  migrations/          # reference tables, llm_usage, blocked-source CHECK, RLS;
                       # access_codes + its two functions (20261126090000_access_codes.sql, 2e.1; D67)
data/                  # climate_fields.yaml, example_roles.yaml, example_job_posts.yaml (1.3)
scripts/
  seed.ts              # data/*.yaml → Supabase (mirror; service role)
  try-cards.ts         # stage 1.1 live check
  try-discover.ts      # stage 1.4 live check (catalogue-only sources)
  try-explore.ts       # stage 2.2 live check (blocked-host assertion)
  try-queries.ts       # stage 2b.8 live check (one LinkedIn query per selected role; optional scripted revise)
  check-rls.ts         # asserts the RLS shape against a live stack
  access-codes.ts      # codes:add / codes:list / codes:set; the only writer of codes (service role; 2e.2)
  smoke-llm.ts         # one live Claude call; proves the usage row lands (0.3) and the code is charged (2e.8)
  script-access-code.ts # ACCESS_CODE -> key for every script call (2e.8, D71)
docs/
  data-flow.html       # API calls and profile.md reads/writes (keep current)
  technical-plan.md    # this file
evals/                 # synthetic profiles, structural checks, LLM-judge rubric, baseline arm (3.1, not started)
```

---

## 4. Risks specific to this project

- **Grounding quality is the hypothesis under test.** Discovery now runs on
  the model's own knowledge alone (D61), with no source for any field; the
  reference catalogue is an evaluation arm. Step 1.4's check counts
  citations, not their quality; the LLM judge in 3.1 is where quality gets
  measured, and it is what decides whether a larger catalogue or bounded
  search comes back. Do not skip 3.1.
- **Terms-of-use compliance is code, not policy.** `blocked_domains` in
  `llm.ts` is the enforcement point; 2.2's acceptance check asserts on the
  usage log. Any new fetch path must go through `llm.ts`.
- **No user data server-side is also code.** Route handlers are stateless;
  the only Supabase write is the anonymous `llm_usage` row. Gate 2's security
  review checks that no request body content is persisted or logged.
- **Browser-only state can be lost.** Clearing site data wipes the session.
  Export is one click and the intro page says so. Acceptable for a pilot.
- **Per-turn payload grows.** Profile plus full chat history is resent each
  turn. Keep the profile as the compressed memory: after each discovery or
  revision turn the assistant updates profile.md and the UI trims chat
  history to the last N turns.
- **Vercel function duration.** Discovery runs about 1–2 minutes without
  web tools. Every model call has a 3-minute deadline (D45), route handlers
  stream and set `maxDuration` to 800s, and a turn makes at most a few
  sequential calls.
- **Builder is a data scientist, app is TypeScript.** Prompts live as plain
  template strings in `src/lib/*.ts`, one per module, so editing a prompt
  never requires touching React.

---

## 5. Decisions

The decision history is in [decisions.md](decisions.md): D1–D76, then
dated entries. It is reference, read rarely. `technical-plan.md D31` in a
code comment, or a bare `D31`, means entry 31 there.

**What is in force is stated where the work happens**, and that is all a
session needs to start:

- **CLAUDE.md:** the hard constraints and the rules each module enforces.
- **§1–§4 above:** architecture, UI shape, repo layout, risks.
- **AGENTS.md:** how sessions and workers run.
- **PLAN.md:** each open phase carries what it needs (Phase 2c: datasets,
  not reports; Phase 2i: the `dev` branch and its own database).
- **The list below:** rules in force that were stated only in a decision.

A new decision puts its rule in one of those places in the same commit
(decisions.md, "Adding a decision").

**Also in force:**

- **`profile.ts` parses in linear time** (D24). `profile.md` is
  user-controlled and re-parsed on every turn, so a pattern that
  backtracks is a denial-of-service hole. No nested quantifier that can
  match the same text two ways; `profile.test.ts` parses a hostile
  document in under 500 ms.
- **One run is in flight at a time** (D34): one turn, or the Resume page's
  two back to back. A reply commits only while its run is still the current
  one; "Start over" and import abort the
  turn first; local profile edits are refused while a turn is running,
  because a turn returns the whole `profile.md`.
- **The latest discovery run is the person's list** (D58). A field or
  role a run does not return is marked `Dropped: yes` and un-ticked, never
  deleted, so ids are not reused and old searches still resolve. Screens
  and query writing leave dropped items out.
- **A role is an occupation, and a search covers both tracks** (D72,
  D73). A role's title is the work alone ("Data science"), with no level,
  no "Manager" and no focus. Its search joins two to four job titles with
  OR: doing the work, managing it where the occupation has that, and a
  common alternate title.
- **Location and work mode are never literal query terms** (D36). The
  person sets the board's own location and remote filters.
- **The blocked-host audit reads every response of a call**, paused
  segments included, because that is where the server tools ran (D35).
- **Dev-only fetch paths are the one exception to "every fetch goes
  through `llm.ts`"** (D59, D60): the research link check and the dataset
  API scripts. No route can reach them and they refuse blocked hosts.
- **A hosted Supabase project needs signups turned off by hand** (D23).
  `supabase/config.toml` does it locally only; a new project is created
  with signups on.

---

## 6. Verification log

What each gate ran and found, in date order. Gates 2b and 3 have not run.

### Phase 1 and Gate 1

**Phase 1 status (2026-09-12).** The first session ran out mid-phase (D28)
leaving 1.1 and 1.2 in orphaned worktrees; the second session salvaged them,
ran 1.3 and 1.4, and committed all four steps on `phase-1`. The worktrees are
removed.

**Gate 1 run (2026-09-12).** `pnpm test` (199), `pnpm lint`, `pnpm typecheck`
and `pnpm build` all pass. `/code-review` at medium over `main...phase-1`
returned four confirmed correctness findings, all in the apply-back paths, all
since fixed with one regression test each: `cards.ts:430` (a draft card rejected by `normalizeDrafts` silently
excludes the user's existing card), `cards.ts:404` (case-sensitive card-id
match duplicates *and* excludes a card when the model returns `c3`),
`discover.ts:443` (dedupe by ref-or-name vs. apply by ref-then-name collapses
two same-named fields and reports a stale id), `discover.ts:385` (refs stored
untrimmed in `extra.Ref` but compared trimmed, so `" CF12 "` fails to match on
a later run). They were profile-corruption bugs, not prompt-quality bugs, and
were fixed before the 2.1/2.4 UI starts writing to the same paths. Validation
now dedupes on the same ref-then-name keys `findExistingField` /
`findExistingRole` match on, so a dedupe key and a match key can no longer
disagree (D30). Still outstanding: the user's own trial run of
`pnpm try:cards` / `pnpm try:discover` on a real resume.

### Phase 2, the 2.5 end-to-end run, and Gate 2

**Phase 2 status (2026-09-12).** 2.1–2.4 ran as four worktree workers (2.1
and 2.4 Opus, 2.2 and 2.3 Fable) and were merged into `phase-2`; 2.5 wired
them into `src/lib/turn.ts` and `POST /api/turn` (D31). Worker live runs:
explore $0.25 / 107s on the videographer fixture with 48 URLs seen and zero
blocked hosts; queries $0.08 / 91s (11 queries, four boards); revise $0.09 /
38s on "bad fit: all roles need PE license" (one query retired, three
narrowed, three added, one field moved to unsure, explanation quoting the
reason). The 2.5 end-to-end run is recorded below the Gate 2 line; the
Vercel preview deploy needs a linked project and is the user's step.

**2.5 end-to-end run (2026-09-12, local `next start`, not a preview URL —
no Vercel CLI or linked project on this machine).** A driver that uses the
browser's own modules (`nextStep`, `buildTurnRequest`, `decodeTurnEvents`,
`applyTurnResponse`, `applyQueryFeedback`) ran the videographer fixture
resume through `POST /api/turn` behind the passcode cookie: cards (22s,
$0.04, 4 cards, 3 of 5 preferences inferred) → two elicitation pill clicks
(0s, no model call) → discover (167s, $0.54, 6 fields, 17 roles) → explore
F1 (102s, $0.27, +4 roles, day-to-day and keywords on the field) → accept
F1 locally → queries (79s, $0.06, 12 queries over four boards) → "bad fit"
feedback on Q1 (33s, $0.08, Q1 marked bad with the reason, 3 queries added,
explanation quoting the reason). ~6.7 minutes and $1.00 for the loop; 14
chat messages; profile.md 29KB with zero parse warnings, no blocked hosts,
and one usage row per call with no content. The server log had nothing but
the startup lines. Every step's `deltas` count matched its heartbeats plus
progress lines, so the stream stayed alive through the 167s discovery.
Seams found and fixed before this run: none in the modules; the only
failures were in the driver's cookie parsing. Not exercised: the React
components in a browser (2.1 and 2.4 had no browser run either) — that is
the user's Gate 2 run.

**Gate 2 security review (2026-09-12).** `/security-review` on Opus over
`main...phase-2` (the 2.1–2.5 diff: the turn route, `turn.ts`, `turn-stream.ts`,
the four React components, `cards`/`elicit`/`discover`/`explore`/`queries`/
`boards`/`workspace`, the four `try-*` scripts, and the config changes)
returned **no HIGH or MEDIUM findings**. What it confirmed, so a later change
that breaks one of these is a regression and not a new opinion:

- **The gate covers the new endpoint.** `PUBLIC_PATHS` in `proxy.ts` is still
  only `/enter` and `/api/enter`, so `/api/turn` gets the `401` JSON body
  unauthenticated (D7). The cookie is `SameSite=Lax` and no state-changing
  `GET` was added, so a cross-site POST carries no cookie.
- **No XSS sink.** No `dangerouslySetInnerHTML` anywhere in `src/components/`
  or `src/app/`; chat text is a React text child, not parsed markdown. The one
  model-supplied `href` (field sources, `FieldsTab.tsx`) is scheme-guarded with
  `/^https?:\/\//` — which is what stops a `javascript:` URL the model
  emitted — and carries `rel="noreferrer"`. `linkedinGuidanceLinks`
  `encodeURIComponent`s every parameter.
- **Nothing content-bearing is logged or persisted.** The new code has exactly
  one `console.*` call: the route's catch, which logs the error *class* and
  step. `turnErrorMessage` interpolates only regex-constrained ids (`Q\d+`,
  `F\d+`) and integers — never model text or the request body (D31). Every
  body goes through `parseTurnRequest` before anything else, and `runTurn`
  holds no state.
- **The no-scraping enforcement point held.** No `new Anthropic(`, raw
  `fetch(`, `child_process`, `eval` or `new Function` in any new module; web
  tools come only from `webTools()`, and `explore.ts` adds a post-hoc
  `assertNoBlockedFetches` over tool-result and citation URLs on top of it
  (D13, D19).

Not vulnerabilities, recorded so they are not re-raised each gate: prompt
injection from pasted resume text or fetched pages (inherent to the design;
blast radius is the user's own profile and the output renders as inert text),
and model-directed `web_fetch` to internal hosts (that fetch runs on
Anthropic's infrastructure, not ours, so it is not SSRF against this app).

The user's own Gate 2 run — the browser pass over the React components and two
real job-board searches — is still outstanding.

### Phase 2b (pre-gate)

**Phase 2b status (2026-09-20).** All six steps committed on `phase-2b`
(2b.1 by the orchestrator; 2b.2, 2b.3 and 2b.4 in parallel worktrees, merged
with one trivial conflict in `turn.test.ts`; 2b.5 and 2b.6 sequential). The
old tab components are deleted; `src/components/shell/` and `screens.ts`
replace them. `pnpm test` (346), `pnpm lint`, `pnpm typecheck` and
`pnpm build` pass.

**Live loop (2026-09-20, step 2b.6).** Run through the try scripts against
the local stack, videographer resume plus a `Notes:` block:

| Stage | Result | Cost | Time |
|---|---|---|---|
| `try:cards` | 4 cards with `Years`; notes became stated seniority, retraining appetite and climate interests | $0.05 | 14s |
| `try:discover` | 6 fields, 16 roles; every field has fit level, sector, summary, chips, one evidence line per cited card and an ask; 0 dropped | $0.72 | 252s |
| `try:queries F1` (two roles ticked) | exactly 3 queries, one per board, `Fields: F1`; scripted bad-fit revision replaced the judged board's query | $0.11 | 47s |

About $0.90 for the loop. Gate 2b itself — the user's browser run,
`/code-review` and `/security-review` — has not run; it must run in a
separate session (AGENTS.md).

**Discovery latency (2026-09-24, D44).** The user's browser run of
discovery never finished: no usage row, no server error. It was one long
non-streamed call, so it met the 300s request timeout and its silent retry.
Timed on the videographer fixture, one run per variant (~$1.64 total):

| Variant | Time | Cost | Fields / roles | URLs not from the catalogue |
|---|---|---|---|---|
| Opus 5, `high`, 8 searches + 4 fetches (before) | 226s | $0.69 | 6 / 17 | 14 |
| Opus 5.5, `medium`, same tools | 109s | $0.40 | 6 / 13 | 13 |
| Opus 5.5, `medium`, 3 searches, no fetch | 97s | $0.36 | 6 / 14 | 0 |
| Opus 5.5, `medium`, no web (shipped) | 65s | $0.20 | 6 / 13 | 1 (recalled) |

None dropped a field and every field kept its fit level. Web fetch was never
used. One run each, so the numbers are rough; earlier Opus 5 `high` runs
ranged from 157s to 252s.


### Phase 2b revision: the 2b.13 end-to-end run (2026-11-18)

The revised loop (D46–D51) was run live through the try scripts on two
inputs: the user's own resume from `userdata/` (never committed; this repo is
public, so only counts, costs and times are recorded for it) and the
videographer fixture. Each
pass was `try:cards`, then `try:discover` with the two pill answers written
by `applyPillAnswer` (new `--interest` and `--retraining` options), then
`try:queries --tick` on three roles in two fields (new option; it ticks with
`setRoleSelected`, as the Roles screen does).

| Pass | Step | Result | Cost | Time |
|---|---|---|---|---|
| Own resume | `try:cards` | 5 cards, each with situation, actions, results and areas of expertise | $0.069 | 21s |
| | `try:discover` (interest "not sure yet", no retraining) | 6 fields, 12 roles, nothing dropped, no level word in a title | $0.230 | 96s |
| | `try:queries --tick R3,R4,R7` | 3 LinkedIn queries, one per ticked role | $0.012 | 4s |
| Videographer | `try:cards` | 3 cards, same checks | $0.048 | 14s |
| | `try:discover` (interest nature/food/finance/policy/software, a short course) | 6 fields, 13 roles, nothing dropped, no level word in a title | $0.198 | 62s |
| | `try:queries --tick R1,R3,R4` | 3 LinkedIn queries, one per ticked role | $0.011 | 4s |

A session costs about $0.31 and two minutes of model time on the own resume
and about $0.26 and 80 seconds on the fixture; discovery is three quarters of
both. The whole run cost $0.59, including the one repeated `queries` stage.
One run per stage, so the numbers are rough.

The fixture's queries from the committed prompt (the own-resume queries were
read and judged sound, and are not recorded):

- Video and Social Media Producer: `("video producer" OR "social media producer" OR "social video producer") AND ("climate change" OR "climate solutions" OR "climate news" OR "environmental journalism")`
- Documentary Producer: `("documentary producer" OR "series producer" OR "impact producer") AND ("climate change" OR "environmental justice" OR "climate solutions" OR "energy transition")`
- Multimedia Producer: `("multimedia producer" OR "video producer" OR "digital content producer") AND ("land trust" OR conservation OR watershed OR "land conservation")`

What the run showed, and what changed:

- **Two fixture queries had no climate subject.** On the first `queries`
  run, both roles under "Climate communications and media" got a field group
  made of medium words only (newsroom, journalism, explainer; documentary,
  broadcast), so the search would have returned the same job at any employer.
  The prompt bans "climate" as a lone field term and gave the model nothing
  to use when climate is the field's own subject. Step 2 of
  `QUERIES_SYSTEM_PROMPT` now says a field term names what the employer works
  on, never the job's craft or medium, and that such a field takes specific
  phrases ("climate change", "energy transition"). The stage was rerun once
  on both inputs; the three queries above are from that rerun. The own-resume
  queries were sound both times.
- **`try:discover`'s evidence check was stricter than the product.** An
  earlier run on the own resume failed on "F4 cites C2 without an evidence
  line". It did not recur in either pass. `validateOutput` keeps such a field
  and no screen renders evidence lines, so the script now prints it as a
  warning instead of failing.
- **Tidied in the same step, not found by the run:** the two question texts
  read as form questions; `queries.ts` takes its level words from
  `discover.ts` (`levelPhrasesIn` replaces `levelWordsIn`, and "intern" is no
  longer on the list); the stored turn messages name the Roles and Searches
  screens and count roles dropped for a rank title.

No query carried a level word and no title tripped the level check in either
pass. The UI steps 2b.11–2b.12 were verified by unit tests, lint, typecheck
and build only; the browser check is left to gate G2b.4.

### Phase 2b revision: the 2b.19 end-to-end run (2026-11-20)

The loop as it stands after 2b.14–2b.18 (D52–D57) was run live through the
try scripts on the same two inputs as 2b.13: the `userdata/` resume (never
committed; only counts, costs and times are recorded for it) and the
videographer fixture. Each pass was `try:cards`, then `try:discover` with two
interest areas written by `--interest` (D54), then `try:queries --tick` on
four roles in four fields. Every step ran on `claude-opus-5-5` at `medium`
effort (`MODEL_BY_STEP`, `EFFORT_BY_STEP`; D52 for `queries`). All six
scripts exited 0 on the first model call; nothing was rerun and no script
or prompt was changed.

| Pass | Step | Result | Tokens (in / cache write / out) | Cost | Time |
|---|---|---|---|---|---|
| `userdata/` resume | `try:cards` | 5 cards, 20 inferred skills | 1,573 / 3,053 / 2,282 | $0.0672 | 19.4s |
| | `try:discover --interest="Energy,Transportation"` | 6 fields, 12 roles, nothing dropped, no level word in a title | 15,616 / 3,452 / 8,803 | $0.2558 | 79.8s |
| | `try:queries --tick` (4 roles, 4 fields) | 4 LinkedIn queries, one per ticked role | 2,015 / 2,171 / 581 | $0.0305 | 8.4s |
| | **Total** | | | **$0.3535** | **107.6s** |
| Videographer | `try:cards` | 3 cards, 16 inferred skills | 1,014 / 3,053 / 1,232 | $0.0440 | 11.9s |
| | `try:discover --interest="Food & Agriculture,Energy"` | 6 fields, 14 roles, nothing dropped, no level word in a title | 14,711 / 3,452 / 6,525 | $0.2066 | 61.6s |
| | `try:queries --tick R1,R4,R10,R12` | 4 LinkedIn queries, one per ticked role | 1,839 / 2,171 / 896 | $0.0361 | 10.6s |
| | **Total** | | | **$0.2867** | **84.1s** |

The whole run cost $0.64. No call read from the cache (each stage ran once
per input, in parallel across the two inputs). Discovery is still about
three quarters of a session. A `queries` call on Opus 5.5 costs about three
times what it did on Sonnet 5.5 in 2b.13 ($0.031–0.036 against
$0.011–0.012), which is two to three cents a session. One run per stage, so
the numbers are rough.

The checks, on both inputs:

- **Inputs survive (D56).** The cards output has `## Inputs` with a
  `### Resume` block, and the section is byte-identical (same hash) in the
  cards, discover and queries outputs.
- **Skills (D53).** The `Inferred` skills line is non-empty in both cards
  outputs. That the prompts read `activeSkills` is covered by unit tests,
  not by this run.
- **Interest order (D54).** Fields in the picked areas come first and a
  field outside them is still listed. Fixture: regenerative agriculture and
  agtech (strong), clean energy brand and content video (strong) and
  alternative proteins (some) rank above land, water and conservation
  nonprofit storytelling (strong), climate communications and media
  (strong) and climate policy and advocacy (some). `userdata/` resume: five
  fields in the picked areas, then one outside. A `some` field inside a
  picked area ranks above a `strong` field outside it, as D54 says.
- **Summaries (D54).** All twelve `Summary` lines open with what the person
  would do ("You would film growers and agronomists on working farms…");
  none repeats or paraphrases its field's name.
- **Level words.** No title tripped the level check and no query phrase
  carried a level word.
- **One warning, not a failure:** on the `userdata/` resume, discovery wrote
  one field whose fit text cites a card with no evidence line of its own,
  the same case 2b.13 turned into a warning.

**Search quality: all eight queries pass.** Every query pairs the role's
title variants with terms that name what employers in its field work on;
none has a climate half made only of generic terms ("green jobs", "climate
careers", "sustainability"), the Sonnet 5.5 failure that D52 reversed. The
four `userdata/` queries were read and judged the same way and are not
recorded. The fixture's four:

- Video Producer, regenerative agriculture and agtech: `("video producer" OR videographer OR "content producer") AND ("regenerative agriculture" OR agtech OR "soil health" OR farmers)`
- Video Content Creator, clean energy brand and content video: `("video content creator" OR "content creator" OR "social video producer") AND (solar OR "heat pumps" OR "home energy" OR "energy storage")`
- Multimedia Storyteller, land, water and conservation nonprofit storytelling: `("multimedia storyteller" OR "multimedia producer" OR "digital storyteller") AND (conservation OR "land trust" OR watershed OR "river restoration")`
- Documentary Producer, climate communications and media: `("documentary producer" OR "documentary filmmaker" OR "video journalist") AND ("climate change" OR "climate solutions" OR "environmental journalism")`

The last is the least specific of the eight. Climate is that field's own
subject, so its terms are the subject phrases the 2b.13 prompt change asks
for, and it passes; it is the query to watch if the check is tightened.
Queries were judged by reading them: no job board was opened or searched.
The UI steps 2b.15–2b.18 were not exercised by this run; the try scripts
cover the model stages and the profile, not the screens.

### Phase 2d: the 2d.2 memory-only run (2026-11-25)

The loop after 2d.1 and 2d.2 (D61, D62) was run live through the try
scripts on the same two inputs as 2b.19: the `userdata/` resume (only
counts, costs and times recorded) and the videographer fixture. Discovery
ran in memory mode on `claude-fable-5-2` at `medium`; the other steps on
`claude-opus-5-5`. Each stage ran once, the two inputs in parallel, nothing
rerun, no prompt changed after the run. One catalogue-arm call was added on
the fixture for comparison.

| Pass | Step | Result | Tokens (in / cache write / out) | Cost | Time |
|---|---|---|---|---|---|
| `userdata/` resume | `try:cards` | 5 cards | 1,573 / 3,053 / 2,249 | $0.0665 | 21.0s |
| | `try:discover --interest="Energy,Transportation"` (memory, Fable 5.2) | 5 fields, 11 roles, nothing dropped, no level word | 1,913 / 3,818 / 7,476 | $0.3525 | 78.8s |
| | `try:queries --tick` (4 roles, 4 fields) | 4 LinkedIn queries | 2,132 / 2,171 / 1,093 | $0.0412 | 13.0s |
| | **Total** | | | **$0.4602** | |
| Videographer | `try:cards` | 3 cards | 1,014 / 3,053 / 1,251 | $0.0443 | 12.7s |
| | `try:discover --interest="Food & Agriculture,Energy"` (memory, Fable 5.2) | 5 fields, 14 roles, nothing dropped, no level word | 1,141 / 3,818 / 5,735 | $0.2767 | 61.5s |
| | `try:queries --tick R1,R4,R7,R10` | 4 LinkedIn queries | 1,700 / 2,171 / 1,076 | $0.0392 | 11.7s |
| | **Total** | | | **$0.3602** | |
| Videographer, catalogue arm | `try:discover --catalogue` (Fable 5.2) | 5 fields, 13 roles; 5 `Ref` lines, 7 lines with source URLs | 14,781 / 3,452 / 7,418 | $0.4495 | 79.3s |

The whole run cost $1.27 (the two memory loops $0.82). The checks, on both
inputs:

- All seven scripts exited 0; both memory discovery calls finished well
  inside the 180s deadline.
- **No URL from memory (D61).** Zero `Ref` lines; every `- **Sources:**`
  label bare (16 of 16 and 19 of 19); zero `http` or `www.` outside
  `## Inputs`.
- **Interest order (D54).** Fields in the picked areas with fit strong or
  some rank first; one or two fields outside them are still listed.
- **Search quality.** All eight queries pass the 2b.19 check.
- **Companies.** In the fixture run discovery named 26 organisations and
  12 organisation types; the reviewing worker judged none non-existent
  (from model knowledge, unverified), and three were loose fits for their
  field.

Against 2b.19 (Opus 5.5 with the catalogue), discovery cost $0.35 / $0.28
against $0.26 / $0.21 in about the same time (78.8s / 61.5s against
79.8s / 61.6s): a far smaller input (about 2K tokens against 15K) does not
offset Fable's higher output price. One run per stage, so the numbers are
rough.

### Phase 2d: the 2d.3 production database (2026-11-25)

Supabase project `thqugwlqlpflgtndymus`, through the logged-in CLI (2.95.4).
The Vercel half of 2d.3 is not verified: see the last paragraph.

- **Migrations.** `supabase migration list --linked` showed an empty remote;
  the dry run listed the three files and nothing else; after
  `supabase db push` all three versions show as applied.
- **RLS, anon side.** `scripts/check-rls.ts` against production with the
  publishable key: all 15 anon checks pass (insert-only on `llm_usage`,
  select-only on the three reference tables, which are empty).
- **RLS, service-role side.** The script's four service-role checks did not
  run: the CLI returns the secret key masked, so they failed with
  `Invalid API key`. The same four were run as SQL in one transaction that
  was rolled back (`set local role service_role`, then `anon`): the
  service role can insert into `llm_usage`; a `session_id` that is not 32
  hex chars, a free-text `step` and a `linkedin.com` source are each
  rejected with 23514; anon's select on `llm_usage` is refused with 42501.
  The script itself has not passed end to end with the real secret key.
- **Left behind: nothing.** The failed run could not delete its one anon
  probe row; it was deleted by session id. `llm_usage` and
  `climate_fields` both count 0 rows.

The production domain does not run this branch. `gh api …/deployments`
shows every production deployment since 2026-09-18 as "Deployment was
blocked"; the domain serves the 2026-09-13 build (`<html lang="en">` with
no font classes), where `POST /api/enter` with a wrong passcode returns 500
instead of 401, the sign of a missing passcode variable in that deployment.
The gate itself holds there: `/` redirects to `/enter` and `/api/turn`
returns 401. The `phase-2d` preview of `9272e47` built, but redirects to
Vercel's login, so nothing on it was checked.

**Later the same day, after the fix.** The cause was a paused Vercel project.
Unpaused, with `phase-2d` promoted, GitHub shows a successful Production
deployment of `512b2db` and the domain serves it (font classes on
`<html>`). From outside, without the passcode: `POST /api/enter` with a
wrong or an empty passcode returns 401 and sets no cookie; `/` redirects to
`/enter`; `/api/turn` returns 401 unauthenticated and with a forged
`cjs_session` cookie. Not checked: anything behind the passcode (the loop,
the `llm_usage` rows from Vercel, the 800s function limit in practice) and
the build log's Node and pnpm versions. `llm_usage` held 0 rows at the time
of writing; the first rows come from the G2d.1 run.

**The G2d.1 run and `llm_usage`.** The user's run through the production
URL reached Searches with no error. It left two rows in one session, where
the flow makes at least four calls: `cards` (Opus 5.5, 1,528 in / 2,249 out,
$0.0664, 18.3s) and `elicit` (Opus 5.5, 2,153 / 201, $0.0176, 3.9s). No
`discover` row and no `queries` row. The Supabase variables are therefore
right; what is lost is the insert for the last call of a turn. D64 is the
fix (the route waits for pending writes inside `after()`); the cause is
likely, not proven, and the fix is unit-tested but not yet seen working on
Vercel. It is confirmed when a production run leaves a `discover` and a
`queries` row.

**D64 confirmed (2026-11-26).** With `d65a92f` promoted (GitHub shows its
Production deployment at 21:47 UTC), the user's second run through to
Searches left all four rows in one session: `cards` (Opus 5.5, $0.0491),
`elicit` (Opus 5.5, $0.0144), `discover` (Fable 5.2, 1,291 in / 4,526 out,
$0.2295, 47.3s) and `queries` (Opus 5.5, 1,571 / 1,183, $0.0408, 13.2s);
$0.334 for the loop. Read with `supabase db query --linked`. The earlier
session's two rows stay as they were.

**Step 2e.5: the budget on the local stack (2026-11-26).** Against the
local Supabase stack and `pnpm dev`, with one throwaway code from
`pnpm codes:add --cap 0.01`, entered through `POST /api/enter`, then
`cards` turns on `src/lib/__fixtures__/resumes/data-scientist.txt` with
curl. The first turn did not complete: `extractCards` ran ($0.0386, the
charge landed before the next read) and `inferPreferences` was refused,
so the reply was the `exhausted` sentence after one progress line. A cap
lower than one call's cost stops a turn between its calls, and the cards
the first call made are not returned. With the cap raised to $1
(`codes:set`), one `cards` turn completed in 18.1s with a `final` event
($0.0418, two `llm_usage` rows). Set back to $0.01, `codes:list` showed a
total of $0.080389 against the $0.01 cap. The next turn came back in
0.016s as a progress line and one `error` event with the `exhausted`
sentence; the session's `llm_usage` count, read with the service role, was
3 before and 3 after, so no model call was made. The dev log showed only
`turn step=cards failed: LlmBudgetError`. The code row was then deleted.

**Step 2e.7: the access-codes migration in production (2026-11-27).**
Supabase project `thqugwlqlpflgtndymus`, through the logged-in CLI
(2.95.4). `supabase db push --dry-run` listed only
`20261126090000_access_codes.sql`; after `supabase db push`,
`supabase migration list` shows all four versions applied. The user then
ran `scripts/check-rls.ts` against production from their own shell, with
the real secret key read by `read -rs` (never in a file or this session):
35/35 checks pass, including the `access_codes` group, so the script has
now passed end to end against production with the service role, which
2d.3 could not do. The deployed app is unchanged: the migration only adds.

### Phase 2h: the 2h.1 occupation runs (2026-11-27)

`pnpm try:discover` in memory mode on `claude-fable-5-2`, after D72, on the
three fixture profiles in `src/lib/__fixtures__/discover/` and a fictional
team-lead rewrite of the data-scientist one (kept out of the repo). All four
exited 0 on the first attempt, about $0.23 a run, with 5–6 fields and 8–10
roles per run. Role titles returned, by field:

- data-scientist: Program evaluation, Economic research | Data science,
  Machine learning engineering | Pricing analytics, Economic consulting |
  Data science | Policy analysis, Economic research | Data science
- videographer: Documentary production, Video production | Video
  production, Multimedia communications | Documentary directing,
  Documentary editing | Video production, Video editing | Video production
- web-designer: Product design, UX research | Product design,
  Accessibility design | Product design | Product design | Product design,
  Web design
- team-lead: Program evaluation, Data science | Data science | Forecasting
  | Economic research, Economic consulting | Data science | Pricing
  analytics

No title ends in "Manager", carries a level word, or has a focus after a
comma or in brackets. The team-lead profile gets "Data science" three times
and no people-manager title, so managing is no longer a separate role.

One `--catalogue` run on the data-scientist fixture, after `pnpm seed` on
the local stack (the first attempt ran against unseeded tables and so
exercised no `Ref`), also exited 0: nine roles, and a catalogue role keeps
its `Ref` under the occupation, e.g. `climate-risk-data-scientist` and
`regen-ag-agronomy-data-scientist` are both titled "Data science".

### Phase 2h: the 2h.2 search runs (2026-11-27)

`pnpm try:queries --tick` on `claude-opus-5-5`, after D73, about $0.04 a
run. Every run exited 0 on the first prompt draft with no level-word
warning. Two of 2h.1's output profiles with two roles ticked in each, and
the old-title fixture `src/lib/__fixtures__/queries/engineer.md`:

- team-lead, Data science (Energy-efficiency and demand-side program
  evaluation): `("data scientist" OR "data science manager") AND ("energy
  efficiency" OR "demand response" OR weatherization OR "measurement and
  verification")`
- team-lead, Forecasting (Electricity load and renewable generation
  forecasting): `("forecasting analyst" OR "forecasting manager" OR
  "forecasting scientist") AND ("electricity load" OR "power markets" OR
  "energy trading" OR "grid operations")`
- web-designer, Product design (Utility customer engagement and
  demand-side software): `("product designer" OR "UX designer" OR "design
  manager") AND (utility OR utilities OR "demand response" OR "energy
  efficiency")`
- web-designer, Web design (Carbon accounting and sustainability reporting
  software): `("web designer" OR "webflow developer" OR "web design
  manager") AND ("carbon accounting" OR emissions OR "ESG reporting" OR
  decarbonization)`
- engineer, Senior Mechanical Engineer, electrification studies:
  `("mechanical engineer" OR "HVAC engineer" OR "mechanical engineering
  manager") AND ("building electrification" OR "heat pump" OR "building
  decarbonization" OR "heat pump retrofit")`
- engineer, Electrification Project Engineer: `("project engineer" OR
  "project engineering manager") AND ("building electrification" OR "heat
  pump" OR "electrification retrofit" OR MEP)`
- engineer, Senior Product Engineer, residential heat pumps: `("product
  engineer" OR "product development engineer" OR "product engineering
  manager") AND ("heat pump" OR "heat pumps" OR refrigerant OR "low GWP")`

Every title group holds two or three titles with a people-manager title
among them, and the old job titles were read as their occupations with the
level word left out. Open points:

- "web design manager" is an uncommon posted title, and "webflow
  developer" is a tool-named alternate.
- No tested occupation was one where managing is the work or one with no
  manager title, so those two branches of step 1 are unexercised live.
- A fourth run with `--revise` on the fixture exited 0, but the one search
  the revise step added carried four practitioner titles and no manager
  title (scripts-only path, D51; left as is).
- Whether the searches return practitioner and manager postings on
  LinkedIn is for the user to judge at gate G2h.1: no agent opens LinkedIn
  (the PRD forbids it).

### Phase 2i: G2i.1, the dev environment (2026-12-03)

PR #11 (`phase-2i` → `dev`) merged with a merge commit (`d61c0a8`). From a
terminal with no Vercel login, `curl` on `/enter` got a 302 to
`vercel.com/sso-api` both on `climate-job-search-dev.vercel.app` and on
PR #11's preview URL, and production's `/enter` carried no "Test version"
(decisions.md 2026-12-03-default-3: dev stays behind Vercel's login). In
the user's browser, logged in to Vercel: the dev gate showed "Test
version", the dev code entered, a production code was refused, and one
"Find climate roles" run worked and added its rows to dev's `llm_usage`,
not production's. The dev Supabase project (`eblogjltdvztzpbhikme`) has
all four migrations and passed `check-rls` 35/35; the organisation is on
Supabase Pro, so it is not paused when idle.

### Phase 2k (2026-12-17)

Live runs on the fictional fixture resumes, charged to the local access code.
`try:cards` passed on all three: 10 cards and 38 resume lines in all, every
one found word for word in the paste and none dropped.

| Input | Step | Result | Cost | Time |
|---|---|---|---|---|
| Data scientist | `try:cards` | 3 cards, 12 lines | $0.041 | 16.0s |
| Videographer | `try:cards` | 3 cards, 12 lines | $0.051 | 15.4s |
| Web designer | `try:cards` | 4 cards, 14 lines | $0.050 | 14.6s |
| Videographer, two areas picked | `try:discover` | 6 fields, 10 roles, all checks pass | $0.253 | 54.9s |
| Data scientist, no area picked | `try:discover` | 5 fields, 8 roles, all checks pass | $0.195 | 40.0s |

So "Find climate roles" from a paste is a wait of about a minute. A paste now
makes one model call where it made two.

Browser run, at the user's request (Playwright, isolated, local stack, the
fictional web-designer resume, 1280px and 390px wide): gate, Resume, the
empty-paste message, area pills, one "Find climate roles" run from paste to
Roles in about a minute, Skills & experience (edit, leave out, remove a
skill), one search written, the Resume page after reading. No sideways
scroll at 390px; focus moves to each new screen; one `h1` per screen. Fixed
from what it showed: card titles are now "Job title at Organisation" (the
longer form read badly inside the Roles screen's sentences), the tick's
spacing, a heading-to-note gap, the editor's Save and Cancel sizes and
where focus lands, and "Review my skills" without "first" once the resume
is read.

`pnpm db:start` failed at first: the linked hosted project pins
`postgrest:v17.1`, which the public registry does not have. The stack ran
with `v14.18` written to the gitignored `supabase/.temp/rest-version`.
