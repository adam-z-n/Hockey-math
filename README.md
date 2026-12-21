# Hockey Math

Ten math games for an iPad, with a hockey theme and puzzles pitched for an above-grade-level fifth grader. No accounts, no ads, no server. After one visit it works with no internet connection.

It started as a copy of the Math-games app, with harder levels, decimals, and a new game.

| Game | Name in the app | Skill |
|---|---|---|
| `stats` | Stat Sheet | Save percentages: decimals to the thousandth, comparing, rounding, working backward |
| `cages` | Line Matchups | KenKen-style grids, 4×4 to 6×6 with all four operations |
| `target` | Power Play | Use every number to hit a target, up to six numbers and three-digit targets |
| `drill` | Breakaway | 60-second facts: times tables, division, fractions of a number, decimals × and ÷ 10/100/1000 |
| `codes` | Scoreboard Cipher | Three-digit adding, multi-digit × and ÷, order of operations |
| `machine` | Puck Machine | Find the hidden rule: two-step, square and decimal rules |
| `pattern` | Line Change | Patterns with doubling, squares, triangle numbers, decimals and numbers below zero |
| `pyramid` | Trophy Stack | Number pyramids, then decimal pyramids |
| `kakuro` | Crossed Sticks | Crossword-style sum grids up to 5×5 |
| `sudoku` | Goalie Grid | Bonus game: Sudoku 6×6 and 9×9. Never picked as a daily mission |

## Put it on the iPad

1. On GitHub, open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
2. After a minute or so, open the address it shows in Safari on the iPad.
3. Tap **Share > Add to Home Screen**, then open the app from its icon once while online.

Always play from the icon. Progress is saved on that iPad only, and deleting the icon can delete it.

Hockey Math keeps its progress and offline copy apart from Math-games, so both can be on the same iPad and the same GitHub Pages address.

## How levels work

Three clean solves in a row move a game up a level. Two hard ones in a row move it down quietly. The − and + buttons set the level by hand. The Breakaway drill never changes level by itself, so the race against your best stays fair.

Each game remembers the level he has earned. Moving up on his own earns a level; so does a strong Breakaway run (18 right, at most 2 misses). Playing below the earned level with − is practice: it's fine to do, but it earns no goals and doesn't count toward missions. Moving down on his own after a hard patch lowers the earned level with him.

Every solve scores goals equal to its level, one less if a hint was used. A finished mission adds 5. Ten goals light one of nine goal lamps on the scoreboard, and a full board wins an award for the trophy case. So harder levels fill the board faster. Nothing is lost by skipping a day.

Each day also has one Shot on goal: a puzzle one level above where he plays now. Solved with no hints, it's worth 20 goals (two lamps). Using a hint finishes it with no bonus. Leaving before the end doesn't use it up.

Each game tile shows a rank from the highest level he has solved: Rookie, Pro, All-Star, Hall of Fame. The top level always gives Hall of Fame.

Level awards sit in the trophy case, locked until he clears a hard level, such as the Golden Glove for Stat Sheet level 5. They're listed in `levelAwards` in the theme.

The player card at the bottom of the home screen shows career goals, level awards, shots on goal scored, his no-hint streak, and his rank and top level in every game.

Number entry has a decimal point key where a game needs one, and a minus key for patterns that drop below zero.

## Change the theme

1. Copy `themes/hockey` to a new folder.
2. Edit `theme.js` in it: names, words, colors, pictures, prizes and riddles. Replace `icon-180.png` and `icon-512.png` (`icon.svg` is the source).
3. Point `themes/active.js` at the new folder.
4. Run `npm run build`.

## Change the code

- `js/logic/` makes the puzzles. Each file has a `LEVELS` list at the top; tune difficulty there.
- `js/games/` draws each game. `js/registry.js` lists them and sets how many solves finish a mission.
- `npm run build` after every change. It updates the offline file list and version; without it, iPads keep the old copy.
- `npm test` checks the puzzle logic. `python3 test/play.py` plays every game and level in Chrome, then goes offline. Set `CHROME` to a Chrome or Chromium path if `google-chrome` isn't the right one.
- `npm run serve` runs it at http://localhost:8000.

An update downloads the next time the app is opened online and shows the time after that.

## Ideas for later

Shift Clock (adding fractions with different denominators, as ice time in a 20-minute period), Rink Grid (coordinate plane, all four quadrants from center ice), Plus/Minus (numbers below zero on a number line), Line Combos (factors and multiples), Faceoff (Nim).

Fonts: Barlow Condensed and Lexend, both under the SIL Open Font License (see `fonts/`).
