import { LEVELS, generate } from '../logic/pattern.js';
import { h, keypad, answerBoxes } from '../dom.js';
import { store } from '../store.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, theme, say, sfx, miss, win }) {
    const { terms, blanks, rule } = store.unlike('pattern', () => generate(level), (p) => p.terms.join());
    let hints = 0;
    const items = [];
    const cars = terms.map((v, i) => {
      if (!blanks.includes(i)) return h('div', { class: 'car' }, String(v));
      const el = h('button', { type: 'button', class: 'car box', 'aria-label': `Empty car ${i + 1}` });
      items.push({ el, answer: v });
      return el;
    });
    stage.append(h('div', { class: 'train' }, h('div', { class: 'engine', html: theme.games.pattern.icon }), h('div', { class: 'cars', style: `--count:${terms.length}` }, cars)));
    const boxes = answerBoxes({
      items,
      onRight: () => sfx('right'),
      onWrong: (_, n) => { miss(); say(`${n} doesn't fit the pattern. Look at the jumps again.`, 'alert'); },
      onDone: () => win(`The pattern: ${rule}.`),
    });
    tray.append(keypad(boxes.key, { enter: true }));
    return {
      key: boxes.key,
      hint() {
        if (++hints > 1) return say(`The pattern: ${rule}.`);
        const seen = terms.slice(0, blanks[0]).slice(1).map((v, i) => (v >= terms[i] ? `+${v - terms[i]}` : `−${terms[i] - v}`));
        say(`The first jumps are ${seen.join(', ')}. What do you notice?`);
      },
    };
  },
};
