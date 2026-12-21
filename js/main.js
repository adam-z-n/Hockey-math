import theme from '../themes/active.js';
import { GAMES } from './registry.js';
import { store, VAULT_SIZE } from './store.js';
import { sound } from './sound.js';
import { h } from './dom.js';

const app = document.getElementById('app');
const W = theme.words;
let current = null; // the game being played

applyTheme();
sound.on = store.sound;
home();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

document.addEventListener('keydown', (e) => {
  if (!current || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Enter' && e.target.closest?.('button')) {
    if (!e.target.closest('.box')) return; // let a focused button work
    e.preventDefault(); // on an answer box, Return enters the answer
  }
  if (e.key.startsWith('Arrow')) e.preventDefault();
  current.key?.(e.key);
});

function applyTheme() {
  const root = document.documentElement.style;
  for (const [name, value] of Object.entries(theme.colors)) {
    if (name === 'tints') value.forEach((c, i) => root.setProperty(`--t${i}`, c));
    else root.setProperty(`--${name}`, value);
  }
  document.title = theme.appName;
}

const sfx = (name) => sound.play(name);

/* ---------- Home ---------- */

function home() {
  current?.stop?.();
  current = null;
  const missions = store.missions(), left = VAULT_SIZE - store.lights;
  const allDone = missions.every((m) => m.done >= m.goal);
  const soundBtn = h('button', { type: 'button', class: 'button quiet', onclick: () => {
    sound.on = store.sound = !store.sound;
    soundBtn.textContent = store.sound ? 'Sound on' : 'Sound off';
    sfx('right');
  } }, store.sound ? 'Sound on' : 'Sound off');

  const mission = (m) => {
    const g = theme.games[m.id], done = m.done >= m.goal;
    return h('button', { type: 'button', class: `mission ${done ? 'complete' : ''}`, onclick: () => play(m.id) },
      h('span', { class: 'icon', html: g.icon }),
      h('span', { class: 'mission-text' }, h('strong', {}, g.name),
        done ? h('span', {}, W.missionDone)
          : h('span', { class: 'pips', role: 'img', 'aria-label': `${m.done} of ${m.goal} done` },
            Array.from({ length: m.goal }, (_, i) => h('i', { class: i < m.done ? 'on' : '' })))));
  };

  const earned = theme.prizes.slice(0, store.prizes);
  const extra = Math.max(0, store.prizes - theme.prizes.length);
  app.replaceChildren(h('main', { class: 'home' },
    h('section', { class: 'top' },
      h('div', { class: 'scene', html: theme.art.hero }),
      h('div', { class: 'brief' },
        h('div', { class: 'title' }, h('h1', {}, theme.appName), soundBtn),
        h('h2', {}, W.missions),
        h('div', { class: 'missions' }, missions.map(mission)),
        allDone && h('p', {}, W.allDone))),
    h('section', { class: 'vault' },
      h('div', { class: 'door', role: 'img', 'aria-label': `${store.lights} of ${VAULT_SIZE} lights on`, html: theme.art.vault(store.lights, VAULT_SIZE) }),
      h('div', { class: 'vault-text' },
        left > 0 ? h('p', { class: 'vault-line' }, W.vaultHint(left))
          : [h('p', { class: 'vault-line' }, W.vaultReady), h('button', { type: 'button', class: 'button big', onclick: openVault }, W.openVault)],
        h('h2', {}, W.prizes),
        earned.length
          ? h('ul', { class: 'prizes' }, earned.map((p) => h('li', { title: p.name }, h('span', { 'aria-hidden': 'true' }, p.icon), h('small', {}, p.name))), extra > 0 && h('li', {}, h('span', {}, `+${extra}`)))
          : h('p', {}, W.noPrizes))),
    h('section', { class: 'training' },
      h('h2', {}, W.training),
      h('div', { class: 'rooms' }, Object.keys(GAMES).map((id) => {
        const g = theme.games[id];
        return h('button', { type: 'button', class: 'room', onclick: () => play(id) },
          h('span', { class: 'icon', html: g.icon }), h('strong', {}, g.name), h('span', {}, g.blurb), h('small', {}, `${GAMES[id].group === 'bonus' ? 'Bonus · ' : ''}Level ${store.game(id).level}`));
      })))));
  scrollTo(0, 0);
}

