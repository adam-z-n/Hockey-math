import { fmt, same } from './logic/num.js';

// h('button', { class: 'big', onclick }, 'Text', child) → element
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;            // theme artwork only
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((c) => c != null && c !== false));
  return el;
}

export function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

// Number pad. Reacts on touch-down so fast typing on an iPad never drops a digit.
// dot adds a decimal point key, minus a key for numbers below zero.
export function keypad(onKey, { max = 9, zero = true, enter = false, dot = false, minus = false, extra = [] } = {}) {
  const key = (label, value, cls = '', aria) => {
    const b = h('button', { type: 'button', class: `key ${cls}`, 'aria-label': aria }, label);
    b.addEventListener('pointerdown', (e) => { if (e.button === 0) onKey(value); });
    b.addEventListener('click', (e) => { if (e.detail === 0) onKey(value); });
    return b;
  };
  const digits = Array.from({ length: max }, (_, i) => key(String(i + 1), String(i + 1)));
  return h('div', { class: 'keypad', style: `--upright:${max <= 6 ? max + 1 : zero ? 6 : 5}` },
    digits,
    key('⌫', 'Backspace', 'soft', 'Erase'),
    zero && key('0', '0'),
    dot && key('.', '.', 'soft', 'Decimal point'),
    minus && key('−', '-', 'soft', 'Minus'),
    enter && key('OK', 'Enter', 'go'),
    extra);
}

// Type-an-answer boxes shared by several games. items: [{ el, answer, show? }]
// `show` is how a solved answer is written, such as ".920" for 0.92.
export function answerBoxes({ items, onRight, onWrong, onDone, order }) {
  let sel = null, buf = '';
  const paint = () => {
    for (const it of items) {
      it.el.classList.toggle('selected', it === sel);
      if (!it.done) it.el.textContent = it === sel ? buf.replace('-', '−') : '';
    }
  };
  const nextOpen = () => (order ? order(items.filter((i) => !i.done)) : items.find((i) => !i.done));
  const select = (it) => { if (it && !it.done) { sel = it; buf = ''; paint(); } };
  const solve = (it) => {
    it.done = true;
    it.el.textContent = it.show ?? fmt(it.answer);
    it.el.classList.add('done');
    it.el.disabled = true;
    buf = '';
    sel = null;
    onRight?.(it);
    if (items.every((i) => i.done)) { paint(); onDone(); } else select(nextOpen());
  };
  items.forEach((it) => it.el.addEventListener('click', () => select(it)));
  select(nextOpen());
  return {
    get selected() { return sel; },
    select, solve,
    key(k) {
      if (!sel) return;
      if (k === 'Backspace') buf = buf.slice(0, -1);
      else if (k === 'Enter') {
        const tried = Number(buf);
        if (!buf || Number.isNaN(tried)) return;
        if (same(tried, sel.answer)) return solve(sel);
        buf = '';
        shake(sel.el);
        onWrong?.(sel, tried);
      } else if (buf.length >= 7) return;
      else if (/^\d$/.test(k)) buf = buf === '0' ? k : buf === '-0' ? '-' + k : buf + k;
      else if (k === '.' && !buf.includes('.')) buf += '.';
      else if (k === '-' && !buf) buf = '-';
      paint();
    },
  };
}
