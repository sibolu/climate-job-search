# User experience: what each page is for

For every page: the one action we want the person to take, why it is worth
it to them, what they may do instead, and what testers told us. Read the
page's section before changing that page, and update it in the same commit.

[design-language.md](design-language.md) says how screens talk and look.
This file says what each one is trying to get a person to do. If a change
would weaken the action a page is for, or add a second one that competes
with it, raise it with the user first.

## Rules for every page

- **One action we want, visibly first.** It is the only solid green button.
  Anything else on the page is a detour and looks like one.
- **Say what to do and what it gets them.** The copy beside the action names
  the benefit in the person's terms, not how the system works.
- **Expected web and mobile behaviour is the default.** Departing from it is
  allowed when there is a reason: flag it to the user before building it and
  list it under "Departures" below.
- **Never ask for something the product cannot act on.** The one exception,
  collecting input for a future feature, needs the user's explicit approval
  and has to say on screen that it changes nothing yet.

## Pages

### Access code

- **Action we want:** enter the code.
- **Worth it because:** it is the only way in.

### Resume

- **Action we want:** paste a resume, pick climate areas, press **Find
  climate roles**.
- **Worth it because:** one step gets them to climate fields that could use
  their skills, with roles in each.
- **Instead they may:** press **Review my skills first**, beside it and
  clearly second. Same reading of the resume, then a stop at Skills &
  experience.
- **Picking areas is optional.** It orders the roles and never hides any.
- **What we expect:** most people take the main button. If most take the
  other one, they do not trust the reading yet.
- **Coming back later:** the page shows the resume that was read, the areas
  can still be changed, and the same two buttons are there.

### Skills & experience

- **Action we want:** fix what is off, then press **Find climate roles**.
- **Worth it because:** the closer this matches them, the more relevant
  their climate roles.
- **What we expect:** a short visit, often after seeing the roles, to remove
  a skill, reword a line or leave out an experience. What they change here
  is what role-finding reads.

### Climate fields (the Roles screen)

- **Action we want:** tick the roles that interest them, then press **Write
  LinkedIn searches**.
- **Worth it because:** each ticked role becomes a search they can run today.
- **Instead they may:** go back through **Refine your skills and
  experience** for closer matches.

### Searches

- **Action we want:** press **Open on LinkedIn**.
- **Worth it because:** the search is already written; their location and
  remote filters go on top, where they already know how to set them.
- **Instead they may:** copy the search, or change their roles.

## What tested well: keep it

Feedback leans negative, because problems are what people mention. Record
what works with the same care, so nobody improves it away. Changing
anything here needs a reason and a word with the user.

| Page | What people liked | From |
|---|---|---|
| Climate fields | Specific functions and roles broken down inside each field | First testers, 2026-12 |
| Climate fields | The minimalist, factual design | First testers, 2026-12 |
| Climate fields | Potential limitations stated openly ("Not sure yet") | First testers, 2026-12 |

## What did not, and what we did

| Page | What we heard | What changed |
|---|---|---|
| Resume | The notes box ("What else should shape your results?") did little, and location belongs in LinkedIn's own filters | Removed. Nothing about location, work mode, level or retraining is asked or guessed |
| Resume | One tester suggested choosing the climate area here | The areas moved here from the second page |
| Skills & experience | Hardly anyone edited anything | It became an optional stop; the main button goes straight to roles |
| Skills & experience | People chose their resume's words with care and disliked seeing them paraphrased | Each experience shows the resume's own lines; situation / action / result is gone |
| Skills & experience | The intro explained the system instead of saying what to do | It now says what to do and what that improves |

"First testers" is a handful of people, so treat these as strong hints and
not as measurements.

## Departures from expected behaviour

None. Add a row when the user approves one: what people would expect, what
we do instead, and why.

## Questions to revisit

- **Should role-finding also read the full resume?** Today it reads only
  what the Skills & experience page shows, so what people see and edit there
  is what counts. Reading the rest might find more but would use text they
  cannot see or correct. Revisit with more users
  (decisions.md 2026-12-17-default-5).
