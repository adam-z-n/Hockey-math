// KenKen-style puzzles: fill an n×n grid with 1..n, no repeats in a row or column,
// and make each cage reach its target. Every puzzle has exactly one answer.
import { int, pick, shuffle } from './rng.js';

export const LEVELS = [
  { n: 4, ops: ['+', '−', '×', '÷'] },
  { n: 5, ops: ['+', '−'] },
  { n: 5, ops: ['+', '−', '×'] },
  { n: 5, ops: ['+', '−', '×', '÷'] },
  { n: 6, ops: ['+', '−', '×'] },
  { n: 6, ops: ['+', '−', '×', '÷'] },
];

export function generate(level, r = Math.random) {
  const { n, ops } = LEVELS[level - 1];
  for (;;) {
    const answer = latin(n, r);
    const cages = partition(n, r).map((cells) => makeCage(cells, answer, ops, r));
    const singles = cages.filter((c) => c.cells.length === 1).length;
    if (singles > (n >= 5 ? n - 2 : 2)) continue;
    if (ops.length > 1 && !cages.some((c) => c.op === ops[ops.length - 1])) continue;
    if (countSolutions(n, cages) === 1) return { n, cages, answer };
  }
}

function latin(n, r) {
  const digits = Array.from({ length: n }, (_, i) => i);
  const rows = shuffle(r, digits), cols = shuffle(r, digits), syms = shuffle(r, digits);
  const out = [];
  for (const y of rows) for (const x of cols) out.push(syms[(x + y) % n] + 1);
  return out;
}

export function neighbors(i, n) {
  const x = i % n, y = Math.floor(i / n), out = [];
  if (x > 0) out.push(i - 1);
  if (x < n - 1) out.push(i + 1);
  if (y > 0) out.push(i - n);
  if (y < n - 1) out.push(i + n);
  return out;
}

function partition(n, r) {
  const free = new Set(Array.from({ length: n * n }, (_, i) => i));
  const cages = [];
  for (const start of shuffle(r, [...free])) {
    if (!free.has(start)) continue;
    const cells = [start];
    free.delete(start);
    const size = r() < 0.65 ? 2 : 3;
    while (cells.length < size) {
      const open = cells.flatMap((c) => neighbors(c, n)).filter((c) => free.has(c));
      if (!open.length) break;
      const next = pick(r, open);
      free.delete(next);
      cells.push(next);
    }
    cages.push(cells.sort((a, b) => a - b));
  }
  return cages;
}

function makeCage(cells, answer, ops, r) {
  const v = cells.map((c) => answer[c]);
  if (cells.length === 1) return { cells, op: '', target: v[0] };
  const hi = Math.max(...v), lo = Math.min(...v);
  const allowed = ops.filter((op) =>
    op === '+' || op === '×' || (cells.length === 2 && (op === '−' || hi % lo === 0)));
  const op = pick(r, allowed);
  return { cells, op, target: apply(op, v) };
}

export function apply(op, v) {
  if (op === '+') return v.reduce((a, b) => a + b, 0);
  if (op === '×') return v.reduce((a, b) => a * b, 1);
  if (op === '−') return Math.abs(v[0] - v[1]);
  if (op === '÷') return Math.max(...v) / Math.min(...v);
  return v[0];
}

export function countSolutions(n, cages, limit = 2) {
  const grid = Array(n * n).fill(0);
  const cageOf = [];
  cages.forEach((c) => c.cells.forEach((i) => (cageOf[i] = c)));
  let found = 0;
  const go = (i) => {
    if (i === n * n) { found++; return; }
    const x = i % n, y = Math.floor(i / n), cage = cageOf[i];
    for (let d = 1; d <= n && found < limit; d++) {
      let ok = true;
      for (let k = 0; k < x && ok; k++) if (grid[y * n + k] === d) ok = false;
      for (let k = 0; k < y && ok; k++) if (grid[k * n + x] === d) ok = false;
      if (!ok) continue;
      grid[i] = d;
      const v = cage.cells.map((c) => grid[c]);
      if (v.includes(0) || apply(cage.op, v) === cage.target) go(i + 1);
      grid[i] = 0;
    }
  };
  go(0);
  return found;
}
