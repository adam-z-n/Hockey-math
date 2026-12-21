// A hidden rule. Most are out = in × mul ÷ div + add. A "from" rule is out = from − in.
import { int, pick, shuffle } from './rng.js';

const sign = (r) => pick(r, [-1, 1]);
const rule = (o) => ({ mul: 1, div: 1, add: 0, from: 0, ...o });
const mirror = (r) => rule({ from: int(r, 16, 40) });

const MAKERS = [
  (r) => rule({ add: r() < 0.75 ? int(r, 2, 15) : -int(r, 1, 5) }),
  (r) => rule({ add: sign(r) * int(r, 2, 20) }),
  (r) => { const k = r(); return k < 0.15 ? rule({ mul: 2 }) : k < 0.4 ? mirror(r) : rule({ add: sign(r) * int(r, 11, 50) }); },
  (r) => { const k = r(); return k < 0.6 ? rule({ mul: pick(r, [2, 3, 4, 5, 6, 10]) }) : k < 0.75 ? rule({ div: 2 }) : mirror(r); },
  (r) => (r() < 0.25 ? rule({ div: 2, add: int(r, 1, 10) }) : rule({ mul: pick(r, [2, 2, 10]), add: sign(r) * int(r, 1, 10) })),
  (r) => rule({ mul: pick(r, [3, 4, 5, 6]), add: sign(r) * int(r, 1, 10) }),
];
export const LEVELS = MAKERS;

export const run = ({ mul, div, add, from }, x) => (from ? from - x : (x * mul) / div + add);

export const firstStep = ({ mul, div }) => (div === 2 ? 'cut it in half' : mul === 2 ? 'double it' : `times ${mul}`);

export function describe(q) {
  if (q.from) return `take the number away from ${q.from}`;
  const step = q.add > 0 ? `add ${q.add}` : `take away ${-q.add}`;
  if (q.mul === 1 && q.div === 1) return step;
  return q.add ? `${firstStep(q)}, then ${step}` : firstStep(q);
}

export function generate(level, r = Math.random) {
  const q = MAKERS[level - 1](r), plain = q.mul === 1 && q.div === 1;
  // Multiplying rules use smaller numbers so the last three stay friendly. Halving uses even ones.
  const [chipCount, quizSpan] = q.from ? [10, 5] : q.mul > 2 ? [7, 5] : [10, 10];
  const gap = q.div === 2 ? 2 : 1;
  // Start high enough that nothing goes below zero, and vary where the numbers begin.
  const low = q.from ? 1 : Math.max(1, Math.ceil(-q.add / q.mul)) + (plain ? int(r, 0, 12) : 0);
  const at = (i) => (gap === 2 ? 2 + 2 * i : low + i);
  const chips = Array.from({ length: chipCount }, (_, i) => at(i));
  const examples = shuffle(r, chips.slice(0, 7)).slice(0, 2);
  const quiz = shuffle(r, Array.from({ length: quizSpan }, (_, i) => at(chipCount + i))).slice(0, 3);
  return { rule: q, chips, examples, quiz };
}
