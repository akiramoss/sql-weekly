# SQL Weekly

100 SQL practice problems that run entirely in the browser (SQLite via [sql.js](https://github.com/sql-js/sql.js)). Pick a topic and a difficulty, write a query, and the site checks it against the expected result. No backend, no accounts: progress and drafts are saved in your browser.

## How it works

- **10 topics, one per week.** A new topic unlocks every Monday, starting the week of 9 Nov 2026:
  SELECT & Filtering → Aggregation → JOINs → CASE & NULL → Strings & Dates → Subqueries → Sets & EXISTS → CTEs → Window: Ranking → Window: Analytics.
- **10 problems per topic:** 4 Easy, 4 Medium, 2 Hard.
- **3 datasets:** an online shop, a company HR database and a small crypto exchange, with edge cases on purpose (NULLs, rows with no matches, empty groups).
- **Checking:** your query and the reference solution both run on a fresh copy of the dataset. Column names don't matter; the number and order of columns do. Row order is only checked when the problem asks for a specific order. Numbers match within ±0.005.

## Project layout

```
index.html          # site entry (built from app.html)
app.html            # page source
data/datasets.js    # schemas + seed data (generated)
data/problems.js    # the 100 problems, hints and reference solutions
js/checker.js       # result comparison (shared by site and validator)
vendor/sql-asm.js   # sql.js (asm.js build, no WebAssembly needed)
scripts/validate.js # runs every reference solution and checks it is non-empty and deterministic
scripts/build.js    # wraps app.html into index.html
```

## Development

```bash
npm install            # only needed for the validator
node scripts/validate.js
node scripts/build.js  # after editing app.html
python3 -m http.server # then open http://localhost:8000
```

To change when topics unlock, edit `START` at the top of the script in `app.html` and rebuild.

## Deploy

Push to GitHub and enable **Settings → Pages → Deploy from a branch → `main` / root**.
