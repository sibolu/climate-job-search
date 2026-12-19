# Decisions — Climate Career Exploration Tool

The history of decisions: what was chosen, why, and what was rejected.

**This file is reference, read rarely.** Nobody needs it to start work, and
no brief sends a worker to read it. What is in force is stated where the
work happens: CLAUDE.md, [technical-plan.md](technical-plan.md) §1–§5, and
the open phases in [PLAN.md](../PLAN.md). Open this file when a comment
cites an id and you need the reasoning, and read that one entry, never the
file: `grep -n '^31\. ' docs/decisions.md` for a numbered entry,
`grep -n '2026-12-03-default-1' docs/decisions.md` for a dated one.

## Two id formats

- **`D1`–`D76`: numbered, closed.** Never renumbered, and no number is
  added. Until 2026-12-03 this list was §5 of the technical plan, so code
  and docs cite it as `technical-plan.md D31` or a bare `D31`; both mean
  entry 31 below.
- **From 2026-12-03: `<date>-<agent>-<n>`**, for example
  `2026-12-03-frontend-1`. The date is the day it was decided, the agent
  is the session type that decided it (`default`, `frontend` or `backend`;
  AGENTS.md, "Session types"), and `n` counts that agent's decisions on
  that day from 1. Cite it as `decisions.md 2026-12-03-frontend-1`.

## Adding a decision

1. Append the entry at the end of your session type's section under
   "Dated decisions", as a `####` heading with the id and a one-line title,
   then why and what was rejected. Each session type writes only in its
   own section, so two session types never edit the same lines.
2. **In the same commit, write the rule it creates where the work
   happens:** CLAUDE.md for a rule a module enforces, the technical plan
   §1–§4 for architecture and UI, the phase in PLAN.md for something only
   that phase needs, the technical plan §5 if nowhere else fits. This file
   keeps the reasoning; a rule that exists only here will not be read.
3. If it replaces an earlier decision, name that entry, and add one line
   to the old entry saying what replaced it.
4. If a merge brings in an entry with your id (two sessions of the same
   type on the same day), the later one takes the next `n`.

---

## D1–D76

Taken by default; say so to change one.

1. Next.js + TypeScript on Vercel. Supabase holds only the reference
   collection and anonymous usage rows. Python-on-Vercel rejected (weak
   streaming, cold starts).
   (2026-11-26: Supabase now also holds one `access_codes` row per access
   code: a derived key, never the code, a dollar cap, a running total, a
   disabled flag and a creation time; no user data, D67–D69.)
2. App model `claude-opus-5` everywhere, effort tuned per call. Re-evaluate
   Sonnet 5 for chat turns after Phase 3 using `llm_usage`. (Model now
   `claude-opus-5-5`: D44; `queries` and `revise` on `claude-sonnet-5-5`:
   D46. Superseded by D52: every step on `claude-opus-5-5` again; then
   D62: `discover` on `claude-fable-5-2`.)
3. All user state lives in the browser (`localStorage`) and is resent each
   turn. No accounts, no server-side profiles or transcripts. Consequence: the
   PRD's baseline comparison uses synthetic profiles and the builder's own,
   not fellows' transcripts, unless a fellow exports and shares one.
4. Anonymous usage rows (random session id, model, tokens, cost, duration,
   step) are written to Supabase for spend caps and model-choice evidence. Nothing else leaves
   the browser except the API request itself. If even this is too much, the
   cap moves client-side and the table is dropped.
   (2026-11-26: the per-session spend cap planned here is dropped. The
   session id is made in the browser, so a cap keyed on it stops nobody;
   the cap is per access code instead, D67, D69. `llm_usage` itself stands,
   for model-choice evidence.)
5. Access by a single shared passcode given to invited fellows.
   (2026-11-26: superseded for invited people by one access code each,
   D68. The shared passcode survives only as the optional operator
   passcode, `OPERATOR_PASSCODE` (renamed from `APP_PASSCODE` by D70), whose
   sessions are not metered.) (2026-11-27: the operator passcode is gone
   too, D71; an access code is the only way in.)
6. "Example profiles" in the reference collection means role profiles (what
   someone in the role does day to day), never personal profiles, per the
   PRD's consent rule.
7. The passcode gate lives in `src/proxy.ts`, not `src/middleware.ts`:
   Next.js 16 deprecated and renamed the `middleware` file convention to
   `proxy` (the exported function is `proxy` too). Same feature, current
   spelling. Unauthenticated `/api/*` requests get a `401` JSON body instead
   of a redirect, so `fetch()` callers see the failure rather than silently
   re-POSTing to an HTML page.
