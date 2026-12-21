import { LEVELS, generate, combos } from '../logic/kakuro.js';
import { h, keypad, shake } from '../dom.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, say, sfx, miss, win }) {
    const p = generate(level);
    const value = {}, locked = new Set(p.givens);
    p.givens.forEach((c) => (value[c] = p.answer[c]));
    let sel = p.cells.find((c) => !locked.has(c)), over = false, told = null;

    const els = {}, kids = [];
    for (let y = -1; y < p.h; y++) for (let x = -1; x < p.w; x++) {
      const id = y * p.w + x;
      if (y >= 0 && x >= 0 && p.map[y][x] === '.') {
        els[id] = h('button', { class: 'cell', onclick: () => { sel = id; paint(); } });
        kids.push(els[id]);
        continue;
      }
      const across = p.runs.find((q) => q.dir === 'across' && q.x === x + 1 && q.y === y);
      const down = p.runs.find((q) => q.dir === 'down' && q.x === x && q.y === y + 1);
      kids.push(h('div', { class: `wall ${across && down ? 'split' : ''}` },
        down && h('span', { class: 'down', 'aria-label': `${down.sum} down` }, `${down.sum}`),
        across && h('span', { class: 'across', 'aria-label': `${across.sum} across` }, `${across.sum}`)));
    }
    stage.append(h('div', { class: 'grid kakuro', style: `--n:${p.w + 1};--rows:${p.h + 1}` }, kids));
    tray.append(keypad(key, { max: p.max, zero: false }));

    const runsOf = (c) => p.runs.filter((q) => q.cells.includes(c));
    function paint() {
      const line = new Set(over ? [] : runsOf(sel).flatMap((q) => q.cells));
      for (const c of p.cells) {
        const el = els[c];
        el.textContent = value[c] || '';
        el.classList.toggle('selected', c === sel && !over);
        el.classList.toggle('inline', line.has(c) && c !== sel);
        el.classList.toggle('locked', locked.has(c));
        el.classList.toggle('clash', !!value[c] && runsOf(c).some((q) => q.cells.some((o) => o !== c && value[o] === value[c])));
        el.setAttribute('aria-label', `Row ${Math.floor(c / p.w) + 1}, column ${(c % p.w) + 1}: ${value[c] || 'empty'}`);
      }
    }
    function check() {
      if (p.cells.some((c) => !value[c])) return;
      const wrong = p.cells.filter((c) => value[c] !== p.answer[c]);
      if (!wrong.length) { over = true; paint(); return win(); }
      miss();
      shake(stage.firstChild);
      const run = p.runs.find((q) => q.cells.reduce((s, c) => s + value[c], 0) !== q.sum);
      say(run ? `Look again: the ${run.sum} ${run.dir} doesn't add up yet.` : 'A number repeats in one line. Can you spot it?', 'alert');
    }
    function key(k) {
      if (over) return;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (step) {
        const x = (sel % p.w) + step[0], y = Math.floor(sel / p.w) + step[1];
        if (p.map[y]?.[x] === '.') sel = y * p.w + x;
        return paint();
      }
      if (locked.has(sel)) return;
      const d = Number(k);
      if (k === 'Backspace') delete value[sel];
      else if (d >= 1 && d <= p.max) { sfx('tap'); value[sel] === d ? delete value[sel] : (value[sel] = d); }
      paint();
      if (d) check();
    }
    paint();
    return {
      key,
      // First hint on a square lists the ways to make its sum. The second fills it in.
      hint() {
        if (locked.has(sel) || value[sel] === p.answer[sel]) {
          sel = p.cells.find((c) => value[c] !== p.answer[c]) ?? sel;
        }
        if (told !== sel) {
          told = sel;
          const run = runsOf(sel).map((q) => ({ q, ways: combos(q.sum, q.cells.length, p.max) })).sort((a, b) => a.ways.length - b.ways.length)[0];
          const ways = run.ways.slice(0, 4).map((w) => w.join('+')).join(' or ');
          paint();
          return say(`${run.q.sum} ${run.q.dir} can be ${ways}${run.ways.length > 4 ? ' and more' : ''}.`);
        }
        value[sel] = p.answer[sel];
        locked.add(sel);
        say(`This square is ${p.answer[sel]}.`);
        paint();
        check();
      },
    };
  },
};
