# Chemometry v2.2.2

A visual, learning-first chemistry website with an interactive periodic table, equation balancing and daily chemistry games. This is a standalone copy of the uploaded ChemBalance repository, modernised in place using Next.js Pages Router, TypeScript, React, Tailwind CSS and Framer Motion. The live site at chemometry.io has not been changed.

## Run it locally (Windows / VS Code)

1. Extract the downloaded ZIP into a **new** folder. Keep the old ChemBalance folder untouched for now.
2. In VS Code, choose **File > Open Folder** and select the extracted `Chemometry-v2.2.2` folder (the folder containing `package.json`).
3. Open **Terminal > New Terminal**. On Windows, choose **Command Prompt** in the terminal dropdown if PowerShell blocks npm.
4. Run:

   ```cmd
   npm ci
   npm run dev
   ```

5. Open http://localhost:3000 (or the URL printed by Next.js). Stop the server with Ctrl+C.

Use a supported Node.js LTS version (Node 22 or 24). No Docker, database, API key or account is needed for local use. The existing artwork is in `public`.

## What's new in v2.2.2

- Element Locator now forfeits unfinished attempts when the user navigates away, refreshes, leaves the tab/window, or the page becomes hidden. The next attempt starts at zero, including the timer, placed cells, mistakes and hint level. Ordinary clicks and scrolling within the game do not forfeit the run.
- Unfinished runs live only in memory, so even a tab closure or browser crash cannot restore an unfinished game. Old v2.2/v2.2.1 partial saves no longer resume. Previous completed results, personal bests and streaks remain recorded, including after abandoning a replay.
- The game explains this rule before starting, and the home and daily-games cards no longer offer to continue an unfinished run. This is a client-side fair-play rule, not a tamper-proof anti-cheat system.

## What's new in v2.2.1

The landing page now introduces Chemometry as a broader chemistry-learning platform, with equally prominent entry points to Elements, Daily games and Equation balancing rather than an equation-only live preview. Home metadata and structured data reflect this scope. The header has three main categories; Equation balancing opens a keyboard- and touch-accessible submenu for Playground and Practice. Progress remains available from the homepage and footer. All existing routes are preserved.

Element Locator now gives progressive visual hints whenever a player chooses the wrong cell.

- First wrong guess: highlight available cells within three grid positions of the target (amber).
- Second wrong guess: narrow the area to within one grid position (amber).
- Third and subsequent wrong guesses: highlight the exact correct cell (blue).
- If the board is sparse, skip redundant regions and highlight the exact cell early. The target is always included and previously placed cells are not highlighted.
- All hints reset on correct placement or a restart; mistakes and time still accumulate during the current attempt. As of v2.2.2, refreshing forfeits the run and resets the hints too.
- The analytics placement event includes the hint level, but no target, guessed element or answer coordinates.

## What's new in v2.2

Element Locator is now a **timed full-table challenge**. Start the timer and place every one of the 118 elements. Correct clicks permanently fill their cells with their family colour, and the next element appears immediately. A mistake marks the incorrect cell and unlocks the progressive hints described above. Retry until correct. The clock stops after the final placement.

- Every UTC date has a deterministic shuffled order of all 118 elements.
- The timer uses elapsed wall-clock time during the current run. As of v2.2.2, leaving the page or refreshing forfeits unfinished runs. Midnight UTC starts a new daily order. Replay or restart in the same day; saved best times and completion records survive restarting.
- Personal best tracks the fastest completed full table; a day streak requires at least one full completion. Mistakes are counted separately, not added as a time penalty.
- The previous five-placement version's scores are not converted to timed full-table scores. Mystery Element and equation-balancing progress remain unchanged.
- The game is client-side and browser-specific, not a verified competitive leaderboard. Small screens default to the fit-table view, with a larger scrollable option.
- GA4 Locator events continue to use the existing consent gating, and now include placed count, mistakes and completed-run elapsed seconds. No guessed element or target is transmitted.

## What's new in v2.1

