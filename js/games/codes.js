import { LEVELS, generate } from '../logic/codes.js';
import { h, keypad, answerBoxes } from '../dom.js';
import { store } from '../store.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, theme, say, sfx, miss, win }) {
    const pickIndex = store.nextRiddle(theme.riddles.length), { q, a } = theme.riddles[pickIndex];
    const p = generate(level, a);
    const slots = [];
    const message = h('div', { class: 'message', style: `--len:${Math.max(...a.split(' ').map((w) => w.length))}`, 'aria-label': 'Secret message' }, a.split(' ').map((word) =>
      h('span', { class: 'word' }, [...word].map((ch) => {
        const letter = h('b', {}, '');
        slots.push({ ch, letter });
        return h('span', { class: 'slot' }, letter, h('i', {}, String(p.codeOf[ch])));
      }))));
    const items = p.clues.map((c) => ({ ...c, answer: c.value, el: h('button', { type: 'button', class: 'box', 'aria-label': `Answer for ${c.letter}` }) }));
    stage.append(h('div', { class: 'codes' }, h('h2', {}, q), message,
      h('div', { class: `clues ${items.length > 6 ? 'many' : ''}` }, items.map((it) => h('div', { class: 'clue-card', onclick: (e) => { if (e.target !== it.el) boxes.select(it); } },
        h('b', {}, it.letter), h('span', {}, `${it.text} =`), it.el)))));
    const boxes = answerBoxes({
      items,
      onRight(it) {
        sfx('right');
        slots.filter((s) => s.ch === it.letter).forEach((s) => { s.letter.textContent = s.ch; s.letter.parentNode.classList.add('open'); });
        say(`${it.answer} is the letter ${it.letter}.`, 'good');
      },
      onWrong(it, tried) { miss(); say(`${it.text} isn't ${tried}. Try again.`, 'alert'); },
      onDone() { store.usedRiddle(pickIndex); win(`${q} ${a[0]}${a.slice(1).toLowerCase()}!`); },
    });
    tray.append(keypad(boxes.key, { enter: true }));
    return { key: boxes.key, hint() { hintSum(boxes.selected, say); } };
  },
};

function hintSum(it, say) {
  if (!it) return;
  const [a, op, b] = it.text.split(' ');
  const x = Number(a), y = Number(b);
  if (op === '×') {
    const [few, many] = x <= y ? [x, y] : [y, x];
    return say(few <= 5 ? `Count up by ${many}, ${few} times: ${Array.from({ length: few - 1 }, (_, i) => many * (i + 1)).join(', ')}, …` : `Try ${few} × ${many - 1} first, then add ${few}.`);
  }
  if (op === '−') {
    if (y >= 10 && y % 10) return say(`Take away ${y - (y % 10)} first: ${x - (y - (y % 10))}. Then take away ${y % 10}.`);
    const down = x % 10;
    return say(down && down < y ? `Take away ${down} to reach ${x - down}. Then take away ${y - down} more.` : `Start at ${x} and count back ${y}.`);
  }
  const [big, small] = x >= y ? [x, y] : [y, x], up = 10 - (big % 10);
  if (small >= 10 && small % 10) return say(`Add ${small - (small % 10)} first: ${big + small - (small % 10)}. Then add ${small % 10}.`);
  say(up < small && up < 10 ? `Add ${up} to ${big} to reach ${big + up}. Then add ${small - up} more.` : `Start at ${big} and count up ${small}.`);
}
