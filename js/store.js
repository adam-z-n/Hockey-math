// Progress, saved on this device only.
import { GAMES } from './registry.js';
import { seeded, pick, shuffle } from './logic/rng.js';

const KEY = 'hockey-math'; // its own key: Math-games can share this web address
export const VAULT_SIZE = 9;

const fresh = () => ({ v: 1, sound: true, games: {}, best: {}, daily: null, lights: 0, prizes: 0, riddles: [] });
let data = fresh();
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }
navigator.storage?.persist?.().catch(() => {});

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* keep playing */ } };
const game = (id) => (data.games[id] ??= { level: 1, clean: 0, rough: 0, solved: 0, seen: false });
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

export const store = {
  get sound() { return data.sound; },
  set sound(v) { data.sound = v; save(); },
  get lights() { return data.lights; },
  get prizes() { return data.prizes; },
  game,

  setLevel(id, level) { Object.assign(game(id), { level, clean: 0, rough: 0 }); save(); },
  markSeen(id) { game(id).seen = true; save(); },

  // Three clean solves in a row move up a level. Two hard ones in a row quietly move down.
  record(id, { hints = 0, misses = 0, adapt = true } = {}) {
    const g = game(id), top = GAMES[id].screen.levels.length;
    g.solved++;
    let leveledUp = false;
    if (adapt) {
      if (hints === 0 && misses <= 1) { g.clean++; g.rough = 0; }
      else if (hints >= 3 || misses >= 5) { g.rough++; g.clean = 0; }
      else { g.clean = 0; g.rough = 0; }
      if (g.clean >= 3) { g.clean = 0; if (g.level < top) { g.level++; leveledUp = true; } }
      if (g.rough >= 2) { g.rough = 0; if (g.level > 1) g.level--; }
    }
    const mission = this.missions().find((m) => m.id === id && m.done < m.goal);
    let missionDone = false;
    if (mission) {
      mission.done++;
      if (mission.done === mission.goal) {
        missionDone = true;
        data.lights = Math.min(VAULT_SIZE, data.lights + 1);
      }
    }
    save();
    return { leveledUp, missionDone, mission };
  },

  // One game of each kind, the same all day.
  missions() {
    const day = today();
    if (data.daily?.day !== day) {
      const r = seeded(day), before = data.daily?.missions.map((m) => m.id) ?? [];
      const missions = shuffle(r, ['grid', 'number', 'rule']).map((group) => {
        const ids = Object.keys(GAMES).filter((id) => GAMES[id].group === group);
        const id = pick(r, ids.filter((i) => !before.includes(i)));
        return { id, goal: GAMES[id].goal, done: 0 };
      });
      data.daily = { day, missions };
      save();
    }
    return data.daily.missions;
  },

  openVault() {
    if (data.lights < VAULT_SIZE) return null;
    data.lights = 0;
    data.prizes++;
    save();
    return data.prizes - 1;
  },

  best: (level) => data.best[level] ?? null,
  setBest(level, times) { data.best[level] = times; save(); },

  nextRiddle(count) {
    let open = Array.from({ length: count }, (_, i) => i).filter((i) => !data.riddles.includes(i));
    if (!open.length) { data.riddles = data.riddles.slice(-5); open = Array.from({ length: count }, (_, i) => i).filter((i) => !data.riddles.includes(i)); }
    return pick(Math.random, open);
  },
  // Makes a puzzle that isn't one of the last few he saw in this game.
  unlike(id, make, name) {
    const recent = ((data.recent ??= {})[id] ??= []);
    let p = make();
    for (let t = 0; t < 30 && recent.includes(name(p)); t++) p = make();
    recent.push(name(p));
    if (recent.length > 8) recent.shift();
    save();
    return p;
  },
  usedRiddle(i) { data.riddles.push(i); save(); },
};
