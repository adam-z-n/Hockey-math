// Small crossword-style sum grids. Digits in a run can't repeat and must add to its clue.
// If a grid would have more than one answer, a digit is given to start.
import { pick, shuffle } from './rng.js';

export const LEVELS = [
  { max: 5, maps: [['..', '..']] },
  { max: 6, maps: [['...', '...'], ['..', '..', '..']] },
  { max: 6, maps: [['#..', '...', '..#'], ['..#', '...', '#..']] },
  { max: 7, maps: [['...', '...', '...']] },
  { max: 9, maps: [['#..', '...', '..#'], ['..#', '...', '#..']] },
  { max: 9, maps: [['#..#', '....', '....', '#..#'], ['..##', '....', '....', '##..'], ['##..', '....', '....', '..##']] },
];

export function generate(level, r = Math.random) {
  const { max, maps } = LEVELS[level - 1];
  let best = null;
  for (let t = 0; t < 25; t++) {
    const p = attempt(pick(r, maps), max, r);
    if (!best || p.givens.length < best.givens.length) best = p;
    if (best.givens.length === 0) break;
  }
  return best;
}

function attempt(map, max, r) {
  const h = map.length, w = map[0].length;
  const open = (x, y) => map[y]?.[x] === '.';
  const cells = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y)) cells.push(y * w + x);
  const runs = [];
  const scan = (dir, x, y, dx, dy) => {
    if (!open(x, y) || open(x - dx, y - dy)) return;
    const run = [];
    for (let cx = x, cy = y; open(cx, cy); cx += dx, cy += dy) run.push(cy * w + cx);
    runs.push({ dir, x, y, cells: run });
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    scan('across', x, y, 1, 0);
    scan('down', x, y, 0, 1);
  }
  const answer = {};
  fill(cells, runs, max, answer, r);
  for (const run of runs) run.sum = run.cells.reduce((s, c) => s + answer[c], 0);
  const givens = [];
  for (;;) {
    const sols = solve(cells, runs, max, Object.fromEntries(givens.map((c) => [c, answer[c]])));
    if (sols.length < 2) break;
    const other = sols.find((s) => cells.some((c) => s[c] !== answer[c]));
    givens.push(pick(r, cells.filter((c) => other[c] !== answer[c])));
  }
  return { w, h, max, map, cells, runs, answer, givens };
}

function fill(cells, runs, max, g, r, k = 0) {
  if (k === cells.length) return true;
  const c = cells[k];
  for (const d of shuffle(r, Array.from({ length: max }, (_, i) => i + 1))) {
    if (runs.some((run) => run.cells.includes(c) && run.cells.some((o) => g[o] === d))) continue;
    g[c] = d;
    if (fill(cells, runs, max, g, r, k + 1)) return true;
    delete g[c];
  }
  return false;
}

export function solve(cells, runs, max, given = {}, limit = 2) {
  const g = { ...given }, out = [];
  const runsOf = Object.fromEntries(cells.map((c) => [c, runs.filter((q) => q.cells.includes(c))]));
  const fits = (run) => {
    const v = run.cells.map((c) => g[c]).filter(Boolean);
    if (new Set(v).size !== v.length) return false;
    const left = run.sum - v.reduce((a, b) => a + b, 0), n = run.cells.length - v.length;
    return n === 0 ? left === 0 : left >= (n * (n + 1)) / 2 && left <= n * max - (n * (n - 1)) / 2;
  };
  const go = (k) => {
    if (out.length >= limit) return;
    if (k === cells.length) { out.push({ ...g }); return; }
    const c = cells[k];
    if (given[c]) return runsOf[c].every(fits) ? go(k + 1) : undefined;
    for (let d = 1; d <= max; d++) {
      g[c] = d;
      if (runsOf[c].every(fits)) go(k + 1);
    }
    delete g[c];
  };
  go(0);
  return out;
}

// Every way to make a sum from different digits, e.g. combos(7, 2, 9) → [[1,6],[2,5],[3,4]]
export function combos(sum, count, max, from = 1) {
  if (count === 0) return sum === 0 ? [[]] : [];
  const out = [];
  for (let d = from; d <= Math.min(max, sum); d++)
    for (const rest of combos(sum - d, count - 1, max, d + 1)) out.push([d, ...rest]);
  return out;
}
