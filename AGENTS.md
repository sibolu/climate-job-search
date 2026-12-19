<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# How Claude Code works in this repo

Code conventions, commands and the hard constraints are in
[CLAUDE.md](CLAUDE.md), which includes this file. This file is the working
agreement: how phases are run, who does what, and what each turn may cost.

## Where things are written down

- [PLAN.md](PLAN.md): the roadmap. Step statuses are updated there as steps
  finish, so a fresh session resumes where the last one ended. Anything
  that needs the user (a browser run, a review session, a merge, accounts
  or secrets, an approval) is its own row with **`YOU`** in the Who column,
  gates included, and is mirrored in "Waiting on you" at the top.
- [docs/technical-plan.md](docs/technical-plan.md): architecture, UI
  shape, repo layout, risks, the rules in force that are stated nowhere
  else (§5), and the verification log.
- [docs/decisions.md](docs/decisions.md): the decision history, `D1`–`D76`
  and then dated ids. **Reference, read rarely: no session reads it to
  start work and no brief sends a worker to it.** A decision made
  mid-phase is appended there in the same commit as the change, and in
  that commit its rule is written where the work happens: CLAUDE.md for a
  rule a module enforces, the technical plan for architecture and UI, the
  phase in PLAN.md for something only that phase needs.
- [docs/user-experience.md](docs/user-experience.md): for each page, the one
  action we want people to take, why it is worth it to them, and what
  testers liked and disliked. Read a page's section before changing it.
- [docs/data-flow.html](docs/data-flow.html): the data-flow diagrams, one box
  per API call. Update it when a call, a profile-writing click, a data store
  or a source of ground truth is added or removed.
- **Nothing project-related goes into Claude's private memory.** Other
  contributors must be able to read every decision.

## Session types: default, front-end, backend

Several interactive sessions can work on this repo at once (D76). A session
is **default** unless the user says "front-end" or "backend" when they start
it. Everything else in this file applies to all three.

| | default | front-end | backend |
|---|---|---|---|
| Checkout | the repo root | `../climate-job-search-frontend` | `../climate-job-search-backend` |
| Branch | as today (a phase branch, or one named for the task) | `frontend/<topic>` | `backend/<topic>` |
| `pnpm dev` | port 3000 | `pnpm dev -p 3001` | `pnpm dev -p 3002` |
| Decision ids | `<date>-default-<n>` | `<date>-frontend-<n>` | `<date>-backend-<n>` |
| Local database | may reset, with the warning below | never resets or migrates | resets and migrates |

**What each scoped session owns.** It edits these and nothing else; tests
sit beside the file they cover and go with it.

- **front-end:** `src/components/**`, `src/app/**` except `src/app/api/**`,
  `src/lib/screens.ts`, `src/lib/profile-summary.ts`,
  `docs/design-language.md`, `docs/user-experience.md`.
- **backend:** the rest of `src/lib/**`, `src/app/api/**`, `src/proxy.ts`,
  `supabase/**`, `data/**`, `scripts/**`, `evals/**`, `docs/research/**`,
  `docs/data-flow.html`, `docs/deploy.md`.
- **default:** the whole repo, as before. It also owns what neither scoped
  session does: `package.json`, the lockfile, config files, `PRD.md`, and
  the structure of this file and CLAUDE.md. While a scoped worktree exists
  (`git worktree list`), a default session leaves that scope's files alone
  unless the user asks for the change there.

**Rules for a scoped session:**

- **Work only in your own checkout.** If it does not exist, create it from
  `dev`:
  `git worktree add ../climate-job-search-frontend -b frontend/<topic> origin/dev`,
  then `pnpm install`. Gitignored files do not come along: copy
  `.env.local`, `.claude/settings.local.json` and, for `/ux-review`,
  `userdata/` from the repo root. If the session was started in another
  checkout, tell the user to open the worktree folder; do not edit scoped
  files from elsewhere.
