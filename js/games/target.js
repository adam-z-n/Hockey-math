import { LEVELS, generate, combine, solve } from '../logic/target.js';
import { h, shake } from '../dom.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, say, sfx, miss, win }) {
    const { numbers, target, ops } = generate(level);
    let tiles = numbers.map((v, i) => ({ v, id: i })), nextId = numbers.length;
    let first = null, op = null, over = false;
    const past = [], steps = [];

    const goal = h('div', { class: 'goal' }, h('span', {}, 'Make'), h('strong', {}, String(target)));
    const row = h('div', { class: 'tiles' }), log = h('ol', { class: 'steps', 'aria-label': 'Your steps' });
    stage.append(h('div', { class: 'target' }, goal, row, log));
    const opBtns = ops.map((o) => h('button', { type: 'button', class: 'key op', onclick: () => chooseOp(o), 'aria-label': { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' }[o] }, o));
    const undoBtn = h('button', { type: 'button', class: 'key soft', onclick: undo }, 'Undo');
    const resetBtn = h('button', { type: 'button', class: 'key soft', onclick: () => { while (past.length) undo(); } }, 'Start over');
    tray.append(h('div', { class: 'ops', style: `--ops:${ops.length}` }, opBtns, undoBtn, resetBtn));

    function paint() {
      row.replaceChildren(...tiles.map((t) => h('button', {
        type: 'button', class: `tile ${t.id === first ? 'selected' : ''} ${t.made ? 'made' : ''}`, 'aria-pressed': String(t.id === first), onclick: () => tap(t),
      }, String(t.v))));
      log.replaceChildren(...steps.map((s) => h('li', {}, s)));
      opBtns.forEach((b, i) => { b.disabled = first === null || over; b.setAttribute('aria-pressed', String(ops[i] === op)); });
      undoBtn.disabled = resetBtn.disabled = !past.length || over;
    }
    function chooseOp(o) { if (first !== null && !over) { sfx('tap'); op = op === o ? null : o; paint(); } }
    function tap(t) {
      if (over) return;
      sfx('tap');
      if (first === t.id) { first = null; op = null; return paint(); }
      if (first === null || !op) { first = t.id; return paint(); }
      const a = tiles.find((x) => x.id === first), v = combine(a.v, op, t.v);
      if (v === null) {
        say(op === '−' ? `${a.v} − ${t.v} goes below zero. Try it the other way around.` : `${a.v} ÷ ${t.v} doesn't come out even.`, 'alert');
        op = null;
        shake(row);
        return paint();
      }
      past.push(tiles);
      steps.push(`${a.v} ${op} ${t.v} = ${v}`);
      const made = { v, id: nextId++, made: true };
      tiles = tiles.filter((x) => x !== a && x !== t).concat(made);
      op = null;
      first = tiles.length > 1 ? made.id : null;
      paint();
      if (tiles.length > 1) return;
      if (v === target) { over = true; paint(); return win(steps.join(', then ')); }
      miss();
      say(`You made ${v}. That's ${Math.abs(v - target)} away! Undo and try another path.`, 'alert');
    }
    function undo() {
      if (!past.length || over) return;
      tiles = past.pop();
      steps.pop();
      first = op = null;
      paint();
    }
    paint();
    return {
      key(k) {
        if (k === 'Backspace') return undo();
        const o = { '+': '+', '-': '−', '*': '×', x: '×', '/': '÷' }[k];
        if (ops.includes(o)) chooseOp(o);
      },
      hint() {
        const path = tiles.length > 1 && solve(tiles.map((t) => t.v), target, ops);
        if (!path) return say("You can't reach the target from here. Undo a step.");
        const { a, op: o, b } = path[0];
        say(`Try ${a} ${o} ${b}.`);
      },
    };
  },
};
