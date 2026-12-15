/*
 * Lumi vs Grumble: The Star Cup — complete 21-shot narrative replacement.
 * The Star Cup shooting script is the explicit revision of the Origin Storyboard.
 * Learning is cooperative: Grumble's comic scoreboard never grades the child.
 */
(function (root) {
  'use strict';
  const line = (speaker, text, silent = false) => ({ speaker, text, silent });
  const shot = (number, title, scene, action, lines, extra = {}) => ({
    id: String(number).padStart(2, '0'), number, title, scene,
    art: `art/sc${String(number).padStart(2, '0')}.jpg`,
    frames: [`sc${String(number).padStart(2, '0')}`],
    duration: Math.max(6, lines.length * 3.5),
    action, lines, effect: 'cinematic-drift', music: 'race-theme', ...extra
  });
  const sequence = (id, title, afterWorld, worldId, shots) => {
    let cursor = 0;
    const beats = [];
    shots.forEach((s) => {
      s.start = cursor;
      s.end = cursor + s.duration;
      s.lines.forEach((l, i) => {
        beats.push({ ...l, shotId: s.id, scene: s.scene, art: s.art,
          start: cursor + i * s.duration / s.lines.length,
          end: cursor + (i + 1) * s.duration / s.lines.length,
          effect: s.effect, scoreboard: s.scoreboard || null,
          raceStarsLit: s.raceStarsLit || 0 });
      });
      cursor = s.end;
    });
    return { id, title, afterWorld, worldId, video: id, duration: cursor, shots, beats };
  };
  const story = [
    sequence('opening', 'The Kingdom Games', null, 'echo', [
      shot(1, 'Festival', 'festival',
        'Warm Echo Island in full celebration. Lumi is already running toward the finish. The entire Great Star rests on its pedestal; pennants and cheering Grumplings frame the track.',
        [line('Lumi', 'Last one to the finish is a rotten egg!')],
        { effect: 'race-pan', music: 'festival', raceStarsLit: 0 }),
      shot(2, 'Crash', 'fortress-lands',
        'The flying fortress descends onto the finish ribbon. Its huge soft-edged door opens. Grumble enters at the END of a race he never started.',
        [line('Grumble', 'I win. I am taking first place.')],
        { effect: 'landing-dust', music: 'grumble-brass' }),
      shot(3, 'New rule', 'finish-argument',
        'A low-angle Grumble looms over small brave Lumi. The torn finish ribbon hangs behind him. He points at the finish as though that settles everything.',
        [line('Lumi', 'You weren’t even in the race!'),
          line('Grumble', 'New rule. I start at the end.')],
        { effect: 'comic-push-in', music: 'grumble-brass' }),
      shot(4, 'Grab', 'trophy-theft',
        'Grumble lifts the WHOLE golden Great Star from its stand and tucks it under one arm. No cracks, fragments, shattered stars, or glow in Lumi’s chest.',
        [line('Grumble', 'If I can’t win, the games are cancelled.')],
        { effect: 'trophy-glint', music: 'stolen-fanfare' }),
      shot(5, 'Colors dip', 'festival-pauses',
        'Banners sag, the empty pedestal darkens, and the joyful racing pauses. Thunk holds the starting flag, watches Grumble, and very deliberately does not clap.',
        [line('Narrator', 'Thunk does not clap.', true),
          line('Lumi', 'He took the trophy. Every world still has a Race Star.')],
        { effect: 'color-dip', music: 'gentle-pause' }),
      shot(6, 'Five courses', 'five-course-map',
        'A continuous toy-world map reveals Echo Woods, Cloudtop, Crystal Caves, Sunset Shores and Starlight Peaks. Five circular locks surround the flying fortress door. Lumi points toward the first course.',
        [line('Lumi', 'Win those and his door has to open.'),
          line('Lumi', 'I can get us to the finish.'),
          line('Lumi', 'Only you can make it count.')],
        { effect: 'map-route', music: 'adventure', locksOpen: 0 })
    ]),
    sequence('echo', 'A very suspicious scoreboard', 'echo', 'cloud', [
      shot(7, 'Echo Woods finish', 'woods-finish',
        'Lumi slips past goofy Grumplings and clears the forest obstacle ribbon. The child’s completed learning makes the previously dim Race Star turn GOLD. A single matching fortress lock clicks open.',
        [line('Lumi', 'You made our first Race Star shine!'),
          line('Lumi', 'One lock open. Four to go!')],
        { effect: 'star-light', music: 'earned-fanfare', raceStarsLit: 1, locksOpen: 1 }),
      shot(8, 'Nope', 'scoreboard-cheat',
        'Grumble glares at the 1–0 race board, flips his claim to 10–0, then watches silent Thunk calmly flip it back to 1–0. Hold on Thunk’s stare. This is a villain gag, never a learning score.',
        [line('Grumble', 'Nope.'),
          line('Narrator', 'Ten? Thunk puts it back: one to zero.', true)],
        { effect: 'scoreboard-flip', music: 'comic-pluck', raceStarsLit: 1, locksOpen: 1,
          scoreboard: { label: 'Race board', lumi: 1, grumble: 0,
            gag: { initial: [1, 0], grumbleClaims: [10, 0], corrected: [1, 0] } } })
    ]),
    sequence('cloud', 'Unless I’m flying', 'cloud', 'cave', [
      shot(9, 'Rocket balloon', 'cloud-balloon',
        'Floating cloud islands surround Grumble’s absurd rocket-balloon machine. Grumble forbids flying, then reveals his own balloon and looks directly at the player. The second Race Star is gold at the ribbon.',
        [line('Grumble', 'Flying doesn’t count!'),
          line('Grumble', 'Unless I’M flying.')],
        { effect: 'cloud-drift', music: 'rocket-waltz', raceStarsLit: 2, locksOpen: 2,
          scoreboard: { label: 'Race board', lumi: 2, grumble: 0 } }),
      shot(10, 'Fired. Rehired.', 'balloon-crew',
        'Thunk raises a hand beside the ridiculous machine. Grumble fires him; Thunk droops for a beat; Grumble grudgingly rehires him. The crew perks up. In the distance, fortress lock number two opens.',
        [line('Grumble', 'You’re fired.'),
          line('Grumble', '…Fine. Rehired.'),
          line('Lumi', 'Two locks open. Mine carts next!')],
        { effect: 'crew-bob', music: 'comic-pluck', raceStarsLit: 2, locksOpen: 2 })
    ]),
    sequence('cave', 'A trophy that will not fit', 'cave', 'shore', [
      shot(11, 'Too slow', 'cave-cheat',
        'Glowing crystal mine-cart tracks curve toward a ribbon. Grumble has skipped the heat and is sitting directly on the finish. He grabs its dim Race Star: it remains visibly DULL and no lock opens for his stolen claim.',
        [line('Grumble', 'TOO SLOW!'),
          line('Lumi', 'He skipped the race. His star won’t shine.')],
        { effect: 'cart-parallax', music: 'cart-rhythm', raceStarsLit: 2, locksOpen: 2,
          scoreboard: { label: 'Grumble’s claim', lumi: 2, grumble: 1, claimed: true } }),
      shot(12, 'Too big', 'cave-trophy',
        'Grumble awards himself first prize anyway. Deadpan Thunk hands him an enormous silly trophy which cannot fit through the crystal tunnel. The child’s work lights the real third Race Star GOLD and opens lock three.',
        [line('Narrator', 'Thunk’s trophy is too big for the tunnel.', true),
          line('Lumi', 'Your learning lit the real Race Star. Three locks open!')],
        { effect: 'trophy-wobble', music: 'comic-pluck', raceStarsLit: 3, locksOpen: 3 })
    ]),
    sequence('shore', 'That’s not a rule', 'shore', 'peak', [
      shot(13, 'The ridiculous submarine', 'shore-submarine',
        'Across sunset water, Grumble pilots a giant toy submarine with a smiling face and oversized claw arms. He announces his new scoring rule while the finish float bobs beside coral and Grumplings.',
        [line('Grumble', 'Submarines count double. New rule. I made it up.')],
        { effect: 'water-bob', music: 'submarine-march', raceStarsLit: 3, locksOpen: 3,
          scoreboard: { label: 'Grumble’s claim', lumi: 2, grumble: 2, claimed: true } }),
      shot(14, 'Thunk’s sign', 'shore-not-rule',
        'Thunk silently lifts a readable sign: THAT’S NOT A RULE. Lumi points to it, then to the child’s golden fourth Race Star. A fourth fortress lock opens. The mountain course rises behind the sunset.',
        [line('Lumi', 'That’s not a rule!'),
          line('Lumi', 'Four Race Stars. One more course!')],
        { effect: 'sign-reveal', music: 'adventure', raceStarsLit: 4, locksOpen: 4,
          propText: 'THAT’S NOT A RULE' })
    ]),
    sequence('peak', 'He crowns himself', 'peak', 'fortress', [
      shot(15, 'Mountain shortcut', 'peak-shortcut',
        'Snowy purple-blue summit: Grumble knocks a harmless snow-and-plank route aside, jumps to the finish and cuts his OWN ribbon. Lumi arrives on the safe route. The completed fifth lesson-course lights its Race Star and releases the fifth fortress lock.',
        [line('Grumble', 'I WIN.'),
          line('Lumi', 'Five Race Stars. His door is open!')],
        { effect: 'snow-drift', music: 'false-victory', raceStarsLit: 5, locksOpen: 5 }),
      shot(16, 'I crown me', 'peak-purple-crown',
        'Grumble puts the entire Great Star on his head like a crown. Purple fireworks bloom. Over a genuine twenty-second almost-win, course flags turn purple and the world begins to look like HIS game board. The familiar music bends gently out of tune. Thunk’s deadpan gives way to concern as he looks at the sky. Cut to the fortress while the crown is STILL ON and has NOT yet flickered.',
        [line('Lumi', 'Hold on. He’s actually doing it.'),
          line('Narrator', 'Purple flags. His rules. His whole game?', true),
          line('Narrator', 'Even Thunk looks worried.', true)],
        { duration: 20, effect: 'purple-takeover', music: 'wrong-fanfare',
          raceStarsLit: 5, locksOpen: 5, allowEarlyContinue: true })
    ]),
    sequence('fortress', 'Only you can', null, 'fortress', [
      shot(17, 'Flicker', 'fortress-crown-flicker',
        'Inside Grumble’s grand toy fortress: enormous doors, warm glowing energy channels, goofy crew and ridiculous self-portraits. BZZZT. The whole trophy-crown flickers to dull. A single comic light wobble, never a flashing strobe. Silence. Grumble freezes.',
        [line('Grumble', '…What?!'),
          line('Lumi', 'A stolen win won’t keep the trophy lit.')],
        { effect: 'single-light-dip', music: 'silence-then-spark', raceStarsLit: 5, locksOpen: 5 }),
      shot(18, 'Neither of them', 'fortress-floating-star',
        'Grumble catches Lumi’s cape in an immediate cartoon confrontation. Lumi remains safe and defiant beside him. The whole Great Star floats free above their hands. Lumi reaches: no light. Grumble reaches: no light. No kidnapping plot, injury or fearful confinement.',
        [line('Lumi', 'It won’t light for me. I race. You play.')],
        { effect: 'star-hover', music: 'hope', raceStarsLit: 5, locksOpen: 5 }),
      shot(19, 'You can', 'fortress-your-turn',
        'Close on Lumi looking directly toward the child, offering a hand. The entire dim Great Star floats behind him. Grumble’s open hand cannot make it light. The last lesson belongs to the child; the story pauses for active learning.',
        [line('Lumi', 'You can.'),
          line('Lumi', 'Let’s make the Great Star shine together.')],
        { effect: 'hope-glow', music: 'hope', raceStarsLit: 5, locksOpen: 5, lessonGate: true })
    ]),
    sequence('finale', 'The games are back', 'fortress', null, [
      shot(20, 'Games back on', 'festival-restored',
        'The child completes the final learning moment. The WHOLE Great Star bursts GOLD, flies home and lands firmly on its pedestal. Echo Island’s bright festival, banners, music and racing snap back on. A joyful golden bloom replaces a harsh flash. Lumi celebrates alongside the child.',
        [line('Lumi', 'You did it!'),
          line('Narrator', 'The trophy is home. The Kingdom Games are back!')],
        { effect: 'golden-festival', music: 'festival-return', raceStarsLit: 5, locksOpen: 5 }),
      shot(21, 'Rematch', 'rematch-tag',
        'Grumble protests from his retreating fortress. Lumi gives the child a knowing smile. Cut to two enormous eyes in soft darkness and the same unmistakable grin. Grumble already has a new rule. Final silent gag: Thunk calmly puts the finish ribbon back. Grumble survives as a funny recurring rival.',
        [line('Grumble', 'REMATCH! THAT LAP DIDN’T COUNT!'),
          line('Lumi', 'Think he’ll be back?'),
          line('Grumble', 'I have a new rule.'),
          line('Narrator', 'Thunk puts the finish ribbon back.', true)],
        { effect: 'rematch-curtain', music: 'comic-tag', raceStarsLit: 5, locksOpen: 5 })
    ])
  ];
  const worldCopy = {
    echo: { name: 'Echo Woods', subtitle: 'The forest obstacle race',
      lessonIntro: 'Lumi runs. You help. Let’s reach the forest ribbon together.',
      finishLine: 'Your first Race Star shines. The first fortress lock opens!' },
    cloud: { name: 'Cloudtop', subtitle: 'Race the rocket balloon',
      lessonIntro: 'Grumble brought a rocket balloon. Let’s take the cloud course!',
      finishLine: 'Two Race Stars shine. Two fortress locks are open!' },
    cave: { name: 'Crystal Caves', subtitle: 'The crystal mine-cart race',
      lessonIntro: 'All aboard! We can learn our way through the crystal course.',
      finishLine: 'Grumble’s shortcut stays dull. Your third Race Star shines!' },
    shore: { name: 'Sunset Shores', subtitle: 'A very silly submarine race',
      lessonIntro: 'That submarine has claws! Let’s follow the bright sea course.',
      finishLine: 'No made-up rules needed. Your fourth Race Star shines!' },
    peak: { name: 'Starlight Peaks', subtitle: 'The race to the summit',
      lessonIntro: 'One course left. Lumi will climb with you, step by step.',
      finishLine: 'All five Race Stars shine. The fortress door is open!' },
    fortress: { name: 'Grumble’s Fortress', subtitle: 'Make the Great Star shine',
      lessonIntro: 'Lumi races. You play. Let’s bring the whole trophy home.',
      finishLine: 'You made the Great Star shine. The Kingdom Games are back!' }
  };
  const result = {
    version: '3.0.0', title: 'Lumi vs Grumble: The Star Cup',
    canon: 'Star Cup shooting script revises the Origin Storyboard: one whole stolen trophy, five Race Stars, five locks; no fragments or hidden sixth piece.',
    premise: 'Grumble steals the whole Kingdom Games trophy. Lumi races five courses; the child lights five Race Stars. Together they enter the fortress and bring the games back.',
    sequences: Object.fromEntries(story.map((s) => [s.id, s])),
    story, shots: story.flatMap((s) => s.shots), worldCopy,
    appearance: {
      lumi: 'The same golden-haired, teal-eyed small hero in teal-and-gold tunic, blue-teal cape and boots in every image. No chest-star glow.',
      grumble: 'The PDF’s enormous grey rock-skinned gorilla-like king: muscular cracked-stone body, moss shoulders, violet hair and torn purple lightning cape, amber eyes, broad toothy grin, branch-and-gold-crystal crown. Never a turtle or dragon.',
      thunk: 'The PDF’s round grey rock Grumpling: compact spherical stone body, tiny limbs, zigzag stone tuft, unequal blue and amber eyes, expressive deadpan reactions. Silent reactions carry the jokes.',
      greatStar: 'One intact five-point golden trophy throughout; it can glow or dim but never fractures.',
      palette: 'Warm luminous toy-world rendering; teal and gold hero, grey-stone and violet antagonist, each biome distinct; readable silhouettes and soft shadows.'
    }
  };
  root.STAR_CUP_STORY = result;
  if (root.STAR_CUP_CONTENT) {
    root.STAR_CUP_CONTENT.version = result.version;
    root.STAR_CUP_CONTENT.title = result.title;
    root.STAR_CUP_CONTENT.premise = result.premise;
    root.STAR_CUP_CONTENT.story = story;
    root.STAR_CUP_CONTENT.worlds.forEach((w) => Object.assign(w, worldCopy[w.id] || {}));
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = result;
})(typeof window !== 'undefined' ? window : globalThis);
