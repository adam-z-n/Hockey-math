// The list of games. To add one: write a logic file and a screen, then add a line here
// and its words to the theme. `goal` is how many solves finish a daily mission.
import cages from './games/cages.js';
import target from './games/target.js';
import drill from './games/drill.js';
import codes from './games/codes.js';
import machine from './games/machine.js';
import pattern from './games/pattern.js';
import pyramid from './games/pyramid.js';
import kakuro from './games/kakuro.js';
import sudoku from './games/sudoku.js';
import stats from './games/stats.js';

export const GAMES = {
  stats: { screen: stats, group: 'number', goal: 2 },
  cages: { screen: cages, group: 'grid', goal: 1 },
  target: { screen: target, group: 'number', goal: 3 },
  drill: { screen: drill, group: 'number', goal: 2 },
  codes: { screen: codes, group: 'number', goal: 1 },
  machine: { screen: machine, group: 'rule', goal: 2 },
  pattern: { screen: pattern, group: 'rule', goal: 3 },
  pyramid: { screen: pyramid, group: 'grid', goal: 2 },
  kakuro: { screen: kakuro, group: 'grid', goal: 1 },
  // Bonus games are in the list but never picked as a daily mission.
  sudoku: { screen: sudoku, group: 'bonus', goal: 1 },
};
