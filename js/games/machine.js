import { LEVELS, generate, run, describe, firstStep } from '../logic/machine.js';
import { h, keypad, answerBoxes } from '../dom.js';
import { store } from '../store.js';
import { fmt } from '../logic/num.js';

export default {
  levels: LEVELS,
  start({ stage, tray, level, theme, say, sfx, miss, win }) {
    const { rule, chips, examples, quiz } = store.unlike('machine', () => generate(level), (p) => describe(p.rule)), t = theme.machine;
    const tried = [];
    let boxes = null, hints = 0;
    const inSlot = h('div', { class: 'port' }), outSlot = h('div', { class: 'port out' });
    const rows = h('div', { class: 'pairs' });
    const machine = h('div', { class: 'machine' }, inSlot, h('div', { class: 'body', html: theme.games.machine.icon }), outSlot);
    stage.append(h('div', { class: 'lab' }, machine, rows));

    const pair = (x, out) => h('div', { class: 'pair' }, h('b', {}, String(x)), h('span', { 'aria-label': 'becomes' }, '➜'), out);
    function feed(x, quiet) {
      if (tried.includes(x)) return;
      tried.push(x);
      const y = run(rule, x);
      inSlot.textContent = x;
      outSlot.textContent = fmt(y);
      if (!quiet) {
        sfx('tap');
        machine.classList.remove('working');
        void machine.offsetWidth;
        machine.classList.add('working');
      }
      rows.replaceChildren(...[...tried].sort((a, b) => a - b).map((v) => pair(v, h('b', {}, fmt(run(rule, v))))));
    }
    const chipRow = h('div', { class: 'chips' }, chips.map((x) => {
      const b = h('button', { type: 'button', class: 'key', disabled: examples.includes(x), onclick: () => { feed(x); b.disabled = true; } }, String(x));
      return b;
    }));
    tray.append(h('div', { class: 'feeder' }, h('p', {}, t.feed), chipRow,
      h('button', { type: 'button', class: 'button big', onclick: startQuiz }, t.ready)));
    examples.forEach((x) => feed(x, true));

    function startQuiz() {
      const items = quiz.map((x) => ({ x, answer: run(rule, x), el: h('button', { type: 'button', class: 'box', 'aria-label': `Output for ${x}` }) }));
      stage.firstChild.append(h('div', { class: 'quiz' }, h('p', {}, t.quiz), items.map((it) => pair(it.x, it.el))));
      stage.firstChild.classList.add('asking');
      boxes = answerBoxes({
        items,
        onRight: () => sfx('right'),
        onWrong: (it, n) => { miss(); say(`${it.x} doesn't become ${fmt(n)}. Check your rule against the list.`, 'alert'); },
        onDone: () => win(`The rule was: ${describe(rule)}.`),
      });
      tray.replaceChildren(keypad(boxes.key, { enter: true, dot: rule.dec }));
    }
    return {
      key: (k) => boxes?.key(k),
      hint() {
        hints++;
        const [a, b] = [...tried].sort((x, y) => x - y);
        if (hints === 1) {
          if (rule.from) return say('The number going in gets bigger. What happens to the number coming out?');
          if (rule.sq) return say('Look at the jumps between answers. They grow by 2 every time. What kind of numbers do that?');
          if (rule.dec) return say('When the number going in grows by 1, how much does the number coming out grow? It might be a decimal.');
          if (rule.div === 2) return say('When the number going in grows by 2, how much does the number coming out grow?');
          return say(rule.mul === 1
            ? `${a} became ${fmt(run(rule, a))}. How far apart are they? Is it the same for ${b}?`
            : `When the number going in grows by 1, how much does the number coming out grow?`);
        }
        if (hints === 2 && rule.from) return say(rule.mul === 1 ? `Add the two numbers in each pair: ${a} + ${run(rule, a)}, ${b} + ${run(rule, b)}. What do you notice?` : `Each time the number going in grows by 1, the answer drops by ${rule.mul}.`);
        if (hints === 2 && (rule.mul * rule.div > 1 || rule.sq) && rule.add) return say(`The first step is ${firstStep(rule)}. Then one more small step.`);
        say(`The rule is: ${describe(rule)}.`);
      },
    };
  },
};
