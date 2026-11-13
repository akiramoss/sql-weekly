// Runs every reference solution against its dataset and sanity-checks it.
// Usage: node scripts/validate.js
const path = require("path");
const initSqlJs = require("sql.js");
const root = path.join(__dirname, "..");
global.window = globalThis;
require(path.join(root, "data/datasets.js"));
require(path.join(root, "data/problems.js"));
require(path.join(root, "js/checker.js"));

function reversedSql(sql) {
  const lines = sql.split("\n");
  const ddl = lines.filter((l) => !l.startsWith("INSERT"));
  const ins = lines.filter((l) => l.startsWith("INSERT")).reverse();
  return ddl.join("\n") + "\n" + ins.join("\n");
}

initSqlJs().then((SQL) => {
  let failures = 0;
  const counts = {};
  for (const p of PROBLEMS) {
    const key = `${p.concept}/${p.difficulty}`;
    counts[key] = (counts[key] || 0) + 1;
    const ds = DATASETS[p.dataset];
    try {
      const db1 = new SQL.Database();
      db1.run(ds.sql);
      const r1 = db1.exec(p.solution);
      const db2 = new SQL.Database();
      db2.run(reversedSql(ds.sql));
      const r2 = db2.exec(p.solution);
      const a = r1[r1.length - 1];
      const b = r2[r2.length - 1];
      if (!a || a.values.length === 0) {
        failures++;
        console.log(`#${p.id} ${p.title}: EMPTY result`);
        continue;
      }
      const cmp = SQLChecker.compare(a, b, p.ordered);
      if (!cmp.ok) {
        failures++;
        console.log(`#${p.id} ${p.title}: NON-DETERMINISTIC (${cmp.reason})`);
      }
      if (p.ordered && !/order\s+by/i.test(p.solution.split(/\)\s*select/i).pop())) {
        console.log(`#${p.id} ${p.title}: ordered but final query lacks ORDER BY?`);
      }
    } catch (e) {
      failures++;
      console.log(`#${p.id} ${p.title}: ERROR ${e.message}`);
    }
  }
  console.log(`\n${PROBLEMS.length} problems, ${failures} failure(s)`);
  console.log(counts);
  process.exit(failures ? 1 : 0);
});
