import { LEVELS, generate, order } from '../logic/pyramid.js';
import { h, keypad, answerBoxes } from '../dom.js';
import { fmt } from '../logic/num.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, say, sfx, miss, win }) {
    const { size, rows, shown, dec } = generate(level);
    const known = new Set(shown), at = (k) => { const [y, x] = k.split(',').map(Number); return rows[y][x]; };
    const items = [], els = {};
    const layout = rows.map((row, y) => h('div', { class: 'row' }, row.map((v, x) => {
      const k = `${y},${x}`;
      if (shown.has(k)) return (els[k] = h('div', { class: 'block' }, fmt(v)));
      const el = (els[k] = h('button', { type: 'button', class: 'block box', 'aria-label': `Empty block, row ${size - y}` }));
      items.push({ el, answer: v, k });
      return el;
    }))).reverse();
    stage.append(h('div', { class: 'pyramid', style: `--n:${size}` }, layout));

    const nextStep = () => order(size, known)[0];
    const boxes = answerBoxes({
      items,
      // Move on to a block that can be worked out right now.
      order: () => items.find((i) => i.k === nextStep()?.cell),
      onRight(it) { sfx('right'); known.add(it.k); },
      onWrong(it, n) { miss(); say(`${fmt(n)} doesn't fit there. Check the blocks it touches.`, 'alert'); },
      onDone: () => win(),
    });
    tray.append(keypad(boxes.key, { enter: true, dot: dec }));
    return {
      key: boxes.key,
      hint() {
        const steps = order(size, known), chosen = boxes.selected?.k;
        // Use the block he picked if it's workable, or point to one that is.
        const ready = steps.filter((s) => s.trio.filter((k) => !known.has(k)).length === 1);
        const step = ready.find((s) => s.cell === chosen) ?? ready[0];
        if (!step) return;
        boxes.select(items.find((i) => i.k === step.cell));
        const [top, a, b] = step.trio;
        if (step.cell === top) return say(`This block is ${fmt(at(a))} + ${fmt(at(b))}.`);
        say(`The block above is ${fmt(at(top))}. Take away ${fmt(at(step.cell === a ? b : a))}.`);
      },
    };
  },
};
