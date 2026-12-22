// Hockey theme. Everything the player sees that isn't math lives in this file:
// names, words, colors, pictures, prizes and riddles. See README.md to make another.
const svg = (box, body) => `<svg viewBox="0 0 ${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const puck = (color) => svg('60 60', `<path d="M2 26h18M6 34h14M2 42h18" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity=".6"/><ellipse cx="40" cy="38" rx="17" ry="8" fill="${color}"/><path d="M23 30v8h34v-8" fill="${color}"/><ellipse cx="40" cy="30" rx="17" ry="8" fill="${color}"/><ellipse cx="40" cy="30" rx="17" ry="8" fill="none" stroke="var(--night)" stroke-width="2" opacity=".5"/>`);

export default {
  id: 'hockey',
  appName: 'Hockey Math',
  shortName: 'Hockey Math',

  colors: {
    night: '#0c1824',      // page background: the arena with the lights down
    deep: '#060e17',       // dark panels and text on light
    paper: '#eef4f8',      // light surfaces: fresh ice
    line: '#8fa6ba',       // lines on paper
    main: '#3ec6ff',       // main buttons, highlights: ice blue
    alert: '#ff4b4b',      // "look again": goal-lamp red
    good: '#35d07f',       // solved
    // Soft tints: number cages, game tiles
    tints: ['#cdeaf8', '#c3cfdc', '#ffd0cc', '#d9d4f0', '#cfeedd', '#f6e3b0'],
  },

  words: {
    missions: "Tonight's game plan",
    missionDone: 'Done',
    allDone: 'All three done. A new game plan drops tomorrow.',
    training: 'Practice rink',
    prizes: 'Trophy case',
    noPrizes: 'Light all nine goal lamps to win your first award. Harder levels score more goals.',
    vaultHint: (left) => (left === 1 ? '1 more lamp lights the board' : `${left} more lamps light the board`),
    vaultReady: 'All nine lamps are lit!',
    openVault: 'Claim the award',
    vaultPrize: (name) => `You earned the ${name}!`,
    home: 'Locker room',
    keepPlaying: 'Keep skating',
    next: 'Next one',
    hint: 'Hint',
    levelUp: (n) => `Called up to level ${n}!`,
    wins: ['Goal!', 'Top shelf!', 'Snipe!', 'Tape to tape!', 'What a save!', 'Clean read!'],
    // Points are goals: a solve is worth its level. Ten goals light a lamp.
    gained: (n) => (n === 1 ? '+1 goal' : `+${n} goals`),
    meter: (n, per) => `${n} of ${per} goals to the next lamp`,
    practice: (floor) => `Practice level. Missions and goals count at level ${floor} and up.`,
    shot: 'Shot on goal',
    shotBlurb: (lv) => `Level ${lv}. Score with no hints for 2 bonus lamps.`,
    shotIntro: (lv) => `Shot on goal at level ${lv}. Solve it with no hints for 2 bonus lamps.`,
    shotScored: 'Shot on goal scores: 2 bonus lamps!',
    shotMissed: 'Saved! A hint was used, so no bonus. A new shot comes tomorrow.',
    shotDone: (scored) => (scored ? 'Scored today. New shot tomorrow.' : 'Saved today. New shot tomorrow.'),
    rankUp: (rank, game) => `New rank in ${game}: ${rank}!`,
    ranks: ['Rookie', 'Pro', 'All-Star', 'Hall of Fame'],
    levelAwards: 'Level awards',
    awardWon: (name) => `You earned the ${name}! It's in the trophy case.`,
  },

  // Won by clearing a hard level, not by filling the board.
  levelAwards: [
    { id: 'glove', game: 'stats', level: 5, icon: '🧤', name: 'Golden Glove', how: 'Stat Sheet level 5' },
    { id: 'sniper', game: 'target', level: 6, icon: '🎯', name: 'Sniper Award', how: 'Power Play level 6' },
    { id: 'jets', game: 'drill', level: 5, min: 20, icon: '⛸️', name: 'Jet Skates', how: '20 right in Breakaway, level 5+' },
    { id: 'cipher', game: 'codes', level: 6, icon: '🔐', name: 'Code Cracker', how: 'Scoreboard Cipher level 6' },
    { id: 'iq', game: 'machine', level: 6, icon: '🧠', name: 'Hockey IQ Award', how: 'Puck Machine level 6' },
    { id: 'hot', game: 'pattern', level: 6, icon: '📈', name: 'Hot Streak', how: 'Line Change level 6' },
    { id: 'stack', game: 'pyramid', level: 6, icon: '🏗️', name: 'Trophy Builder', how: 'Trophy Stack level 6' },
    { id: 'boss', game: 'cages', level: 6, icon: '🧩', name: 'Line Boss', how: 'Line Matchups level 6' },
    { id: 'stick', game: 'kakuro', level: 3, icon: '🏒', name: 'Golden Stick', how: 'Crossed Sticks level 3' },
    { id: 'wall', game: 'sudoku', level: 4, icon: '🧱', name: 'Brick Wall Award', how: 'Goalie Grid level 4' },
  ],

  playerCard: {
    title: 'Player card', career: 'Career goals', awards: 'Level awards', shots: 'Shots on goal scored',
    streak: 'No-hint streak', best: 'best', game: 'Game', rank: 'Rank', level: 'Top level',
  },

  games: {
    stats: {
      name: 'Stat Sheet', blurb: 'Work out save percentages and pick the star',
      how: ['Save % = saves ÷ shots, written to the thousandth. 27 saves on 30 shots is .900.', 'Shots = saves + goals against.', 'Fill every empty box. Use the . key for decimals; .92 and .920 both count.', 'Then tap the goalie with the best save % to give out the star.'],
      icon: svg('96 96', `<path d="M16 12h64v76H16z" fill="var(--paper)"/><path d="M16 12h64v16H16z" fill="var(--main)"/><path d="M38 6h20v12H38z" fill="var(--deep)"/><path d="M24 40h48M24 54h48M24 68h48M44 34v44" stroke="var(--line)" stroke-width="4"/><path d="m66 56 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="var(--alert)"/>`),
    },
    cages: {
      name: 'Line Matchups', blurb: 'Fill the grid so every zone hits its number',
      how: ['Every row and every column uses each number once.', 'The corner of each zone shows a target and a sign. 12× means the zone multiplies to 12. 2÷ means big ÷ small makes 2.', 'Use Notes to pencil in maybe-numbers.'],
      icon: svg('96 96', `<path d="M14 14h68v68H14z" fill="var(--paper)"/><path d="M14 14h45v23H14z" fill="var(--t0)"/><path d="M59 14h23v46H59z" fill="var(--t2)"/><path d="M14 37h22v45H14z" fill="var(--t1)"/><path d="M36 37h23v45H36z" fill="var(--t3)"/><path d="M14 14h68v68H14zM14 37h45M36 37v45M59 14v68M59 60h23" fill="none" stroke="var(--deep)" stroke-width="5"/><path d="M48 4v88" stroke="var(--alert)" stroke-width="4"/>`),
    },
    target: {
      name: 'Power Play', blurb: 'Use every number to hit the target',
      how: ['Tap a number, tap a sign, then tap another number. They join into one.', 'Use every number. The last one left must match the target.', 'The order matters: plan which numbers to multiply first.', 'Undo as much as you want.'],
      icon: svg('96 96', `<path d="M14 78V26h68v52" fill="none" stroke="var(--alert)" stroke-width="7"/><path d="M20 32h56M20 44h56M20 56h56M20 68h56M30 30v48M44 30v48M58 30v48M70 30v48" stroke="var(--paper)" stroke-width="2" opacity=".75"/><path d="M6 82h84" stroke="var(--alert)" stroke-width="4"/><ellipse cx="54" cy="58" rx="11" ry="5" fill="var(--deep)"/><path d="M43 58v-5h22v5" fill="var(--deep)"/><ellipse cx="54" cy="53" rx="11" ry="5" fill="var(--main)"/>`),
    },
    drill: {
      name: 'Breakaway', blurb: 'Beat your best in 60 seconds',
      how: ['Type the answer. Every right answer moves your puck up the ice.', 'You have 60 seconds.', 'The grey puck is your own best run. Beat it!'],
      icon: svg('96 96', `<path d="M8 36h34M14 48h28M8 60h34" stroke="var(--main)" stroke-width="6" stroke-linecap="round"/><ellipse cx="66" cy="56" rx="22" ry="10" fill="var(--paper)"/><path d="M44 46v10h44V46" fill="var(--paper)"/><ellipse cx="66" cy="46" rx="22" ry="10" fill="var(--t1)"/>`),
    },
    codes: {
      name: 'Scoreboard Cipher', blurb: 'Solve each problem to crack the punchline',
      how: ['Each letter hides behind a problem.', 'Solve it and the letter lights up on the scoreboard.', 'Crack the whole board to get the joke.'],
      icon: svg('96 96', `<path d="M8 20h80v56H8z" fill="var(--deep)"/><path d="M8 20h80v56H8z" fill="none" stroke="var(--line)" stroke-width="4"/><path d="M18 34h24v30H18zM54 34h24v30H54z" fill="var(--night)"/><path d="M24 40h12v18H24zM60 40h12v18H60z" fill="none" stroke="var(--main)" stroke-width="5"/><circle cx="48" cy="40" r="3" fill="var(--alert)"/><circle cx="48" cy="56" r="3" fill="var(--alert)"/><path d="M30 76v12M66 76v12" stroke="var(--line)" stroke-width="5"/>`),
    },
    machine: {
      name: 'Puck Machine', blurb: "Crack the machine's hidden rule",
      how: ['A number goes in and comes out changed.', 'Feed it numbers until you spot the rule. Some rules have two steps.', 'Then say what comes out for three new numbers.'],
      icon: svg('96 96', `<path d="M22 28h52v46H22z" fill="var(--t1)"/><path d="M4 44h18v14H4zM74 44h18v14H74z" fill="var(--deep)"/><path d="M36 28V14h24v14" fill="var(--main)"/><circle cx="48" cy="51" r="14" fill="var(--deep)"/><path d="M41 51h14M48 44v14" stroke="var(--main)" stroke-width="4"/><path d="M28 74h8v12h-8zM60 74h8v12h-8z" fill="var(--deep)"/>`),
    },
    pattern: {
      name: 'Line Change', blurb: 'Find the missing numbers in the pattern',
      how: ['The numbers follow a pattern. It might add, multiply, halve, or drop below zero.', 'Work out what goes in the empty spots.', 'Look at how the numbers jump each time.'],
      icon: svg('96 96', `<path d="M10 70h14v16H10zM30 58h14v28H30zM50 44h14v42H50zM70 28h14v58H70z" fill="var(--main)"/><path d="m12 52 50-34" stroke="var(--paper)" stroke-width="5" stroke-linecap="round"/><path d="m54 12 12 4-6 11" fill="none" stroke="var(--paper)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
    },
    pyramid: {
      name: 'Trophy Stack', blurb: 'Every block is the two below it added up',
      how: ['Each block equals the two blocks under it added together.', 'Fill in the empty blocks. Some levels use decimals.', 'If you know the block above and one below, subtract to find the other.'],
      icon: svg('96 96', `<path d="M36 14h24v22H36z" fill="var(--main)"/><path d="M23 38h24v22H23z" fill="var(--t0)"/><path d="M49 38h24v22H49z" fill="var(--t2)"/><path d="M10 62h24v22H10z" fill="var(--t2)"/><path d="M36 62h24v22H36z" fill="var(--t0)"/><path d="M62 62h24v22H62z" fill="var(--main)"/>`),
    },
    kakuro: {
      name: 'Crossed Sticks', blurb: 'A crossword made of sums',
      how: ['The dark squares show what a line adds up to, across or down.', "A number can't repeat in the same line.", 'Start where there are only one or two ways to make the sum.'],
      icon: svg('96 96', `<path d="M10 10h76v76H10z" fill="var(--paper)"/><path d="M10 10h25v76H10zM10 10h76v25H10z" fill="var(--deep)"/><path d="M35 60.5h51M60.5 35v51" stroke="var(--deep)" stroke-width="3"/><path d="M20 20 70 70h14" fill="none" stroke="var(--alert)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 20 26 70H12" fill="none" stroke="var(--main)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
    },
    sudoku: {
      name: 'Goalie Grid', blurb: 'Bonus: one of each number in every row, column and box',
      how: ['Each row uses every number once. So does each column, and each box with thick edges.', 'Tap a square to light up everything it has to get along with.', "You never have to guess. There's always a square you can be sure about.", 'Use Notes to pencil in maybe-numbers.'],
      icon: svg('96 96', `<path d="M12 12h72v72H12z" fill="var(--paper)"/><path d="M36 12h24v72H36z" fill="var(--t1)"/><path d="M12 36h72M12 60h72M36 12v72M60 12v72" stroke="var(--deep)" stroke-width="3"/><path d="M12 12h72v72H12z" fill="none" stroke="var(--deep)" stroke-width="6"/>`),
    },
  },

  art: {
    // Home screen scene: the corner of a rink, a puck flying into the net, the goal lamp on.
    hero: svg('420 300', `<path d="M20 40h400v260H20z" fill="var(--paper)"/><path d="M20 300V120a80 80 0 0 1 80-80h320" fill="none" stroke="var(--line)" stroke-width="10"/><path d="M110 40v260" stroke="var(--alert)" stroke-width="6"/><path d="M300 40v260" stroke="var(--main)" stroke-width="16"/><circle cx="200" cy="200" r="58" fill="none" stroke="var(--alert)" stroke-width="5"/><circle cx="200" cy="200" r="7" fill="var(--alert)"/><path d="M110 150a30 30 0 0 0 0 60" fill="var(--t0)" stroke="var(--alert)" stroke-width="5"/><path d="M110 156H82a8 8 0 0 0-8 8v32a8 8 0 0 0 8 8h28" fill="none" stroke="var(--deep)" stroke-width="7"/><path d="M84 164v32M94 164v32" stroke="var(--line)" stroke-width="2"/><path d="M380 214H150" stroke="var(--deep)" stroke-width="3" stroke-dasharray="14 10" opacity=".35"/><ellipse cx="132" cy="188" rx="14" ry="6" fill="var(--deep)"/><path d="M118 188v-6h28v6" fill="var(--deep)"/><ellipse cx="132" cy="182" rx="14" ry="6" fill="var(--night)"/><path d="M58 0h48l-6 28H64z" fill="var(--alert)"/><path d="M82 28 30 120M82 28l52 92" stroke="var(--alert)" stroke-width="3" opacity=".35"/><circle cx="82" cy="14" r="10" fill="var(--paper)" opacity=".85"/>`),
    // Progress prize: a scoreboard with nine goal lamps, three per period.
    vault: (done, total) => {
      const per = Math.ceil(total / 3);
      const lamps = Array.from({ length: total }, (_, i) => {
        const col = Math.floor(i / per), row = i % per, on = i < done;
        const x = 46 + col * 54, y = 74 + row * 38;
        return `${on ? `<circle cx="${x}" cy="${y}" r="17" fill="var(--alert)" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="11" fill="var(${on ? '--alert' : '--night'})" stroke="var(--line)" stroke-width="${on ? 0 : 2}"/>`;
      }).join('');
      const labels = [1, 2, 3].map((p, c) => `<text x="${46 + c * 54}" y="44" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="20" fill="var(--main)">P${p}</text>`).join('');
      return svg('200 200', `<path d="M8 14h184v178H8z" fill="var(--deep)"/><path d="M8 14h184v178H8z" fill="none" stroke="var(--line)" stroke-width="4"/><path d="M8 54h184" stroke="var(--line)" stroke-width="2" opacity=".5"/>${labels}${lamps}`);
    },
    runner: puck('var(--main)'),
    ghost: puck('var(--line)'),
  },

  drill: { you: 'You', ghost: 'Your best', start: 'Drop the puck', record: 'New record!', noGhost: 'Set your first record.' },
  machine: { feed: 'Feed the machine a number', ready: 'I know the rule', quiz: 'What comes out for these?' },
  stats: {
    formula: 'Save % = saves ÷ shots     Shots = saves + goals',
    starAsk: 'Sheet complete. Tap the goalie with the best save % to give out the star.',
    starWin: (name, pct) => `${name} gets the first star with a ${pct} save percentage.`,
  },

  prizes: [
    { icon: '⭐', name: 'First Star' }, { icon: '🥅', name: 'Net Minder' },
    { icon: '🎽', name: 'Retired Jersey' }, { icon: '🎩', name: 'Hat Trick Hat' },
    { icon: '🚨', name: 'Goal Lamp' }, { icon: '🔥', name: 'Hot Hand' },
    { icon: '📸', name: 'Highlight Reel' }, { icon: '🍕', name: 'Team Pizza Night' },
    { icon: '🚌', name: 'Road Trip' }, { icon: '📋', name: "Coach's Clipboard" },
    { icon: '🏅', name: 'All-Star Medal' }, { icon: '🥇', name: 'Scoring Title' },
    { icon: '🧊', name: 'Ice Cold Award' }, { icon: '🎖️', name: "Captain's C" },
    { icon: '💍', name: 'Championship Ring' }, { icon: '🏆', name: 'Champions Cup' },
  ],

  // Answers: capital letters and spaces only, at most 10 different letters.
  riddles: [
    { q: 'Why did the hockey player bring string to the game?', a: 'TO TIE THE SCORE' },
    { q: "What is a hockey player's favorite drink?", a: 'PUNCH' },
    { q: 'Why was the hockey arena so cold?', a: 'ALL THE FANS' },
    { q: 'What do hockey players and magicians have in common?', a: 'HAT TRICKS' },
    { q: 'What kind of tea do hockey players hate?', a: 'PENALTEA' },
    { q: 'Why did the goalie go to the bank?', a: 'TO GET HIS SAVINGS' },
    { q: 'What did the stick say to the puck?', a: 'LETS HIT IT OFF' },
    { q: "Why can't you play hockey with pigs?", a: 'THEY HOG THE PUCK' },
    { q: 'How do hockey players kiss?', a: 'THEY PUCKER UP' },
    { q: 'What goes all the way around a rink but never moves?', a: 'THE BOARDS' },
    { q: 'What can you serve but never eat?', a: 'A PENALTY' },
    { q: 'What gets hit all game but never complains?', a: 'THE PUCK' },
    { q: "What has a blade but can't cut bread?", a: 'A SKATE' },
    { q: 'What has a net but never catches fish?', a: 'A HOCKEY GOAL' },
    { q: 'Why did the snowman join the hockey team?', a: 'FOR THE ICE TIME' },
    { q: "What is a goalie's favorite game?", a: 'KEEP AWAY' },
    { q: 'Why did the goalie bring a ladder?', a: 'TO STOP HIGH SHOTS' },
    { q: 'What did the ice say to the skater?', a: 'YOU CRACK ME UP' },
    { q: 'Where do hockey players get their uniforms?', a: 'NEW JERSEY' },
    { q: 'Why did the chicken get a penalty?', a: 'FOWL PLAY' },
    { q: "Why don't hockey players ever get hot?", a: 'TOO MANY FANS' },
    { q: 'What do you call a puck that tells jokes?', a: 'A SLAP STICK' },
    { q: 'Where do hockey players sit when they are bad?', a: 'THE SIN BIN' },
    { q: 'What is the hardest part about learning to skate?', a: 'THE ICE' },
    { q: 'What did the Zamboni say after a long night?', a: 'I AM ICED OUT' },
    { q: 'Why is the obtuse triangle always upset?', a: 'IT IS NEVER RIGHT' },
    { q: "What do you call a number that can't stay still?", a: 'A ROAMIN NUMERAL' },
    { q: 'Why should you never start a talk with pi?', a: 'IT GOES ON AND ON' },
    { q: 'What do you call friends who love math?', a: 'ALGEBROS' },
    { q: 'What table has no legs?', a: 'A TIMES TABLE' },
    { q: 'Why was six afraid of seven?', a: 'SEVEN ATE NINE' },
    { q: 'What kind of snake is good at math?', a: 'AN ADDER' },
    { q: 'How do you make seven even?', a: 'DROP THE S' },
    { q: 'What tool do you need in math class?', a: 'MULTIPLIERS' },
    { q: 'What gets bigger the more you take away?', a: 'A HOLE' },
    { q: 'What has cities but no houses?', a: 'A MAP' },
    { q: 'What can you break without touching it?', a: 'A PROMISE' },
    { q: 'What can you hear but never see?', a: 'AN ECHO' },
    { q: 'What runs all day but never walks?', a: 'A RIVER' },
    { q: "What has keys but can't open a door?", a: 'A PIANO' },
    { q: "What has hands but can't clap?", a: 'A CLOCK' },
    { q: 'What building has the most stories?', a: 'THE LIBRARY' },
    { q: 'What goes up but never comes down?', a: 'YOUR AGE' },
    { q: 'What has one eye but cannot see?', a: 'A NEEDLE' },
    { q: 'What breaks as soon as you say its name?', a: 'SILENCE' },
  ],
};
