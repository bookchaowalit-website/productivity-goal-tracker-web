# Requirements and acceptance criteria: productivity-goal-tracker-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md` and from the behaviour that the
code and tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

## Acceptance criteria

### AC-01 First visit

- **Given / when:** A visitor opens `/` with nothing saved.
- **Then:** The page shows three everyday example goals, each labelled Sample, with their steps and progress, and says the goals are saved in this browser only.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "shows the three everyday examples, each labelled Sample"
  - `tests/home.test.tsx`: "renders the everyday sample goals, their steps, progress and the local-only note on the App shell"

### AC-02 Add a goal

- **Given / when:** The visitor enters a goal name and presses Add.
- **Then:** The trimmed goal appears on top with one step: the typed first step, or "First step" when that field is blank.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "opens focused, keeps Add disabled without a title, adds on top with its first step and returns focus"
  - `tests/home-interaction.test.tsx`: "a blank first step becomes “First step”; adding from Archived switches to Active; Cancel adds nothing"
  - `tests/goals.test.ts`: "adds a trimmed goal on top with a first waypoint"

### AC-03 Blank input

- **Given / when:** The goal name, a new step or a saved step name is blank.
- **Then:** A goal with a blank name cannot be added (Add stays disabled), and neither can a blank step. A step name that is emptied and left becomes "Untitled step".
- **Checked by:**
  - `e2e/goals.e2e.ts`: "an empty goal name cannot be added"
  - `tests/goals.test.ts`: "addMilestone appends a trimmed step and refuses blank text"
  - `tests/home-interaction.test.tsx`: "adds a step from the Add a step row, renames a step, and a blank name becomes “Untitled step”"

### AC-04 Steps and progress

- **Given / when:** The visitor ticks, adds or renames a step.
- **Then:** The goal shows how many steps are done, its progress as a rounded percentage and its state (Not started, In progress, Done). When the browser can save, the changes are still there after a reload.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "a new goal with steps: tick, add, rename, reload keeps the work"
  - `tests/home-interaction.test.tsx`: "ticking a step updates the summary, pill and progress; all done turns the goal Done"
  - `tests/goals.test.ts`: "is the rounded share of done milestones and 0 for an empty route"

### AC-05 Archive and restore

- **Given / when:** The visitor archives a goal, or restores it from Archived.
- **Then:** The goal moves between the two lists. Archived goals are left out of the average progress.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "archive and restore move a goal between the lists"
  - `tests/home-interaction.test.tsx`: "archive moves a goal to Archived and keeps focus on the page; Restore brings it back"
  - `tests/goals.test.ts`: "averages only active goals"

### AC-06 Delete with Undo

- **Given / when:** The visitor removes a step, or deletes a goal from its More menu.
- **Then:** An Undo message shows for 6 seconds and waits while focus is in it. Undo puts the items back where they were, unless the list changed in the meantime (another tab, or a new goal); a step whose goal is gone waits for the goal to return and another Undo. Once the deletion is saved and the message closes, there is no way to get them back.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "delete a goal and a step, then Undo brings both back in place"
  - `tests/home-interaction.test.tsx`: "Delete is not on the card until More is opened; Archive and the steps stay Delete-free"
  - `tests/home-interaction.test.tsx`: "the Undo toast for a deleted goal closes after six seconds and names the goal"
  - `tests/home-interaction.test.tsx`: "Escape dismisses; the toast waits while focused and closes six seconds after focus leaves"

### AC-07 Two tabs

- **Given / when:** Another tab of the same browser saved a change that this tab has not drawn yet.
- **Then:** Adding a goal keeps the other tab's new step. A step added to a goal the other tab deleted is not added; the page says so and keeps the typed text in case the goal comes back.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "adding a goal builds on what another tab saved meanwhile, so that tab's new step is kept"
  - `tests/home-interaction.test.tsx`: "adding a step to a goal another tab deleted keeps the draft and says so; it comes back with the goal"

### AC-08 Damaged or full storage

- **Given / when:** The saved data is damaged, or the browser refuses to save.
- **Then:** Data that cannot be read gives the sample goals, and malformed entries are dropped. A step or an Undo that the browser refuses to write (storage full) changes nothing, the page says so, and it can be tried again. When the browser blocks storage altogether there is no warning, and changes last only in this tab.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "damaged saved data falls back to the samples; full storage is said, not hidden"
  - `tests/goals.test.ts`: "drops malformed entries and milestones but keeps valid ones"
  - `tests/home-interaction.test.tsx`: "when the browser refuses to save the restore, nothing is written back, and a later Undo works and clears the error"
  - `tests/local-store.test.ts`: "keeps working in memory when storage throws"
  - `tests/local-store.test.ts`: "true when written or unchanged, false when storage refuses the write, true when storage is blocked outright"

### AC-09 Keyboard only

- **Given / when:** A visitor uses only the keyboard.
- **Then:** They can open the form, add a goal and add a step, and deleting puts focus on Undo. Escape closes the More menu only when focus is inside it, not while focus is still on More right after opening.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "keyboard only: open the form, add a goal, add a step, empty step name is repaired"
  - `tests/home-interaction.test.tsx`: "keyboard delete focuses Undo; Undo restores the goal and focuses its card; mouse delete empties the list"
  - `tests/home-interaction.test.tsx`: "Escape closes More and puts focus back on More; Archive closes it too"

### AC-10 The API

- **Given / when:** A client posts JSON-RPC to `/api/mcp`.
- **Then:** It has two tools: get the sample goals, and score goals that the client sends. An unknown tool or method, a `goals` value that is not a list, or bad JSON gives a JSON-RPC error; malformed entries inside the list are left out without an error.
- **Checked by:**
  - `tests/mcp.test.ts`: "lists only the tools it really implements"
  - `tests/mcp.test.ts`: "get_sample_goals returns the sample mission the page starts with"
  - `tests/mcp.test.ts`: "compute_progress scores the goals it is given and skips archived ones in the average"
  - `tests/mcp.test.ts`: "rejects an unknown method and bad JSON"
  - `tests/mcp.test.ts`: "compute_progress rejects a non-array goals argument"

### AC-11 Unknown address and framing

- **Given / when:** A visitor opens an address that does not exist, or another site tries to frame the app.
- **Then:** The address answers 404 with "Page not found". The headers allow framing only by the app itself and bookchaowalit.com sites, and turn off content type guessing.
- **Checked by:**
  - `e2e/goals.e2e.ts`: "security headers, and a real 404 page"

### AC-12 Error reports

- **Given / when:** The browser or the server throws an error.
- **Then:** With `NEXT_PUBLIC_SENTRY_DSN` unset, Sentry is off. When it is set: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.