function openVault() {
  const i = store.openVault();
  if (i === null) return;
  sfx('win');
  const p = theme.prizes[i % theme.prizes.length];
  modal({ picture: p.icon, title: W.vaultPrize(p.name), buttons: [[W.home, null]], onclose: home });
}

/* ---------- Playing ---------- */

function play(id) {
  current?.stop?.();
  const game = GAMES[id].screen, words = theme.games[id], level = store.game(id).level;
  const stats = { hints: 0, misses: 0 };
  const radio = h('p', { class: 'radio', role: 'status' }, words.blurb);
  const say = (text, tone = '') => { radio.textContent = text; radio.className = `radio ${tone}`; };
  const stage = h('div', { class: 'stage' }), tray = h('div', { class: 'tray' });
  const change = (by) => { store.setLevel(id, level + by); play(id); };

  app.replaceChildren(h('main', { class: `game game-${id}` },
    h('header', {},
      h('button', { type: 'button', class: 'button quiet', onclick: home }, W.home),
      h('h1', {}, words.name),
      h('div', { class: 'levels' },
        h('button', { type: 'button', class: 'step', 'aria-label': 'Easier', disabled: level === 1, onclick: () => change(-1) }, '−'),
        h('span', {}, `Level ${level}`),
        h('button', { type: 'button', class: 'step', 'aria-label': 'Harder', disabled: level === game.levels.length, onclick: () => change(1) }, '+')),
      h('button', { type: 'button', class: 'button quiet', onclick: howTo }, 'How to play'),
      !game.noHint && h('button', { type: 'button', class: 'button quiet', onclick: () => { stats.hints++; current.hint(); } }, W.hint)),
    radio,
    h('div', { class: 'play' }, stage, tray)));

  current = game.start({
    stage, tray, level, theme, say, sfx,
    miss() { stats.misses++; sfx('wrong'); },
    win(detail = '', { title, adapt = true } = {}) {
      sfx('win');
      const self = current;
      const r = store.record(id, { ...stats, adapt });
      const notes = [detail, r.leveledUp && W.levelUp(store.game(id).level)].filter(Boolean);
      const m = r.mission;
      if (m && !r.missionDone) notes.push(`Mission: ${m.done} of ${m.goal} done.`);
      // Let him see the finished board for a moment first.
      setTimeout(() => {
        if (current !== self) return; // he already left
        modal({
          picture: r.missionDone ? theme.art.vault(store.lights, VAULT_SIZE) : null,
          title: r.missionDone ? `${W.missionDone}!` : title ?? W.wins[Math.floor(Math.random() * W.wins.length)],
          lines: notes,
          buttons: r.missionDone ? [[W.home, home], [W.keepPlaying, () => play(id)]] : [[W.next, () => play(id)], [W.home, home]],
        });
      }, 700);
    },
  });

  function howTo() {
    modal({ title: words.name, lines: words.how, list: true, buttons: [['Got it', null]] });
  }
  if (!store.game(id).seen) { store.markSeen(id); howTo(); }
}

function modal({ picture, title, lines = [], list, buttons, onclose }) {
  let after = onclose;
  const d = h('dialog', { 'aria-label': title },
    picture && h('div', { class: 'picture', html: picture }),
    h('h2', {}, title),
    list ? h('ul', {}, lines.map((l) => h('li', {}, l))) : lines.map((l) => h('p', {}, l)),
    h('div', { class: 'buttons' }, buttons.map(([label, fn], i) =>
      h('button', { type: 'button', class: `button big ${i ? 'quiet' : ''}`, onclick: () => { after = fn ?? onclose; d.close(); } }, label))));
  // Escape on a keyboard does the same as the first button.
  d.addEventListener('cancel', () => { after = buttons[0][1] ?? onclose; });
  d.addEventListener('close', () => { d.remove(); after?.(); });
  document.body.append(d);
  d.showModal();
}
