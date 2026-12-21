# Math games

Nine math puzzle games for an iPad, wrapped in a swappable theme. No accounts, no ads, no server. After one visit it works with no internet connection.

| Game | In the agent theme | Skill |
|---|---|---|
| `cages` | Laser Grid | KenKen-style grids |
| `target` | Safe Cracker | Adsumudi-style: use every number to hit a target |
| `drill` | Rooftop Chase | 60-second addition, racing your own best run |
| `codes` | Codebreaker | Solve sums to decode a riddle's answer |
| `machine` | Gadget Lab | Find the hidden rule |
| `pattern` | Night Train | Fill in number patterns |
| `pyramid` | Pyramid Heist | Number pyramids |
| `kakuro` | Crossed Wires | Small crossword-style sum grids |
| `sudoku` | Stakeout | Sudoku: 4×4, then 6×6, then 9×9 |

## Put it on the iPad

1. On GitHub, open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
2. After a minute or so, open the address it shows in Safari on the iPad.
3. Tap **Share > Add to Home Screen**, then open the app from its icon once while online.

Always play from the icon. Progress is saved on that iPad only, and deleting the icon can delete it.

## How levels work

Three clean solves in a row move a game up a level. Two hard ones in a row move it down quietly. The − and + buttons set the level by hand. The drill never changes level by itself, so the race against your best stays fair.

Each day has three missions. Every finished mission lights one of nine vault lights, and a full vault gives a prize. Nothing is lost by skipping a day.

## Change the theme

1. Copy `themes/agent` to a new folder, such as `themes/space`.
2. Edit `theme.js` in it: names, words, colors, pictures, prizes and riddles. Replace `icon-180.png` and `icon-512.png`.
3. Point `themes/active.js` at the new folder.
4. Run `npm run build`.

Progress carries over between themes.

## Change the code

- `js/logic/` makes the puzzles. Each file has a `LEVELS` list at the top; tune difficulty there.
- `js/games/` draws each game. `js/registry.js` lists them and sets how many solves finish a mission.
- `npm run build` after every change. It updates the offline file list and version; without it, iPads keep the old copy.
- `npm test` checks the puzzle logic. `python3 test/play.py` plays every game and level in Chrome, then goes offline.
- `npm run serve` runs it at http://localhost:8000.

An update downloads the next time the app is opened online and shows the time after that.

## Ideas for later

Vault Cracker (Mastermind with digits), Spy Cipher, Balance Scale, Sum Snake, Make 10 Pop, Nim.

Fonts: Londrina Solid and Lexend, both under the SIL Open Font License (see `fonts/`).
