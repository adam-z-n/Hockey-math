// Goalie stat sheets. Save % = saves ÷ shots against, written to the thousandth (.920).
// Every row is consistent: shots = saves + goals against.
import { int, pick, shuffle } from './rng.js';
import { round } from './num.js';

export const NAMES = ['Mack', 'Okafor', 'Brandt', 'Larsen', 'Kowal', 'Sato', 'Reyes', 'Fitz', 'Moreau', 'Haldor', 'Quinn', 'Varga', 'Nilsen', 'Pike', 'Dubois', 'Ruiz'];
const COLS = ['sa', 'sv', 'ga', 'pct'];

// shots: where shots-against numbers come from. blank: which cells to hide in each row.
export const LEVELS = [
  { label: 'Saves and goals', shots: (r) => int(r, 20, 45), blank: (r) => [pick(r, ['sa', 'sv', 'ga'])] },
  { label: 'Save % from 20, 25, 50 or 100 shots', shots: (r) => pick(r, [20, 25, 50, 100]), blank: (r, i) => [i < 3 ? 'pct' : pick(r, ['sv', 'ga'])], exact: true },
  { label: 'Save % to the thousandth', shots: (r) => pick(r, [40, 125, 200, 250, 500]), blank: () => ['pct'], exact: true },
  { label: 'Rounding save %', shots: (r) => int(r, 21, 45), blank: () => ['pct'], round: true },
  { label: 'Work backward from save %', shots: (r) => pick(r, [20, 25, 40, 50, 100, 125, 200, 250]), blank: () => ['sv', 'ga'], exact: true },
];

export function generate(level, r = Math.random) {
  const cfg = LEVELS[level - 1];
  for (;;) {
    const names = shuffle(r, NAMES).slice(0, 4);
    const rows = names.map((name) => {
      const sa = cfg.shots(r), sv = Math.round(sa * (0.86 + r() * 0.1));
      return { name, sa, sv, ga: sa - sv, pct: round(sv / sa, 3) };
    });
    const pcts = rows.map((x) => x.pct);
    if (new Set(pcts).size < rows.length) continue;
    // Exact rates where save % is worked out or worked from. The rounding level must need rounding.
    if (cfg.exact && rows.some((x) => !Number.isInteger((x.sv * 1000) / x.sa))) continue;
    if (cfg.round && rows.some((x) => Number.isInteger((x.sv * 1000) / x.sa))) continue;
    const star = pcts.indexOf(Math.max(...pcts));
    const blanks = rows.map((_, i) => cfg.blank(r, i).sort((a, b) => COLS.indexOf(a) - COLS.indexOf(b)));
    return { rows, blanks, star, round: !!cfg.round };
  }
}
