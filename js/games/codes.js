import { LEVELS, generate, hint } from '../logic/codes.js';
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
    return { key: boxes.key, hint() { if (boxes.selected) say(hint(boxes.selected)); } };
  },
};