- **A change outside your scope is not yours to make.** Say what is needed
  and stop on that point. The owning session (or a default one) makes it,
  it merges to `dev` first, and you pull it in. This is
  the order for a `profile.md` format change or a changed signature in
  `profile.ts`, `turn.ts`, `workspace.ts` or `session.ts`: backend first,
  front-end after.
- **Short branches, one PR each** into `dev` via `gh`
  (`gh pr create --base dev`).
  Start each session, and continue after any other PR merges, with
  `git fetch && git merge origin/dev`. After your PR merges, cut
  the next `<scope>/<topic>` branch in the same worktree.
- **Shared documents are add-only.** In `PLAN.md`, add your own phase
  section, your own rows and your own bullets under "Waiting on you"; in
  CLAUDE.md and `docs/technical-plan.md`, only the parts that describe
  files you own. Never edit, reorder or reflow another session's text.
- **Decisions go in your own section of `docs/decisions.md`** under the
  id `<date>-<agent>-<n>`, for example `2026-12-03-frontend-1`: the day,
  your session type, and a count from 1 for that day. No session needs to
  know what another has numbered. The rule the decision creates goes
  where the work happens, in the same commit (see "Where things are
  written down").
- **One local Supabase stack serves every checkout** (fixed ports, one
  `project_id`). `pnpm db:reset` deletes the local access codes every
  checkout signs in with, so whoever runs it says so first, then issues a
  new one (`pnpm codes:add --cap 5`) and tells the user to put it in each
  checkout's `.env.local`.
- **Playwright MCP is registered per folder** and allows one origin. A
  front-end worktree needs its own registration (CLAUDE.md, "Looking at
  the UI"), run from that folder with
  `--allowed-origins "http://localhost:3001"`.

## Operating agreement for autonomous runs

- **Kickoff prompt:** `Execute Phase N per PLAN.md. Commit each step on
  branch phase-N. Stop at the gate.` Nothing else is needed. The phase
  branch is cut from `dev`, never from `main`:
  `git fetch && git checkout -b phase-N origin/dev`.
- **The orchestrator does not ask mid-phase.** Ambiguities are resolved by
  the defaults in the technical plan and stated in the gate report.
- **The user reviews at gates, not steps.** Each gate produces a short
  report in the format from the user's global CLAUDE.md: action line first,
  1–3 sentence summary, gotchas under `FYI (no action needed):`.
- **Branch per phase, PR per phase** via `gh`, into `dev`:
  `gh pr create --base dev`. GitHub's default branch stays `main`, so
  `--base dev` is required. Merging is the user's call.
- **`main` is production; work lands on `dev`** (decisions.md D75). A
  release is a `dev` → `main` PR merged with a merge commit, never
  squashed, and is the user's call. An urgent production fix is a branch
  from `main` with a PR into `main`, then `main` is merged back into `dev`
  the same day. The commands are in `docs/deploy.md`, "Dev and prod".
- **Every step ends in one commit** with `pnpm test`, `pnpm lint` and
  `pnpm build` passing.
- **Never run a gate review and a phase execution in the same session.**
  The Gate 0 review fan-out alone was 80% of a five-hour budget.

## Orchestration

The session the user talks to is the orchestrator. It does not write feature
code itself; it writes briefs, spawns workers, checks acceptance, integrates,
and commits.

**Brief template for every worker:**
1. Goal in two sentences and the "done when" check verbatim from PLAN.md.
2. Files it owns (it may not touch others) and the interfaces it must respect
   (`profile.ts`, `session.ts`, `llm.ts`, `reference.ts` signatures pasted in).
3. The hard constraints from CLAUDE.md, verbatim.
4. The relevant rules and decisions, pasted in — do not send a
   worker to read PLAN.md or the technical plan.
5. The turn budget: "this should take under 20 tool calls; if it will not,
   stop and report why."
6. "Run the check yourself. Report in ≤10 lines: what you did, what the
   check showed, anything you could not do."

**Mechanics:**
- `Agent` tool with a `model` override per the policy below,
  `run_in_background` for parallel steps, `isolation: worktree` whenever two
  workers run at once. Parallel only when file ownership is disjoint; the
  orchestrator merges.
- The harness creates Agent worktrees from `main` (GitHub's default
  branch), not from the phase branch (D33), so the brief tells the worker to
  `git checkout -b <step> phase-N` first. This is only where the worktree
  starts; the phase branch itself comes from `dev`. Remove worktrees and
  their branches right after merging; `.claude/**` is ESLint-ignored because
  a leftover worktree is a full checkout.
- Sequential steps run on the phase branch with no worktree.
- `/code-review` at each gate; `/security-review` at Gate 2 and at any gate
  that touched auth, input handling, or Supabase.
- The `Workflow` tool (deterministic fan-out with schemas) fits research and
  eval fan-outs (steps 1.3 and 3.1). It needs the user's explicit opt-in:
  they say "use a workflow for step 3.1" and the orchestrator authors one.
- Escalate a worker that reports a blocker, or a bug it could not fix in one
  attempt, by re-briefing the same task to a Fable worker rather than
  retrying at the same tier.

## Model policy

Set by measurement (D28), not taste. Cost per MTok: Fable $10/$50, Opus
$5/$25, Sonnet 5 $2/$10 — a Fable worker has to be earning its 2× over Opus.

- **Fable** orchestrates and owns the steps where prompt quality *is* the
  product: the `profile.md` schema, discovery, exploration,
  query generation and revision, reference-collection consolidation,
  evaluation (3.1), and integration. Nothing else.
- **Opus** does the coding and **every gate review**: scaffold, wrappers,
  Supabase, UI, seed scripts, deployment, docs, `/code-review` fan-out,
  `/security-review`.
- **Sonnet 5 at `effort: low`** for data-gathering workers that read the web
  and report facts back. They summarise sources; they do not write product
  prose or code.

## Context and turn budget

Cost is context × turns. 93% of input tokens in the measured window were
cache reads, so every token pulled into context is re-billed on every later
turn, and a worker's cost grows with the square of how long it runs.

- **Every worker finishes in ≤20 turns and stays under ~80K context.** If a
  step cannot fit, split it into two workers with disjoint file ownership. A
  worker that blows through the budget is a briefing bug, not a worker
  failure.
- **Never read a whole file.** No `cat file.ts`, no multi-file `cat -n a b c`,
  no `Read` without `offset`/`limit` on anything over ~200 lines. Use
  `grep -n -C5` or `sed -n 'A,Bp'`. `profile.ts` is 68KB,
  `docs/decisions.md` 95KB and `docs/technical-plan.md` 47KB; none is ever
  read whole.
- **Verify once per step, filtered:**
  `pnpm test && pnpm lint && pnpm typecheck 2>&1 | tail -30`, then
  `pnpm build` once before the commit. Not after every edit.
- Web-search volume is not the problem and is not capped.
- **No browser runs unless the user asks.** Playwright MCP (setup in
  CLAUDE.md, "Looking at the UI") is never used for routine verification:
  every snapshot and screenshot is re-billed on each later turn. Only run it
  when the user explicitly asks, in that session or in the kickoff prompt.

## User feedback and UX changes

- **Ask for the positive too.** When the user brings feedback or testing
  notes, ask what worked and what people liked before planning changes.
  Feedback and attention lean negative; without the other half, good things
  get redesigned away. Record both in `docs/user-experience.md`.
- **Two things need the user's yes before they are built:** a departure from
  expected web or mobile behaviour, and any input the product cannot act on
  yet (design-language.md 15 and 17).

## Reporting

Follow the user's global CLAUDE.md: the first line is `**ACTION NEEDED:**`
with only what the user must do, or `**No action needed.**`; then 1–3
sentences; then surprises under `FYI (no action needed):`, one bullet each,
saying inline if the issue is already handled. Never use ✅; write `[DONE]`.
