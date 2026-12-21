// Each letter hides behind a sum. The answer to the sum is that letter's code number.
import { int, pick, shuffle } from './rng.js';

export const LEVELS = [
  { ops: ['+'], lo: 5, hi: 20 },
  { ops: ['+', '−'], lo: 3, hi: 20 },
  { ops: ['+', '−'], lo: 11, hi: 50 },
  { ops: ['+', '−'], lo: 21, hi: 99 },
  { ops: ['+', '−', '×'], lo: 6, hi: 60 },
];

export function generate(level, answer, r = Math.random) {
  const cfg = LEVELS[level - 1], used = new Set();
  const letters = shuffle(r, [...new Set(answer.replace(/[^A-Z]/g, ''))]);
  const clues = letters.map((letter) => {
    for (;;) {
      const { text, value } = sum(cfg, r);
      if (used.has(value)) continue;
      used.add(value);
      return { letter, text, value };
    }
  });
  return { answer, clues, codeOf: Object.fromEntries(clues.map((c) => [c.letter, c.value])) };
}

function sum({ ops, lo, hi }, r) {
  const op = pick(r, ops);
  if (op === '×') {
    const a = pick(r, [2, 3, 4, 5, 10]), b = int(r, 2, a === 10 ? 6 : 10);
    return { text: `${a} × ${b}`, value: a * b };
  }
  const value = int(r, lo, op === '−' ? Math.floor(hi * 0.8) : hi);
  if (op === '+') {
    const a = int(r, 2, value - 1);
    return { text: `${a} + ${value - a}`, value };
  }
  const b = int(r, 1, hi - value);
  return { text: `${value + b} − ${b}`, value };
}
