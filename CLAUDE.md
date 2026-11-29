# SQL Weekly

100 SQL practice problems that run entirely in the browser (SQLite via sql.js). 10 topics, one
unlocking per week from the week of 9 Nov 2026; 10 problems per topic (4 Easy, 4 Medium, 2 Hard)
over 3 datasets (online shop, HR database, small crypto exchange). No backend, no accounts:
progress and drafts are stored in the browser. Deployed with GitHub Pages from `main` / root.

## Stack
- Plain HTML/CSS/JavaScript, no framework
- sql.js asm.js build vendored in `vendor/sql-asm.js` (no WebAssembly needed)
- Node only for the validation and build scripts (`npm install` needed for the validator)

## Structure
- `app.html` -> page SOURCE (UI, unlock logic with `START` date, checking flow). Edit this file.
- `index.html` -> GENERATED from `app.html` by `scripts/build.js`. Never edit by hand.
- `data/problems.js` -> topics (`CONCEPTS`) and the 100 problems as arrays
  `[concept, difficulty, dataset, title, prompt (markdown), solution, ordered, hint]`
- `data/datasets.js` -> schemas and seed data (generated)
- `js/checker.js` -> result comparison, shared by the site and the validator
- `scripts/validate.js` -> runs every reference solution: non-empty and deterministic
- `scripts/build.js` -> wraps `app.html` into `index.html`

## Commands
```bash
npm install                  # once, for the validator
npm run validate             # = node scripts/validate.js
npm run build                # = node scripts/build.js, after editing app.html
python3 -m http.server 8000  # local preview at http://localhost:8000
```

## Checking rules (keep consistent when changing `js/checker.js`)
- User query and reference both run on a fresh copy of the dataset.
- Column names are ignored; number and order of columns matter.
- Row order is checked only when `ordered` is `true` (and the prompt must say how to sort).
- Numbers match within ±0.005.

## Conventions
- New or edited problems: run `npm run validate` before committing.
- A problem with `ordered: true` must state the sort order in its prompt.
- Datasets keep deliberate edge cases (NULLs, rows without matches, empty groups); don't "clean" them.
- SQL must be valid SQLite (e.g. `strftime`, `julianday`, no `ILIKE`).
- Changing `START` or topic order changes what every user sees unlocked: `critical/` branch.
- After editing `app.html`, run `npm run build` and commit both files together.

## Workflow
- New feature -> `feature-planning` skill (`docs/specs/`, `docs/architecture/`) before code.
- One branch per change (`feature/`, `refactor/`, `critical/`, `docs/`) from `main`; Conventional Commits.
- Before saying "done": validate and build pass, and the page works in a local preview.
