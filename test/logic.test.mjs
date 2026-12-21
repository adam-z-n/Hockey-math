import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../js/logic/rng.js';
import * as cages from '../js/logic/cages.js';
import * as kakuro from '../js/logic/kakuro.js';
import * as target from '../js/logic/target.js';
import * as drill from '../js/logic/drill.js';
import * as codes from '../js/logic/codes.js';
import * as machine from '../js/logic/machine.js';
import * as pattern from '../js/logic/pattern.js';
import * as pyramid from '../js/logic/pyramid.js';
import * as sudoku from '../js/logic/sudoku.js';
import theme from '../themes/active.js';

const each = (levels, n, fn) => levels.forEach((_, i) => {
  for (let s = 0; s < n; s++) fn(i + 1, seeded(s * 7919 + i));
});

test('cage puzzles have exactly one answer and it obeys the rules', () => each(cages.LEVELS, 60, (lv, r) => {
  const p = cages.generate(lv, r);
  assert.equal(cages.countSolutions(p.n, p.cages), 1);
  assert.equal(new Set(p.cages.flatMap((c) => c.cells)).size, p.n * p.n);
  for (const c of p.cages) {
    assert.equal(cages.apply(c.op, c.cells.map((i) => p.answer[i])), c.target);
    assert.ok(Number.isInteger(c.target));
  }
}));

test('kakuro grids have exactly one answer', () => each(kakuro.LEVELS, 40, (lv, r) => {
  const p = kakuro.generate(lv, r);
  const given = Object.fromEntries(p.givens.map((c) => [c, p.answer[c]]));
  const sols = kakuro.solve(p.cells, p.runs, p.max, given);
  assert.equal(sols.length, 1);
  for (const c of p.cells) assert.equal(sols[0][c], p.answer[c]);
  assert.ok(p.givens.length <= p.cells.length / 2, `too many givens at level ${lv}`);
}));

test('target puzzles can be solved', () => each(target.LEVELS, 60, (lv, r) => {
  const p = target.generate(lv, r);
  const steps = target.solve(p.numbers, p.target, p.ops);
  assert.ok(steps && steps.length === p.numbers.length - 1);
}));

test('drill sums stay in range', () => each(drill.LEVELS, 500, (lv, r) => {
  const { a, b } = drill.next(lv, r);
  assert.ok(a > 0 && b > 0);
  assert.ok(a + b <= [10, 20, 98, 99, 99, 107][lv - 1], `${lv}: ${a}+${b}`);
}));

test('every riddle works at every code level', () => each(codes.LEVELS, 4, (lv, r) => {
  for (const { a } of theme.riddles) {
    assert.match(a, /^[A-Z ]+$/);
    const p = codes.generate(lv, a, r);
    assert.ok(p.clues.length <= 10, `${a} has too many different letters`);
    assert.equal(new Set(p.clues.map((c) => c.value)).size, p.clues.length);
    for (const c of p.clues) {
      const [x, op, y] = c.text.split(' ');
      assert.equal(target.combine(+x, op, +y), c.value);
      assert.ok(+y > 0);
    }
  }
}));

test('machines never go below zero and quiz numbers are new', () => each(machine.LEVELS, 200, (lv, r) => {
  const p = machine.generate(lv, r);
  for (const x of [...p.chips, ...p.quiz]) assert.ok(machine.run(p.rule, x) >= 0);
  assert.ok(p.quiz.length >= 2 && p.quiz.every((x) => !p.chips.includes(x)));
}));

test('machine answers are whole numbers', () => each(machine.LEVELS, 300, (lv, r) => {
  const p = machine.generate(lv, r);
  for (const x of [...p.chips, ...p.quiz]) assert.ok(Number.isInteger(machine.run(p.rule, x)));
}));

test('sudoku grids are valid and have exactly one answer', () => each(sudoku.LEVELS, 25, (lv, r) => {
  const p = sudoku.generate(lv, r), units = sudoku.groups(p);
  for (const u of units) assert.equal(new Set(u.cells.map((c) => p.answer[c])).size, p.n);
  assert.equal(p.start.filter((v) => !v).length, sudoku.LEVELS[lv - 1].blanks);
  p.start.forEach((v, i) => assert.ok(!v || v === p.answer[i]));
  // Independent brute-force count, not the step solver the generator uses.
  const g = [...p.start], peers = g.map((_, i) => units.filter((u) => u.cells.includes(i)).flatMap((u) => u.cells));
  let found = 0;
  const go = () => {
    let at = -1, opts = null;
    for (let i = 0; i < g.length; i++) if (!g[i]) {
      const seen = new Set(peers[i].map((c) => g[c])), o = [];
      for (let d = 1; d <= p.n; d++) if (!seen.has(d)) o.push(d);
      if (!opts || o.length < opts.length) { at = i; opts = o; }
    }
    if (at < 0) { found++; return; }
    for (const d of opts) { if (found > 1) break; g[at] = d; go(); g[at] = 0; }
  };
  go();
  assert.equal(found, 1);
}));

test('no joke appears twice', () => {
  assert.equal(new Set(theme.riddles.map((x) => x.q)).size, theme.riddles.length);
  assert.equal(new Set(theme.riddles.map((x) => x.a)).size, theme.riddles.length);
});

test('patterns are whole, not negative, and have two gaps', () => each(pattern.LEVELS, 200, (lv, r) => {
  const p = pattern.generate(lv, r);
  assert.ok(p.terms.every((t) => Number.isInteger(t) && t >= 0), p.terms.join());
  assert.equal(new Set(p.blanks).size, 2);
}));

test('pyramids can be worked out one step at a time', () => each(pyramid.LEVELS, 100, (lv, r) => {
  const p = pyramid.generate(lv, r);
  assert.equal(pyramid.order(p.size, p.shown).length, (p.size * (p.size + 1)) / 2 - p.shown.size);
}));
