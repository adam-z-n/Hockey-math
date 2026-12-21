// Number patterns with gaps to fill.
import { int, pick, shuffle } from './rng.js';

const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const line = (start, step, n = 7) => ({
  terms: seq(n, (i) => start + step * i),
  rule: step > 0 ? `add ${step} each time` : `take away ${-step} each time`,
});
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
  (r) => {
    // Counting by 2s, 5s and 10s from anywhere, sometimes backward, plus easy 3s and 4s.
    const k = pick(r, [2, 2, 3, 4, 5, 5, 10, 10]);
    if (k === 3 || k === 4) return line(k * int(r, 0, 5), k);
    return r() < 0.3 ? line(k * 6 + int(r, 0, 20), -k) : line(int(r, 0, 30), k);
  },
  (r) => { const k = int(r, 3, 9); return r() < 0.35 ? line(k * 6 + int(r, 1, 30), -k) : line(int(r, 1, 40), k); },
  (r) => pick(r, [growing, zigzag, shrinking])(r),
  (r) => pick(r, [doubling, halving, zigzag, shrinking])(r),
  (r) => pick(r, [weave, addLastTwo])(r),
  (r) => pick(r, [weave, addLastTwo, squares, tripling, halving])(r),
];
export const LEVELS = MAKERS;

export function generate(level, r = Math.random) {
  const p = MAKERS[level - 1](r), n = p.terms.length;
  // The last car is always blank. The other gap sits late enough that the pattern shows first.
  const gap = pick(r, seq(n - 5, (i) => i + 3));
  return { ...p, blanks: [gap, n - 1] };
}