- **Daily Reaction:** no live atom-conservation panel or count-based hints. The original playground and practice still have live feedback. The daily challenge retains its basic hint/reveal options and existing progress rules.
- **Interactive periodic table:** 118 elements, search by symbol/name/atomic number, colour by family, state or electronegativity, selectable cells, detailed properties and source links. Supports conventional separated lanthanide and actinide rows.
- **Mystery Element:** six guesses; progressive clues about real-world applications and comparison of atomic number, type, state, period and family. A curated bank of 39 elements rotates daily; no account or server required.
- **Element Locator:** now the full-table timed challenge described above.
- **Daily games hub:** all three challenges, status, and independent streaks; the progress page records both new games. Unfinished Mystery Element attempts persist in the browser; Locator attempts do not. Games use UTC midnight, not local midnight, so everyone gets the same schedule. Shared result text omits the answers.
- **Data and provenance:** `data/elements.json` contains factual element properties derived from NCBI PubChem's public periodic-table CSV (https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV, retrieved 26 December 2026). Missing values are displayed explicitly. State is near 25°C at ordinary pressure; bulk states not established are marked unknown. Standard atomic weights are omitted where unavailable. The family/group layout is a conventional teaching classification; groups are not assigned to the separated f-block rows. Some properties of very heavy elements are predicted, not measured. Additional individual source links are provided, and the short application clues were authored for Chemometry. No interface, source code, or images from other games or periodic-table websites were used.
- **Analytics:** element_explored, mystery_started, mystery_guess, mystery_completed, locator_started, locator_placement, locator_completed. Only selected public atomic numbers (explorer), outcomes, view type, round and attempt count are collected; raw searches and element-game answers are not sent. Existing consent and production-domain gating apply.
- **Scope:** no backend, account, leaderboard, persistent cross-device sync, or anti-cheat. Daily answers are generated client-side and accessible to a technically curious user. Keep future schedules stable when modifying pools to preserve existing attempts.

## Existing v2 features