8. The session cookie is an HMAC-SHA-256 token `v1.<expiry>.<sig>` signed with
   `PASSCODE_COOKIE_SECRET` and carrying no user data — only a format version
   and an expiry. Signing and verification use the Web Crypto API so the gate
   stays portable to the Edge runtime.
   (2026-11-26: now `v2.<expiry>.<scope>.<hmac>`, the scope being the access
   code's derived key or `operator`; v1 is refused, D68.)
9. **`profile.md` format is "labeled-bullet markdown"**, defined once in the
   header comment of `src/lib/profile.ts`: eight `##` sections in fixed order
   (Preferences, Experience Cards, Skills, Fields, Role Shortlist, Queries,
   Inputs, Session Notes; Inputs added by D56); items are `### <ID>: <title>` headings with
   `- **Key:** value` lines; lists are comma-separated inline except Sources
   (one URL per indented `-` line). No YAML or JSON blocks, so a nontechnical
   user can read and edit it in a textarea. Preferences are stated unless
   tagged `(inferred)`. Field `explored` is a boolean separate from `status`.
10. **ID stability rule.** Card/field/role/query IDs (`C1`, `F1`, `R1`, `Q1`)
    are never renumbered on edit; a new item gets the highest existing number
    plus one (gaps are never reused). Items that a user adds by hand without
    an ID, or with a duplicate ID, are assigned the next free one with a
    warning. Excluded cards stay in the file with `Excluded: yes` rather than
    being deleted, so fit reasoning that cites them keeps resolving.
11. **Tolerance rule.** `parseProfile` never throws on a string. Unknown
    `##` sections and unknown `- **Key:**` lines are preserved and written
    back by `serializeProfile`; unlabeled text is moved to the nearest
    free-text slot (`Notes` on the item, else Session Notes) and reported in
    `warnings`; invalid enum values fall back to the default with a warning.
    Serialization is canonical (fixed order, every known key present) so
    `parse(serialize(p))` deep-equals `p` and `serialize(parse(md))` is
    idempotent, which keeps per-turn diffs small. The fixtures under
    `src/lib/__fixtures__/` are stored in canonical form and the tests assert
    that byte-for-byte.
12. **zod is the shared schema layer.** `profile.ts` and `session.ts` export
    zod schemas alongside the inferred TS types; route handlers validate
    request bodies with them (`parseTurnRequest`) and 0.3's structured-outputs
    helper and the 1.x modules pass the same schemas to the Anthropic SDK.
    The `profile.md` text, not the parsed object, is the source of truth in
    `localStorage`; `SessionState` carries only `version`, a random
    `sessionId`, `profileMd`, and `messages` — no identity fields by design.
13. **Blocked domains are enforced in SQL, not only in TypeScript.** A CHECK
    constraint on `climate_fields.sources`, `example_roles.sources` and
    `example_job_posts.source_url` calls `private.is_blocked_source_host()`,
    so no code path — seed script, psql, a future admin tool — can store a
    linkedin.com / indeed.com / climatebase.org URL (or a subdomain) as a
    source. The host-matching logic is one SQL function so it is testable,
    and it is mirrored by `isBlockedSourceHost()` in
    `src/lib/reference-schema.ts` so the seed fails with a readable message
    before it reaches the database. Look-alikes (`notlinkedin.com`) are not
    blocked. The same three domains are the `blocked_domains` list the web
    tools get in `llm.ts`; the three lists must stay in step.
14. **`pnpm seed` mirrors the repo.** `scripts/seed.ts` upserts every entry in
    `data/*.yaml` by id and deletes any row whose id is no longer listed, so
    the tables always equal the files and `git diff data/` is the full
    changelog of what production contains. Validation of all three files
    happens first: one bad URL, dangling `field_id` or duplicate id aborts the
    run with a non-zero exit and nothing written.
15. **`src/lib/database.types.ts` is generated and committed.**
    `supabase gen types typescript --local` (wrapped as `pnpm db:types`) is the
    source of the `Database` type; regenerate and commit it in the same commit
    as any migration. Hand-writing it would let the types drift from the
    schema silently.
16. **The RLS shape has an executable test.** `pnpm db:check-rls` runs against
    a live stack and asserts, with the publishable key, that the three reference
    tables are readable and not writable, that `llm_usage` is insertable and
    not readable, and that the blocked-domain CHECK rejects a LinkedIn source
    even for the service role. It insists on Postgres `42501` rather than "any
    error", because a write merely filtered by a policy returns a silent
    success affecting zero rows; the table grants revoked in the RLS migration
    are what make the refusal unconditional. Run it after every migration.
17. **Supabase local development only.** `supabase/config.toml` is committed
    and the CLI stack runs in Docker (`pnpm db:start`). No `supabase link` to a
    remote project from a development machine; the production project is set
    up in Phase 3 step 3.3 and seeded from the same `data/*.yaml`.
18. **`@anthropic-ai/sdk` 0.125.0, non-beta endpoints only.** Structured
    outputs use `client.messages.create()` with
    `output_config.format = zodOutputFormat(schema)` from
    `@anthropic-ai/sdk/helpers/zod` (which targets `zod/v4`, matching the
    repo's zod 4) — and streaming uses `client.messages.stream()` +
    `finalMessage()`. No beta header is needed for structured outputs, effort,
    adaptive thinking, prompt caching or the web tools, so `llm.ts` never
    touches `client.beta.*`; that keeps the app off surfaces that can change
    shape under us. `structured()` deliberately does not use
    `client.messages.parse()`: the SDK parser throws before usage can be
    recorded when a response is truncated at `max_tokens`, and its error
    message quotes the model's text. The wrapper instead records usage, maps
    the stop reason (`LlmTruncatedError`, `LlmRefusalError`), then parses the
    final text block with the caller's zod schema; a failure is
    `LlmOutputError` carrying only issue paths and codes.
19. **Web tool type strings are `web_search_20260209` and
    `web_fetch_20260209`** (the dynamic-filtering variants; `claude-opus-5`
    supports them, confirmed against the `claude-api` skill's server-tool
    table on 2026-09-12). Web fetch is configured with citations on, because
    every recommendation has to cite a real source. Because those tools run
    code execution under the hood, `code_execution` is never declared
    separately. `webTools()` in `llm.ts` is the only factory, and every call
    passes its tools through `assertToolsAllowed()`, which throws unless each
    web tool blocks all three domains — the belt to D13's braces.
20. **Pricing lives in `PRICE_PER_MTOK` in `llm.ts`**, from the `claude-api`
    skill's model table and prompt-caching economics, checked 2026-09-12:
    `claude-opus-5` input $5/MTok, output $25/MTok, cache read 0.1× input
    ($0.50), 5-minute cache write 1.25× input ($6.25). The comment carries the
    date; re-check it whenever the skill's numbers move, because `cost_usd` in
    `llm_usage` is computed here and nowhere else.
21. **One `llm_usage` row per logical call.** A `pause_turn` continuation is
    part of the same logical call: the wrapper resumes it (up to
    `MAX_PAUSE_TURN_CONTINUATIONS = 5`, then `LlmPauseLimitError`), sums the
    token counters across every continuation, and writes a single row. Rows
    are written fire-and-forget through the publishable key, and a failure is a
    `console.warn` carrying the error *code* only — telemetry must never cost
    the user their turn, and must never be a channel through which content
    leaks. Refused and truncated turns are logged before the error is thrown,
    so the cost telemetry stays complete. `UsageRow`'s key set is fixed by
    `USAGE_ROW_KEYS` and guarded both at compile time and in `llm.test.ts`, so
    adding a content field fails the build. `streamText` starts the call
    eagerly and lets it complete even if the consumer stops reading deltas
    (the API reports output tokens only in the final `message_delta`), so
    `final` always settles and the row is exact.
22. **`llm_usage`'s shape is a CHECK constraint, not a comment.** The publishable key
    is public and INSERT on that table is open by design, so "counters and
    identifiers only" has to be something the database enforces rather than
    something the app promises: `session_id` must match `^[0-9a-f]{32}$` (the
    exact shape `newSessionId()` produces) and `step` must be one of the six
    `StepName` values. Neither column can then carry a name, an email, a
    resume line or any other free text, whatever calls the endpoint.
    `pnpm db:check-rls` asserts both rejections (`23514`) with the service
    role, so the constraints cannot be quietly dropped. Changing `StepName` in
    `session.ts` means changing the CHECK in the same commit.
23. **Supabase auth signs nobody up.** `enable_signup` is `false` in both
    `[auth]` and `[auth.email]` in `supabase/config.toml`, and
    `enable_anonymous_sign_ins` stays `false`. There are no accounts (D5):
    access is the shared passcode checked in `src/proxy.ts`, and Supabase auth
    must not be a second, open door that creates users in a project whose anon
    key ships to the browser. **The hosted project in Phase 3 step 3.3 must mirror
    this** — a Supabase project is created with signups enabled, so turning
    them off is an explicit setup step there, not something the committed
    `config.toml` does for us.
24. **`profile.ts` parses in linear time.** `profile.md` is user-controlled
    input, re-parsed on every turn in a route handler, so a parser that
    backtracks is a denial-of-service hole with a friendly face. The original
    bold-key regex took 55 seconds on `"**" + " ".repeat(800) + "x"`; the
    trailing-whitespace strips (`/\s+$/`) and the `(inferred)` tag regex were
    quadratic on a long run of spaces. They are now a hand-written scan,
    `trimEnd()`, and an unanchored-head regex respectively, and
    `profile.test.ts` parses a hostile document (5 KB of unterminated `**`,
    80 KB of trailing spaces) with an assertion that it finishes in under
    500 ms. Any new pattern in this module gets the same treatment: no nested
    quantifier that can match the same text two ways.
25. **The blocked-domain list has one TypeScript owner and a pinned SQL copy.**
    `BLOCKED_SOURCE_DOMAINS` in `reference-schema.ts` is the list; `llm.ts`
    re-exports it as `BLOCKED_DOMAINS`. The only other copy is
    `private.blocked_source_domains()` in the reference-tables migration, and
    `reference-schema.test.ts` reads the migration file, extracts the SQL
    array literal and asserts it equals `BLOCKED_SOURCE_DOMAINS`. So the SQL
    copy cannot drift without a test failing (D13, D19). Prose alone was not enough: the list is the PRD's
    no-scraping rule, and it has to fail loudly rather than silently.
26. **Session ids are `^[0-9a-f]{32}$` end to end.** `newSessionId()` mints
    them, `SessionStateSchema` and `TurnRequestSchema` accept nothing else,
    `llm.ts` throws `LlmSessionIdError` before any request if the id is
    malformed, and the `llm_usage` CHECK (D22) is the last line. An
    imported session file with a malformed id gets a fresh id and keeps the
    profile, so a tampered export cannot smuggle an identifier into
    telemetry.
27. **Request timeout × retries stays under `maxDuration`.**
    `REQUEST_TIMEOUT_MS = 300_000` and `MAX_RETRIES = 1`, and `llm.test.ts`
    asserts `(MAX_RETRIES + 1) × REQUEST_TIMEOUT_MS < MAX_DURATION_SECONDS ×
    1000`, so a stalled attempt plus its retry cannot outlive the Vercel
    function and lose the usage row for tokens already billed. (Now bounded
    by a per-call deadline: D45.)
28. **Worker model and worker budget are set by measurement, not by taste
    (2026-09-12).** The Gate 0 session and the Phase 1 session shared one
    five-hour limit window; Phase 1 ran out with steps 1.3 and 1.4 unfinished.
    Reconstructing both transcripts: 35.9M input tokens over 391 model
    messages, ~$52 cost-weighted. The Gate 0 session was 80.6% of it and the
    Phase 1 session 18.6%. Within that, the `/code-review` fan-out — eight
    Fable workers — was 28%, long-lived coding workers ~33%, and web research
    2.5%. 93% of all input was cache reads, i.e. re-billed context, so cost
    tracks context × turns rather than tool-call count; the worst worker ran
    40 turns at a median 144K context. Whole-file `cat`s were ~480K tokens of
    that context, the same file re-dumped up to 5×. The three changes in AGENTS.md —
    gate reviews and research off Fable, a ≤20-turn / ~80K budget per worker,
    and no whole-file reads — target 1, 2 and 3 in that order. Web-search
    volume was *not* the problem and is not capped; the research fan-out moved
    to Sonnet 5 because it summarises sources rather than writing product
    prose, not to save the 2.5%.

29. **Reference-collection function vocabulary.** `example_roles.function`
    and `climate_fields.transferable_functions` take values only from a fixed
    list (software, data, product, design, marketing, communications, sales,
    business-development, customer-success, operations, project-management,
    finance, accounting, legal, policy, people, research, engineering,
    field-technician, video-media, education, supply-chain) so `discover.ts`
    can match a person's function to fields without fuzzy matching. It is a
    review rule in `data/*.yaml` and CLAUDE.md, not a CHECK constraint, so a
    new function is one edit to both.

30. **Discovery is one structured call with server web tools, and re-runs
    are stable.** `discover.ts` calls `structured({ step: "discover" })` with
    `webTools()` in the same request (the API accepts both together); a 400
    falls back to a two-call design (research via `streamText`, then shape
    via `structured`) inside the same module. Every field and role written to
    the profile carries the reference-collection id in `extra.Ref`
    (`- **Ref:** offshore-wind`), which is how a re-run updates in place
    rather than adding an `F7` duplicate, and a re-run never moves a field the
    user set to accepted/rejected/unsure back to candidate. Recommendations
    that cite no active card or carry no non-blocked source are dropped and
    counted, never silently kept. Measured cost: ~$0.50 and ~3 minutes per
    profile at `high` effort, roughly half of it the cached catalogue block.
    (Web tools, the two-call fallback and the "no source → dropped" rule are
    retired by D44.)

    **An identity key is one thing.** Whatever key an apply-back path dedupes
    on must be the key it matches existing rows on, or two drafts survive
    validation and then collapse onto one profile row (Gate 1 finding).
    `identityKeys()` in `discover.ts` is the single owner of that key for
    fields and roles — ref first, then lowercased name, matching
    `findExistingField` / `findExistingRole`; `cardKey()` in `cards.ts` is the
    equivalent for card ids and is case-insensitive, so a model answering `c3`
    revises `C3` rather than both duplicating and excluding it. Refs are
    stored trimmed and compared trimmed on both sides. A draft that
    normalization *rejects* is a malformed answer, never a decision to
    exclude the card it addressed.

31. **One turn endpoint; the browser picks the step; NDJSON back.**
    `POST /api/turn` takes a `TurnRequest` (`session.ts`); `src/lib/turn.ts`
    dispatches on `step` and returns `{ message, profileMd, pills }` with the
    *whole* canonical `profile.md` every turn — the server keeps nothing. The
    wire format is NDJSON (`turn-stream.ts`): progress `delta`s while a slow
    step runs, an empty heartbeat delta every 15s so proxies never see an
    idle stream, then exactly one `final` or one `error`. The browser picks
    the step in `workspace.ts` (`nextStep`): paste → `cards`; a missing
    preference → `elicit`; no fields → `discover`; otherwise `explore`, and
    the Fields/Queries tabs force `explore`, `queries` and `revise`. Message
    conventions the server parses: `Explore F3: <name>` (first `F\d+` wins;
    no id → a "which field?" reply with pills, no model call), the
    `GENERATE_QUERIES_TEXT` sentence (routed to `queries` even on the
    `explore` step so the pill works after discovery), and "go". An
    elicitation pill click is applied by `applyPillAnswer` without a model
    call; free text goes through `interpretAnswer`. Errors reach the user
    only through `turnErrorMessage`: our own input errors verbatim, every
    model/SDK error as a fixed sentence, and the route logs the error *class*
    and step only. Gotcha: Next 16 refuses a route file whose `maxDuration`
    is an imported constant or that exports anything but segment config and
    handlers, so `route.ts` says `800` and `route.test.ts` pins it to
    `MAX_DURATION_SECONDS`.

32. **`boards.ts` is the client-safe owner of job-board text.**
    `BOARD_LABELS`, `ALERT_STEPS`, `BOARD_NAME_KEY`, `RETIRED_KEY` and
    `RETIRED_REASON_KEY` live in `src/lib/boards.ts` with no server imports,
    because client components cannot import `queries.ts`; `queries.ts`
    re-exports them. Steps 2.3 and 2.4 each wrote an `ALERT_STEPS`; the 2.4
    copy survived because it is phrased "look for…" so a board's UI change
    does not make it wrong. A revision never deletes a query: an untried one
    it retires keeps its id and gets `Retired: yes` plus a reason, and the
    Queries tab shows it struck through.

33. **Worker worktrees start from `main`, not the phase branch.** The Agent
    tool's `isolation: worktree` branched every Phase 2 worker from `main`;
    each had to `git checkout -b <step> phase-N` before starting, so the
    brief now says so. Those worktrees under `.claude/worktrees/` are full
    checkouts that ESLint walks (576 phantom errors), so `.claude/**` is in
    `globalIgnores`, and the orchestrator removes worktrees and their
    branches right after merging.

34. **One turn is in flight at a time, and the client owns abandoning it.**
    `Workspace` keeps a turn-generation counter and an `AbortController`: a
    reply only commits while its turn is still the current one, and "Start
    over" and import bump the counter and abort first, so a reply in flight
    cannot re-commit the server's `profileMd` over the session that just
    replaced it. A turn returns the *whole* `profile.md`, so the local profile
    edits (field status, card exclude, skill confirm/reject) are disabled
    while `busy` and refused by `editProfile` behind that; the send paths are
    guarded before the draft is cleared, so a refused send never eats what the
    user typed. A mid-stream failure is caught and shown as an error bubble —
    `send` is called as `void send(...)`, so an uncaught one would be silent.

35. **The blocked-host audit reads every segment of a call, not the last
    message.** `llm.ts` returns `messages` (each response of one logical call,
    `pause_turn` continuations included) alongside `message`, and
    `explore.ts` runs `assertNoBlockedFetches` over all of them: the paused
    segments are exactly where the server tools ran, so checking only the
    final response left the PRD guarantee (D13, D19) half-enforced. A
    client disconnect now stops the turn at the next step boundary — the
    route's progress callback throws once the stream is cancelled — but a
    model call already in flight still completes, which is `llm.ts`'s
    deliberate choice so the usage row stays exact. (Reversed by D45: the
    call in flight is now aborted.)

36. **Location and work mode are board filters, not elicitation questions.**
    `ELICIT_ORDER` is now `climateInterests`, `seniority`,
    `retrainingAppetite`: the initial conversation no longer spends a turn
    asking where someone wants to work or whether they want remote. Both stay
    `PreferenceKey`s in the `profile.md` contract — inferred from the resume
    by `inferPreferences`, editable in the Profile tab, and still settable
    from query feedback via `preferenceEdits` ("bad fit: these are all in
    Texas" is the user volunteering it, not us asking). What changed is that
    generated query strings carry no place names and no remote/hybrid
    wording; the queries prompt takes location and work mode as context for
    which fields and employers are realistic, never as literal query terms.
    `ALERT_STEPS` in `boards.ts` instead tells the person to set that board's
    own location filter and its remote/hybrid filter, in the "look for…"
    house style of D32 — every major board already ships those filters, and
    a filter the board maintains beats a term hacked into the keyword box.
    Elicitation completeness is therefore scoped to the asked keys
    (`isElicitationComplete` in `elicit.ts`, which `workspace.ts`'s
    `nextStep` now calls instead of `missingPreferences`), or a profile with
    no inferable location would never leave the elicit step.

    Whether these two should nonetheless be asked early for *some* fields is
    an open product decision, parked in `docs/backlog.md` §2. (Seniority
    is no longer asked either: D48.)
    (Changed by 2026-12-17-default-3: nothing is inferred.)

37. **Exploration-first UI from the design handoff (2026-09-20).** The
    field board is the product spine; chat is demoted to a right rail; there
    are no top-level tabs. The spec is
    `docs/design_handoff_climate_career_exploration/README.md` plus the
    prototype HTML read as markup, not ported: `support.js` is a prototype
    runtime and stays out of `src/`. Shipped as is: the colour, type,
    spacing, radius and shadow tokens (as CSS custom properties in
    `globals.css`), Instrument Sans and IBM Plex Mono through `next/font`,
    the three animations. Deliberately not shipped: the prototype state bar,
    the dark scheme (light-only until the design has one), a responsive
    layout below ~900px (the pilot is desktop Chrome), and the percentage fit
    bar (D39). States the handoff has none for: turn errors and parser
    warnings render as a bubble in the rail; the Fields step before
    discovery, and a discovery that returns zero fields, show a "Match
    fields" button with a one-line note. (The rail and the field board are
    replaced by one column and the Roles screen: D49, D50.)

38. **The flow is sequential and discovery is started by the user.** Start
    runs `cards` (which also infers preferences). The Highlights screen then
    asks the three preference questions in the rail; pill answers apply
    locally with no model call, so `interpretAnswer` is unreachable from the
    UI and stays for scripts and a later composer. "Match fields" runs
    `discover` and shows the pending screen. It never auto-starts: the person
    excludes highlights first, and discovery costs about $0.50. One turn in
    flight at a time stands (D34), so the handoff's concurrent matching,
    field counts ("5 of 6 in", "two more fields") and time estimates are not
    built; the pending screen shows elapsed time and the real progress lines
    the server streams. (Two questions now, inline on Highlights, and the
    button reads "Find climate roles": D48, D49. Superseded by D54: one
    optional question, and the button no longer waits for an answer.)
    (Changed by 2026-12-17-default-1: roles can be found straight from the Resume page.)

39. **The expanded field card renders from discovery data; explore leaves
    the beta path.** `discover.ts` gains, per field: `fitLevel`
    (`strong | some | stretch` — three labels drawn at three fixed widths;
    a model-produced percentage is false precision), `sector` (one line),
    `summary` (two sentences), `chips` (3–4 transferable skills), `evidence`
    (`{cardId, why}` per cited card, rendered as the evidence lines) and an
    `ask` (`{question, key, placeholder}`) attached to the uncertainty.
    `profile.md` gets them as known keys on fields (`Sector`, `Fit level`,
    `Summary`, `Chips`, `Evidence`, `Ask`), cards get an optional `Years`,
    and the fixtures are regenerated in the same commit. The first-run notes
    box is appended to the pasted text under a `Notes:` label and the cards
    step reads constraints from it into preferences. `explore.ts` and
    `try:explore` are kept but no UI path reaches them: the handoff has no
    place for example posts, keywords or day-to-day text. A "Dig deeper"
    button that fills a fourth block is backlog, and PLAN.md's alpha goal
    now counts expanded fields, not explored ones. (The expanded card is
    gone; the same discovery data renders as a field heading on the Roles
    screen: D50. Explore still has no UI path.)

40. **Queries are written per field from the roles the person ticked.**
    Roles get a `Selected: yes | no` key. The expanded card's CTA sends a
    `queries` turn naming one field (a new `TurnInput` kind carrying the
    field id; the `GENERATE_QUERIES_TEXT` sentence convention is retired).
    The call returns exactly three queries, one each for linkedin, indeed
    and climatebase, every one serving that field only — never a query
    across fields, because boards rank against a coherent role profile. The
    2–4-per-board, twelve-total batch over accepted and unsure fields is
    retired. The field's mark (Interesting / Unsure / Not for me, stored as
    the existing `accepted | unsure | rejected` statuses) and its selected
    roles go to the prompt as context, and the Searches screen orders groups
    Interesting first. Revision (D32) is unchanged. (Superseded by D47.)

41. **Feedback keeps the good/bad contract; accept-or-keep is a whole-turn
    undo.** The four verdicts map to `good` (Good fit) and `bad` (Partly
    right, Wrong roles, No results); the verdict label and the reason chips
    are prefixed into the `reason` text, so `QueryFeedbackSchema` and the
    revise prompt do not change. The browser keeps the pre-turn `profileMd`:
    "Accept and use" keeps the returned profile, "Keep the old one" restores
    the snapshot, and editing the revised text is a local `setQueryText`
    edit. Copy timestamps ("copied 6 min ago") are client state only.
    (Superseded by D51: feedback has no UI path in the alpha. Copy
    timestamps remain client state.)

42. **No free-text composer in the beta.** The rail holds the preference
    questions, the per-field asks, the working log, errors and warnings, and
    a "Change an answer" row that re-shows the preference pills (local, no
    model call). Free text would need a general chat step — a new
    `StepName`, the `llm_usage` CHECK migration (D22), a prompt module — and
    would expose an open model chat behind the passcode. Fellows' feedback to
    the builder goes through the external form link from step 3.3, never
    through the app. The profile drawer is a read-only view with export,
    import and delete: a hand edit of the whole file would need a re-run and
    can break the sections the app writes. Corrections happen through the
    UI: the card Edit form, Exclude, the marks, and "Change an answer".
    User control over the profile (PRD) is met by those, and by export. A
    scoped "ask about the open field" step (read-only, no tools) is the
    first candidate after the pilot starts; it is in `docs/backlog.md` §5.
    (The rail is gone, D49, and the marks and feedback with it, D50, D51;
    no composer and the read-only drawer stand.)

43. **A per-field ask writes a preference and does not re-rank.** Answering
    a field's question appends `<key>: <answer>` to the profile's other
    preferences locally, opens the drawer to show it, and flips the field's
    button to "Noted". No model call; the next discovery or revision reads
    it. The handoff's "it sharpens the ranking" is not promised in copy.
    (The ask is now a text box under the field heading on the Roles screen,
    with "Save answer"; the no-re-rank rule stands: D50.) (Superseded by
    D57: the ask is no longer shown; discovery still writes it.)

44. **Opus 5.5 at `medium`, and discovery recalls rather than searches
    (2026-09-24).** Discovery took 157–252s on Opus 5 at `high` with up to
    8 searches and 4 fetches, grew with each field key 2b.2 added, and ran
    into both a 300s non-streamed request timeout and its 16K output cap. One
    run per variant on the videographer fixture (§6): Opus 5.5 at `medium`
    with the same tools took 109s and $0.40; with no web at all, 65s and
    $0.20, with the same six fields and every fit level kept. So:
    - The model was `claude-opus-5-5` for every call (priced $4 / $20 per
      MTok, cache read $0.20, 5-minute cache write $5); D46 moved `queries`
      and `revise` to Sonnet 5.5, and discovery stays on Opus 5.5. Opus 5.5
      rejects disabled thinking and defaults to `medium`, so every call
      still sets effort explicitly.
    - `discover` joins `cards` and `elicit` at `medium`. `queries` and
      `revise` stayed `high` here: short calls, not re-measured (now
      `medium` on Sonnet 5.5: D46).
    - **Discovery has no web tools.** The baseline is how well Opus 5.5
      does from the reference collection plus what it already knows. A
      larger catalogue of roles and occupations is the planned next source;
      unbounded web search is unlikely to return. The two-call fallback
      (which existed only because server tools and structured output might
      not combine) and its research prompts are deleted.
    - **Sources are catalogue URLs only.** With no search, any other URL is
      one the model remembers, and a remembered URL can be wrong. The
      validator removes and counts every source the catalogue does not
      list. A field or role outside the catalogue is kept with no sources —
      it is named from the model's knowledge — so D30's "no non-blocked
      source → dropped" rule is retired; the card-citation rule stands.
    - `explore.ts` keeps its web tools; no UI path reaches it (D39).

    Re-check with the Phase 3 evals (3.1): if recalled fields turn out
    wrong or generic, the catalogue comes first, then bounded search.
    (Superseded in part by D61: the app no longer reads the catalogue, and
    "sources are catalogue URLs only" now describes the catalogue arm.)

45. **Every model call streams, has a 3-minute deadline, and stops when the
    browser goes away (2026-09-24).** Supersedes D27's timeout arithmetic and
    reverses D35's "a call in flight still completes".
    - `structured()` streams like `streamText()` (`messages.stream()` +
      `finalMessage()`), so no HTTP timeout sits under a long answer and
      the SDK can no longer silently restart one at 300s. Both shapes share
      a 32K output cap.
    - `CALL_TIMEOUT_MS = 180_000` bounds one logical call — every attempt,
      retry and `pause_turn` continuation — through one `AbortSignal`;
      past it the call fails with `LlmTimeoutError` and the user sees a
      fixed sentence. Measured calls run 15–110s. `REQUEST_TIMEOUT_MS`
      equals it, and `maxDuration` stays 800s because a turn makes a few
      sequential calls.
    - `CallRequest.signal` aborts a call (`LlmCancelledError`). The turn
      route fires it when the response stream is cancelled or the request's
      own signal aborts; `runTurn` wraps each step's `Llm` in `withSignal`,
      so the step modules pass it on without knowing about it. Leaving the
      page mid-discovery no longer pays for the whole call.
    - An aborted call still writes its one usage row (D21). The stream's
      `message_start` gives input and cache tokens, and `message_delta` the
      running output count; output tokens generated after the last delta
      are not reported, so an aborted row undercounts output. A call aborted
      before any response started writes no row.

46. **Model per step: `queries` and `revise` on Sonnet 5.5 at `medium`
    (2026-11-18).** (Superseded by D52.) Decided after the first browser run. Writing one search
    string per role is short, constrained work, and Sonnet 5.5 is $2 / $10
    per MTok against Opus 5.5's $4 / $20. Narrows D44's "Opus 5.5 for every
    call"; discovery on Opus 5.5 at `medium` with no web tools stands.
    - `MODEL` becomes `MODEL_BY_STEP` in `llm.ts`: `queries` and `revise` →
      `claude-sonnet-5-5`; `cards`, `elicit`, `discover` and `explore` stay
      `claude-opus-5-5`. Change the table, not the call sites.
    - `EFFORT_BY_STEP.queries` and `.revise` go from `high` to `medium`.
      Sonnet 5.5 defaults to `high` and Opus 5.5 to `medium`, so effort
      stays explicit on every call. Adaptive thinking, structured outputs,
      streaming, the 32K cap and the D45 deadline apply to both models.
    - `PRICE_PER_MTOK` is keyed by model id. Sonnet 5.5: input $2, output
      $10, cache read $0.10, 5-minute cache write $2.50. `costUsd` takes
      the model that ran; an unpriced id throws `LlmConfigError` rather
      than pricing a call at zero.
    - The usage row's existing `model` column says which model ran; no
      column is added. `pnpm smoke:llm` is now a `queries` call and fails
      unless its row says `claude-sonnet-5-5`.

47. **One LinkedIn query per selected role; the `queries` turn takes no
    field (2026-11-18).** Decided after the first browser run (2026-11-17):
    the person chooses roles, not fields (D50), so a search is written for
    each role they tick; LinkedIn returned accurate results, and the other
    two boards were not run. Supersedes D40's per-field, three-board
    generation.
    - A query carries a `Role` key (`- **Role:** R3`, the role it was
      written for); `Fields` keeps that role's field.
    - `QUERY_BOARDS` is `["linkedin"]`. Indeed and Climatebase searches are
      out of the alpha and in `docs/backlog.md` §3; `boards.ts` keeps their
      alert steps as data. Queries on other boards written before this
      decision stay in the file untouched.
    - The `queries` turn input is `{ kind: "selectedRoles" }` with no
      payload. `generateQueries({ sessionId, profile })` makes one model
      call for every role with `Selected: yes` across all fields; a field's
      status is not consulted. The output schema is built per call and
      keyed by role id, so exactly one draft comes back per role. The
      message carries the person's expertise and climate interests and,
      per field, its sector, summary, fit, chips, the answer to its ask and
      the searches already judged in it.
    - Each role's first untried query is replaced in place (same `Q` id),
      further untried ones for that role are retired as superseded, judged
      queries are never touched, and queries of roles no longer ticked are
      left alone. A draft that is empty or repeats a judged query fails the
      run rather than leaving a role without a search.
    - `workspace.ts`: `canWriteQueries(profile)` (at least one selected
      role), `selectedRoles`, `liveQueryForRole`,
      `buildSelectedRolesTurnInput`. `pnpm try:queries <profile.md>` takes
      no field id.
    - `revise` stays dispatchable and tested, restricted to LinkedIn; a
      revised query keeps the role of the one it replaces (D51).

48. **Seniority is out of the questions and out of role titles; skills are
    areas of expertise (2026-11-18).** The first run showed role titles
    headed by a rank ("Director of …") that a career switcher is unlikely
    to be hired into, level words that narrow a search, and skills written
    as tool names or STAR verbs that read as noise
    (`docs/ux-review-2026-11-17.md` §2, §3). Narrows D36 and D38.
    - `ELICIT_ORDER` is `climateInterests`, `retrainingAppetite`. Both are
      answered by pills alone; no question invites typed text. `seniority`
      stays a `PreferenceKey` on the profile and `inferPreferences` may
      still fill it from the cards, but nothing reads it. (Superseded by
      D54: one optional, multi-select interest question; retraining is no
      longer asked.)
    - Discovery asks for plain occupations. A post-check
      (`stripLevelWords` in `discover.ts`) strips level modifiers from role
      titles, dedupes roles within a field after stripping, and drops a
      role whose title is headed by a rank (Director of…, Head of…, VP…),
      counted in `dropped.rolesLevelTitled`. The discover prompt says
      "companies", not "employers"; `Role.companies` is unchanged.
      (2026-11-27: narrowed by D72: the title is the occupation, the name
      of the work, not a job title; the post-check is unchanged.)
    - Query text carries no level words either (`queries.ts` uses the
      level lists `discover.ts` owns); LinkedIn's own experience-level
      filter does that job.
    - Card skills are areas of expertise: short domain-level phrases, at
      most six words, never tool names or STAR verbs. Highlights shows
      them first, as "Your expertise". (Superseded by D53: headed
      "Skills", accepted unless removed.)
    - Seniority as an explicit choice on the Roles screen is in
      `docs/backlog.md` §1.

49. **One column, no rail; the profile drawer is a readable summary
    (2026-11-18).** The first run found that the rail held the questions
    that unlocked progress while the button they unlocked sat about
    1,900px down the main column, and that the rail was mostly empty after
    Highlights (`docs/ux-review-2026-11-17.md` §1). The raw `profile.md`
    in the drawer read as a developer tool (§3). Supersedes D37's rail and
    D42's rail contents; D42's no-composer and read-only-drawer rules
    stand.
    - `Rail.tsx` is deleted. The header carries the nav (1 Highlights,
      2 Roles, 3 Searches), "Your profile" and "Start over" (confirm, then
      clear this browser's copy, then first run). (Superseded by D55: four
      unnumbered items, and "Start over" only on the Resume page.)
    - Highlights holds the expertise block, collapsed cards with S/A/R
      behind "Details", the two questions inline (superseded by D54: one
      optional question), and one "Find climate roles" button. Its label is `FIND_ROLES_PILL` in `screens.ts`, which
      `turn.ts` re-exports as `GO_PILL`.
    - Pending, errors and parser warnings render in the main column. The
      assistant message a turn returns is no longer shown.
    - Every input has an `InfoTip` saying what it changes. (Superseded by
      D57: the info icons are deleted.)
    - The drawer renders `profileSummary()` from `profile-summary.ts`:
      plain labels, no ids or schema keys. Export (raw `profile.md` and the
      session JSON), import and the raw file sit behind an "Export"
      disclosure.
    - Copy rule from the review: if the user cannot see it elsewhere on
      screen, the interface does not refer to it.

50. **Roles, not fields, are the unit of choice; fields are headings with
    no marking (2026-11-18).** In the first run the Interesting / Unsure /
    Not for me row rendered broken on every card and had no visible
    effect; the choice that produced searches was ticking roles
    (`docs/ux-review-2026-11-17.md` §2, §4). Supersedes D39's expanded
    field card and D40's field marks; D43 stands.
    - `RoleBoard.tsx` and `RoleGroup.tsx` replace `FieldBoard.tsx` and
      `FieldCard.tsx`. Each field is a heading (name, sector, fit, summary,
      "Draws on: <card titles>", uncertainty, and the optional ask as a
      short text box saved with `addOtherPreference`, no re-rank) with its
      roles beneath as rows with a checkbox. (Superseded by D57:
      no sector line and no ask; "Based on" replaces "Draws on".)
    - Card ids in a role's why are rendered as card titles
      (`citationsToTitles` in `screens.ts`); prompts still cite by id.
    - No marks, no rank numbers, no per-field write button. One sticky
      button, "Write LinkedIn searches for N roles".
    - Field `Status` and its values stay in the `profile.md` contract;
      nothing in the UI writes them now.
    - **Open, to revisit:** how the user tells us whether a field interests
      them at all, now that the marking row is gone (`docs/backlog.md` §2).

51. **Query feedback and revision have no UI path in the alpha
    (2026-11-18).** In the first run, rating a search meant choosing twice
    with different words, and nothing told a revised query apart from the
    old one (`docs/ux-review-2026-11-17.md` §4, §5). Getting that right is
    its own design problem, so the alpha ends when the person has run the
    LinkedIn searches. Supersedes D41.
    - `Feedback.tsx` and the verdict, revision and snapshot helpers in
      `screens.ts` are deleted; `View` has no feedback panel.
    - `revise` is kept on the server like `explore` (D39): dispatchable,
      tested, restricted to LinkedIn, and reached only by
      `pnpm try:queries --revise`. The `feedback` turn input and
      `QueryFeedbackSchema` are unchanged.
    - The feedback loop (what is rated, where, what a rating may change,
      how a revision is shown) is its own later milestone,
      `docs/backlog.md` §4.

52. **Searches (`queries`, `revise`) run on Opus 5.5 at `medium` again
    (2026-11-20).** Reverses D46. In the 2026-11-19 browser run the
    searches Sonnet 5.5 wrote paired a role's title with generic climate
    terms ("green jobs", "climate careers") instead of the field's own
    vocabulary, so they were too general to be worth the saving.
    - `MODEL_BY_STEP.queries` and `.revise` → `claude-opus-5-5`; all six
      steps now run on Opus 5.5 (D62 then moves `discover` to Fable 5.2).
      `EFFORT_BY_STEP` is unchanged: `explore`
      `high`, every other step `medium`, always sent explicitly.
    - The `ModelId` union and the Sonnet 5.5 row in `PRICE_PER_MTOK` are
      kept, so a later switch is a one-line table change. `costUsd` still
      prices each call by the model that ran.
    - `pnpm smoke:llm` stays a `queries` call and now fails unless its row
      says `claude-opus-5-5`.

53. **Skills are accepted unless removed (2026-11-20).** Decided after the
    2026-11-19 browser walkthrough: asking the person to keep or remove
    each inferred skill read as doubt about their own experience, and an
    untouched skill was silently dropped. Before this, an inferred skill
    the person never confirmed reached neither discovery nor the search
    prompts, so this changes what both see.
    - `activeSkills(p)` in `profile.ts` (`confirmed` then `inferred`,
      deduplicated case-insensitively, minus `excluded`) is the one list
      prompts and screens read: `renderPreferencesForDiscover`, the
      `# Skills` block and `Areas of expertise` line in `queries.ts`, the
      Highlights screen and the drawer summary.
    - The three buckets stay in `profile.md`; no format change and no
      fixture regeneration.
    - `confirmSkill` (`cards.ts`) and `confirmProfileSkill` (`workspace.ts`)
      are deleted; `restoreSkill` / `restoreProfileSkill` are added so a
      removal can be undone.
    - Highlights shows one "Skills" row under the note "Inferred from your
      resume.", each tile with a single ×; removed skills follow as muted,
      struck tiles with a + to add them back. No ✓ and no info icon;
      `INFO_TIPS.removeSkill` is deleted. The drawer lists one skills
      section with removed ones struck.
    - The copy follows `docs/design-language.md` principle 6 (trust the
      inference; the reader removes, never confirms) and principle 7
      ("Skills", not "Your expertise").

54. **One optional, multi-select interest question; no retraining question
    (2026-11-20).** Decided after the 2026-11-19 browser walkthrough: two
    required questions held the button back, the retraining pills asked
    the person to rate themselves before seeing a single role, and the
    interest pills came from the catalogue's coarse `sector_group`s with a
    "Not sure yet" escape. Supersedes the two pill-only questions of D48.
    - The Highlights screen asks one question, "Which area of climate work
      interests you most?" (`QUESTION_LABELS.climateInterests` in
      `screens.ts`), under the note `INTEREST_NOTE`, with six fixed
      `aria-pressed` toggle pills: `CLIMATE_AREAS` in `elicit.ts`, label and
      value the same. Any number may be picked; there is no "Not sure yet"
      pill, because picking nothing means "rank on fit alone".
      `toggleClimateInterest` (pure, case-insensitive) writes a pick
      locally with no turn; removing the last one deletes the preference.
      `ELICIT_ORDER` is `["climateInterests"]`.
    - `findRolesGate` needs only one active highlight; its enabled note is
      "You can come back and change any of this." (principle 9 in
      `docs/design-language.md`: reversibility, not duration).
    - Interests rank, never filter (design-language principle 2).
      Discovery rule 5 as shipped defines "comparable" fit as fit level
      `strong` or `some`: every field in a named area at those levels ranks
      above every field outside; only a `stretch` field in a named area
      gives way. A named area never removes a field, and the model judges
      which area a field belongs to from the work, not from the
      catalogue's coarser `sector_group`.
    - Live check (2026-11-20, videographer fixture,
      `--interest="Energy,Carbon Removal"`, $0.24, 80s): six fields, the
      four in the picked areas first, the two outside fields still listed.
      A first run with the looser wording interleaved outside fields, which
      is why "comparable" was defined.
    - The retraining question is gone. `retrainingAppetite` stays a
      preference key that discovery reads; it is filled from the notes
      box, and `inferPreferences` may still infer it from the cards at high
      confidence. `inferPreferences` no longer writes climate interests, so
      a pick is always the person's own, and it makes no call when only
      climate interests are missing.
    - Discovery's `summary` must not repeat or paraphrase the field's name:
      it is shown directly under it (2b.18 keeps the summary on the Roles
      screen).
    - `try:discover` takes `--interest=<comma-separated areas>`;
      `--retraining` is gone. `listSectorGroups` is deleted, and the cards
      turn no longer carries sector groups to the browser
      (`QuestionContext`, `QuestionView.answer`, `answerRows`,
      `INFO_TIPS.answer` are deleted from `screens.ts`; `interestPills`
      renders the six pills with their pressed state).
    (Changed by 2026-12-17-default-1: the question is on the Resume page.)

