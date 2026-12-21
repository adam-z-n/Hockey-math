import { LEVELS, generate, neighbors } from '../logic/cages.js';
import { h, keypad, shake } from '../dom.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, say, sfx, miss, win }) {
    const { n, cages, answer } = generate(level);
    const size = n * n;
    const value = Array(size).fill(0), notes = Array.from({ length: size }, () => new Set()), locked = Array(size).fill(false);
    let sel = 0, noting = false, over = false;

    const tint = colorCages(cages, n);
    const cells = value.map((_, i) => {
      const c = cages.findIndex((k) => k.cells.includes(i));
      const same = (j, edge) => (edge ? 'none' : cages[c].cells.includes(j) ? 'thin' : 'thick');
      const x = i % n, y = Math.floor(i / n);
      const label = cages[c].cells[0] === i ? `${cages[c].target}${cages[c].op}` : '';
      return h('button', {
        class: `cell r-${same(i + 1, x === n - 1)} b-${same(i + n, y === n - 1)}`,
        style: `background:var(--t${tint[c]})`,
        onclick: () => { sel = i; paint(); },
      }, h('span', { class: 'clue' }, label), h('span', { class: 'value' }), h('span', { class: 'notes' }));
    });
    stage.append(h('div', { class: 'grid cages', style: `--n:${n}` }, cells));
    const noteBtn = h('button', { type: 'button', class: 'key soft wide', 'aria-pressed': 'false', onclick: () => {
      noting = !noting;
      noteBtn.setAttribute('aria-pressed', noting);
      noteBtn.textContent = noting ? 'Notes on' : 'Notes off';
    } }, 'Notes off');
    tray.append(keypad(key, { max: n, zero: false, extra: [noteBtn] }));

    const peers = (i) => value.map((_, j) => j).filter((j) => j !== i && (j % n === i % n || Math.floor(j / n) === Math.floor(i / n)));
    function paint() {
      cells.forEach((el, i) => {
        el.children[1].textContent = value[i] || '';
        el.children[2].textContent = value[i] ? '' : [...notes[i]].sort().join(' ');
        el.classList.toggle('selected', i === sel && !over);
        el.classList.toggle('clash', !!value[i] && peers(i).some((j) => value[j] === value[i]));
        el.classList.toggle('locked', locked[i]);
        el.setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}: ${value[i] || 'empty'}`);
      });
    }
    function check() {
      if (value.includes(0)) return;
      const wrong = value.map((v, i) => (v !== answer[i] ? i : -1)).filter((i) => i >= 0);
      if (!wrong.length) { over = true; paint(); return win(); }
      miss();
      shake(stage.firstChild);
      say(`So close! ${wrong.length} squares need another look.`, 'alert');
    }
    function key(k) {
      if (over) return;
      const move = { ArrowLeft: sel % n ? -1 : 0, ArrowRight: sel % n < n - 1 ? 1 : 0, ArrowUp: sel >= n ? -n : 0, ArrowDown: sel < size - n ? n : 0 }[k];
      if (move !== undefined) sel += move;
      else if (!locked[sel]) {
        const d = Number(k);
        if (k === 'Backspace') { value[sel] = 0; notes[sel].clear(); }
        else if (d >= 1 && d <= n) {
          sfx('tap');
          if (noting) { value[sel] = 0; notes[sel].has(d) ? notes[sel].delete(d) : notes[sel].add(d); }
          else { value[sel] = value[sel] === d ? 0 : d; }
        }
        paint();
        if (!noting && d) check();
        return;
      }
      paint();
    }
    paint();
    return {
      key,
      hint() {
        // Fix a mistake first; otherwise fill the square he's on, or the next empty one.
        const bad = value.findIndex((v, i) => v && v !== answer[i]);
        const i = bad >= 0 ? bad : !value[sel] ? sel : value.indexOf(0);
        if (i < 0) return;
        say(bad >= 0 ? `That ${value[i]} was off. It should be ${answer[i]}.` : `This square is ${answer[i]}. Now look along its row and column.`);
        value[i] = answer[i];
        locked[i] = true;
        sel = i;
        paint();
        check();
      },
    };
  },
};

// Neighboring cages never share a tint.
function colorCages(cages, n) {
  const out = [];
  cages.forEach((c, k) => {
    const taken = new Set(c.cells.flatMap((i) => neighbors(i, n)).map((j) => out[cages.findIndex((q) => q.cells.includes(j))]));
    const free = [0, 1, 2, 3, 4, 5].filter((t) => !taken.has(t));
    out[k] = free.find((t) => t === k % 6) ?? free[0];
  });
  return out;
}
