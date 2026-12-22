import { LEVELS, generate } from '../logic/stats.js';
import { h, keypad, answerBoxes, shake } from '../dom.js';
import { store } from '../store.js';
import { pct, round } from '../logic/num.js';

const HEAD = [['name', 'Goalie'], ['sa', 'Shots'], ['sv', 'Saves'], ['ga', 'Goals'], ['pct', 'Save %']];
const show = (col, v) => (col === 'pct' ? pct(v) : String(v));

export default {
  levels: LEVELS,
  start({ stage, tray, level, theme, say, sfx, miss, win }) {
    const p = store.unlike('stats', () => generate(level), (x) => x.rows.map((r) => r.sv + '/' + r.sa).join());
    const t = theme.stats, items = [], hints = new Map();
    let starring = false;

    const rowEls = p.rows.map((row, i) => h('tr', {}, HEAD.map(([col]) => {
      if (col === 'name') return h('th', { scope: 'row' }, h('button', { type: 'button', class: 'pick', disabled: true, onclick: () => pickStar(i) }, row.name));
      if (!p.blanks[i].includes(col)) return h('td', {}, show(col, row[col]));
      const el = h('button', { type: 'button', class: 'box', 'aria-label': `${row.name}, ${col === 'pct' ? 'save percentage' : HEAD.find((x) => x[0] === col)[1]}` });
      items.push({ el, answer: row[col], show: show(col, row[col]), row, col });
      return h('td', {}, el);
    })));
    const table = h('table', { class: 'sheet' },
      h('thead', {}, h('tr', {}, HEAD.map(([col, label]) => h('th', { scope: 'col', class: col }, label)))),
      h('tbody', {}, rowEls));
    stage.append(h('div', { class: 'stats' }, table, h('p', { class: 'formula' }, t.formula)));

    const boxes = answerBoxes({
      items,
      onRight: () => sfx('right'),
      onWrong(it, n) {
        miss();
        if (it.col === 'pct' && p.round && round(n, 3) === it.answer) return say(`Close! Round to three decimal places: ${it.show}.`, 'alert');
        say(it.col === 'pct' ? `${n} isn't ${it.row.name}'s save %. Check: saves ÷ shots.` : `${n} doesn't fit. Shots = saves + goals.`, 'alert');
      },
      onDone() {
        starring = true;
        table.classList.add('starring');
        table.querySelectorAll('.pick').forEach((b) => { b.disabled = false; });
        say(t.starAsk);
      },
    });
    tray.append(keypad(boxes.key, { enter: true, dot: true }));

    function pickStar(i) {
      if (!starring) return;
      const row = p.rows[i];
      if (i === p.star) {
        starring = false;
        rowEls[i].classList.add('star');
        table.querySelectorAll('.pick').forEach((b) => { b.disabled = true; });
        return win(t.starWin(row.name, pct(row.pct)));
      }
      miss();
      shake(rowEls[i]);
      say(`${row.name} has ${pct(row.pct)}. Someone stopped a bigger share of shots. Compare tenths, then hundredths, then thousandths.`, 'alert');
    }

    function hintFor(it) {
      const { sa, sv, ga, pct: v } = it.row, n = (hints.get(it) ?? 0) + 1, k = 1000 / sa;
      hints.set(it, n);
      if (it.col === 'sa') return `Shots = saves + goals: ${sv} + ${ga}.`;
      if (it.col === 'ga') return `Goals = shots − saves: ${sa} − ${sv}.`;
      if (it.col === 'sv' && !p.blanks[p.rows.indexOf(it.row)].includes('ga')) return `Saves = shots − goals: ${sa} − ${ga}.`;
      if (it.col === 'sv') return n === 1
        ? `Saves = save % × shots. ${pct(v)} is ${Math.round(v * 1000)} thousandths, so work out ${Math.round(v * 1000)} × ${sa}, then divide by 1000.`
        : `${Math.round(v * 1000)} × ${sa} = ${Math.round(v * 1000) * sa}. Divide by 1000: ${sv}.`;
      if (Number.isInteger(k)) return n === 1
        ? `Save % = saves ÷ shots. ${sa} × ${k} = 1000, so ${sv} × ${k} tells you how many thousandths.`
        : `${sv} × ${k} = ${sv * k} thousandths, written ${pct(v)}.`;
      const four = Math.floor((sv / sa) * 10000) / 10000;
      return n === 1
        ? `Divide ${sv} ÷ ${sa} to four decimal places. If the fourth digit is 5 or more, round up.`
        : `${sv} ÷ ${sa} = ${String(four).replace(/^0/, '')}… which rounds to ${pct(v)}.`;
    }

    return {
      key: boxes.key,
      hint() {
        if (starring) {
          const best = p.rows[p.star];
          return say(`Line up the save percentages and compare digit by digit. ${best.name}'s ${pct(best.pct)} is the biggest.`);
        }
        if (boxes.selected) say(hintFor(boxes.selected));
      },
    };
  },
};