55. **A four-item nav and a Resume page that holds "Start over"
    (2026-11-20).** From the 2026-11-19 browser walkthrough.
    - The nav is Resume · Highlights · Roles · Searches (`NAV_STEPS`,
      `NAV_LABELS` in `screens.ts`): no numbers, always shown, steps not yet
      reached disabled, every reached step a link back. This fixes the
      Highlights item, which landed on Roles once fields existed. The
      `firstRun` screen is renamed `resume`.
    - The Resume page (`ResumeScreen.tsx`) has two states, chosen by
      `resumeView` in `screens.ts`. Before any card: the entry form, both
      boxes starting from `profile.inputs` (non-empty only when an earlier
      Start failed), each with one visible label and no placeholder. Once
      cards exist: the stored resume and notes read-only, or "This profile
      was saved without its resume text." for a profile saved before D56;
      editing the resume and reading it again is not built
      (`docs/backlog.md` §1).
    - "Start over" lives only on the Resume page, behind a native `<dialog>`
      (`StartOverDialog.tsx`, `showModal()`, no `window.confirm`) that
      offers "Download profile" first: the same JSON the drawer's Export
      writes and Import reads back (`saveSessionExport` in
      `src/components/shell/save-file.ts`).
    - The green mark is removed from the header. Re-running discovery from
      Highlights updates the roles; the note under the button says so.

