# Climate Career Exploration Tool

A website that helps people move their existing skills into climate work.

Most people who want to work on climate do not know which fields and roles
are interesting and attainable given what they already do. Job boards index
on your current title, so searching for "climate" returns more of the job you
have. This tool works the other way round: it starts from your experience,
proposes climate fields and roles where those skills transfer, shows the
evidence for each, and then writes the job-board searches for you to run.

Built as a [Climatebase](https://climatebase.org) fellowship capstone. It is
an alpha, being piloted with a small group of fellows.

## What it does

1. **Paste your resume or a short bio.** It becomes a handful of editable
   experience cards (situation, what you did, results) and a short list of
   your areas of expertise. You correct anything it got wrong and exclude
   anything you do not want used.
2. **Answer two questions** about your climate interests and your appetite
   for retraining, by clicking an answer.
3. **See climate fields and the roles in them that fit.** Each field says
   which of your highlights it draws on, whether it is a sector move, an
   adjacent role or a retraining move, and what is uncertain. Each role
   says why it fits and names example companies.
4. **Tick the roles you want** and get one LinkedIn search per role, with
   an open link, a copy button and steps to turn the search into an email
   alert. You run the search on LinkedIn yourself.

Everything it knows about you lives in one plain-text profile you can read,
edit, export and delete.

[docs/data-flow.html](docs/data-flow.html) is a one-page diagram of how a pasted
resume becomes cards, fields, roles and queries, and where each piece of
evidence comes from.

## What it will not do

- **Store anything about you on a server.** Your profile stays in your
  browser and are sent to the model only for the turn you are
  on. The only server-side record is an anonymous count of tokens and cost.
- **Scrape LinkedIn, Indeed or Climatebase.** The model's web tools block
  those domains, and the database refuses to store a link to them as a
  source. Searching those boards is something you do yourself.
- **Run your job search.** No alert ingestion, no application tracking, no
  outreach. It gets you to good queries; the boards do the rest.
- **Train a model on you.** No fine-tuning, no trained transition models.
  The bet is that a frontier model plus a small, curated reference collection
  of climate fields, role profiles and example job posts is enough.

## How it works, briefly

Next.js and TypeScript on Vercel. Claude through the Anthropic SDK: Opus 5.5
reads the resume, Fable 5.2 proposes fields and roles, and Opus 5.5 writes
the searches. No step the app reaches searches the web; links come from the
reference collection. Supabase Postgres holds the
reference collection, which is edited as YAML in this repo and mirrored into
the database, so every row in production is reviewable in a pull request,
plus the anonymous usage rows and one running dollar total per access code;
no profile or other user data. Access is by one access code per invited
person, each with a spend cap (`pnpm codes:add --cap <usd>`); there are no
accounts and no operator passcode: locally, too, you enter with an access
code, and every model call, the scripts' included, is charged to one.

## Run it locally

Node 24 and pnpm 12 (pinned in `package.json`). Docker for the local
Supabase stack. An Anthropic API key for model calls.

```bash
pnpm install
cp .env.example .env.local   # set PASSCODE_COOKIE_SECRET, ANTHROPIC_API_KEY
pnpm db:start                # local Supabase; copy its URL and keys into .env.local
pnpm db:reset && pnpm seed   # apply migrations, load data/*.yaml
pnpm codes:add --cap 5       # one local access code; put it in .env.local as ACCESS_CODE
pnpm dev                     # http://localhost:3000, then enter that code at /enter
```

Checks: `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build`. The
full command list, environment variables and repo conventions are in
[CLAUDE.md](CLAUDE.md).

## Several Claude sessions at once

Give each session its own checkout; never run two in the repo root.

| Session | Open this folder | Branch | Dev server |
|---|---|---|---|
| front-end | `../climate-job-search-frontend` | `frontend/<topic>` | `pnpm dev -p 3001` |
| backend | `../climate-job-search-backend` | `backend/<topic>` | `pnpm dev -p 3002` |

1. Open the folder in its own window and start with "front-end" or
   "backend". If it does not exist yet, the session creates it from
   `origin/dev` and copies `.env.local` across.
2. Tell it: sync with `dev`, then branch. New task:
   `git fetch && git checkout -b <scope>/<topic> origin/dev`. Continuing
   an open branch: `git fetch && git merge origin/dev`.
3. One PR per branch into `dev` (`gh pr create --base dev`). After any PR
   merges, the other session merges `origin/dev` again.
4. Changes that span both: backend merges first, front-end pulls it in.
   Front-end never resets the local database; a reset wipes every
   checkout's access code.

What a backend session owns and may change: [AGENTS.md](AGENTS.md), backend column.

Full rules: [AGENTS.md](AGENTS.md), "Session types".

## Documents

- [PRD.md](PRD.md): the problem, the hypothesis, hard constraints, how
  success is judged.
- [PLAN.md](PLAN.md): phases and status. The backlog is
  [docs/backlog.md](docs/backlog.md).
- [docs/technical-plan.md](docs/technical-plan.md): architecture, the
  rules in force, and what each review gate verified.
- [docs/decisions.md](docs/decisions.md): the history of design decisions
  and why each was made. Reference only.
- [docs/data-flow.html](docs/data-flow.html): the data-flow diagrams (one box per API call).
- [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md): conventions and
  working rules for Claude Code sessions in this repo.
