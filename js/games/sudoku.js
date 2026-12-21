import { LEVELS, generate, groups, nextStep } from '../logic/sudoku.js';
import { h, keypad, shake } from '../dom.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, say, sfx, miss, win }) {
    const { n, bw, bh, start, answer } = generate(level), shape = { n, bw, bh }, size = n * n;
    const units = groups(shape);
    const value = [...start], given = start.map(Boolean), locked = Array(size).fill(false);
    const notes = value.map(() => new Set());
    let sel = value.indexOf(0), noting = false, over = false, told = -1;

    const cells = value.map((_, i) => {
      const x = i % n, y = Math.floor(i / n);
      const across = x === n - 1 ? 'none' : (x + 1) % bw ? 'thin' : 'thick', down = y === n - 1 ? 'none' : (y + 1) % bh ? 'thin' : 'thick';
      const shaded = (Math.floor(x / bw) + Math.floor(y / bh)) % 2;
      return h('button', { class: `cell r-${across} b-${down} ${shaded ? 'shaded' : ''} ${given[i] ? 'given' : ''}`, onclick: () => { sel = i; paint(); } },
        h('span', { class: 'value' }), h('span', { class: 'notes' }));
    });
    stage.append(h('div', { class: 'grid cages sudoku', style: `--n:${n}` }, cells));
    const noteBtn = h('button', { type: 'button', class: 'key soft wide', 'aria-pressed': 'false', onclick: () => {
      noting = !noting;
      noteBtn.setAttribute('aria-pressed', noting);
      noteBtn.textContent = noting ? 'Notes on' : 'Notes off';
    } }, 'Notes off');
    tray.append(keypad(key, { max: n, zero: false, extra: [noteBtn] }));

    const peers = range(size).map((i) => new Set(units.filter((u) => u.cells.includes(i)).flatMap((u) => u.cells).filter((c) => c !== i)));
    function paint() {
      cells.forEach((el, i) => {
        el.children[0].textContent = value[i] || '';
        el.children[1].textContent = value[i] ? '' : [...notes[i]].sort().join(' ');
        el.classList.toggle('selected', i === sel && !over);
        el.classList.toggle('inline', !over && peers[sel].has(i));
        el.classList.toggle('twin', !over && i !== sel && !!value[sel] && value[i] === value[sel]);
        el.classList.toggle('clash', !!value[i] && [...peers[i]].some((j) => value[j] === value[i]));
        el.classList.toggle('locked', locked[i]);
        el.setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}: ${value[i] || 'empty'}`);
      });
    }
    function check() {
      if (value.includes(0)) return;
      const wrong = value.filter((v, i) => v !== answer[i]).length;
      if (!wrong) { over = true; paint(); return win(); }
      miss();
      shake(stage.firstChild);
      say(`So close! ${wrong === 1 ? '1 square needs' : `${wrong} squares need`} another look.`, 'alert');
    }
    function key(k) {
      if (over) return;
      const move = { ArrowLeft: sel % n ? -1 : 0, ArrowRight: sel % n < n - 1 ? 1 : 0, ArrowUp: sel >= n ? -n : 0, ArrowDown: sel < size - n ? n : 0 }[k];
      if (move !== undefined) { sel += move; return paint(); }
      if (given[sel] || locked[sel]) return;
      const d = Number(k);
      if (k === 'Backspace') { value[sel] = 0; notes[sel].clear(); return paint(); }
      if (!(d >= 1 && d <= n)) return;
      sfx('tap');
      if (noting) {
        value[sel] = 0;
        notes[sel].has(d) ? notes[sel].delete(d) : notes[sel].add(d);
        return paint();
      }
      value[sel] = value[sel] === d ? 0 : d;
      paint();
      if (value[sel]) check();
    }
    paint();
    return {
      key,
      // Fixes a mistake first. Otherwise it points to a square that's ready and says how to
      // think about it; asking again on the same square fills it in.
      hint() {
        const bad = value.findIndex((v, i) => v && v !== answer[i]);
        if (bad >= 0) {
          sel = bad;
          say(`That ${value[bad]} doesn't belong here. I cleared it for you.`);
          value[bad] = 0;
          return paint();
        }
        if (told === sel && !value[sel]) {
          value[sel] = answer[sel];
          locked[sel] = true;
          say(`This square is ${answer[sel]}.`);
          paint();
          return check();
        }
        const step = nextStep(value, shape, units, sel);
        if (!step) return;
        told = sel = step.cell;
        const near = [...new Set([...peers[sel]].map((i) => value[i]).filter(Boolean))].sort((a, b) => a - b);
        say(step.why === 'only'
          ? `Around this square you can already see ${near.join(', ')}. Which number is missing?`
          : `This ${step.why} still needs a ${step.digit}. Where is the only place it can go?`);
        paint();
      },
    };
  },
};

function range(n) { return Array.from({ length: n }, (_, i) => i); }