56. **What the person types is kept in the profile (2026-11-20).** The
    user's decision: inputs are stored in the profile alongside selections,
    "so the user can always see what they've input and it lets the user
    revisit prior pages". This reverses the earlier stance that the pasted
    text is not kept.
    - `## Inputs` is the eighth section, between `## Queries` and
      `## Session Notes`, with `### Resume` and `### Notes`. Every line is
      written as a `> ` quote (a blank line as a bare `>`), so pasted
      markdown is never read as profile structure; reading strips exactly
      one `>` and one space. Unknown `###` blocks under it survive a round
      trip, so a later input needs no format change.
    - Normalisation (`normalizeInputText`): CRLF and CR become LF, trailing
      whitespace per line and outer blank lines are dropped.
    - The browser writes it when Start is pressed (`recordStartInputs` in
      `workspace.ts`), before the turn is sent, and sends the turn from
      that recorded state, so a failed read keeps what was typed. Nothing
      is recorded when the text exceeds the message cap. The cards step
      still reads its text from the message.
    - No prompt reads `inputs`: the raw resume carries contact details, and
      the cards are what every later step reasons from.
      `serializeProfileForPrompt` omits the section, and marker tests pin
      all five prompts (elicit, discover, explore, queries, revise).
    - It stays in `localStorage` with the rest of the profile and travels in
      each turn's request body; the server remains stateless and logs no
      bodies.
    (Changed by 2026-12-17-default-1: no notes are asked for or kept.)

