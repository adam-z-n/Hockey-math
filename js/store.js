// Progress, saved on this device only.
import { GAMES } from './registry.js';
import { seeded, pick, shuffle } from './logic/rng.js';

const KEY = 'hockey-math'; // its own key: Math-games can share this web address
export const VAULT_SIZE = 9;
export const PER_LIGHT = 10;     // points (goals) for each light on the board
export const MISSION_BONUS = 5;  // extra points for finishing a mission
export const SHOT_BONUS = 20;    // a daily bonus shot, solved with no hints, is worth two lights

const fresh = () => ({ v: 1, sound: true, games: {}, best: {}, daily: null, goals: 0, career: 0, streak: 0, bestStreak: 0, shots: 0, awards: [], prizes: 0, riddles: [] });
let data = fresh();
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }
// Lights used to come one per mission. Now they fill from points, ten to a light.
if (data.lights != null) { data.goals = data.lights * PER_LIGHT; delete data.lights; }
navigator.storage?.persist?.().catch(() => {});

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* keep playing */ } };
// floor: the level he has earned. Missions and points count there and above; lower is practice.
// best: the highest level he has solved, which sets his rank.
const game = (id) => {
  const g = (data.games[id] ??= { level: 1, floor: 1, best: 0, clean: 0, rough: 0, solved: 0, seen: false });
  g.floor ??= g.level;
  g.best ??= g.solved ? g.level : 0;
  return g;
};
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

export const store = {
  get sound() { return data.sound; },
  set sound(v) { data.sound = v; save(); },
  get lights() { return Math.min(VAULT_SIZE, Math.floor(data.goals / PER_LIGHT)); },
  // Points toward the next light, while the board isn't full.
  get toNext() { return this.lights < VAULT_SIZE ? data.goals % PER_LIGHT : null; },
  get career() { return data.career; },
  get streak() { return data.streak; },
  get bestStreak() { return data.bestStreak; },
  get shots() { return data.shots; },
  get awards() { return data.awards; },
  addAward(id) { if (!data.awards.includes(id)) { data.awards.push(id); save(); } },
  get prizes() { return data.prizes; },
  game,

  setLevel(id, level) { Object.assign(game(id), { level, clean: 0, rough: 0 }); save(); },
  markSeen(id) { game(id).seen = true; save(); },

  // Points for a solve: its level, one less if a hint was used. Nothing at a practice level.
  // Three clean solves in a row move up a level. Two hard ones in a row quietly move down.
  // `earned` lifts the floor for games that never change level by themselves (the drill).
  record(id, { hints = 0, misses = 0, adapt = true, level, shot = false, earned = false } = {}) {
    const g = game(id), top = GAMES[id].screen.levels.length, played = level ?? g.level;
    const counts = shot || played >= g.floor, bestBefore = g.best;
    g.solved++;
    g.best = Math.max(g.best, played);
    let leveledUp = false, gained = counts ? Math.max(1, played - (hints ? 1 : 0)) : 0;
    if (adapt && !shot) {
      const atFloor = g.level >= g.floor;
      if (hints === 0 && misses <= 1) { g.clean++; g.rough = 0; }
      else if (hints >= 3 || misses >= 5) { g.rough++; g.clean = 0; }
      else { g.clean = 0; g.rough = 0; }
      if (g.clean >= 3) {
        g.clean = 0;
        if (g.level < top) { g.level++; leveledUp = true; if (atFloor) g.floor = Math.max(g.floor, g.level); }
      }
      if (g.rough >= 2) { g.rough = 0; if (g.level > 1) { g.level--; if (atFloor) g.floor = Math.min(g.floor, g.level); } }
    }
    if (earned) g.floor = Math.max(g.floor, played);
    if (!GAMES[id].screen.noHint) {
      data.streak = hints ? 0 : data.streak + 1;
      data.bestStreak = Math.max(data.bestStreak, data.streak);
    }
    const mission = counts && this.missions().find((m) => m.id === id && m.done < m.goal);
    let missionDone = false;
    if (mission) {
      mission.done++;
      if (mission.done === mission.goal) { missionDone = true; gained += MISSION_BONUS; }
    }
    let shotScored = false;
    if (shot) {
      const s = this.shot();
      s.taken = true;
      if (!hints) { shotScored = s.scored = true; data.shots++; gained += SHOT_BONUS; }
    }
    const lightsBefore = this.lights;
    data.goals += gained;
    data.career += gained;
    save();
    return { leveledUp, missionDone, mission: mission || null, gained, counts, floor: g.floor, bestBefore, best: g.best, shotScored, newLights: this.lights - lightsBefore };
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
      data.daily = { day, missions, shot: null };
      save();
    }
    return data.daily.missions;
  },

  // One bonus shot a day, one level above where he plays now. Not the drill: it has no puzzle to solve.
  shot() {
    this.missions();
    if (!data.daily.shot) {
      const r = seeded(data.daily.day * 7 + 3);
      const ids = Object.keys(GAMES).filter((id) => GAMES[id].group !== 'bonus' && !GAMES[id].screen.noHint);
      data.daily.shot = { id: pick(r, ids), taken: false, scored: false };
      save();
    }
    return data.daily.shot;
  },
  shotLevel(id) {
    const g = game(id);
    return Math.min(GAMES[id].screen.levels.length, Math.max(g.level, g.floor) + 1);
  },

  openVault() {
    if (this.lights < VAULT_SIZE) return null;
    data.goals -= VAULT_SIZE * PER_LIGHT;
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
