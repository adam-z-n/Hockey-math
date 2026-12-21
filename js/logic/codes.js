// Each letter hides behind a problem. The answer is that letter's code number.
import { int, pick, shuffle } from './rng.js';

// Each kind makes { text, value, kind }.
const KINDS = {
  add: (r) => { const a = int(r, 120, 680), b = int(r, 105, 999 - a); return { text: `${a} + ${b}`, value: a + b }; },
  sub: (r) => { const a = int(r, 300, 999), b = int(r, 101, a - 50); return { text: `${a} − ${b}`, value: a - b }; },
  times21: (r) => { const a = int(r, 13, 99), b = int(r, 3, 9); return { text: `${a} × ${b}`, value: a * b }; },
  divide1: (r) => { const b = int(r, 3, 9), q = int(r, 14, Math.floor(999 / b)); return { text: `${b * q} ÷ ${b}`, value: q }; },
  times22: (r) => { const a = int(r, 12, 40), b = int(r, 11, Math.min(49, Math.floor(999 / a))); return { text: `${a} × ${b}`, value: a * b }; },
  divide2: (r) => { const b = int(r, 12, 45), q = int(r, 6, Math.floor(999 / b)); return { text: `${b * q} ÷ ${b}`, value: q }; },
  order: (r) => {
    const a = int(r, 2, 12), b = int(r, 2, 12), c = int(r, 2, 12);
    return pick(r, [
      { text: `${a} + ${b} × ${c}`, value: a + b * c },
      { text: `(${a} + ${b}) × ${c}`, value: (a + b) * c },
      { text: `${a} × ${b} − ${c}`, value: a * b - c },
      { text: `${a * b + c} − ${a} × ${b}`, value: c },
      { text: `${a} × (${b} + ${c})`, value: a * (b + c) },
    ]);
  },
};

export const LEVELS = [
  { label: 'Three-digit adding and subtracting', kinds: ['add', 'sub'] },
  { label: 'Two digits × one digit', kinds: ['times21'] },
  { label: 'Dividing by one digit', kinds: ['divide1'] },
  { label: 'Two digits × two digits', kinds: ['times22'] },
  { label: 'Order of operations', kinds: ['order'] },
  { label: 'Dividing by two digits', kinds: ['divide2', 'times22', 'order'] },
];

export function generate(level, answer, r = Math.random) {
  const { kinds } = LEVELS[level - 1], used = new Set();
  const letters = shuffle(r, [...new Set(answer.replace(/[^A-Z]/g, ''))]);
  const clues = letters.map((letter) => {
    for (;;) {
      const kind = pick(r, kinds), { text, value } = KINDS[kind](r);
      if (used.has(value) || value <= 0) continue;
      used.add(value);
      return { letter, text, value, kind };
    }
  });
  return { answer, clues, codeOf: Object.fromEntries(clues.map((c) => [c.letter, c.value])) };
}

// A nudge for one problem, without giving the answer away.
export function hint({ text, kind }) {
  const n = text.match(/\d+/g).map(Number);
  if (kind === 'add') return `Add the hundreds, then the tens, then the ones: ${n[0]} + ${Math.floor(n[1] / 100) * 100} first.`;
  if (kind === 'sub') return `Take away ${Math.floor(n[1] / 100) * 100} first: ${n[0] - Math.floor(n[1] / 100) * 100}. Then take away ${n[1] % 100}.`;
  if (kind === 'times21' || kind === 'times22') {
    const [a, b] = n, tens = Math.floor(a / 10) * 10;
    return `Split ${a} into ${tens} + ${a - tens}. Work out ${tens} × ${b} and ${a - tens} × ${b}, then add them.`;
  }
  if (kind === 'divide1' || kind === 'divide2') {
    const [a, b] = n, ten = b * 10;
    return a >= ten ? `${b} × 10 = ${ten}. How many more ${b}s fit in what's left after ${ten}${a >= ten * 2 ? ` (or ${b} × 20 = ${ten * 2})` : ''}?` : `Count up by ${b}s until you reach ${a}.`;
  }
  return text.includes('(') ? 'Work out the part in parentheses first.' : 'Multiply before you add or subtract.';
}
