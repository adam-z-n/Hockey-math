import { LEVELS, next } from '../logic/drill.js';
import { h, keypad, shake } from '../dom.js';
import { store } from '../store.js';
import { fmt } from '../logic/num.js';

const SECONDS = 60;

export default {
  levels: LEVELS,
  noHint: true,
  start({ stage, tray, level, theme, say, sfx, win }) {
    const t = theme.drill, ghost = store.best(level);
    // Track is a little longer than his best, so there's always room ahead.
    const finish = Math.max(20, (ghost?.length ?? 0) + 5);
    let running = false, start = 0, raf = 0, q = null, buf = '', asked = 0, times = [], facts = [], retry = [];

    const runner = (art, cls, label) => h('div', { class: `lane ${cls}` }, h('span', { class: 'lane-name' }, label), h('div', { class: 'mover', html: art }));
    const me = runner(theme.art.runner, 'me', t.you), them = ghost && runner(theme.art.ghost, 'them', t.ghost);
    const clock = h('div', { class: 'clock', role: 'timer' }, String(SECONDS)), count = h('div', { class: 'count' }, '0 right');
    const sum = h('div', { class: 'sum' }), box = h('output', { class: 'answer' });
    const go = h('button', { type: 'button', class: 'button big', onclick: begin }, t.start);
    const problem = h('div', { class: 'problem' }, go);
    stage.append(h('div', { class: 'drill' },
      h('div', { class: 'scores' }, clock, h('p', {}, LEVELS[level - 1].label, h('br'), ghost ? `Best: ${ghost.length}` : t.noGhost), count),
      h('div', { class: 'track' }, me, them), problem));
    tray.append(keypad(key, { dot: LEVELS[level - 1].dot }));

    const place = (lane, n) => lane?.style.setProperty('--at', Math.min(1, n / finish));
    function begin() {
      running = true;
      start = performance.now();
      problem.replaceChildren(sum, box);
      ask();
      raf = requestAnimationFrame(tick);
    }
    function ask() {
      // A missed fact comes back a few questions later.
      const due = retry.findIndex((f) => f.at <= asked);
      q = due >= 0 ? retry.splice(due, 1)[0] : next(level, Math.random, q);
      q = { text: q.text, answer: q.answer, missed: false, from: performance.now() };
      asked++;
      buf = '';
      sum.textContent = `${q.text} =`;
      box.textContent = '';
    }
    function tick(now) {
      const s = (now - start) / 1000;
      clock.textContent = String(Math.max(0, Math.ceil(SECONDS - s)));
      clock.classList.toggle('low', SECONDS - s < 10);
      if (ghost) place(them, ghost.filter((g) => g <= s).length);
      if (s >= SECONDS) return end();
      raf = requestAnimationFrame(tick);
    }
    function key(k) {
      if (!running) return;
      if (k === 'Backspace') buf = buf.slice(0, -1);
      else if (/^\d$/.test(k) || (k === '.' && !buf.includes('.'))) buf += k;
      else return;
      box.textContent = buf;
      const right = fmt(q.answer);
      if (buf.replace(/^\./, '0.') === right) {
        const now = performance.now();
        times.push((now - start) / 1000);
        facts.push({ ...q, took: now - q.from });
        sfx('right');
        count.textContent = `${times.length} right`;
        place(me, times.length);
        ask();
      } else if (buf.length >= right.length) {
        if (!q.missed) retry.push({ text: q.text, answer: q.answer, at: asked + 3 });
        q.missed = true;
        sfx('wrong');
        shake(box);
        buf = '';
        setTimeout(() => { if (!buf) box.textContent = ''; }, 200);
      }
    }
    function end() {
      running = false;
      document.removeEventListener('visibilitychange', away);
      const record = times.length > (ghost?.length ?? 0);
      if (record) store.setBest(level, times);
      const tricky = facts.filter((f) => f.missed || f.took > 5000).sort((a, b) => b.missed - a.missed || b.took - a.took).slice(0, 3);
      const ready = times.length >= 18 && facts.filter((f) => f.missed).length <= 2 && level < LEVELS.length;
      win([
        `${times.length} right in ${SECONDS} seconds.`,
        record && ghost ? `You beat your best of ${ghost.length}.` : !record && ghost ? `Your best is ${ghost.length}.` : '',
        tricky.length ? `Worth another look: ${tricky.map((f) => `${f.text} = ${fmt(f.answer)}`).join(', ')}.` : '',
        ready ? `Level ${level + 1} looks ready for you.` : '',
      ].filter(Boolean).join(' '), {
        title: record ? t.record : undefined, adapt: false, score: times.length,
        // A strong run earns this level, so missions and points count here from now on.
        earned: times.length >= 18 && facts.filter((f) => f.missed).length <= 2,
      });
    }
    // Leaving the app stops the run without counting it.
    function away() {
      if (!document.hidden || !running) return;
      running = false;
      cancelAnimationFrame(raf);
      times = []; facts = []; retry = [];
      place(me, 0); place(them, 0);
      clock.textContent = String(SECONDS);
      count.textContent = '0 right';
      problem.replaceChildren(go);
      say('Run stopped. Start again when you are ready.');
    }
    document.addEventListener('visibilitychange', away);
    return {
      key(k) { if (!running && k === 'Enter') begin(); else key(k); },
      stop() { running = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', away); },
    };
  },
};
