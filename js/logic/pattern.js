// Number patterns with gaps to fill.
import { int, pick, shuffle } from './rng.js';
import { round, fmt } from './num.js';

const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const line = (start, step, n = 7) => ({
  terms: seq(n, (i) => round(start + step * i)),
  rule: step > 0 ? `add ${fmt(step)} each time` : `take away ${fmt(-step)} each time`,
});
// Decimal steps, like 1.25, 1.5, 1.75…
const decimalLine = (r) => {
  const step = pick(r, [0.1, 0.2, 0.25, 0.5, 0.75, 1.5, 0.05]), start = round(int(r, 0, 20) * pick(r, [0.1, 0.25, 0.5]));
  return r() < 0.3 ? line(round(start + step * 8), -step) : line(start, step);
};
// Keeps halving into decimals: 40, 20, 10, 5, 2.5…
const halvingDown = (r) => { const s = pick(r, [24, 40, 56, 72, 88]); return { terms: seq(7, (i) => s / 2 ** i), rule: 'cut it in half each time' }; };
// Falls past zero into numbers below zero.
const belowZero = (r) => { const k = int(r, 3, 9); return line(k * int(r, 1, 3) + int(r, 0, k - 1), -k); };
const triangles = (r) => { const s = int(r, 1, 3); return { terms: seq(7, (i) => ((i + s) * (i + s + 1)) / 2), rule: 'add 1 more each time: +2, +3, +4… (triangle numbers)' }; };
const cubes = (r) => ({ terms: seq(6, (i) => (i + int(r, 1, 2)) ** 3), rule: 'a number times itself three times: 1×1×1, 2×2×2…' });
const growing = (r) => {
  const s = int(r, 1, 20), g = int(r, 1, 4);
  return {
    terms: seq(7, (i) => s + (g * i * (i + 1)) / 2),
    rule: g === 1 ? 'the jump grows by 1 every time' : `the jump grows by ${g} every time`,
  };
};
const zigzag = (r) => {
  const up = int(r, 4, 12), down = int(r, 1, 3), s = int(r, 3, 25);
  return { terms: seq(8, (i) => s + Math.ceil(i / 2) * up - Math.floor(i / 2) * down), rule: `add ${up}, then take away ${down}` };
};
const doubling = (r) => { const s = int(r, 1, 9); return { terms: seq(6, (i) => s * 2 ** i), rule: 'double it each time' }; };
const halving = (r) => { const s = int(r, 1, 6); return { terms: seq(6, (i) => s * 2 ** (5 - i)), rule: 'cut it in half each time' }; };
const tripling = (r) => { const s = int(r, 1, 3); return { terms: seq(6, (i) => s * 3 ** i), rule: 'times 3 each time' }; };
const shrinking = (r) => {
  const s = int(r, 1, 20), top = int(r, 7, 11);
  return { terms: seq(7, (i) => s + top * i - (i * (i - 1)) / 2), rule: 'the jump shrinks by 1 every time' };
};
const weave = (r) => {
  const a = int(r, 1, 9), b = int(r, 20, 40), p = int(r, 1, 5), q = pick(r, [-1, 1]) * int(r, 1, 5);
  return {
    terms: seq(8, (i) => (i % 2 ? b + q * ((i - 1) / 2) : a + p * (i / 2))),
    rule: `two patterns take turns: one goes up by ${p}, the other goes ${q > 0 ? 'up' : 'down'} by ${Math.abs(q)}`,
  };
};
const addLastTwo = (r) => {
  const t = [int(r, 1, 4), int(r, 2, 6)];
  while (t.length < 7) t.push(t.at(-1) + t.at(-2));
  return { terms: t, rule: 'add the last two numbers to get the next one' };
};
const squares = (r) => { const s = int(r, 1, 3); return { terms: seq(7, (i) => (i + s) ** 2), rule: 'a number times itself: 1×1, 2×2, 3×3…' }; };

const MAKERS = [
  (r) => pick(r, [doubling, halving, zigzag, shrinking, growing])(r),
  (r) => pick(r, [weave, addLastTwo, tripling])(r),
  (r) => pick(r, [squares, triangles, cubes, addLastTwo])(r),
  (r) => pick(r, [decimalLine, decimalLine, halvingDown])(r),
  (r) => pick(r, [belowZero, belowZero, decimalLine])(r),
  (r) => pick(r, [squares, triangles, cubes, weave, halvingDown, belowZero, decimalLine])(r),
];
export const LEVELS = MAKERS;

export function generate(level, r = Math.random) {
  const p = MAKERS[level - 1](r), n = p.terms.length;
  // The last car is always blank. The other gap sits late enough that the pattern shows first.
  const gap = pick(r, seq(n - 5, (i) => i + 3));
  return { ...p, blanks: [gap, n - 1] };
}
