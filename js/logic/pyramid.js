// Each block is the sum of the two below it. rows[0] is the bottom.
import { int, shuffle } from './rng.js';
import { round } from './num.js';

export const LEVELS = [
  { size: 4, lo: 3, hi: 15, show: 4 },
  { size: 5, lo: 1, hi: 8, show: 5 },
  { size: 5, lo: 4, hi: 20, show: 5 },
  // Decimal bricks: each number below is counted in tenths or quarters.
  { size: 4, lo: 1, hi: 30, show: 4, unit: 0.1 },
  { size: 4, lo: 1, hi: 12, show: 4, unit: 0.25 },
  { size: 5, lo: 2, hi: 25, show: 5, unit: 0.1 },
];
const key = (r, c) => `${r},${c}`;

export function generate(level, r = Math.random) {
  const { size, lo, hi, show, unit = 1 } = LEVELS[level - 1];
  for (;;) {
    const rows = [Array.from({ length: size }, () => int(r, lo, hi))];
    while (rows.at(-1).length > 1) {
      const b = rows.at(-1);
      rows.push(b.slice(1).map((v, i) => v + b[i]));
    }
    const all = rows.flatMap((row, y) => row.map((_, x) => key(y, x)));
    let shown = new Set(all);
    if (show === 'base') shown = new Set(all.filter((k) => k.startsWith('0,')));
    else {
      for (const k of shuffle(r, all)) {
        if (shown.size === show) break;
        const t = new Set(shown);
        t.delete(k);
        if (order(size, t).length === all.length - t.size) shown = t;
      }
      if (shown.size > show) continue;
      if (shown.size === size && all.filter((k) => shown.has(k)).every((k) => k.startsWith('0,'))) continue;
    }
    return { size, rows: rows.map((row) => row.map((v) => round(v * unit))), shown, dec: unit < 1 };
  }
}

// Blocks in the order they can be worked out, one add or subtract at a time.
export function order(size, shown) {
  const known = new Set(shown), out = [];
  for (let moved = true; moved; ) {
    moved = false;
    for (let y = 1; y < size; y++) for (let x = 0; x < size - y; x++) {
      const trio = [key(y, x), key(y - 1, x), key(y - 1, x + 1)];
      const missing = trio.filter((k) => !known.has(k));
      if (missing.length !== 1) continue;
      known.add(missing[0]);
      out.push({ cell: missing[0], trio });
      moved = true;
    }
  }
  return out;
}
