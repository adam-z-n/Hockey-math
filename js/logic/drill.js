// Addition facts for the timed run.
import { int } from './rng.js';

export const LEVELS = [
  { label: 'Sums to 10', make: (r) => { const s = int(r, 3, 10), a = int(r, 1, s - 1); return [a, s - a]; } },
  { label: 'Sums to 20', make: (r) => [int(r, 3, 10), int(r, 3, 10)] },
  { label: 'Two digits plus one', make: (r) => [int(r, 11, 89), int(r, 2, 9)] },
  { label: 'Adding tens', make: (r) => { const b = int(r, 1, 6) * 10; return [int(r, 11, 99 - b), b]; } },
  { label: 'Two digits, no carrying', make: (r) => {
    const o = int(r, 1, 8), t = int(r, 1, 7);
    return [t * 10 + o, int(r, 1, 9 - t) * 10 + int(r, 1, 9 - o)];
  } },
  { label: 'Two digits, any sum', make: (r) => { const a = int(r, 12, 79); return [a, int(r, 12, 99 - a + 8)]; } },
];

export function next(level, r = Math.random, last = null) {
  for (;;) {
    let [a, b] = LEVELS[level - 1].make(r);
    if (level < 3 && r() < 0.5) [a, b] = [b, a];
    if (!last || last.a + last.b !== a + b) return { a, b };
  }
}