57. **Highlights, Roles and Searches say each thing once (2026-11-20).**
    From the 2026-11-19 walkthrough, and the user's answer that the field
    summary stays. Applies `docs/design-language.md` principles 3 ("say a
    thing once per screen"), 10 ("evidence behind a click"), 11 ("do not
    interrupt a choice with a question") and 12 ("simplify first"); mostly
    deletions. Supersedes the inline ask of D43 and D50, D50's "Draws on",
    and D49's info tips.
    - **Roles:** under a field title only the fit label, the move label,
      "Based on" and the two-sentence summary remain, then "Not sure yet:".
      The sector line restated the title and went. The follow-up question
      (question, textarea, "Save answer", "Change") interrupted a
      selection screen and went; discovery still writes `Sector` and `Ask`
      to the profile and `addOtherPreference` stays in `profile.ts`, with
      their fate in `docs/backlog.md` §2, §4. The summary stays because it
      says what the work is and why the person fits, which the title does
      not (discovery is told not to restate the name, D54).
    - **"Based on" replaces "Draws on":** a disclosure button
      (`aria-expanded`) on the fit row; expanded, one line per cited
      highlight, in citation order and deduplicated by card: its title and,
      where the field has an evidence line for that card, that sentence
      with card ids rendered as titles. `RoleGroupView.basedOn` in
      `screens.ts`; `ask`, `askAnswer` and the `onAnswerAsk` prop chain
      are deleted.
    - **Footer button:** "Write LinkedIn searches" at zero, with "Tick at
      least one role first." beside it; "… for N roles" otherwise, with no
      note, so "N roles ticked" no longer repeats the button's count. Same
      in the Searches screen's "no search yet" block.
    - **Highlights:** the lead says what highlights are for ("Every
      suggested field and role is tied to at least one highlight. Skills
      sum up what you know across them and shape your searches."); the
      "N of M highlights used to match roles" note is gone. Years are off
      the cards, the editor and the drawer summary; `Years` stays on the
      card in `profile.md`, the cards prompt still fills it and an edit
      keeps it.
    - **Searches:** the "Get new matches by email" disclosure is off the
      search card; `ALERT_STEPS` stays in `boards.ts` as data.
    - **Info icons** are deleted outright (`InfoTip.tsx`, `INFO_TIPS` and
      their CSS): each one repeated the page or the button it sat on.

58. **The latest discovery run is the person's list (2026-11-21).** A
    re-run used to upsert only what it returned, so fields and roles from
    earlier runs stayed on the Roles screen in their old order, ticks
    included, and "Write LinkedIn searches" still wrote a search for a role
    resting on a highlight the person had since excluded (Gate 2b code
    review). Since D50 no screen can remove a field, so nothing else could
    clear them.
    - `applyDiscovery` moves the fields a run returns into that run's rank
      order and marks every field and role it did not return
      `- **Dropped:** yes` (`DROPPED_KEY`, `isDropped` in `profile.ts`),
      un-ticking the role. A field or role the next run returns again loses
      the mark. Ids are kept, never deleted, so queries that cite them still
      resolve and no id is reused.
    - `roleGroups` and `selectedRoles` leave dropped items out, so the Roles
      and Searches screens, the drawer and query writing all see the latest
      run only. A run that writes no field leaves the profile as it was.
    - Revision (`queries.ts`) now reads every field that is not rejected:
      with no screen marking fields, discovered ones stay `candidate`, and
      the old accepted-or-unsure filter left revision with no field to add a
      search for.

59. **The research link check is a dev-only fetch path (2026-11-23).**
    Phase 2c requires every URL in `docs/research/` to resolve and none to
    sit on a blocked domain. `pnpm research:check-links`
    (`scripts/check-research-links.ts`, pure parts in
    `src/lib/research-links.ts`) is the one fetch path outside
    `src/lib/llm.ts`, allowed because it is a script no route can reach
    and it reads nothing but a status code and a redirect's `Location`.
    - A blocked URL (`isBlockedSourceHost`, the same list as D13 and D25) is
      never requested and fails the check. Redirects are followed by hand,
      each hop's host checked before it is requested, so a redirect onto a
      blocked host fails without reaching it.
    - HEAD first, one GET retry with the body cancelled unread; a generic
      user agent; 45s per URL (Eurostat pages take ~30s); 8 at a time.
    - 2xx/3xx pass. 401, 403 and 429 are reported as "refused" (the site
      answered but declines automated checks) and do not fail the run; the
      gate report lists them. Anything else fails.

60. **Reference research works from datasets, not reports (2026-11-23,
    gate G2c.1).** The 2c.1 survey showed that the jobs reports either
    carry no occupations or derive them from a few datasets (O*NET, BLS,
    ILOSTAT). Fields and roles are therefore identified from datasets read
    through their APIs or an MCP server. The O*NET database is the main
    starting point, extended by BLS and ILOSTAT; the OECD's datasets are
    derived from its publications and from O*NET and BLS, so they are
    explored as a separate side step (2c.3b), not as the backbone. No worker extracts figures or lists from
    an analysis page or a report; a report is named only as how a dataset
    was found. This replaces the per-area report backbone proposed in
    the 2c.1 recommendation (archived, gitignored, in
    `docs/archive/2c.1-source-survey/`; committed copy at `9bad65f`). Which further datasets join
    (ESCO, the EU Taxonomy, any OECD table) is settled at G2c.2, after the 2c.3
    exploration. A script that calls these APIs is a dev-only fetch path
    like D59: no route can reach it, and it refuses blocked hosts.

61. **Memory-only discovery is the app's behaviour and the baseline arm
    (2026-11-25, step 2d.2).** The evaluation that follows the demo holds
    the pipeline constant and changes only what the model is given:
    nothing, then the O*NET-based catalogue from Phase 2c, then whatever
    comes after. The app runs the first arm.
    - A model-generated shared catalogue was considered and rejected: it
      would be a middle arm (model plus model-written data), not the floor.
    - **No URL from memory, ever.** The memory schema
      (`DiscoverOutputSchemaMemory`) has no `ref` and no `sources`, and the
      validator strips any URL from the free text of fields and roles,
      counted in `textUrlsStripped`. No `Ref` and no source is written.
    - Example companies are plain text, never links: well-known
      organisations the model is sure exist, in the US or the EU, or an
      organisation type ("a utility's grid-planning team") rather than a
      guessed name; organisations, never people (D6).
    - The prompt (`DISCOVER_SYSTEM_PROMPT_MEMORY`) frames climate work by
      ten areas, the six `CLIMATE_AREAS` plus Climate Finance, Industry &
      Materials, Nature & Water, and Corporate Sustainability & Climate
      Services, so coverage does not depend on the six interest pills.
    - The catalogue path stays behind `DiscoverOptions.catalogue`
      (`DISCOVER_SYSTEM_PROMPT_CATALOGUE`, byte-identical to the old
      prompt), reached only by `pnpm try:discover --catalogue` and the
      evaluation, the way `explore` and `revise` are script-only (D39,
      D47). The reference tables, `pnpm seed` and `pnpm db:check-rls` stay.
    - 2c.8 feeds the evaluation's catalogue arm; the app switches to it
      only if the evaluation says so.

    Supersedes D44's "sources are catalogue URLs only" for the app; it now
    describes the catalogue arm.

62. **`discover` runs on Claude Fable 5.2 at `medium` (2026-11-25, step
    2d.1).** `MODEL_BY_STEP.discover` is `claude-fable-5-2`, priced $8 /
    $40 per MTok, cache read $0.20, cache write $10 (`PRICE_PER_MTOK`,
    from the model table checked 2026-11-25). The other five steps stay on
    Opus 5.5 (D52). The request shape is unchanged: adaptive thinking,
    structured output, streaming. No server-side fallback: a refusal is
    `LlmRefusalError` and the usual error banner. Fable 5.2 needs an
    Anthropic organisation with 30-day data retention (`docs/deploy.md`).
    The 3-minute deadline is unchanged: the two measured memory-mode
    discovery calls took 61.5s and 78.8s (§6), and it would have been
    raised for `discover` alone had one passed 150s.

63. **Supabase keys use the publishable / secret names (2026-11-25, Phase
    2d deploy prep).** Supabase replaced the legacy anon and service-role
    JWT keys with a publishable key (`sb_publishable_…`) and a secret key
    (`sb_secret_…`), and the local CLI prints both as `PUBLISHABLE_KEY` and
    `SECRET_KEY`. The env vars are renamed to match:
    `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. Each
    new key runs as the same Postgres role as the key it replaces (`anon`,
    `service_role`), so RLS, the migrations and `pnpm db:check-rls` are
    unchanged. `anonClient()` and `serviceClient()` keep their names because
    they name the role, not the key. Applied migrations still say "anon key"
    in comments; they are never edited.

64. **The turn route waits for its usage rows before the function ends
    (2026-11-25, Phase 2d).** In production a full run left `cards` and
    `elicit` rows but none for `discover` or `queries`, the last call of
    their turns. The likely cause (Vercel logs were not available): the
    usage insert was fire-and-forget, the route closed the response right
    after the last call, and Vercel suspended the function before an insert
    on a cold connection completed. `recordUsage` in `llm.ts` still never
    blocks the call, but tracks each write until it settles;
    `usageWritesSettled(timeoutMs = USAGE_FLUSH_TIMEOUT_MS)` (5s) resolves
    when every write pending at call time has settled or the timeout
    passes, and never rejects. `/api/turn` calls `after()` from
    `next/server`, whose callback waits for the turn's stream `start` to
    finish (its `finally`, so the disconnect path is covered too, D45) and
    then awaits `usageWritesSettled()`. The response body is never delayed;
    only the invocation is extended, by at most 5s. No dependency added
    (`after` uses the platform's `waitUntil`).
65. **A turn waits only for its own usage rows, and memory mode strips URLs
    from every rendered string (2026-11-26, Gate 2d code review).**
    `recordUsage` also files each write under the call's abort signal, and
    `usageWritesSettled(signal?, timeoutMs)` with a signal waits only for
    those writes, so on Fluid compute one turn is never held up to 5s by
    another turn's insert; `/api/turn` passes its `abort.signal`, which
    `runTurn` puts on every call (D45). The route resolves `turnDone` first
    in its `finally`, so nothing that throws there can leave `after()`
    waiting until `maxDuration`. In memory mode (D61) field names and role
    titles go through `stripUrls` too, a field left with no name is dropped
    as surplus, and `textUrlsStripped` counts only kept fields and roles.
    `stripUrls` ends a link at a comma or semicolon before a space, the end
    or a card ID (so "https://a.org,C1" keeps its citation), keeps a
    balanced "(…)" inside a link, removes bracketed link lists with their
    separators, and treats "source" and "link" as lead-ins only with a
    colon ("open source" survives); "at" and "via" still go with the URL
    that is their object. `turnErrorMessage` keeps its `ReferenceReadError`
    sentence: `explore`, which only scripts send (D39), still reads the
    reference tables through the route.

66. **A link needs no scheme, and text is stripped of URLs in both
    discovery modes (2026-11-26, Gate 2d code review, second pass).**
    `stripUrls` and `hasUrl` used to see a link only where it began with
    `http(s)://` or `www.`, so "rmi.org/insights" in a field's summary was
    shown, and `try:discover` passed it. A bare host followed by a path now
    counts as a link (`BARE_LINK_RE` in `discover.ts`); the slash is what
    makes it one, so "350.org" alone stays a name. Three guards keep
    ordinary prose out: the host is lower case ("ASP.NET/C#" is a skill),
    it ends in a top-level domain from a fixed list ("node.js/typescript"),
    and the path starts with a lower-case letter or a digit
    ("350.org/Sunrise Movement" is two organisations). A link on a
    top-level domain outside the list, written with no scheme, still gets
    through; the list is the place to add one. Catalogue mode used to
    filter only `sources`, so a URL the model wrote into a fit, summary or
    why was written to the profile, against what D44 and D61 say.
    `validateOutput` now runs every draft through `prepareDraft` (was
    `memoryDraft`), which strips URLs from the same strings in both modes
    and keeps a catalogue draft's refs and `sources`; `textUrlsStripped`
    counts both modes, and `try:discover --catalogue` fails on a URL in the
    text as memory mode does. The catalogue arm's request (prompt, message,
    schema) is unchanged. Not done here: a memory-mode re-run still matches
    a kept field or role by its exact name or title (`docs/backlog.md` §2,
    "A re-run keeps a role only if its wording is unchanged").

67. **Each access code has a dollar cap, kept as one running total in
    `access_codes` (2026-11-26, Phase 2e.1).** The new table
    `public.access_codes` has five columns: `code_key` (the first 32 hex
    chars of the SHA-256 of a generated code, pinned to that shape by a
    CHECK; the code itself is never stored), `cap_usd`, `spent_usd`
    (default 0; both non-negative and not NaN by CHECK), `disabled` and
    `created_at`. The table is closed: RLS on, no policies, every grant
    revoked from `anon` and `authenticated`. The app reaches it only
    through two SECURITY DEFINER functions (`search_path = ''`, EXECUTE
    revoked from PUBLIC and granted to `anon` and `authenticated`), called
    with the publishable key: `access_code_budget(key)` returns one
    `(cap_usd, spent_usd, disabled)` row for a known key and none for an
    unknown one, and `access_code_add_spend(key, usd)` adds to the total in
    one atomic UPDATE, raises 22023 for a null, negative, NaN or infinite
    amount, and does nothing for an unknown key. Anyone can call them, but
    only with a 32-hex key they cannot guess, so the worst a tester can do
    with their own key is use up their own budget. There is no label
    column, nor a name, session id or time of last use: nothing
    server-side holds free text, and who holds which code is known only to
    the operator, outside the repo and the database. The per-session cap
    planned for step 3.3 (D4, and the comment in the `llm_usage`
    migration) is dropped: the session id is made in the browser and
    "Start over" makes a new one, so a cap keyed on it stops nobody.
    `llm_usage` is untouched and no usage row is linked to a code (D22
    stands). The data rule now reads, as approved by the user on
    2026-11-26: "There are two server-side writes: the anonymous
    `llm_usage` row, and one running dollar total per access code
    (`access_codes.spent_usd`). Neither holds content or identity. An
    access-code row is a derived key, a cap, a total, a disabled flag and a
    creation time." `src/lib/budget.ts` is the ledger over the two
    functions: `BudgetLedger` (`read`, `addSpend`), `supabaseBudgetLedger`
    (through `anonClient().rpc`), `memoryBudgetLedger` (mirrors the SQL,
    for tests), `budgetVerdict` (null or disabled is `inactive`, at or
    over the cap or non-finite is `exhausted`) and `BudgetLedgerError`,
    which carries the error code only and is never logged with a key. The
    cap value is never written into code: it is an argument to the
    operator's script that step 2e.2 adds. `pnpm db:check-rls` asserts the
    closed table and the functions' behaviour (group f).

68. **Each invited person enters with their own access code, and the
    session cookie carries its key (2026-11-26, Phase 2e.3).** Codes are
    generated, never chosen: 16 characters (80 bits) shown as
    `XXXX-XXXX-XXXX-XXXX`, and the database key is the first 32 hex of the
    SHA-256 of the normalised code (trimmed, upper-cased, dashes and spaces
    dropped) with no server secret, because a code this long cannot be
    guessed and rotating `PASSCODE_COOKIE_SECRET` must not reset anyone's
    total. The cookie is now `v2.<expiry>.<scope>.<hmac>`, the HMAC
    covering `v2.<expiry>.<scope>`; the scope is the code's key or the
    marker `operator`, which is not hex and so can never be a key. Signing
    the scope means the browser cannot swap in another key. Any version but
    v2 is refused, so deploying this signs everyone out once. The token
    holds a derived key, never the code. `verifySession` (a boolean) is
    renamed `readSession` and returns `{ codeKey }` or null; `signSession`
    requires `codeKey` (null for the operator) so no caller mints a session
    without deciding, and throws on anything that is not null or a key.
    `/api/enter` reads the field `code` (was `passcode`) and runs in this
    order: when `OPERATOR_PASSCODE` is set, the typed text is compared to it
    first in constant time; otherwise the text is normalised, anything not
    16 characters of the alphabet (`isAccessCodeShape`) is refused without
    a database round trip, and the key is read through
    `supabaseBudgetLedger().read`. Three outcomes: enter, with the key in
    the cookie; the same 401 for an unknown, a disabled and a malformed
    code, so the response never says which; or a 503 when the ledger cannot
    be read, logging the error code only, never the typed text, the code or
    the key. A code that has reached its cap still enters, because the
    person's profile is in their browser and they must be able to read and
    export it; it is the next model call that is refused (step 2e.4). The
    route only reads the ledger. The operator passcode is optional, its
    sessions carry no key and are not metered, so it is for the operator and
    local work only. There is no rate limiting on `/api/enter`: an 80-bit
    code makes guessing pointless. D5 (one shared passcode) is superseded
    for invited people by this decision.
    (2026-11-27: the operator passcode, its `operator` scope and the
    null-key session are removed by D71; everything else here stands.)

69. **Every model call made under an access code is checked against the
    code's budget before it runs and charged its cost after (2026-11-26,
    Phase 2e.4).** The check lives in `src/lib/llm.ts` because every model
    call goes through it: `CallRequest.codeKey` carries the code's derived
    key (from the signed session cookie, never from the request body), and
    `runCall` reads the code's budget once per logical call — not per
    `pause_turn` continuation, not per SDK retry — after the session-id and
    tool checks and before any request. It fails closed: `LlmBudgetError`
    with reason `exhausted` (total at or over the cap), `inactive`
    (disabled, unknown, or a key that is not 32 hex characters, refused
    without a read) or `unavailable` (the read rejected, or outlasted
    `BUDGET_READ_TIMEOUT_MS`, 5s, so a hung ledger cannot hold a turn
    open); its message names the step and the reason, never the key, cap
    or total, and a refused call writes no usage row and no charge because
    nothing was billed. A caller abort during the read is still
    `LlmCancelledError`. The charge is `costUsd` added through
    `BudgetLedger.addSpend` in `recordOnce`, the one place the usage row is
    recorded, so an aborted or failed call that was billed is charged too
    (D45), and it is tracked in the same pending sets as the row, so
    `usageWritesSettled(signal)` in the route's `after()` waits for both
    (D64, D65); a zero-cost call is not charged. The overshoot bound: the
    check is before a call and the charge after it, so a code can go over
    its cap by the calls already in flight when it crosses — one call in
    ordinary use, cents — and the next call is refused. A failed charge is a
    `console.warn` with the error code only, never the key or the amount,
    and never fails the call; it undercounts, which is accepted. An
    organisation-level spend limit in the Claude Console stays as the
    backstop for both. A keyless call (the operator passcode, the `try:*`
    scripts, `smoke:llm`) is not metered and never touches the ledger.
    (2026-11-27: no longer; D71 refuses a keyless call as `inactive`.)
    `llm_usage` is unchanged: `UsageRow` gains no field, the key never
    reaches a row or a log line, and no row is linked to a code (D22).

