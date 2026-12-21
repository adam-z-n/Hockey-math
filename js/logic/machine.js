// A hidden rule. Most are out = in × mul ÷ div + add. A "from" rule is out = from − in × mul.
// A "sq" rule multiplies the number by itself first. "dec" rules give decimal answers.
import { int, pick, shuffle } from './rng.js';
import { round, fmt } from './num.js';

const sign = (r) => pick(r, [-1, 1]);
const rule = (o) => ({ mul: 1, div: 1, add: 0, from: 0, sq: false, dec: false, ...o });
const mirror = (r) => { const mul = int(r, 1, 4); return rule({ mul, from: mul * 15 + int(r, 0, 20) }); };
const big = (r) => rule({ mul: int(r, 7, 12), add: sign(r) * int(r, 1, 15) });
const square = (r) => rule({ sq: true, add: pick(r, [0, int(r, 1, 10), -int(r, 1, 5)]) });
const decimal = (r) => {
  const [mul, div] = pick(r, [[3, 2], [5, 2], [1, 4], [1, 2], [3, 4]]);
  return rule({ mul, div, add: pick(r, [0, int(r, 1, 9)]), dec: true });
};

const MAKERS = [
  (r) => (r() < 0.25 ? rule({ div: 2, add: int(r, 1, 10) }) : rule({ mul: pick(r, [2, 2, 10]), add: sign(r) * int(r, 1, 10) })),
  (r) => rule({ mul: pick(r, [3, 4, 5, 6]), add: sign(r) * int(r, 1, 10) }),
  (r) => (r() < 0.3 ? mirror(r) : big(r)),
  (r) => (r() < 0.75 ? square(r) : big(r)),
  (r) => decimal(r),
  (r) => pick(r, [mirror, big, square, decimal])(r),
];
export const LEVELS = MAKERS;

export const run = ({ mul, div, add, from, sq }, x) => round(from ? from - x * mul : ((sq ? x * x : x) * mul) / div + add);

const FIRST = { '3/2': 'times 1.5', '5/2': 'times 2.5', '1/4': 'divide by 4', '3/4': 'times 0.75', '1/2': 'cut it in half', '2/1': 'double it' };
export const firstStep = ({ mul, div, sq }) => (sq ? 'multiply it by itself' : FIRST[`${mul}/${div}`] ?? `times ${mul}`);

export function describe(q) {
  if (q.from) return q.mul === 1 ? `take the number away from ${q.from}` : `times ${q.mul}, then take that away from ${q.from}`;
  const step = q.add > 0 ? `add ${fmt(q.add)}` : `take away ${fmt(-q.add)}`;
  if (q.mul === 1 && q.div === 1 && !q.sq) return step;
  return q.add ? `${firstStep(q)}, then ${step}` : firstStep(q);
}

export function generate(level, r = Math.random) {
  const q = MAKERS[level - 1](r), plain = q.mul === 1 && q.div === 1 && !q.sq;
  // Multiplying rules use smaller numbers so the last three stay friendly. Halving uses even ones.
  const [chipCount, quizSpan] = q.from ? [10, 5] : q.mul > 2 || q.sq ? [7, 5] : [10, 10];
  const gap = q.div === 2 && !q.dec ? 2 : 1;
  // Start high enough that nothing goes below zero, and vary where the numbers begin.
  const low = q.from ? 1 : q.sq ? Math.max(1, Math.ceil(Math.sqrt(Math.max(0, -q.add)))) : Math.max(1, Math.ceil(-q.add / q.mul)) + (plain ? int(r, 0, 12) : 0);
  const at = (i) => (gap === 2 ? 2 + 2 * i : low + i);
  const chips = Array.from({ length: chipCount }, (_, i) => at(i));
  const examples = shuffle(r, chips.slice(0, 7)).slice(0, 2);
  const quiz = shuffle(r, Array.from({ length: quizSpan }, (_, i) => at(chipCount + i))).slice(0, 3);
  return { rule: q, chips, examples, quiz };
}