- Redesigned responsive navigation, home, playground, daily reaction, practice and progress.
- The playground has a borderless equation field, live animated molecule chips, blue clickable coefficients, easy keyboard and touch controls, inline plus/arrow insertion and paired atom counts.
- A single page render in `pages/_app.tsx` fixes the duplicate-page bug across the entire website.
- Exact integer solver (BigInt fractions) and strict neutral-formula parser. Supports nested groups, hydrates, Unicode subscripts and neutral phase labels; validates every returned solution.
- Positive coefficients only. A reaction must include all species. A zero count cannot produce a successful balance.
- Hints precede solution reveal; both are preserved from v1. Multiple valid balances are possible for underdetermined equations. The solver returns a valid reduced positive integer vector, not necessarily the globally smallest solution in those cases.
- Daily reaction uses UTC and an 18-reaction curated rotating pool. Monday/Tuesday easy, Wednesday–Friday medium, weekend hard. The archive includes the previous seven days. Add/maintain the pool in `lib/puzzles.ts`; changing the pool can change future and historical date mappings.
- Practice cycles through the same curated pool by difficulty. Progress, streaks, completed results and recent equations live in localStorage and are specific to the browser. First daily completion counts (an auto-revealed solution cannot later earn that same day's streak). Hints alone do not disqualify a manually balanced result. No accounts or cross-device sync yet. Daily exercises are replayable, but in-progress coefficients are not persisted on reload.
- SEO: individual metadata and canonical URLs, valid sitemap, retained original routes, home SoftwareApplication markup, social preview using the supplied logo. The personal progress page is noindex. No SEO ranking guarantees.

## Checks before deployment

Stop the dev server, then run these commands from the project directory:

```cmd
npm test
npm run typecheck
npm run build
npm audit --omit=dev
```

The original 18 tests are retained and additional regression tests cover exact solving, underdetermined reactions, impossible reactions, parser error cases, all daily/practice equations, streak rules, and analytics gating.

No production analytics events are sent on localhost or Vercel previews. This intentionally keeps real user traffic separate.

## GA4 events

The existing property ID `G-P6LGQ98G71` is retained. GA4 only loads on chemometry.io or www.chemometry.io after the visitor allows optional analytics. The analytics preference page is linked from the footer. This initial analytics/privacy UI is not a jurisdiction-specific legal compliance review; review your privacy and consent configuration before public rollout, especially if you later add GAM.

Custom events are defined in `lib/analytics.ts` and used in the relevant components:

| Event | Purpose |
| --- | --- |
| equation_entered | A complete equation has been typed/edited and has remained stable for 500ms |
| coefficient_changed | Learner changes a coefficient |
| hint_requested | Learner opens a hint |
| auto_solve_used | Learner reveals a solver solution |
| equation_balanced | First completed balance in the current exercise, manual or revealed |
| equation_reset | Learner resets coefficients |
| random_example | Learner requests a different example |
| daily_started / daily_completed | Daily puzzle opened / completed |
| practice_started / practice_completed | Practice exercise opened / completed |
| share_result | Result copied successfully |

Useful parameters: `mode`, `species_count`, `element_count`, `side`, `direction`, `difficulty`, `archive`, `move_count`, `used_hint`, and `assisted`. Parameters vary by event. We never include raw equation text in these custom events. Coefficient changes are tracked by direction, not value. Preview interactions are not sent. In GA4, create only the custom dimensions/metrics you actually need, and check events after a production deployment using Realtime or DebugView. Check that GA4 enhanced page-view measurement is configured as desired; do not configure duplicate page-view tags. The consent choice means analytics will not count all visitors.

## Publish the safe way after trying it

**Do not push straight to main** while you are experimenting.

1. Open your existing Git-connected ChemBalance folder (not the extracted ZIP) in VS Code.
2. Create a new branch from your current main:
   ```cmd
   git switch main
   git pull
   git switch -c chemometry-v2-2-2
   ```
3. Copy the new source files from the extracted folder into the existing repo, replacing matching folders/files. Include new files; remove old files only if they are not in v2 and are intentionally retired. Do **not** replace/delete the existing `.git` directory or copy `node_modules`, `.next`, build caches or private environment files. The archive contains no generated build output or Git metadata.
4. Run `npm ci`, `npm test`, `npm run build`. Review `git status`.
5. Commit and push only the branch:
   ```cmd
   git add -A
   git commit -m "Expand chemistry learning platform and forfeit unfinished Locator runs"
   git push -u origin chemometry-v2-2-2
   ```
6. Open the Vercel preview for this branch, test it on desktop and mobile, and only then merge the branch into main to deploy. Keep the existing Vercel project and domain configuration.

If your original repository has been updated since the uploaded ZIP, compare changes before copying. Nothing has been pushed or deployed by this rebuild.

## Chemistry boundaries

This is an atom-conservation teaching tool, not a chemical reaction validator. It does not determine thermodynamic or kinetic feasibility, or balance charge/explicit electrons. The input is limited to 700 characters, 180 characters per formula, 16 species, positive whole-number coefficients up to 1,000,000 and atom counts within a safe range. For complex underdetermined systems, the solver searches a bounded exact-feasibility problem and may report that it cannot verify a balance; this is distinct from a proven impossible balance. Manual feedback remains available within input limits.

## Project structure

- `pages/`: routes, global theme/analytics, metadata
- `components/`: UI and reusable equation workspace
- `lib/chem/`: formula parsing, atom counts and exact solving
- `lib/puzzles.ts`: puzzle library and UTC schedule
- `lib/progress.ts`: browser-local results and streaks
- `lib/analytics.ts`: GA4 gating and custom events
- `__tests__/`: chemistry and analytics regressions
- `styles/globals.css`: design system and responsive styles

## Verification of this ZIP

- All 104 Jest tests passed, including progressive hints, abandonment, migration of older saves, and preservation of completed records.
- TypeScript typecheck and production build passed.
- v2.2.2 Chromium production checks verified navigation away/back, reload, absence of saved partial runs, reset on simulated blur/visibilitychange/pagehide events (headless tabs did not actually lose OS focus), all 118 placements with progressive hints, completed result retention and preserved personal best after abandoning a replay. The reset screen was visually inspected.
- Previous v2.2.1 Chromium production checks verified progressive hints shrinking from 26 to 6 to 1 cell in an example run, hint persistence after reload, resetting per element, all 118 correct placements, replay, mobile fit, dark mode and the unchanged periodic table explorer. The homepage and navigation passed desktop and mobile tests at 320, 390 and 768 pixels; keyboard operation, Escape, outside-click dismissal, active navigation and both balancing links were tested. The desktop and dark mobile layouts were visually inspected. Previous v2.2 browser checks verified the timer stopping, personal best, restart, seven other routes and a Mystery Element guess. Previous v2.1 checks covered the table, chemistry playground, daily reaction, practice and Mystery Element.
- v2.2.1 replaces the old equation-only homepage preview with entry points for the three main categories; existing chemistry tools and routes are retained.
- Existing source and logo/background assets preserved. Dependencies are unchanged from v2.1.
- Actual GA4 receipt, Vercel preview deployment, testing on physical mobile devices and user feedback remain to be checked.

The uploaded repository had no contact email in its footer; no address was guessed. Add the correct business/feedback contact before publishing if desired.
