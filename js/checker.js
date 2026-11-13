// Result comparison shared by the web app and the validation script.
(function () {
  function normCell(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return v;
    if (typeof v === "bigint") return Number(v);
    if (v instanceof Uint8Array) return "[blob]";
    const s = String(v);
    // numeric text ("12.50") compares as a number
    if (/^-?\d+(\.\d+)?$/.test(s.trim())) return Number(s);
    return s;
  }

  function cellEq(a, b) {
    a = normCell(a);
    b = normCell(b);
    if (a === null || b === null) return a === b;
    if (typeof a === "number" && typeof b === "number") {
      const d = Math.abs(a - b);
      return d <= 0.005 || d <= 1e-4 * Math.max(Math.abs(a), Math.abs(b));
    }
    return String(a) === String(b);
  }

  function rowKey(row) {
    return JSON.stringify(
      row.map((c) => {
        const v = normCell(c);
        return typeof v === "number" ? Math.round(v * 100) / 100 : v;
      })
    );
  }

  function rowEq(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!cellEq(a[i], b[i])) return false;
    return true;
  }

  // expected / actual: { columns: [...], values: [[...], ...] }
  function compare(expected, actual, ordered) {
    const exp = expected || { columns: [], values: [] };
    const act = actual || { columns: [], values: [] };
    if (exp.columns.length !== act.columns.length) {
      return { ok: false, reason: `Expected ${exp.columns.length} column(s), got ${act.columns.length}.` };
    }
    if (exp.values.length !== act.values.length) {
      return { ok: false, reason: `Expected ${exp.values.length} row(s), got ${act.values.length}.` };
    }
    if (ordered) {
      for (let i = 0; i < exp.values.length; i++) {
        if (!rowEq(exp.values[i], act.values[i])) {
          const sameSet = compare(exp, act, false).ok;
          return {
            ok: false,
            reason: sameSet
              ? "Right rows, wrong order. Check your ORDER BY (and its tie-breakers)."
              : `Row ${i + 1} doesn't match the expected result.`,
          };
        }
      }
      return { ok: true };
    }
    const a = exp.values.map(rowKey).sort();
    const b = act.values.map(rowKey).sort();
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        // fall back to tolerant matching before failing
        const pool = act.values.slice();
        for (const r of exp.values) {
          const idx = pool.findIndex((x) => rowEq(r, x));
          if (idx === -1) return { ok: false, reason: "Some rows don't match the expected result." };
          pool.splice(idx, 1);
        }
        return { ok: true };
      }
    }
    return { ok: true };
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.SQLChecker = { compare };
})();
