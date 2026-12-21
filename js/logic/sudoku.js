// Sudoku at three sizes. Digits are removed only while the puzzle can still be finished
// one sure step at a time, so there's exactly one answer and he never has to guess.
import { shuffle } from './rng.js';

export const LEVELS = [
  { n: 4, bw: 2, bh: 2, blanks: 6 },
  { n: 4, bw: 2, bh: 2, blanks: 9 },
  { n: 6, bw: 3, bh: 2, blanks: 13 },
  { n: 6, bw: 3, bh: 2, blanks: 18 },
  { n: 6, bw: 3, bh: 2, blanks: 22 },
  { n: 9, bw: 3, bh: 3, blanks: 32 },
  { n: 9, bw: 3, bh: 3, blanks: 44 },
];

const range = (n) => Array.from({ length: n }, (_, i) => i);
export const boxOf = (i, { n, bw, bh }) => Math.floor(Math.floor(i / n) / bh) * (n / bw) + Math.floor((i % n) / bw);

// Every row, column and box, as lists of cells.
export function groups(shape) {
  const { n } = shape, all = range(n * n);
  return range(n).flatMap((k) => [
    { kind: 'row', cells: all.filter((i) => Math.floor(i / n) === k) },
    { kind: 'column', cells: all.filter((i) => i % n === k) },
    { kind: 'box', cells: all.filter((i) => boxOf(i, shape) === k) },
  ]);
}

export function generate(level, r = Math.random) {
  const { blanks, ...shape } = LEVELS[level - 1], { n } = shape;
  const units = groups(shape);
  for (;;) {
    const answer = fullGrid(shape, r), start = [...answer];
    let left = blanks;
    for (const i of shuffle(r, range(n * n))) {
      if (!left) break;
      start[i] = 0;
      if (canFinish(start, shape, units)) left--;
      else start[i] = answer[i];
    }
    if (!left) return { ...shape, start, answer };
  }
}

// Shuffles bands, rows, columns and digits of a known good grid.
function fullGrid({ n, bw, bh }, r) {
  const order = (size, count) => shuffle(r, range(count)).flatMap((b) => shuffle(r, range(size)).map((k) => b * size + k));
  const rows = order(bh, n / bh), cols = order(bw, n / bw), digits = shuffle(r, range(n));
  return rows.flatMap((y) => cols.map((x) => digits[(bw * (y % bh) + Math.floor(y / bh) + x) % n] + 1));
}

const options = (grid, i, shape, units) => {
  const seen = new Set(units.filter((u) => u.cells.includes(i)).flatMap((u) => u.cells.map((c) => grid[c])));
  return range(shape.n).map((d) => d + 1).filter((d) => !seen.has(d));
};

// The next square that can be worked out for sure, and why. Prefers `want` if it's ready.
export function nextStep(grid, shape, units = groups(shape), want = -1) {
  const open = range(grid.length).filter((i) => !grid[i]);
  const can = new Map(open.map((i) => [i, options(grid, i, shape, units)]));
  const steps = [];
  for (const [cell, opts] of can) if (opts.length === 1) steps.push({ cell, digit: opts[0], why: 'only' });
  if (steps.length && want < 0) return steps[0];
  for (const { kind, cells } of units) for (let d = 1; d <= shape.n; d++) {
    const spots = cells.filter((c) => can.get(c)?.includes(d));
    if (spots.length === 1) steps.push({ cell: spots[0], digit: d, why: kind });
  }
  return steps.find((s) => s.cell === want) ?? steps[0] ?? null;
}

export function canFinish(start, shape, units = groups(shape)) {
  const grid = [...start];
  while (grid.includes(0)) {
    const step = nextStep(grid, shape, units);
    if (!step) return false;
    grid[step.cell] = step.digit;
  }
  return true;
}