70. **The operator passcode is read from `OPERATOR_PASSCODE`, not
    `APP_PASSCODE` (2026-11-26, G2e.1 code review).** Through Phase 2d,
    `APP_PASSCODE` held the one passcode every invited fellow was given. D68
    kept the variable and turned a match into an operator session, with no
    key and no cap, and the access-code field accepts the passcode text, so
    after the merge any fellow typing the old passcode would have run
    uncapped. Renaming the variable makes the old value inert on deploy
    whatever is still set in Vercel: `/api/enter` never reads
    `APP_PASSCODE`, and `route.test.ts` asserts that a value set there does
    not enter. The name also now says what the value is (the global naming
    rule). `OPERATOR_PASSCODE` stays optional and unset in production unless
    the operator needs it, and when set it must be a fresh value, never the
    Phase 2d passcode. Cookies from Phase 2d cannot carry over either: they
    are v1, and D68 refuses every version but v2.
    (2026-11-27: superseded by D71, which removes the operator passcode, so
    neither variable is read.)

71. **Every model call is metered: there is no operator passcode, and the
    scripts need an access code (2026-11-27, step 2e.8, decided at G2e.1
    after the code review).** Supersedes D68's operator passcode and D70.
    An unmetered path is a hole whatever its name: D70 made the old
    passcode inert, but any operator passcode is a shared secret that opens
    an uncapped session, and keyless script calls bypass the cap the same
    way. So `/api/enter` accepts only a known, not-disabled access code and
    reads neither `OPERATOR_PASSCODE` nor `APP_PASSCODE`. `passcode.ts`
    loses `OPERATOR_SCOPE` and `isValidPasscode`; `Session` is
    `{ codeKey: string }`, `signSession` throws without a key, and
    `readSession` refuses the `operator` scope. `SESSION_VERSION` stays
    `v2`: production only ever issued v1 cookies, and a local operator
    cookie is refused by the scope check. `CallContext.codeKey` is
    required and `withCallContext` always sets it. `llm.ts` refuses any
    call without a `codeKey` with `LlmBudgetError` reason `inactive` before
    any request or ledger read, so the budget read now precedes every call
    (a call's request is no longer made synchronously). Unit tests pass a
    key to an in-memory ledger instead of calling keyless. The scripts
    (`try:cards`, `try:discover` in both modes, `try:explore`,
    `try:queries`, `smoke:llm`) read `ACCESS_CODE` (server-only, scripts
    only) through one helper, `scripts/script-access-code.ts`, which
    normalises it, checks its shape, derives the key and exits non-zero
    with a plain sentence when it is missing or malformed; the key reaches
    every call through `withCallContext`, so the step modules never see it.
    No script prints the code, its key, cap or total; `smoke:llm` reads the
    total before and after its call and fails unless it rose. Every script
    therefore needs the local Supabase stack, which holds the budget. The
    operator, and agents working locally, use an ordinary code issued with
    `pnpm codes:add --cap 5` (the same cap as everyone; raising it for
    agents would be a later decision) and type the same code at `/enter`.

72. **A role is an occupation, not a job title (2026-11-27, step 2h.1,
    decided after reading generated roles).** Narrows D48. "Data Scientist"
    and "Data Science Manager" were two roles for one kind of work, and the
    choice between them is one of seniority and managing, which the Roles
    screen does not ask (D48). The field a role sits under is its industry,
    so a role reads as occupation and industry: data science in carbon
    finance. Whether someone manages people or does the work is for the
    person to decide when they read the postings.
    - A role's title is the occupation alone, the name of the work in
      sentence case: "Data science", "Product management", "Policy
      analysis", "Wind turbine service". Someone who manages people in an
      occupation is in that occupation: "Data Scientist", "Data Science
      Manager" and "Head of Data Science" are all "Data science". Where
      managing is the work itself, the occupation is named for it: "Product
      Manager" is "Product management", "Project Manager" is "Project
      management". No level word (D48 stands) and no focus after a comma
      or in brackets.
    - The industry stays the field and is not written into the title. The
      Roles screen lists roles under their field's heading, and the
      Searches cards and the profile drawer show the field's name beside
      the role, so no component changes. `profile.md`'s format does not
      change: a role's title is still one string. The header example in
      `profile.ts` is now `### R1: Video production`.
    - The same occupation may sit under more than one field: a role is the
      pair. The discovery prompts drop "Do not repeat the same role across
      fields" and say instead that an occupation may recur, each time with
      its own "why".
    - One to three roles per field, down from two to four: with the two
      tracks merged, a floor of two invites padding. `MAX_ROLES_PER_FIELD`
      in `discover.ts` is 3. The prompts say one role is enough where one
      occupation is the honest answer, and a second or third earns its
      place only when it is different work.
    - Both prompts change (`DISCOVER_SYSTEM_PROMPT_MEMORY` and
      `DISCOVER_SYSTEM_PROMPT_CATALOGUE`), so the two evaluation arms name
      roles the same way; a catalogue role keeps its `ref` and takes the
      occupation as its title. The role schema's `title` description says
      the same, and the memory schema inherits it. The memory prompt's
      rule 2 says the person "will search for jobs in the occupations you
      name" rather than "the role titles you give".
    - `validateOutput` is unchanged: level stripping (`stripLevelWords`),
      the rank drop (`hasLevelHead`, counted in
      `dropped.rolesLevelTitled`) and the per-field dedupe all stand. A new
      pure helper, `endsInManager(title)`, unit-tested, is true when a
      title's last word is "Manager" (any case, trailing whitespace or
      punctuation tolerated; "Product management" is not a hit).
      `validateOutput` leaves such a role in place, because code cannot
      repair it ("Product Manager" is product management, "Data Science
      Manager" is data science), and `pnpm try:discover` exits non-zero on
      one, in both modes.
    - Stored profiles are not migrated. Roles are matched within a field by
      ref, then by title (`findExistingRole`), so a role stored under a job
      title does not match the occupation that replaces it: the next "Find
      climate roles" run lists the occupation as a new, unticked role and
      marks the old one dropped and un-ticked (D58). A unit test in
      `discover.test.ts` pins this (a ticked "Video Producer" is dropped
      and un-ticked; "Video production" is appended unticked). Until that
      run an old-title role can still be ticked and searched, so the search
      prompt reads both forms (D73).
    - Not in this decision: rewriting titles in stored profiles; a choice
      between managing and practising, or any seniority choice, on the
      Roles screen ("Seniority as a choice" stays in `docs/backlog.md`);
      the titles in `data/example_roles.yaml`, which stay job titles
      because they describe role profiles; any change to `profile.md`'s
      format or to a component. `src/lib/explore.ts` (reached only by
      scripts, D39) keeps its own `MAX_ROLES_PER_FIELD = 4` and its "2-4
      roles" line.

73. **A search covers both tracks (2026-11-27, step 2h.2).** Follows D72.
    The person has not been asked whether they want to manage people or do
    the work, so one search has to return both kinds of posting, and they
    decide when they read them. Step 1 of `QUERIES_SYSTEM_PROMPT`'s build
    order (the title group) now starts from the role's occupation and
    writes two to four job titles employers post for it, joined with OR:
    the title of someone who does the work, the title of someone who
    manages the people doing it where the occupation has one, and an
    alternate title for the same work when employers commonly use one. For
    "Data science": `"data scientist" OR "data science manager"`.
    - An occupation that is itself managing ("Product management") is
      covered by its own title ("product manager") and needs no second
      manager title. An occupation with no commonly posted people-manager
      title (many skilled trades) gets none invented.
    - "Manager" in a posted title names a job, not a level: `NO_LEVEL_WORDS`
      and the level lists `discover.ts` owns are unchanged (D48 stands).
      Senior, Lead, Head of, Director and the rest stay out of query text.
    - A role still stored under a job title from an earlier run, with or
      without a focus after a comma or in brackets ("Staff Data Scientist,
      program measurement"), is read as its occupation (data science) and
      gets the same title group; the focus may still feed the field group
      (step 2).
    - The made-up example shape in the prompt is now `(recruiter OR
      "talent acquisition specialist" OR "recruiting manager") AND (solar
      OR "community solar" OR "energy storage")`.
    - The uniqueness rule now says: two roles in the same field share field
      terms, so their title groups must differ; the same occupation can sit
      under more than one field, those roles share a title group, and it is
      their field terms that must differ.
    - `REVISE_SYSTEM_PROMPT` (the scripts-only `revise` step, D51) said
      "Build the query from role titles…", which would have built from
      "Data science" itself; it now says to build from the job titles
      employers post for the role's occupation (doing the work and, where
      the occupation has one, managing the people who do it).
    - No code logic, schema, signature, test or script changed.
      `scripts/try-queries.ts` is untouched and does not check the title
      group; the live check in §6 was read by hand.
    - Not in this decision: any choice between managing and practising on
      the Roles or Searches screen; rewriting stored role titles.

74. **Phase 2h review fixes (2026-11-27, G2h.2).** `/code-review` on
    `phase-2h` found what D72 and D73 left open. Fixed:
    - **A role listed away from its field carries the field's name.** D72
      lets one occupation sit under two fields, so two ticked "Data
      science" roles read the same wherever no field heading is above
      them. `SearchLine` in `profile-summary.ts` gains `fieldName`, the
      drawer's Searches rows show it after a middle dot and are keyed by
      title, field and query (the summary carries no raw ids), and the
      Searches screen's "no search yet" note comes from
      `missingSearchesNote` in `screens.ts` (title · field). This touches
      two components, which D72 expected not to need.
    - **Dropped roles are counted.** `DroppedCounts` gains `rolesSurplus`:
      a role beyond `MAX_ROLES_PER_FIELD` (now 3) or repeating an earlier
      role in its field. Both were left out without a count; the discover
      message now says "N roles beyond the number shown per field".
    - **The discover message lists only live roles.** `fieldBlock` in
      `turn.ts` skips a role marked dropped (D58), which every re-run on a
      profile with old job titles now leaves beside its replacement.
    - **Occupations named for lead or staff keep their first word.**
      "lead remediation", "lead service line", "lead pipe" and "staff
      augmentation" join `LEVEL_WORD_OCCUPATIONS`, since D72's sentence
      case puts such a word first.
    - **`pnpm try:discover` fails on a focus in a title.** `hasTitleFocus`
      (a comma or a bracket) joins `endsInManager` as a reported, not
      repaired, D72 check.
    - Not changed: a ticked old-title role is still dropped and un-ticked
      when a run returns its occupation (D72, "stored profiles are not
      migrated"), and a field whose only role was dropped still reaches
      the Roles screen with its "No roles under this field yet." state;
      `pnpm try:discover` already fails on a field with no role.

75. **A `dev` branch with its own URL, database and secrets sits in front
    of production (2026-11-30, Phase 2i).** Fellows now use what `main`
    serves, so a change needs somewhere to be tried that they never see.
    - **Branches.** `main` is production and changes only by a release: a
      PR from `dev` into `main`, merged with a merge commit, never
      squashed, so the two branches keep one history. `dev` is long-lived
      and cut from `main`. A phase branch is cut from `dev` and its PR
      targets `dev` (`gh pr create --base dev`); GitHub's default branch
      stays `main`. An urgent production fix is a branch from `main` with
      a PR into `main`, and `main` is merged back into `dev` the same day.
    - **One Vercel project.** `dev` gets a fixed domain assigned to the
      branch (`climate-job-search-dev.vercel.app` if it is free). Vercel
      Authentication stays on for the project. The dev domain alone is
      listed as a Deployment Protection Exception, so a tester reaches it
      without a Vercel account while every other preview still asks for a
      Vercel login. The app's access-code gate covers every path on the
      dev domain, as it does in production.
    - **Fallback, if the exception is not offered on the plan:** a second
      Vercel project whose production branch is `dev`. A project's
      production domain is never behind Vercel Authentication, so no
      protection setting changes. The branch rules above stay the same;
      the cost is environment variables kept in two projects.
    - **Nothing is shared with production.** A second Supabase project
      holds dev's `access_codes` and `llm_usage`, with the same
      migrations. Vercel's Preview environment holds only dev values: the
      dev Supabase URL and publishable key, its own
      `PASSCODE_COOKIE_SECRET`, and its own `ANTHROPIC_API_KEY`, from a
      separate Console workspace with a monthly spend limit. So a
      production code is unknown on dev and a dev code is unknown in
      production, a cookie from one is refused by the other, and a test
      never moves a fellow's total or adds a production usage row. Every
      PR preview uses the same dev values. No production value is ever
      set in the Preview environment.
      (2026-12-03: the Anthropic key is the exception, shared with
      production; see 2026-12-03-default-2. The Deployment Protection
      Exception was dropped: dev stays behind Vercel Authentication; see
      2026-12-03-default-3.)
    - **Migrations reach dev first.** A new migration is pushed to the dev
      project when its phase PR merges into `dev`, and to production as a
      step of the release, before the `dev` → `main` merge.
    - **A visible marker.** `APP_ENV=dev` is set wherever dev is served.
      When it is set, the gate and the nav say this is the test version;
      unset means production and nothing is shown. An explicit variable
      rather than Vercel's `VERCEL_ENV`, so the marker also works under
      the fallback, where dev is a production deployment of the second
      project.
    - **How a tester switches.** Two URLs and two codes. The profile is
      stored per site in the browser, so one made on production does not
      appear on dev; pasting the resume again on dev starts one.
    - **The hard constraints are unchanged.** Dev stores what production
      stores and nothing more: no content, no identity.
    - **Rejected:** PR previews alone (no stable URL, and each needs a
      Vercel login); turning Vercel Authentication off for the project
      (the user's call: it stays on); a shareable link (one per Hobby
      account, and a secret URL that is easy to pass on); two Vercel
      projects as the first choice (the configuration is kept twice).
    - **To check during the phase:** whether Supabase pauses an idle
      project on the plan in use. If it does, a paused dev project shows
      as the gate's 503 sentence, and resuming it in the dashboard is the
      fix. (2026-12-03, 2i.3: the organisation is on Pro, which does not
      pause idle projects.)
76. **Three session types, so several interactive sessions can work at
    once (2026-12-03).** A session is default unless the user says
    "front-end" or "backend" when they start it. The rules are in
    AGENTS.md, "Session types"; this entry records why.
    - **A checkout each.** Front-end and backend sessions each work in
      their own git worktree beside the repo, on short `frontend/<topic>`
      and `backend/<topic>` branches cut from the integration branch
      (`dev` once D75 has cut it, `main` until then). Two sessions in one
      checkout overwrite each other's edits and break each other's builds.
      A default session stays in the repo root and behaves as before.
    - **Disjoint file ownership**, the rule workers already follow.
      Front-end: components, pages, `screens.ts`, `profile-summary.ts`,
      `docs/design-language.md`. Backend: the rest of `src/lib`, the API
      routes, the gate, Supabase, data, scripts, evals, research. A change
      across the line is made by its owner and merged first.
    - **Decision numbers in blocks** (front-end D80–D89, backend D90–D99;
      a default session takes the next free number and skips both), so
      two branches never claim the same number and a number told to the
      user never changes. Numbers are therefore no longer strictly in
      date order, and an unused number in a block is a gap, not a missing
      decision.
    - **Shared documents are add-only** for a scoped session (`PLAN.md`,
      this file, CLAUDE.md), so merges of them are appends.
    - **One local database, three ports.** The local Supabase stack is
      shared; only a backend or default session resets it, and says so
      first, because a reset deletes the local access codes. `pnpm dev`
      runs on 3000 (default), 3001 (front-end) and 3002 (backend); the
      browser keeps a separate profile per port.
    - **Rejected:** one checkout with a branch per session (the working
      tree is shared, so the sessions still collide); taking the next
      free number at merge time (a decision the user was told as D77
      could become D78); a database per worktree (three Docker stacks,
      and the port set in `supabase/config.toml` is committed).
    (2026-12-03, later the same day: the decision-number blocks were
    never used. New decisions take a dated id instead,
    `2026-12-03-default-1`.)

---

## Dated decisions

### default

Decided in a default session. Append at the end of this section.

#### 2026-12-03-default-1 — Decisions get their own file and dated ids

The user's decision. The list was §5 of the technical plan, two thirds of
that file, and a session had no way to tell the rules in force from the
history of how they were reached.

- **The history moved here, unchanged.** D1–D76 keep their numbers and
  their text. The 270-odd `technical-plan.md D<n>` citations in code
  comments are left as they are; the header of this file and §5 of the
  technical plan both say what they mean.
- **What is in force is stated where the work happens**, not here:
  CLAUDE.md, the technical plan §1–§4, PLAN.md's open phases. §5 of the
  technical plan lists the rules that were stated only in a decision.
  Nobody reads this file to start work.
- **New ids are `<date>-<agent>-<n>`**, and each session type appends in
  its own section. A sequential number needs every session to know the
  last one used, so two sessions working at once claim the same number;
  an id made from the date and the session type needs no coordination.
- **Rejected:** a block of numbers per session type (D76 as first
  written, earlier the same day: it leaves gaps, runs out, and adds
  nothing a date does not); taking the next free number at merge time (a
  decision told to the user under one number could land under another).

#### 2026-12-03-default-2 — Dev shares production's Anthropic key

The user's decision, at 2i.6: one Anthropic key is less to manage than
two. Changes one point of D75, which gave dev its own key from a
separate Console workspace with a monthly spend limit.

- **`ANTHROPIC_API_KEY` is set for Production and Preview with the same
  value.** Every other variable stays split as D75 says: Preview has its
  own Supabase project, publishable key, `PASSCODE_COOKIE_SECRET` and
  `APP_ENV=dev`.
- **What still holds.** Dev spend is metered per dev access code in the
  dev project's `access_codes`, and its usage rows land in dev's
  `llm_usage`, so a test never moves a fellow's total or adds a
  production row. Codes, cookies and databases remain separate.
- **What is given up.** Dev calls count against the production
  workspace's spend limit and show in the same Console usage, so the
  organisation-level limit is the only backstop shared by both, and a
  runaway dev cost could reach production's limit before a dev code's
  cap stops it (the cap overshoots by at most the calls in flight,
  CLAUDE.md "Per-code budget"). Rotating the key rotates it for both.
- **Rejected:** a dev key from a separate workspace (D75 as first
  written: a second key to create, store and rotate, for a cost that the
  per-code caps already bound).

#### 2026-12-03-default-3 — Dev stays behind Vercel's login, for the operator alone

The user's decision, at 2i.6: no testers on dev for now. Changes D75,
which listed the dev domain as a Deployment Protection Exception so that
testers without a Vercel account could reach it.

- **No exception.** Vercel Authentication covers the dev domain like every
  other preview. The operator, logged in to Vercel, reaches dev and then
  the app's access-code gate with a dev code. Nobody else reaches the app
  on dev at all.
- **Opening dev to others is an explicit decision**, never a default or a
  convenience for scripts or agents. If it is made later, the two ways are
  in `docs/deploy.md`, "If testers ever need dev".
- **Consequences.** G2i.1 checks that dev asks for a Vercel login rather
  than that it does not; `curl` from a terminal gets Vercel's login
  redirect, so Claude cannot run the gate checks against dev and the
  operator runs them in a browser. 2i.7 issues one dev code.
- **Observed on the way:** an exception added while the domain had no
  deployment showed "not found in project", and after the `dev`
  deployment the warning cleared but the domain stayed protected. It was
  removed rather than diagnosed.
- **Rejected:** keeping the exception (it opens dev to anyone with a dev
  code, which nobody needs yet).

#### 2026-12-17-default-1 — Straight to climate roles; reviewing skills is optional

- **Decided:** the Resume page holds the paste box and the six climate
  areas, and two buttons side by side: "Find climate roles" (primary: reads
  the resume, then finds roles, as one wait) and "Review my skills first"
  (reads the resume and stops at Skills & experience). The notes box is
  gone. "Highlights" is renamed "Skills & experience", and the Roles screen
  links back to it.
- **Why:** first testers hardly edited anything on the second page; one
  suggested picking the area up front; the notes box promised more than it
  did.
- **How:** two turns sent back to back by the browser (`run` in
  `AppShell.tsx`), not one longer server turn: each keeps its own deadline
  and budget check, and a failure in the second keeps what the first read.
- **Replaces:** D38's "the person excludes highlights first" (discovery
  still starts only on a press); D54's placement of the question; D39 and
  D56 on the notes box.
- **Rejected:** one server turn doing both (one 3-minute deadline for two
  calls, and all lost if the second fails).

#### 2026-12-17-default-2 — A card holds the person's own resume lines

- **Decided:** a card is a title, `Highlights` copied from the resume, and
  inferred `Skills`. Situation / Action / Result is gone.
- **Why:** testers disliked seeing words they had chosen carefully
  paraphrased. It also closes a gap the product review named (B1): the model
  filled in situations the resume never stated, and later steps cited them
  as evidence.
- **How:** the model returns the lines and `verbatimSlice` finds each in the
  pasted text and keeps the text's own version. Only bullet marks, line
  breaks, case and quote or dash style may differ. A reworded line is
  dropped and counted, and `pnpm try:cards` fails on one. A line with an
  email address or phone number is dropped.
- **Rejected:** hiding STAR but still feeding it to discovery (a paraphrase
  nobody can see or correct); asking for line numbers instead of text (a
  pasted PDF breaks one bullet over several lines, and a paragraph bio is
  one line).

#### 2026-12-17-default-3 — Nothing about what the person wants is guessed

- **Decided:** location, work mode, seniority and retraining appetite are
  not asked, inferred or stored. The `elicit` step, its prompts and
  `inferPreferences` are deleted, with the stated / inferred marker. The
  picked climate areas are the only preference. `elicit.ts` is now
  `climate-areas.ts`.
- **Why:** they reached discovery as constraints the person never saw.
  Location and remote are LinkedIn filters. It also removes one model call
  from every paste.
- **Kept:** the `llm_usage` CHECK still allows `elicit`, because old rows
  hold it and a wider CHECK harms nothing. Each field's "needs retraining"
  label stays: it describes the move, not the person.
- **Replaces:** the rest of D36's and D54's inference; answers the backlog's
  question about whether that call earned its cost.

#### 2026-12-17-default-4 — No backward compatibility during the limited alpha

- **Decided:** a format change may drop what browsers hold, until the user
  says otherwise. `SESSION_VERSION` is bumped, an older session starts
  fresh, and an older export is refused with a plain sentence.
- **Why:** testers know they will start over, and half-reading an old
  profile is worse than a clean start.

#### 2026-12-17-default-5 — Role-finding reads the page, not the whole resume

- **Decided:** discovery reads the cards and skills as they stand on Skills
  & experience, edits included, and never `## Inputs`. `activeCardSkills`
  makes this true for skills: a removed skill used to stay on the card it
  came from and still reach discovery.
- **Why:** it is what the page tells people, and it respects their edits.
- **Revisit** with more users: the full resume may hold useful detail the
  cards leave out.

#### 2026-12-17-default-6 — A written expected action per page, and an accessibility floor

- **Decided:** `docs/user-experience.md` records, per page, the action we
  want, why it is worth it to the person, and what testers liked as well as
  what they did not. Standard web and mobile behaviour is a default
  (design-language.md 15); a departure is flagged to the user first.
- **Why:** it makes the user think each step through and keeps every
  contributor aligned. Feedback leans negative, so what works has to be
  written down or it gets improved away.
- **Replaces:** D37's desktop-only scope: screens now work at phone width.

### frontend

Decided in a front-end session. Append at the end of this section.

### backend

Decided in a backend session. Append at the end of this section.

#### 2026-12-08-backend-1 — O*NET research is pulled one-way by `pnpm research:sync`

- **Why:** the O*NET exploration lives in its own repo
  (`sibolu/onet-explore`, public) and is too dense to bring in; the backend
  needs only its two summary files, `findings.md` and
  `prioritized_data.csv`. `pnpm research:sync` copies them at the tip of
  `main` into `docs/research/onet/`, with a `SOURCE` file naming the commit,
  and the copy is committed so `git diff` shows what changed. One-way:
  nothing here writes to that repo, and the copies are never edited here.
  The spreadsheet is exported as CSV on the research side so agents read it
  cheaply and git can diff it.
- **Rejected:** a git submodule (pulls the whole dense repo, awkward across
  worktrees); a symlink (works only on one machine); a GitHub Action
  pushing into this repo (needs a cross-repo write token).
