// Adsumudi-style: combine every number to reach the target.
import { int, pick, shuffle } from './rng.js';

export const LEVELS = [
  { count: 3, ops: ['+', '−'], hi: 10, max: 20 },
  { count: 3, ops: ['+', '−'], hi: 25, max: 50 },
  { count: 4, ops: ['+', '−'], hi: 12, max: 40 },
  { count: 3, ops: ['+', '−', '×'], hi: 8, max: 50 },
  { count: 4, ops: ['+', '−', '×'], hi: 10, max: 60 },
  { count: 5, ops: ['+', '−', '×', '÷'], hi: 12, max: 100 },
];

// Returns the result, or null when the move isn't allowed (below zero, or doesn't divide evenly).
export function combine(a, op, b) {
  if (op === '+') return a + b;
  if (op === '−') return a >= b ? a - b : null;
  if (op === '×') return a * b;
  return b !== 0 && a % b === 0 ? a / b : null;
}

export function generate(level, r = Math.random) {
  const { count, ops, hi, max } = LEVELS[level - 1];
  for (;;) {
    const numbers = Array.from({ length: count }, () => int(r, 1, hi));
    let pool = [...numbers], used = [], ok = true;
    while (pool.length > 1 && ok) {
      pool = shuffle(r, pool);
      const [a, b, ...rest] = pool, op = pick(r, ops), v = combine(a, op, b);
      ok = v !== null && v !== 0 && v <= 120 && !((op === '×' || op === '÷') && (a === 1 || b === 1));
      used.push(op);
      pool = [...rest, v];
    }
    const target = pool[0];
    if (!ok || target > max || numbers.includes(target)) continue;
    if (new Set(numbers).size < count - 1) continue;
    if (ops.includes('×') ? !used.includes('×') : !used.includes('−') || !used.includes('+')) continue;
    return { numbers, target, ops };
  }
}

// First working list of steps from these numbers, or null if the target can't be reached.
export function solve(numbers, target, ops) {
  if (numbers.length === 1) return numbers[0] === target ? [] : null;
  for (let i = 0; i < numbers.length; i++) for (let j = 0; j < numbers.length; j++) {
    if (i === j) continue;
    const rest = numbers.filter((_, k) => k !== i && k !== j);
    for (const op of ops) {
      if ((op === '+' || op === '×') && i > j) continue;
      const v = combine(numbers[i], op, numbers[j]);
      if (v === null) continue;
      const steps = solve([...rest, v], target, ops);
      if (steps) return [{ a: numbers[i], op, b: numbers[j], v }, ...steps];
    }
  }
  return null;
}
