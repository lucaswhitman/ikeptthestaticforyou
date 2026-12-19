// Lost and found: the lost-property office, after closing. One bulb, deep shelves, a brown paper tag on everything.
// Everything you have lost in the house is here as a thing on a shelf, with the things nobody came back for.
// Touch a thing to lift it down and read its tag. Touch it again and it takes you back where it came from. Touch anywhere else to put it back.
// The top shelf is for what cannot be returned. The ledger on the counter is in the clerk's hand. The bell rings. Nobody comes. Almost nobody.
{
  let s = null;
  const HAND = "'Bradley Hand','Segoe Script','Snell Roundhand','Apple Chancery',cursive";
  const C = { red: '#8a3b32', navy: '#2c3a52', brown: '#6b4a2f', dark: '#2a1e15', brass: '#b28f4c', cream: '#d9cdb2', grey: '#7c776d', green: '#4f5f4a', black: '#1b1714', glass: 'rgba(170,196,186,.38)', amber: 'rgba(150,92,36,.8)', pink: '#cdb09a', blue: '#55708a', sepia: '#a08a68' };
  // each thing: layers of [colour, path | [cx,cy,rx,ry], strokeWidth?] in a 100x100 box, standing on y=100
  const THING = {
    glove: [[C.red, 'M30 100 L30 60 Q22 50 24 38 Q26 30 32 34 L36 52 L36 22 Q40 14 45 22 L46 46 L48 14 Q53 6 58 14 L58 46 L61 20 Q66 13 70 21 L69 50 L72 34 Q77 28 80 36 L76 66 Q74 80 70 100 Z'], ['#6b2a24', 'M29 82 H71 V100 H29Z'], ['#6b2a24', 'M46 46 V60 M58 46 V60', 1.5]],
    umbrella: [[C.navy, 'M28 98 L52 22 L62 25 L42 100 Z'], ['#1c2638', 'M40 62 L50 66 M46 42 L55 46', 2], [C.brown, 'M58 22 L62 8 Q66 -1 73 5 Q76 9 72 13', 4], [C.black, 'M34 100 L31 106', 2.5]],
    shoe: [[C.brown, 'M14 98 L14 70 Q14 60 26 60 L40 60 Q46 77 66 81 Q86 85 86 95 L86 98 Z'], [C.black, 'M12 95 H88 V100 H12Z'], [C.cream, 'M42 68 L52 64 M46 74 L57 70 M52 79 L62 75', 2], ['#4a3220', 'M14 70 Q14 60 26 60 L40 60 L38 66 L16 68Z']],
    key: [[C.brass, 'M44 84 A13 13 0 1 1 18 84 A13 13 0 1 1 44 84', 5], [C.brass, 'M44 81 H86 V87 H44Z M70 87 V96 H75 V87Z M79 87 V94 H84 V87Z']],
    hat: [['#b79a62', 'M6 93 Q50 78 94 93 Q50 104 6 93Z'], ['#c4a870', 'M28 90 Q26 54 50 52 Q74 54 72 90 Q50 82 28 90Z'], [C.dark, 'M28 83 Q50 75 72 83 L72 90 Q50 82 28 90Z']],
    book: [[C.green, 'M12 100 V78 H88 V100Z'], [C.cream, 'M17 82 H88 V96 H17Z'], ['#3a4736', 'M12 78 H88 V83 H12Z'], [C.grey, 'M20 87 H86 M20 91 H86', .8]],
    specs: [['rgba(190,210,215,.25)', [32, 85, 12, 12]], ['rgba(190,210,215,.25)', [68, 85, 12, 12]], ['#a08650', 'M44 85 A12 12 0 1 1 20 85 A12 12 0 1 1 44 85 M80 85 A12 12 0 1 1 56 85 A12 12 0 1 1 80 85 M44 83 Q50 77 56 83 M20 83 L10 76 M80 83 L90 76', 3]],
    bear: [['#8a6a42', [34, 92, 11, 8]], ['#8a6a42', [66, 92, 11, 8]], ['#8a6a42', [26, 68, 7, 13]], ['#8a6a42', [74, 68, 7, 13]], ['#9a7849', [50, 74, 22, 24]], ['#8a6a42', [36, 27, 7, 7]], ['#8a6a42', [64, 27, 7, 7]], ['#9a7849', [50, 40, 17, 16]], ['#c0a57a', [50, 46, 8, 6]], [C.black, [44, 37, 2.2, 2.2]], [C.black, 'M48 45 H52 L50 48Z'], ['#6d5232', 'M54 35 L59 40 M59 35 L54 40', 1.2]],
    envelope: [[C.cream, 'M14 100 V60 H86 V100Z'], ['#a89b80', 'M14 60 L50 84 L86 60', 2], [C.red, 'M72 66 H80 V75 H72Z']],
    paper: [[C.cream, 'M22 100 L25 58 L77 54 L80 100Z'], ['#a89b80', 'M24 78 L79 75', 1], ['#6a6458', 'M32 64 L68 62 M32 70 L62 68 M33 84 L70 82 M33 90 L56 89', 1.2]],
    watch: [[C.brass, 'M46 40 H54 V52 H46Z'], [C.brass, 'M56 38 A6 6 0 1 1 44 38 A6 6 0 1 1 56 38', 2.5], [C.brass, [50, 74, 25, 25]], [C.cream, [50, 74, 20, 20]], [C.black, 'M50 74 L44 62 M50 74 L60 78', 2.2]],
    jar: [[C.glass, 'M28 100 V52 Q28 44 36 42 V34 H64 V42 Q72 44 72 52 V100Z'], [C.brass, 'M33 27 H67 V36 H33Z'], ['rgba(255,255,255,.3)', 'M35 56 V92', 3]],
    glowjar: [['rgba(255,190,110,.5)', [50, 76, 18, 20]], ['rgba(255,225,170,.9)', [50, 78, 7, 8]], [C.glass, 'M28 100 V52 Q28 44 36 42 V34 H64 V42 Q72 44 72 52 V100Z'], [C.brass, 'M33 27 H67 V36 H33Z'], ['rgba(255,255,255,.3)', 'M35 56 V92', 3]],
    tin: [[C.green, 'M18 100 V66 H82 V100Z'], ['#3a4736', 'M15 59 H85 V68 H15Z'], [C.cream, 'M34 76 H66 V92 H34Z'], [C.grey, 'M38 82 H62 M38 87 H56', 1]],
    ticket: [['#d6c3a2', 'M18 100 V68 H82 V100Z'], ['#150f0a', [18, 84, 4, 4]], ['#150f0a', [82, 84, 4, 4]], ['#7a5a40', 'M30 68 V100', 1], ['#6a5140', 'M38 76 H74 M38 84 H74 M38 92 H60', 1.6]],
    candle: [[C.brass, 'M24 95 Q50 104 76 95 L72 100 H28Z'], [C.cream, 'M42 98 V58 Q50 54 58 58 V98Z'], ['#bfb294', 'M58 62 Q62 70 59 80 L58 80Z M42 64 Q39 72 42 76Z'], [C.black, 'M50 57 Q51 52 49 49', 1.6]],
    cup: [['#cfd6d2', 'M28 100 L24 64 H70 L66 100Z'], ['#cfd6d2', 'M69 72 Q86 72 84 84 Q82 94 67 92', 4.5], ['#8d9794', [47, 64, 23, 4]], [C.blue, 'M27 76 H68', 2]],
    papercup: [['#c9c2b4', 'M32 100 L26 54 H70 L64 100Z'], [C.red, 'M29 70 H67 L66 82 H30Z'], ['#e8e2d4', 'M24 50 H72 V56 H24Z'], [C.red, 'M52 50 L60 16', 3]],
    marble: [['#48687e', [50, 84, 16, 16]], ['rgba(255,255,255,.55)', [44, 78, 4, 4]], ['#c9a04a', 'M42 88 Q50 80 58 88', 2.5]],
    eye: [['#ddd8c8', [50, 84, 16, 16]], ['#5a7f8a', [53, 82, 8, 8]], [C.black, [54, 82, 4, 4]], ['rgba(255,255,255,.7)', [50, 78, 2, 2]]],
    photo: [[C.dark, 'M22 100 V42 H78 V100Z'], [C.sepia, 'M29 49 H71 V93 H29Z'], ['#6e5c42', [50, 66, 7, 8]], ['#6e5c42', 'M35 93 Q50 68 65 93Z']],
    cassette: [['#3b3a38', 'M12 100 V62 H88 V100Z'], [C.cream, 'M19 67 H81 V87 H19Z'], [C.black, [37, 78, 5.5, 5.5]], [C.black, [63, 78, 5.5, 5.5]], ['#6a6458', 'M24 71 H60', 1]],
    shell: [[C.pink, 'M18 100 Q10 70 42 58 Q76 48 86 78 Q88 96 70 100Z'], ['#a98a76', 'M30 98 Q30 76 50 64 M46 99 Q48 80 66 68 M62 99 Q68 86 80 80', 1.5]],
    radio: [[C.brown, 'M12 100 V56 H88 V100Z'], ['#3d2a1a', [36, 78, 16, 16]], [C.cream, 'M60 63 H82 V74 H60Z'], [C.red, 'M72 63 V74', 1.2], [C.brass, [71, 88, 5, 5]], [C.grey, 'M82 56 L93 20', 1.6]],
    scarf: [['#7a3a34', 'M10 100 Q8 80 20 78 H80 Q92 80 90 100Z'], ['#8d4a40', 'M16 80 Q14 63 27 61 H73 Q86 63 84 80Z'], [C.cream, 'M30 61 V80 M44 61 V80 M58 61 V80 M72 62 V80', 2]],
    towel: [['#8fa3a6', 'M10 100 Q8 82 20 80 H80 Q92 82 90 100Z'], ['#a3b6b8', 'M16 82 Q14 66 27 64 H73 Q86 66 84 82Z'], ['#e6e2d4', 'M17 74 H83', 3]],
    bottle: [[C.amber, 'M38 100 V56 Q38 48 44 44 V26 H56 V44 Q62 48 62 56 V100Z'], [C.cream, 'M38 66 H62 V88 H38Z'], ['#8a6a42', 'M45 19 H55 V27 H45Z'], [C.grey, 'M42 73 H58 M42 79 H55', 1]],
    torch: [[C.red, 'M12 99 V83 H60 V99Z'], ['#9a9a94', 'M60 100 V81 L82 76 V100Z'], ['rgba(255,220,150,.9)', [84, 88, 3, 12]], [C.black, 'M28 83 H40 V80 H28Z']],
    coat: [['#3a3f4a', 'M8 100 Q6 70 20 66 H80 Q94 70 92 100Z'], ['#4c525e', 'M30 66 L50 82 L70 66 L62 57 H38Z'], [C.brass, [50, 90, 2.2, 2.2]], ['#2a2e36', 'M50 82 V100', 1.2]],
    feather: [['#8e8a80', 'M50 100 Q28 60 54 16 Q72 60 50 100Z'], ['#d8d2c2', 'M50 105 L53 22', 1.4], ['#6f6b62', 'M44 70 L51 76 M43 56 L52 62 M58 52 L52 60', 1]],
    coin: [[C.brass, [50, 95, 14, 4.5]], ['#e0c27a', 'M40 94 Q50 91 60 94', 1.2]],
    sock: [[C.blue, 'M36 40 H58 V78 Q58 100 40 100 H22 Q12 100 14 90 Q16 81 36 80Z'], ['#3d5368', 'M36 40 H58 V51 H36Z'], ['#3d5368', 'M14 90 Q16 82 26 81 Q22 92 16 97Z']],
    chair: [['#7a5632', 'M36 80 H66 V86 H36Z M60 50 H66 V100 H60Z M36 86 H41 V100 H36Z M60 56 H66 M56 50 H66 V60 H56Z']],
    bulb: [['rgba(205,205,190,.45)', [50, 60, 21, 23]], [C.brass, 'M41 80 H59 V98 H41Z'], [C.dark, 'M41 86 H59 M41 92 H59', 1.2], ['#5a5245', 'M46 80 V62 L50 56 L54 62 V80', 1]],
    stone: [['#6f6c66', 'M22 100 Q14 82 34 76 Q56 68 74 80 Q88 90 78 100Z'], ['#8a877f', 'M34 80 Q52 74 66 82', 2]],
    toothbox: [['#47607a', 'M24 100 V82 H70 V100Z'], [C.cream, 'M34 86 H82 V98 H34Z'], ['#fbf7ea', [66, 92, 3.2, 4]]],
    collar: [[C.brown, 'M76 88 A26 9 0 1 1 24 88 A26 9 0 1 1 76 88', 6], [C.brass, [50, 98, 4.5, 4.5]]],
    disk: [['#2f3138', 'M24 100 V46 H72 L78 52 V100Z'], ['#9a9a94', 'M36 46 H62 V64 H36Z'], [C.cream, 'M30 74 H72 V100 H30Z'], [C.grey, 'M34 82 H66 M34 89 H60', 1]]
  };
  // what each place leaves here
  const FROM = {
    rooms: ['key', 'a room key. the number has been filed off.'], garden: ['jar', 'a jar of seeds. no label. nobody planted them.'], radio: ['radio', 'a transistor radio. still warm.'],
    sea: ['shell', 'a shell. the sea is still in it.'], index: ['disk', 'a disk marked \u201cmy page, 1997\u201d.'], snow: ['glove', 'one glove. the left.'], mirror: ['photo', 'a photograph of you, taken from behind.'],
    stillness: ['jar', 'a jar of quiet. slightly used.'], nowhere: ['paper', 'a map of nowhere, folded wrong.'], library: ['book', 'a library book. 9,131 days overdue.'], oracle: ['eye', 'a glass eye. it follows you.'],
    orrery: ['marble', 'a small brass planet, off its wire.'], sigil: ['paper', 'a drawing with the edge burned.'], machine: ['tin', 'a tin of screws that fit nothing.'], fever: ['bottle', 'a medicine bottle. one spoonful left.'],
    cathedral: ['candle', 'a candle stub. somebody\u2019s prayer, unfinished.'], moths: ['jar', 'a jar with holes in the lid. empty now.'], well: ['coin', 'a coin. the wish is still on it.'], witness: ['photo', 'a photograph of nobody you know. they know you.'],
    kitchen: ['cup', 'a cup. still warm.'], attic: ['bear', 'a bear with one eye.'], pool: ['towel', 'a towel. still damp.'], waiting: ['ticket', 'a ticket, numbered 0000001.'], drive: ['cassette', 'a cassette. side B was never played.'],
    orbit: ['stone', 'a small stone that fell a very long way.'], letters: ['envelope', 'a letter with no address.'], spectrum: ['marble', 'a glass marble. all the colours are in it.'], laundromat: ['sock', 'one sock. still warm.'],
    platform: ['ticket', 'a ticket to the end of the line. unpunched.'], stairwell: ['shoe', 'a shoe, found on the fourth floor. there is no fourth floor.'], hotel: ['key', 'a hotel key. room 1997.'], foodcourt: ['papercup', 'a paper cup. the ice has not melted.'],
    fort: ['torch', 'a torch. the batteries are almost gone.'], aurora: ['scarf', 'a scarf that smells of cold.'], human: ['paper', 'a form. half filled in.'], jisei: ['paper', 'a poem, folded once.'], starlings: ['feather', 'a feather.'],
    aquarium: ['jar', 'a jar of water from the big tank.'], wheat: ['hat', 'a straw hat.'], elevator: ['coin', 'a button for a floor that is not there.'], showroom: ['tin', 'a remote control. the television was sold.'], cinema: ['ticket', 'a ticket stub. ADMIT ONE.'],
    payphone: ['coin', 'a coin from the coin return.'], dollhouse: ['chair', 'a very small chair.'], ballroom: ['shoe', 'a dancing shoe. the left.'], lighthouse: ['bulb', 'a lamp bulb. enormous. cold.'], raincheck: ['umbrella', 'an umbrella. not yours. you took it anyway.']
  };
  const KIND = { held: 'paper', broke: 'watch', frequency: 'radio', door: 'key', boarded: 'ticket', fell: 'shoe', dinner: 'cup', puppet: 'feather', carried: 'scarf', sigil: 'paper', read: 'paper', bottom: 'coin', touched: 'marble', aligned: 'marble', found: 'tin', bell: 'coat', wheat: 'hat', answer: 'envelope' };
  const ANY = ['tin', 'jar', 'envelope', 'stone', 'bottle', 'photo', 'candle', 'book', 'marble', 'paper'];
  const NOBODY = [['shoe', 'a child\u2019s shoe. the lace is still tied.', 'on the stairs. a long time ago.'], ['umbrella', 'an umbrella. it has never been opened.', 'by the door, on a dry day.'], ['watch', 'a watch, stopped at ten past four.', 'under a chair.'],
    ['specs', 'spectacles. everything through them is a little further away.', 'on a windowsill.'], ['hat', 'a hat. it kept the shape of the head.', 'on a hook. nobody saw who.'], ['key', 'keys to a house that was sold.', 'in a coat that was given away.'],
    ['glove', 'one glove. its other is on another shelf, in another town.', 'on a bench.'], ['bear', 'a bear. somebody cried for a week.', 'on a back seat.'], ['book', 'a book with a pressed flower at page 112.', 'on a train.'], ['cup', 'a cup with a name on it. not a name anyone here has.', 'in the sink.']];
  const NEVER = [['cassette', 'an answering machine tape. three messages. the third is only breathing.'], ['toothbox', 'a milk tooth in a matchbox.'], ['collar', 'a dog\u2019s collar. the name has worn off.'], ['glowjar', 'the last light of a summer evening. the lid is on tight.'],
    ['photo', 'a photograph. everyone in it is waving.'], ['paper', 'a telephone number. it used to ring.'], ['coat', 'the smell of somebody\u2019s coat.'], ['chair', 'the height you were when the table was above you.'], ['bulb', 'a light left on for someone.'], ['sock', 'the warm side of the bed.']];
  const ss = (a, b, x) => { x = H.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
  const span = ms => { const m = ms / 6e4; return m < 90 ? Math.max(1, Math.round(m)) + ' minutes' : m < 2160 ? Math.round(m / 60) + ' hours' : Math.round(m / 1440) + ' days' };

  H.place('lost', {
    title: 'lost and found', color: '#b08a5a', wet: .6,
    enter() {
      s = null;
      const m = H.mem, R = H.rng(H.hash('lost' + m.first));
      const cv = H.canvas2d(1), x = cv.x;
      const foot = H.el('div', `inset:auto;left:0;right:0;bottom:14px;padding:0 18px;text-align:center;font:italic 13px/1.35 Georgia,serif;color:rgba(232,210,172,.62);pointer-events:none;transition:opacity 1.2s;z-index:4`);
      let footT; const say = (t, ms = 6000) => { foot.textContent = t; foot.style.opacity = 1; clearTimeout(footT); if (ms) footT = setTimeout(() => { foot.style.opacity = 0 }, ms) }; H.track(() => clearTimeout(footT));
      const st = this.st = { th: .05, om: 0, drag: false, flick: 1, up: -1, come: 0, comeT: 0, rings: 0, t: 0 };

      // ---- the inventory ----
      const ret = k => k != null && k in H.places && k !== 'lost' ? k : null;
      const seenAt = {}; (m.trail || []).forEach(([k, t]) => { seenAt[k] = t });
      const byText = new Map(); m.lost.forEach(i => { const o = byText.get(i.t); byText.set(i.t, { ...i, n: (o ? o.n : 0) + 1 }) });
      const mine = [...byText.values()].reverse();
      const broke = mine.find(i => i.k === 'broke');
      const things = mine.filter(i => i !== broke).map(i => ({ type: KIND[i.k] || ANY[H.hash(i.k + i.t) % ANY.length], what: (i.k === 'held' ? `\u201c${i.t}\u201d` : i.t) + (i.n > 1 ? ` (\u00d7${i.n})` : ''), found: `${H.ago(i.at)}, ${H.NAMES[i.f] ? 'in ' + H.NAMES[i.f] : 'somewhere in the house'}`, to: ret(i.f), stamp: i.k, at: i.at, yours: 1 }));
      const fixed = [
        { type: 'coat', what: 'a coat. the one you came in wearing.', found: `the first time you came, ${H.ago(m.first)}`, to: '', stamp: 'unclaimed', at: m.first },
        { type: 'key', what: 'a key. it fits a door in the floor.', found: 'under the counter. nobody remembers when.', to: 'under', stamp: 'unclaimed', at: m.first }
      ];
      const places = Object.entries(m.seen).filter(([k]) => FROM[k] && k in H.places).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ type: FROM[k][0], what: FROM[k][1], found: `in ${H.NAMES[k] || k}. you have been ${v === 1 ? 'once' : v === 2 ? 'twice' : v + ' times'}${seenAt[k] ? '; last, ' + H.ago(seenAt[k]) : ''}.`, to: k, stamp: 'unclaimed', at: seenAt[k] || m.last }));
      const nobody = NOBODY.map(([type, what, found]) => ({ type, what, found, to: null, stamp: 'unclaimed', at: 0 }));
      const never = [];
      if (broke) never.push({ type: 'watch', what: 'a stillness. you moved, and it ended.' + (broke.n > 1 ? ` (\u00d7${broke.n})` : ''), found: H.ago(broke.at) + ', in the stillness', at: broke.at });
      if (H.away() > 36e5) never.push({ type: 'glowjar', what: `the ${span(H.away())} you were away. nobody used them.`, found: 'kept at the desk, in case', at: m.prev });
      const ph = H.phrase(); if (ph) never.push({ type: 'envelope', what: `a letter you sent. it said: \u201c${ph}\u201d`, found: 'it came back unopened', at: m.last });
      NEVER.map(a => [R(), a]).sort((a, b) => a[0] - b[0]).forEach(([, [type, what]]) => never.push({ type, what, found: 'handed in. never asked for.', at: 0 }));
      never.forEach(n => { n.never = 1; n.to = null; n.stamp = 'cannot be returned' });

      // ---- layout, and two painted layers: the recesses (A), and everything standing in front of them (B) ----
      let W, Hh, cols, rows, cw, ch, x0, y0, ctrY, cs, cells = [], items = [], A, B, bell, ledger, piv, cord, motes = [];
      const layer = () => { const c = document.createElement('canvas'); c.width = cv.w; c.height = cv.h; const g = c.getContext('2d'); g.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0); return g };
      const wood = (g, X, Y, w, h, a, b, horiz = true) => {   // a board: a gradient and a little grain
        const gr = horiz ? g.createLinearGradient(0, Y, 0, Y + h) : g.createLinearGradient(X, 0, X + w, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(X, Y, w, h);
        g.strokeStyle = 'rgba(20,10,4,.16)'; g.lineWidth = .7; g.beginPath();
        for (let i = 0, n = Math.max(2, (horiz ? h : w) / 5); i < n; i++) { const q = Math.random(); if (horiz) { const yy = Y + q * h; g.moveTo(X, yy); g.bezierCurveTo(X + w * .3, yy + 1.5, X + w * .6, yy - 1.5, X + w, yy + .5) } else { const xx = X + q * w; g.moveTo(xx, Y); g.bezierCurveTo(xx + 1.5, Y + h * .3, xx - 1.5, Y + h * .6, xx + .5, Y + h) } }
        g.stroke();
      };
      const sprites = {};
      const sprite = (type, px, dust = 0) => {   // a thing, lit from above, with the dust it has gathered
        const key = type + '|' + (px | 0) + '|' + dust.toFixed(1); if (sprites[key]) return sprites[key];
        const c = document.createElement('canvas'), d = cv.dpr; c.width = c.height = Math.ceil(px * 1.2 * d); const g = c.getContext('2d');
        g.setTransform(px * d / 100, 0, 0, px * d / 100, px * .1 * d, px * .14 * d); g.lineCap = g.lineJoin = 'round';
        for (const [col, sh, sw] of THING[type] || THING.tin) {
          let p; if (typeof sh === 'string') p = new Path2D(sh); else { p = new Path2D(); p.ellipse(sh[0], sh[1], sh[2], sh[3], 0, 0, 7) }
          if (sw) { g.strokeStyle = col; g.lineWidth = sw; g.stroke(p) } else { g.fillStyle = col; g.fill(p) }
        }
        g.globalCompositeOperation = 'source-atop';
        let gr = g.createLinearGradient(0, 0, 100, 100); gr.addColorStop(0, 'rgba(255,236,196,.2)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,5,0,.5)'); g.fillStyle = gr; g.fillRect(-20, -20, 140, 140);
        if (dust) { gr = g.createLinearGradient(0, 0, 0, 100); gr.addColorStop(0, `rgba(176,164,140,${.75 * dust})`); gr.addColorStop(1, `rgba(150,138,118,${.3 * dust})`); g.fillStyle = gr; g.fillRect(-20, -20, 140, 140) }
        return sprites[key] = c;
      };
      const dustOf = it => it.at ? H.clamp((Date.now() - it.at) / 864e5 / 21, 0, 1) * .8 : .7;   // three weeks and a thing is the colour of the shelf
      const paintB = () => {
        const g = B; g.clearRect(0, 0, W, Hh);
        const bt = 7, dv = 6;
        for (let r = 0; r < rows; r++) {
          for (const c of cells) if (c.r === r && c.it && c.i !== st.up) {
            const px = c.px, sp = sprite(c.it.type, px, dustOf(c.it)), bx = c.x + cw / 2 + c.ox, by = c.y + ch - bt;
            g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(bx, by - 1, px * .42, 3.5, 0, 0, 7); g.fill();
            g.drawImage(sp, bx - px * .6, by - px * 1.14 + 1, px * 1.2, px * 1.2);
          }
          wood(g, x0 - dv, y0 + (r + 1) * ch - bt, cols * cw + dv * 2, bt, '#8a6238', '#4a3018');
          g.fillStyle = 'rgba(255,220,160,.16)'; g.fillRect(x0 - dv, y0 + (r + 1) * ch - bt, cols * cw + dv * 2, 1);
        }
        for (let c = 0; c <= cols; c++) wood(g, x0 + c * cw - dv / 2, y0, dv, rows * ch, '#7a5530', '#5a3b1e', false);
        // the cornice, and what the office was called
        wood(g, x0 - dv - 6, y0 - 26, cols * cw + dv * 2 + 12, 26, '#6e4a28', '#3e2814');
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 - dv - 6, y0 - 2, cols * cw + dv * 2 + 12, 3);
        g.font = '600 10px Georgia,serif'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(214,176,104,.6)';
        const spaced = (t, cx, cy, gap) => { let w = 0; for (const ch of t) w += g.measureText(ch).width + gap; let xx = cx - (w - gap) / 2; for (const ch of t) { g.fillText(ch, xx, cy); xx += g.measureText(ch).width + gap } };
        spaced('LOST PROPERTY', W / 2, y0 - 13, cols > 4 ? 7 : 4);
        // the top shelf has a label. it is the only shelf with a label
        const lw = 138, lx = W / 2 - lw / 2, ly = y0 + ch - bt - 1;
        g.fillStyle = '#b9a47a'; g.fillRect(lx, ly, lw, 11); g.strokeStyle = 'rgba(60,40,20,.8)'; g.lineWidth = 1; g.strokeRect(lx + .5, ly + .5, lw - 1, 10);
        g.font = '600 7px Georgia,serif'; g.fillStyle = '#3a2614'; spaced('CANNOT BE RETURNED', W / 2, ly + 6, 1.6);
        // plinth, then the counter in front of everything
        wood(g, x0 - dv - 6, y0 + rows * ch, cols * cw + dv * 2 + 12, ctrY - (y0 + rows * ch) + 4, '#3e2814', '#241609');
        wood(g, 0, ctrY, W, cs, '#946a3c', '#6a4826');
        g.fillStyle = 'rgba(255,224,170,.22)'; g.fillRect(0, ctrY, W, 1.5);
        const sheen = g.createRadialGradient(W / 2, ctrY + cs * .4, 4, W / 2, ctrY + cs * .4, W * .5); sheen.addColorStop(0, 'rgba(255,220,160,.16)'); sheen.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = sheen; g.fillRect(0, ctrY, W, cs);
        wood(g, 0, ctrY + cs, W, Hh - ctrY - cs, '#4e3319', '#1c1108');
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, ctrY + cs, W, 5);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; const pw = Math.max(120, W / Math.round(W / 190));
        for (let px = pw / 2 - (pw - 28) / 2; px < W; px += pw) g.strokeRect(px, ctrY + cs + 20, pw - 28, Hh);
        // the ledger: closed, cloth-bound, square to the edge of the counter
        { const { x: lx, y: ly, w, h } = ledger, sk = h * .5;
          g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(lx + w / 2 + 4, ly + h + 3, w * .56, 5, 0, 0, 7); g.fill();
          const quad = (c, a, b, t, e) => { g.fillStyle = c; g.beginPath(); g.moveTo(lx + a + sk * (1 - t), ly + h * t); g.lineTo(lx + b + sk * (1 - t), ly + h * t); g.lineTo(lx + b + sk * (1 - e), ly + h * e); g.lineTo(lx + a + sk * (1 - e), ly + h * e); g.fill() };
          g.fillStyle = '#d2c6a6'; g.fillRect(lx + 2, ly + h - 1, w - 4, 6); g.fillStyle = '#2a3a30'; g.fillRect(lx, ly + h + 4, w, 2.5);
          quad('#33483b', 0, w, 0, 1); quad('#6b2e26', 0, w * .1, 0, 1); quad('#c7b78e', w * .34, w * .76, .3, .62);
          g.save(); g.transform(1, 0, -sk / h, 1, lx + sk + sk * 0, ly); g.font = '600 6.5px Georgia,serif'; g.fillStyle = '#3a2a18'; g.textAlign = 'center'; g.fillText('CALLERS', w * .55, h * .47); g.restore(); g.textAlign = 'left';
          g.strokeStyle = '#141210'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx + w + sk + 8, ly + h * .2); g.lineTo(lx + w + 26, ly + h * .95); g.stroke();   // and a pen
        }
        // the bell
        { const { x: bx, y: by, r } = bell;
          g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(bx + 2, by + 2, r * 1.25, r * .3, 0, 0, 7); g.fill();
          g.fillStyle = '#2b2018'; g.beginPath(); g.ellipse(bx, by, r * 1.12, r * .26, 0, 0, 7); g.fill();
          const gr = g.createRadialGradient(bx - r * .35, by - r * .6, 1, bx, by - r * .3, r * 1.1); gr.addColorStop(0, '#f6e2a4'); gr.addColorStop(.35, '#c09a4e'); gr.addColorStop(1, '#5a4018');
          g.fillStyle = gr; g.beginPath(); g.ellipse(bx, by - 2, r, r * .86, 0, Math.PI, 0); g.ellipse(bx, by - 2, r, r * .2, 0, 0, Math.PI); g.fill();
          g.fillStyle = '#d9bd72'; g.fillRect(bx - 2, by - r * .86 - 8, 4, 8); g.beginPath(); g.ellipse(bx, by - r * .86 - 8, 5, 2.6, 0, 0, 7); g.fill();
          // a card, propped
          const kx = bx + r * 1.5, kw = 62, kh = 24; g.fillStyle = '#d5c8a6'; g.beginPath(); g.moveTo(kx + 3, by - kh); g.lineTo(kx + kw + 3, by - kh); g.lineTo(kx + kw, by + 2); g.lineTo(kx, by + 2); g.fill();
          g.font = '600 6.5px Georgia,serif'; g.fillStyle = '#3a2a18'; spaced('PLEASE RING', kx + kw / 2 + 1.5, by - kh * .68, 1.2); g.font = 'italic 7px Georgia,serif'; spaced('for attention', kx + kw / 2 + 1, by - kh * .28, .3);
        }
      };
      const build = () => {
        W = innerWidth; Hh = innerHeight;
        const ctrH = H.clamp(Hh * .2, 118, 190); ctrY = Hh - ctrH; cs = H.clamp(Hh * .07, 44, 62);
        y0 = H.clamp(Hh * .1, 56, 90) + 26;
        const avail = ctrY - 36 - y0, c0 = H.clamp(Math.min(W, Hh) / 4.3, 82, 128);
        cols = H.clamp(Math.floor((W - 24) / c0), 3, 10); rows = Math.max(3, Math.round(avail / c0)); cw = Math.min(c0, (W - 24) / cols); ch = avail / rows; x0 = (W - cols * cw) / 2;
        piv = [W / 2, -10]; cord = y0 - 26 - 12 - piv[1];
        const lw = H.clamp(W * .28, 104, 170); ledger = { x: Math.max(14, W * .5 - lw - W * .13), y: ctrY + cs * .22, w: lw, h: cs * .5 };
        bell = { x: Math.min(W - 96, W * .5 + W * .16), y: ctrY + cs * .62, r: H.clamp(W * .045, 17, 24) };
        // who goes where: the top shelf first, then yours, then the house's, then nobody's
        const RR = H.rng(H.hash('shelf' + m.first)), n = cols * rows - cols;
        const rest = things.slice(0, Math.max(0, n - 4)).concat(fixed);
        for (const p of places) if (rest.length < n - 2) rest.push(p);
        for (const p of nobody) if (rest.length < Math.ceil(n * .86)) rest.push(p);
        const order = [...Array(n).keys()].map(i => [RR(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
        cells = []; items = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c, x: x0 + c * cw, y: y0 + r * ch, i: cells.length, ox: (RR() - .5) * cw * .22, px: Math.min(cw, ch - 7) * (.7 + RR() * .1), ph: RR() * 7, it: null });
        never.slice(0, cols).forEach((it, k) => { cells[k].it = it });
        rest.forEach((it, k) => { cells[cols + order[k]].it = it });
        A = layer(); B = layer();
        // A: the wall, and the dark at the back of every pigeonhole
        const g = A; g.fillStyle = '#17100a'; g.fillRect(0, 0, W, Hh);
        for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${90 + Math.random() * 40 | 0},${64 + Math.random() * 20 | 0},40,.028)`; g.fillRect(Math.random() * W, Math.random() * Hh, 30 + Math.random() * 160, 40 + Math.random() * 200) }   // old distemper
        for (const c of cells) { wood(g, c.x, c.y, cw, ch, '#5c4024', '#3a2613', false); const gr = g.createLinearGradient(0, c.y, 0, c.y + ch); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(.5, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(c.x, c.y, cw, ch) }
        paintB();
        motes = [...Array(90)].map(() => ({ x: Math.random() * W, y: Math.random() * Hh, vx: 0, vy: 0, p: Math.random() * 7, r: .5 + Math.random() * 1.1 }));
      };
      build(); H.on(window, 'resize', () => H.after(60, build));

      // ---- holding a thing: it comes down off the shelf with its tag ----
      const hold = H.el('div', 'display:none;flex-direction:column;align-items:center;justify-content:center;gap:0;z-index:3;padding:14px;box-sizing:border-box;pointer-events:none');
      const big = H.el('canvas', 'width:min(34vh,190px);height:min(34vh,190px);flex:none;filter:drop-shadow(0 14px 12px rgba(0,0,0,.6));pointer-events:auto;cursor:pointer', hold);
      const tag = H.el('div', `position:relative;box-sizing:border-box;width:min(82vw,330px);max-height:46vh;overflow:hidden;margin-top:8px;padding:30px 20px 16px 22px;background:linear-gradient(175deg,#c9ad7c,#b3935f 70%,#a3824f);color:#2c2118;clip-path:polygon(22px 0,calc(100% - 22px) 0,100% 20px,100% 100%,0 100%,0 20px);transform:rotate(-1.6deg);box-shadow:0 10px 30px rgba(0,0,0,.6);pointer-events:auto;cursor:pointer;overflow-wrap:anywhere`, hold);
      const putBack = (quiet) => { if (st.up < 0) return; st.up = -1; hold.style.display = 'none'; H.disarm(); paintB(); if (!quiet) { H.thud(180, .12, .25); H.thud(2400, .06, .05) } foot.style.opacity = 0 };
      const row = (label, val, size) => `<div style="font:600 8px/1 Georgia,serif;letter-spacing:.22em;color:rgba(70,46,24,.75);margin:9px 0 1px">${label}</div><div style="font:${size}px/1.22 ${HAND};border-bottom:1px solid rgba(70,46,24,.28);padding-bottom:3px"></div>`;
      const lift = c => {
        const it = c.it; putBack(true); st.up = c.i; paintB();
        const d = cv.dpr, px = 150; big.width = big.height = px * 1.2 * d; big.getContext('2d').drawImage(sprite(it.type, px, dustOf(it) * .4), 0, 0);
        tag.innerHTML = `<div style="position:absolute;left:50%;top:9px;width:11px;height:11px;margin-left:-6px;border-radius:50%;background:#120c07;box-shadow:0 0 0 3px rgba(120,90,50,.55)"></div>` + row('ARTICLE', it.what, 20) + row('FOUND', it.found, 16) + (it.to != null ? row('RETURN TO', '', 16) : '') +
          `<div style="position:absolute;right:10px;top:27px;transform:rotate(7deg);font:700 9px/1 Georgia,serif;letter-spacing:.16em;color:rgba(140,36,26,.6);border:1.5px solid rgba(140,36,26,.5);padding:3px 5px 2px;max-width:46%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>`;
        const v = tag.querySelectorAll('div'); v[2].textContent = it.what; v[4].textContent = it.found; if (it.to != null) v[6].textContent = H.NAMES[it.to] || it.to; tag.lastChild.textContent = it.stamp.toUpperCase();
        hold.style.display = 'flex';
        if (it.to != null) H.arm('it' + c.i);
        say(it.never ? 'you may hold it.' : it.to != null ? 'it wants to go back.' : 'nobody is coming for it.', 0);
        H.thud(1800 + Math.random() * 900, .12, .07); H.thud(4200, .2, .03); H.blip(523, 2, .02); H.blip(784, 2.5, .012, 'sine', H.bus, .2);   // paper, string, and the note the old room made
      };
      const again = () => {   // touched while it is in your hand
        const c = cells[st.up], it = c.it;
        if (it.to != null) { if (H.arm('it' + c.i)) { st.gone = true; big.style.transition = 'transform .5s,filter .5s'; big.style.transform = 'scale(1.25)'; big.style.filter = 'drop-shadow(0 0 22px #ffd9a0)'; H.blip(659, 2, .04); return H.after(480, () => H.go(it.to, true)) } return say('it wants to go back.', 0) }
        if (it.never) { st.flick = .25; H.thud(70, .9, .4); return say('it cannot be returned.', 0) }
        say('not yours. you would remember. wouldn\u2019t you.', 0);
      };
      big.onclick = tag.onclick = e => { e.stopPropagation(); if (!st.gone) again() };

      // ---- the ledger ----
      const book = H.el('div', `display:none;inset:auto;left:50%;top:46%;transform:translate(-50%,-50%) rotate(.6deg);box-sizing:border-box;width:min(90vw,440px);max-height:78vh;overflow:hidden;z-index:3;padding:14px 16px 12px 44px;background:linear-gradient(90deg,transparent 33px,rgba(170,60,50,.45) 33px,rgba(170,60,50,.45) 34px,transparent 34px),repeating-linear-gradient(#e7dcc0 0 25px,#b9b6a8 25px 26px);background-position:0 0,0 18px;color:#262b46;font:16px/26px ${HAND};box-shadow:0 18px 50px rgba(0,0,0,.75),inset 0 0 60px rgba(120,90,40,.25);cursor:pointer`);
      const line = (t, css = '') => { const d = H.el('div', 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;height:26px;' + css, book); d.textContent = t; return d };
      const openBook = () => {
        putBack(true); book.innerHTML = ''; book.style.display = 'block'; st.book = true; H.thud(300, .25, .3); H.thud(2600, .3, .04);
        line('CALLERS', 'font:600 9px/26px Georgia,serif;letter-spacing:.3em;color:rgba(60,40,30,.7)');
        const tr = (m.trail || []).slice(-(H.clamp(Math.floor((innerHeight * .78 - 30) / 26) - 7, 3, 12) + 1)), fmt = t => new Date(t).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }).toLowerCase();
        tr.slice(0, -1).forEach(([k, t], i) => { const d = (tr[i + 1][1] - t) / 1000; line(`${fmt(t)} \u2014 ${H.NAMES[k] || k}. ${d < 15 ? 'did not stay.' : d < 90 ? 'a moment only.' : d < 3600 ? 'stayed ' + Math.round(d / 60) + ' min.' : 'left the light on.'}`) });
        const sum = H.el('div', 'white-space:normal;overflow:hidden;max-height:104px;color:#3a2f4e', book);
        sum.textContent = `has called ${m.visits === 1 ? 'once' : m.visits + ' times'}, the first ${H.ago(m.first)}. ${m.lost.length ? 'handed in: ' + m.lost.length + '. claimed: none.' : 'nothing handed in yet. give it time.'} rang the bell ${m.rang ? (m.rang === 1 ? 'once' : m.rang + ' times') : 'never'}. attended: \u2014`;
        const now = line(''), full = `${fmt(Date.now())} \u2014 lost and found. is reading this.`; let k = 0;   // the clerk is not here. the entry is being written anyway
        const w = () => { if (!st.book || !now.isConnected) return; now.textContent = full.slice(0, ++k); if (k % 2) H.thud(3500 + Math.random() * 2000, .03, .012); if (k < full.length) H.after(70 + Math.random() * 90, w) }; H.after(900, w);
      };
      const shut = () => { if (!st.book) return; st.book = false; book.style.display = 'none'; H.thud(160, .2, .35) };
      book.onclick = e => { e.stopPropagation(); shut() };

      // ---- the bell ----
      const ring = () => {
        st.rings++; m.rang = (m.rang || 0) + 1; st.rung = 1; if (s) s.bell(); H.save();
        if (st.come) return;
        const almost = st.rings > 1 && (Math.random() < .22 || st.rings === 5);
        if (!almost) return H.after(2600 + Math.random() * 1500, () => { if (!st.come && st.up < 0) say(H.pick(['nobody comes.', 'nobody comes.', '\u2026', 'it rings in another room.', 'the office is closed.', 'nobody comes. you knew that.'])) });
        st.come = 1; st.comeT = 0; if (s) s.steps();   // rarely: a door, a light in the back, someone on their way. almost
        H.after(5200, () => say('someone is coming.', 5000));
        H.after(15500, () => { say(H.pick(['no.', 'they went back.', 'it was not for you.'])); H.lose('bell', 'you rang, and someone almost came', 'lost') });
        H.after(19000, () => { st.come = 0 });
      };

      // ---- hands ----
      const bulbAt = () => [piv[0] + Math.sin(st.th) * cord, piv[1] + Math.cos(st.th) * cord];
      const near = (px, py, ax, ay, r) => Math.hypot(px - ax, py - ay) < r;
      const cellAt = (px, py) => cells.find(c => c.it && px > c.x && px < c.x + cw && py > c.y && py < c.y + ch && py < ctrY - 4);
      const spots = Object.entries(m.lastPos).filter(([k]) => k !== 'lost' && H.NAMES[k]).slice(-24);   // where your hand was when you left each place: a clean spot in the dust
      const spotAt = (px, py) => spots.find(([, p]) => near(px, py, p[0] * W, p[1] * Hh, 14));
      H.on(cv.c, 'pointerdown', e => { const [bx, by] = bulbAt(); if (near(e.clientX, e.clientY, bx, by, 40)) { st.drag = true; st.dragged = false; cv.c.setPointerCapture?.(e.pointerId) } });
      H.on(cv.c, 'pointermove', e => {
        if (st.drag) { st.dragged = true; st.th = H.clamp(Math.atan2(e.clientX - piv[0], Math.max(20, e.clientY - piv[1])), -1.1, 1.1); st.om = 0; return }
        const sp = st.up < 0 && !st.book && !cellAt(e.clientX, e.clientY) && spotAt(e.clientX, e.clientY);
        if (sp && st.spot !== sp[0]) { st.spot = sp[0]; say(`your hand was here when you left ${H.NAMES[sp[0]]}, ${H.ago(sp[1][2] || m.last)}`, 4000) } else if (!sp) st.spot = null;
        cv.c.style.cursor = cellAt(e.clientX, e.clientY) || near(e.clientX, e.clientY, bell.x, bell.y - bell.r * .4, bell.r * 1.6) ? 'pointer' : 'default';
      });
      H.on(cv.c, 'pointerup', () => { if (st.drag) { st.drag = false; if (!st.dragged) st.om += (Math.random() < .5 ? -1 : 1) * 1.6; st.swung = performance.now() } });
      H.on(cv.c, 'click', e => {
        if (st.gone) return; const px = e.clientX, py = e.clientY;
        if (performance.now() - (st.swung || 0) < 250) return;   // that was the bulb
        if (st.book) return shut();
        if (st.up >= 0) return putBack();
        if (near(px, py, bell.x, bell.y - bell.r * .4, Math.max(30, bell.r * 1.7))) return ring();
        if (px > ledger.x - 8 && px < ledger.x + ledger.w + 30 && py > ledger.y - 10 && py < ledger.y + ledger.h + 14) return openBook();
        const c = cellAt(px, py); if (c) return lift(c);
        const sp = spotAt(px, py); if (sp) return say(`your hand was here when you left ${H.NAMES[sp[0]]}, ${H.ago(sp[1][2] || m.last)}`, 5000);
      });
      H.after(1600, () => say(things.length ? '' : 'nothing of yours has been handed in yet. give it time.', 7000));

      // ---- every frame: the bulb swings, and the whole room is whatever the bulb says it is ----
      H.loop((dt, now) => {
        st.t += dt;
        if (!st.drag) { st.om += (-9 * Math.sin(st.th) - .22 * st.om + Math.sin(now * .31) * .012) * dt; st.th += st.om * dt }
        st.flick += (1 - st.flick) * Math.min(1, dt * 3); if (Math.random() < dt * .08) st.flick = .55 + Math.random() * .3;   // it will not last the winter
        if (st.come) st.comeT += dt;
        const [bx, by] = bulbAt(), d = cv.dpr; x.setTransform(d, 0, 0, d, 0, 0);
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(A.canvas, 0, 0, W, Hh);
        // each pigeonhole's own shadow, thrown away from the bulb
        const zb = cw * 1.5; x.fillStyle = 'rgba(4,2,0,.36)';
        for (const c of cells) { const ox = H.clamp((c.x + cw / 2 - bx) / zb, -1.6, 1.6) * cw * .2, oy = H.clamp((c.y + ch / 2 - by) / zb * ch * .2, 0, ch * .4); x.fillRect(c.x, c.y, cw, oy); if (ox > 0) x.fillRect(c.x, c.y + oy, Math.min(cw, ox), ch - oy); else x.fillRect(c.x + cw + Math.max(-cw, ox), c.y + oy, Math.min(cw, -ox), ch - oy) }
        x.drawImage(B.canvas, 0, 0, W, Hh);
        // the tags, on their strings, never quite still
        for (const c of cells) if (c.it && c.i !== st.up && c.y + ch < ctrY) {
          const tx = c.x + cw / 2 + c.ox + c.px * .3, ty = c.y + ch - 5, a = Math.sin(st.t * 1.1 + c.ph) * .06 + st.om * .05 * Math.sin(c.ph) + st.th * .1;
          x.save(); x.translate(tx, ty); x.rotate(a); x.strokeStyle = 'rgba(200,180,140,.5)'; x.lineWidth = .7; x.beginPath(); x.moveTo(0, -6); x.lineTo(0, 7); x.stroke();
          x.fillStyle = c.it.never ? '#a9905f' : c.it.yours ? '#c8ab76' : '#b3986a'; x.beginPath(); x.moveTo(-4, 6); x.lineTo(4, 6); x.lineTo(7, 10); x.lineTo(7, 24); x.lineTo(-7, 24); x.lineTo(-7, 10); x.fill();
          x.fillStyle = 'rgba(40,26,14,.7)'; x.fillRect(-4.5, 13, 9, .8); x.fillRect(-4.5, 16, 7, .8); x.fillRect(-4.5, 19, 8, .8); x.restore();
        }
        // the clean places in the dust
        for (const [k, p] of spots) { x.fillStyle = `rgba(255,214,150,${st.spot === k ? .5 : .16})`; x.beginPath(); x.ellipse(p[0] * W, p[1] * Hh, 3, 4, .4, 0, 7); x.fill() }
        // light: everything is multiplied by its distance from the bulb
        const I = st.flick, rad = Math.hypot(W, Hh) * .78;
        x.globalCompositeOperation = 'multiply';
        let gr = x.createRadialGradient(bx, by, 6, bx, by + Hh * .12, rad); gr.addColorStop(0, '#fff4dc'); gr.addColorStop(.22, '#e0bf8c'); gr.addColorStop(.5, '#8a6840'); gr.addColorStop(.78, '#3c2a18'); gr.addColorStop(1, '#150e08'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh);
        if (I < .98) { x.fillStyle = `rgba(20,12,6,${1 - I})`; x.globalCompositeOperation = 'source-over'; x.fillRect(0, 0, W, Hh) }
        x.globalCompositeOperation = 'lighter';
        if (st.come) {   // a door has opened somewhere to the right, and someone is standing in its light
          const a = ss(1, 3.5, st.comeT) * (1 - ss(13.5, 15.5, st.comeT)), sw = Math.max(150, W * .42);
          const soft = (col, blur, f) => { x.save(); x.shadowColor = col; x.shadowBlur = blur * d; x.shadowOffsetX = 20000; x.translate(-20000 / d, 0); x.fillStyle = '#000'; x.beginPath(); f(); x.fill(); x.restore() };   // only the blurred shadow of the shape lands on the canvas
          soft(`rgba(255,186,104,${.42 * a})`, 34, () => { x.moveTo(W + 60, Hh * .2); x.lineTo(W - sw * .8, Hh * .34); x.lineTo(W - sw, Hh + 60); x.lineTo(W + 60, Hh + 60) });
          const fx = W + 60 - (ss(4, 9, st.comeT) - ss(11.5, 15, st.comeT)) * Math.min(170, sw * .66), fh = Hh * .5, fy = Hh * .36;
          x.globalCompositeOperation = 'source-over';
          soft(`rgba(6,3,1,${.85 * a})`, 12, () => { x.ellipse(fx, fy, fh * .07, fh * .085, 0, 0, 7); x.moveTo(fx - fh * .15, fy + fh * .13); x.quadraticCurveTo(fx, fy + fh * .04, fx + fh * .15, fy + fh * .13); x.lineTo(fx + fh * .19, Hh + 40); x.lineTo(fx - fh * .19, Hh + 40) });
          x.globalCompositeOperation = 'lighter';
        }
        // dust, wherever the light can find it
        for (const p of motes) {
          p.vx += (Math.sin(st.t * .3 + p.p) * 2 - p.vx) * dt * .5 + st.om * dt * 6; p.vy += (Math.cos(st.t * .23 + p.p * 2) * 1.5 + 1.2 - p.vy) * dt * .5; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > Hh) p.y = 0; if (p.x < 0) p.x += W; if (p.x > W) p.x -= W;
          const dd = Math.hypot(p.x - bx, p.y - by) / (Hh * .55), a = Math.max(0, 1 - dd) * I * (.5 + .5 * Math.sin(st.t * 1.3 + p.p * 9));
          if (a > .02) { x.fillStyle = `rgba(255,226,170,${a * .7})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill() }
        }
        // the cord and the bulb itself
        x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#0c0805'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(piv[0], piv[1]); x.lineTo(bx, by - 13); x.stroke();
        x.fillStyle = '#2a2016'; x.fillRect(bx - 4, by - 16, 8, 8);
        x.globalCompositeOperation = 'lighter';
        gr = x.createRadialGradient(bx, by, 1, bx, by, 150); gr.addColorStop(0, `rgba(255,214,150,${.55 * I})`); gr.addColorStop(.12, `rgba(255,180,100,${.2 * I})`); gr.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = gr; x.fillRect(bx - 150, by - 150, 300, 300);
        x.fillStyle = `rgba(255,${236 * I | 0},${190 * I | 0},${.6 + .4 * I})`; x.beginPath(); x.ellipse(bx, by, 7.5, 9.5, 0, 0, 7); x.fill();
        x.globalCompositeOperation = 'source-over';
        if (st.up >= 0 || st.book) { x.fillStyle = 'rgba(8,5,2,.62)'; x.fillRect(0, 0, W, Hh) }   // when you are holding something, the room steps back
        if (s) s.upd(I, st.om, st.th);
      });
    },
    sound(ac, bus) {
      // the building at night; the filament; a clock in the back office; the music box that used to be this whole room, now shut in one of the pigeonholes
      H.noise(H.filter('lowpass', 150, .4, H.gain(.09, bus)));
      const hiss = H.gain(.012, bus); H.noise(H.filter('highpass', 5000, 1, hiss));
      const hum = H.gain(.006, H.filter('bandpass', 240, 3, bus)); H.osc('sawtooth', 60, hum); H.osc('sawtooth', 120.4, hum);
      const far = H.gain(.5, H.filter('lowpass', 700, .5, bus));
      const NOTES = [0, 7, 12, 15, 14, 12, 7, 10, 3]; let ni = 0, tock = 0;
      H.every(1500, () => { tock ^= 1; H.thud(tock ? 1900 : 1500, .04, .12, far) });
      const box = () => { const n = 3 + Math.random() * 5 | 0; let w = 0; for (let i = 0; i < n; i++) { H.blip(523.3 * Math.pow(2, NOTES[ni++ % NOTES.length] / 12), 2.4, .05, 'sine', far, w); w += .42 + i * .16 + Math.random() * .05 } };   // it runs down a little more each time
      H.after(9000, box); H.every(31000, () => { if (Math.random() < .75) box() });
      H.every(11000, () => { const r = Math.random(); if (r < .25) { H.thud(90, .5, .22, far); H.after(260, () => H.thud(110, .4, .12, far)) } else if (r < .4) H.thud(700 + Math.random() * 600, .06, .05); else if (r < .47) [0, .5, 1.02].forEach(w => H.after(w * 1000, () => H.thud(140, .25, .1, far))) });   // pipes, a board, someone upstairs
      let lastSide = 0;
      s = {
        box: far,
        bell() { [[2093, .09, 2.6], [2093 * 2.76, .04, 1.4], [2093 * 5.4, .02, .7], [2093 * 1.002, .05, 2.6], [4186 * 2.02, .012, .5]].forEach(([f, v, d]) => H.blip(f, d, v)); H.thud(3000, .03, .2); H.blip(2093, 4, .03, 'sine', H.verb) },
        steps() {   // a door; feet on a hard floor, nearer; then they stop. then they go
          const t = ac.currentTime, g = H.gain(0, H.filter('bandpass', 500, 4, far)), o = H.osc('sawtooth', 70, g); g.gain.setTargetAtTime(.05, t + .8, .3); g.gain.setTargetAtTime(0, t + 2.2, .3); o.frequency.linearRampToValueAtTime(96, t + 2.6); o.stop(t + 4);
          [3.6, 4.4, 5.2, 5.95, 6.7, 7.4, 8.1].forEach((w, i) => H.after(w * 1000, () => { H.thud(95, .22, .12 + i * .07); H.thud(1100, .04, .02 + i * .012) }));
          [11.9, 12.7, 13.5, 14.3, 15.1].forEach((w, i) => H.after(w * 1000, () => { H.thud(95, .22, .5 - i * .09); H.thud(1100, .04, .06 - i * .01) }));
          H.after(15800, () => { H.thud(120, .5, .3); H.thud(60, .8, .25) });
        },
        upd(I, om, th) {
          const t = ac.currentTime; hum.gain.setTargetAtTime(.006 * I + (I < .9 ? .012 : 0), t, .03); hiss.gain.setTargetAtTime(.012 * I, t, .05);
          const side = Math.sign(th); if (side !== lastSide && Math.abs(om) > .25) { H.thud(2600 + Math.random() * 600, .05, Math.min(.08, Math.abs(om) * .03)); } lastSide = side;   // the flex ticks as it passes the middle
        }
      };
    }
  });
}
