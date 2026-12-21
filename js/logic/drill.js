// Facts for the timed run. Each level makes { text, answer }.
import { int, pick } from './rng.js';
import { round } from './num.js';

const times = (a, b) => ({ text: `${a} × ${b}`, answer: a * b });
const FRACTIONS = [['½', 1, 2], ['⅓', 1, 3], ['⅔', 2, 3], ['¼', 1, 4], ['¾', 3, 4], ['⅕', 1, 5], ['⅖', 2, 5], ['⅗', 3, 5], ['⅘', 4, 5], ['⅙', 1, 6], ['⅚', 5, 6], ['⅛', 1, 8], ['⅜', 3, 8], ['⅝', 5, 8], ['⅞', 7, 8], ['⅒', 1, 10]];

export const LEVELS = [
  { label: 'Times tables to 10', make: (r) => times(int(r, 2, 10), int(r, 2, 10)) },
  { label: 'Times tables to 12', make: (r) => { const a = int(r, 6, 12), b = int(r, 2, 12); return r() < 0.5 ? times(a, b) : times(b, a); } },
  { label: 'Division facts', make: (r) => { const b = int(r, 2, 12), q = int(r, 2, 12); return { text: `${b * q} ÷ ${b}`, answer: q }; } },
  { label: 'Two digits × one digit', make: (r) => { const a = int(r, 11, 29), b = int(r, 3, 9); return r() < 0.5 ? times(a, b) : times(b, a); } },
  { label: 'Fraction of a number', make: (r) => {
    const [sym, top, bottom] = pick(r, FRACTIONS), n = bottom * int(r, 2, 12);
    return { text: `${sym} of ${n}`, answer: (n / bottom) * top };
  } },
  { label: 'Decimals × and ÷ by 10, 100, 1000', dot: true, make: (r) => {
    const p = pick(r, [10, 100, 1000]), x = round(int(r, 1, 999) / pick(r, [10, 100]), 2);
    if (r() < 0.5) return { text: `${x} × ${p}`, answer: round(x * p) };
    const y = int(r, 2, 950);
    return { text: `${y} ÷ ${p}`, answer: round(y / p) };
  } },
];

export function next(level, r = Math.random, last = null) {
  for (;;) {
    const q = LEVELS[level - 1].make(r);
    if (q.text !== last?.text) return q;
  }
}
