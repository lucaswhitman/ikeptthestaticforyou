// The library: endless shelves of books no one wrote. Drag or scroll along the aisle. Open one.
// Gold words in the pages lead further down.
{
  let s = null;
  const N = ['mirror', 'salt', 'moth', 'ember', 'mother', 'tide', 'lantern', 'threshold', 'vessel', 'wound', 'orchard', 'ash', 'key', 'serpent', 'circle', 'veil', 'hour', 'mercury', 'stair', 'seed', 'bell', 'name', 'river', 'tooth', 'crown', 'wax', 'glass', 'garden', 'sea', 'snow'];
  const ADJ = ['hollow', 'burning', 'unspoken', 'patient', 'pale', 'sleeping', 'inverted', 'first', 'last', 'nameless', 'drowned', 'golden', 'quiet', 'unfinished'];
  const V = ['remember', 'burn', 'open', 'unmake', 'dream', 'carry', 'return', 'weep', 'name', 'swallow', 'forgive', 'bury'];
  const DOOR = { eye: 'oracle', orrery: 'orrery', sigil: 'sigil', fever: 'fever', well: 'well', choir: 'cathedral', machine: 'machine', moths: 'moths', garden: 'garden', sea: 'sea', snow: 'snow', mother: 'kitchen', stair: 'attic', name: 'witness', river: 'drive', hour: 'waiting', poem: 'jisei', train: 'platform', corridor: 'hotel', blanket: 'fort', aurora: 'aurora', wish: 'foodcourt', laundry: 'laundromat', stairwell: 'stairwell', jellyfish: 'aquarium', lighthouse: 'lighthouse', elevator: 'elevator', film: 'cinema', doll: 'dollhouse', waltz: 'ballroom', phone: 'payphone', starling: 'starlings', wheat: 'wheat', television: 'showroom' };
  const RARE = ['eye', 'orrery', 'sigil', 'fever', 'well', 'choir', 'machine', 'moths', 'mother'];
  const T = ['What is {a} in the {n} becomes {n} in the {n}.', 'The {n} does not {v}. It is {v}ed.', 'Seven {n}s, and none of them {a}.', 'Before the {n}, there was a {n} that dreamed it.', 'To {v} the {n} is to forget the {n}.', 'All {n}s return to the {n}, but not as {n}s.', 'Whoever reads this has already {v}ed.', 'The {n} is a door that opens only inward.', 'Ask the {n} what it {v}s, and it will show you a {a} {n}.', 'There are three {n}s: the {a}, the {a}, and the one you are holding.', 'Go down. The {n} is waiting where the {n} ends.', 'Do not {v} the {a} {n}. It remembers.', 'In the {a} hour, even the {n} will {v}.'];
  const sigilDraw = (cv, r) => {   // a mark that means nothing, drawn carefully
    const x = cv.getContext('2d'), w = cv.width; x.strokeStyle = '#6b4a22'; x.lineWidth = 2; x.lineCap = 'round';
    x.beginPath(); x.arc(w / 2, w / 2, w * .38, 0, 7); x.stroke();
    let px = w / 2, py = w / 2; x.beginPath(); x.moveTo(px, py);
    for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = w * (.1 + r() * .25); px = w / 2 + Math.cos(a) * d; py = w / 2 + Math.sin(a) * d; r() < .3 ? x.arc(px, py, w * .05, 0, 7) : x.lineTo(px, py) }
    x.stroke();
  };
  H.place('library', {
    title: 'the library', color: '#e6b43c', wet: .6,
    enter() {
      s = null;
      const m = H.mem, cv = H.canvas2d(), x = cv.x;
      let pos = m.libPos || 0, vel = 0, hover = -1, lastH = -1, open = null, drag = null, moved = 0;
      const book = H.el('div', 'display:none;background:rgba(0,0,0,.55);z-index:4;align-items:center;justify-content:center');
      const page = H.el('div', 'background:#efe3c8;color:#2a1e10;font:17px/1.7 Georgia,serif;width:min(560px,88vw);max-height:80vh;overflow:auto;padding:38px 46px;box-sizing:border-box;box-shadow:0 20px 80px #000;border-radius:2px;user-select:text;-webkit-user-select:text;touch-action:pan-y', book);
      const close = () => { book.style.display = 'none'; open = null; H.disarm(); H.thud(900, .25, .3) };
      book.onclick = e => { if (e.target === book) close() };
      // gold words warm when you lean over them, and burn bright when taken
      page.onpointerover = e => { const t = e.target; if (t.dataset?.go) { t.style.color = '#c48a12'; t.style.textShadow = '0 0 8px rgba(230,170,60,.55)'; H.blip(880 + Math.random() * 60, 1.2, .012) } };
      page.onpointerout = e => { const t = e.target; if (t.dataset?.go && !t.taken) { t.style.color = ''; t.style.textShadow = '' } };
      // the first touch makes a gold word glow and whisper, in the margin, where it goes; the second takes you there
      let lit = null; const unlit = () => { if (!lit) return; lit.taken = 0; lit.style.color = lit.style.textShadow = ''; lit.glow?.cancel(); lit.querySelector('i')?.remove(); lit = null };
      page.onclick = e => { const t = e.target.closest?.('[data-go]'), d = t?.dataset.go; if (!d) return unlit();
        if (H.arm(t)) { t.glow?.cancel(); t.style.color = '#e8a820'; t.style.textShadow = '0 0 18px rgba(255,190,60,.95)'; return H.after(300, () => H.go(d, true)) }   // a word that names its place goes exactly there: these doors never slip
        unlit(); lit = t; t.taken = 1; t.style.color = '#c48a12'; t.glow = t.animate([{ textShadow: '0 0 5px rgba(230,170,60,.45)' }, { textShadow: '0 0 15px rgba(255,180,60,.95)' }], { duration: 800, direction: 'alternate', iterations: Infinity });
        const n = t.appendChild(document.createElement('i')); n.textContent = H.NAMES[d] || d; n.style.cssText = 'position:absolute;left:50%;bottom:100%;transform:translateX(-50%);font:italic 12px Georgia;color:#b07a18;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity 1.2s';
        t.style.position = 'relative'; H.blip(660, 2.4, .02); H.blip(990, 2.4, .012, 'sine', H.bus, .15);
        H.after(9000, () => { if (lit === t && !(H._arm?.k === t && performance.now() - H._arm.t < 8900)) unlit() }) };
      const spine = i => { const r = H.rng(i * 7919 + 13); return { r, w: 18 + r() * 26, h: .55 + r() * .4, hue: H.pick([350, 15, 120, 210, 260, 35, 25, 0], r) + r() * 10, sat: 25 + r() * 35, lum: 12 + r() * 16, gold: r() < .5, bands: 2 + (r() * 4 | 0), label: r() < .55, labelHue: H.pick([0, 30, 120, 220], r) } };
      let woodBack = null, leather = null;
      const noiseCanvas = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), id = g.createImageData(128, 128); for (let j = 0; j < id.data.length; j += 4) { const v = Math.random() * 255; id.data[j] = id.data[j + 1] = id.data[j + 2] = v; id.data[j + 3] = 90 } g.putImageData(id, 0, 0); g.globalCompositeOperation = 'multiply'; return c };
      const grainCanvas = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#120a05'; g.fillRect(0, 0, 256, 512);
        for (let j = 0; j < 260; j++) { const gx = Math.random() * 256; g.strokeStyle = `rgba(${40 + Math.random() * 30},${22 + Math.random() * 14},${10},${.15 + Math.random() * .25})`; g.lineWidth = .5 + Math.random() * 2; g.beginPath(); g.moveTo(gx, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(gx + Math.sin(y * .02 + j) * 3, y); g.stroke() } return c };
      const motes = [...Array(90)].map(() => ({ x: Math.random(), y: Math.random(), v: .004 + Math.random() * .01, p: Math.random() * 6, b: Math.random() }));
      const openBook = i => {
        const r = H.rng(i * 104729 + 7), aisle = Math.floor(i / 40) + 1, shelf = (i % 40 >> 3) + 1;
        const fill = t => t.replace(/\{(\w)\}/g, (_, k) => k === 'a' ? H.pick(ADJ, r) : k === 'v' ? H.pick(V, r) : r() < .14 ? H.pick(RARE, r) : H.pick(N, r));
        const title = fill(H.pick(['The {a} {n}', 'On the {n}', 'A Treatise on {a} {n}s', 'What the {n} Said', 'The Book of {n}'], r));
        let body;
        if (r() < .08) body = '<p style="text-align:center;margin:80px 0;font-style:italic;color:#8a7a60">this book has not been written yet.</p>';
        else if (r() < .1 && m.lost.length) body = '<p><i>a book about you.</i></p>' + m.lost.slice(-9).map((l, j) => `<p><b>${j + 1}.</b> ${l.t.replace(/[<>&]/g, '')}</p>`).join('');
        else body = [...Array(4 + (r() * 6 | 0))].map(() => '<p>' + fill(H.pick(T, r)) + '</p>').join('');
        body = body.replace(/\b(eye|orrery|sigil|fever|well|choir|machine|moths|garden|sea|snow|mother|stair|name|river|hour|poem|train|corridor|blanket|aurora|wish|laundry|stairwell|jellyfish|lighthouse|elevator|film|doll|waltz|phone|starling|wheat|television)s?\b/g, (w, k) => DOOR[k] && (RARE.includes(k) || r() < .3) ? `<span data-go="${DOOR[k]}" style="color:#9a6a10;border-bottom:1px solid #c9a050;cursor:pointer;transition:color .4s,text-shadow .4s">${w}</span>` : w);
        page.innerHTML = `<div style="font:11px monospace;color:#8a7a60;letter-spacing:.1em">AISLE ${aisle.toLocaleString()} \u00b7 SHELF ${shelf}</div><h2 style="font-weight:normal;font-style:italic;margin:.6em 0 1em">${title}</h2><canvas width="90" height="90" style="display:block;margin:0 auto 18px;opacity:.8"></canvas>${body}`;
        sigilDraw(page.querySelector('canvas'), r);
        book.style.display = 'flex'; open = i; page.scrollTop = 0; H.thud(700, .4, .4);
      };
      H.on(stage, 'pointerdown', e => { if (open == null) { drag = e.clientX; moved = 0 } });
      H.on(window, 'pointermove', e => { if (drag != null) { const d = e.clientX - drag; vel = -d * 2; pos -= d; moved += Math.abs(d); drag = e.clientX } });
      H.on(window, 'pointerup', () => { if (drag != null && moved < 6 && hover >= 0) openBook(hover); drag = null });
      H.on(window, 'wheel', e => { if (open == null) vel += (e.deltaY + e.deltaX) * 2 }, { passive: true });
      H.on(window, 'keydown', e => { if (e.key === 'Escape' && open != null) close() });
      const layout = []; // visible spines this frame
      H.loop((dt, now) => {
        if (drag == null) { pos += vel * dt; vel *= Math.pow(.15, dt) }
        m.libPos = pos;
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        // the back of the case: dark wood, vertical grain
        x.fillStyle = woodBack || (woodBack = x.createPattern(grainCanvas(), 'repeat')); x.fillRect(0, 0, W, Hh);
        layout.length = 0; hover = -1;
        const shelves = 4, sh = Hh / (shelves + .6);
        for (let k = 0; k < shelves; k++) {
          const base = sh * (k + 1) + sh * .3, off = pos * (1 + k * .07);
          const sg = x.createLinearGradient(0, base - sh * .98, 0, base - sh * .7); sg.addColorStop(0, 'rgba(0,0,0,.75)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
          x.fillStyle = sg; x.fillRect(0, base - sh * .98, W, sh * .3);   // shadow under the shelf above
          let i = Math.floor(off / 30) * 1 - 2, px = (i * 30 - off) * d;
          for (; px < W + 40 * d; i++, px += 30 * d) {
            const b = spine(i * shelves + k), bw = b.w * d, bh = sh * b.h, bx = px + (30 * d - bw) / 2;
            const over = P.x * d > bx && P.x * d < bx + bw && P.y * d > base - bh && P.y * d < base && open == null;
            if (over) hover = i * shelves + k;
            const lift = over ? 8 * d : 0, top = base - bh - lift, L = b.lum + (over ? 6 : 0);
            const sp = x.createLinearGradient(bx, 0, bx + bw, 0);   // a rounded spine
            sp.addColorStop(0, `hsl(${b.hue},${b.sat}%,${L * .35}%)`); sp.addColorStop(.22, `hsl(${b.hue},${b.sat}%,${L * 1.25}%)`);
            sp.addColorStop(.5, `hsl(${b.hue},${b.sat}%,${L}%)`); sp.addColorStop(1, `hsl(${b.hue},${b.sat}%,${L * .3}%)`);
            x.fillStyle = sp; x.beginPath(); x.roundRect(bx, top, bw, bh, [2 * d, 2 * d, 0, 0]); x.fill();
            x.globalAlpha = .13; x.fillStyle = leather || (leather = x.createPattern(noiseCanvas(), 'repeat')); x.fillRect(bx, top, bw, bh); x.globalAlpha = 1;
            const bands = b.bands, gold = b.gold ? 'rgba(222,180,92,' : 'rgba(0,0,0,';
            for (let j = 0; j < bands; j++) {   // raised bands across the spine
              const by = top + bh * (.12 + j * (.76 / Math.max(1, bands - 1)));
              x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(bx, by + 2 * d, bw, 1.5 * d);
              x.fillStyle = `hsla(${b.hue},${b.sat}%,${L * 1.6}%,.6)`; x.fillRect(bx + bw * .15, by, bw * .5, 1.5 * d);
              if (b.gold) { x.fillStyle = gold + '.55)'; x.fillRect(bx + 2 * d, by - 1.5 * d, bw - 4 * d, .8 * d); x.fillRect(bx + 2 * d, by + 4 * d, bw - 4 * d, .8 * d) }
            }
            if (b.label) {   // a title label, with gilt scratches for letters
              const ly = top + bh * .26, lh = Math.min(bh * .22, 46 * d);
              x.fillStyle = `hsl(${b.labelHue},40%,${b.lum * .7}%)`; x.fillRect(bx + 3 * d, ly, bw - 6 * d, lh);
              x.strokeStyle = 'rgba(225,185,100,.7)'; x.lineWidth = .8 * d; x.strokeRect(bx + 4 * d, ly + 1 * d, bw - 8 * d, lh - 2 * d);
              x.fillStyle = 'rgba(232,195,110,.75)'; const r2 = H.rng(i * 31 + k);
              for (let q = 0; q < 3; q++) { const ty = ly + lh * (.3 + q * .22); let tx = bx + 6 * d; while (tx < bx + bw - 7 * d) { const w2 = (1 + r2() * 3) * d; x.fillRect(tx, ty, w2, 1.2 * d); tx += w2 + d * (r2() < .25 ? 2.5 : .8) } }
            }
            x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(bx + bw - 1.5 * d, top, 1.5 * d, bh);
          }
          const pl = x.createLinearGradient(0, base, 0, base + 12 * d); pl.addColorStop(0, '#5a3b20'); pl.addColorStop(.25, '#3a2412'); pl.addColorStop(1, '#140a04');
          x.fillStyle = pl; x.fillRect(0, base, W, 12 * d); x.fillStyle = 'rgba(255,210,150,.18)'; x.fillRect(0, base, W, 1 * d);
          x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, base + 12 * d, W, 4 * d);
        }
        // candlelight that follows you, and flickers
        const fl = .85 + Math.random() * .1 + Math.sin(now * 7) * .03;
        const g = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, Math.max(W, Hh) * .6 * fl);
        g.addColorStop(0, 'rgba(255,190,110,.16)'); g.addColorStop(.3, 'rgba(60,30,10,.22)'); g.addColorStop(1, 'rgba(0,0,0,.9)');
        x.fillStyle = g; x.fillRect(0, 0, W, Hh);
        for (const m2 of motes) { m2.y -= m2.v * dt; m2.x += Math.sin(now * .5 + m2.p) * 4 * dt; if (m2.y < -.02) m2.y = 1.02;
          const mx = m2.x * W, my = m2.y * Hh, dl = Math.hypot(mx - P.x * d, my - P.y * d) / (Math.max(W, Hh) * .35);
          if (dl < 1) { x.fillStyle = `rgba(255,220,170,${(1 - dl) * .5 * m2.b})`; x.fillRect(mx, my, 1.5 * d, 1.5 * d) } }
        if (hover !== lastH) { if (hover >= 0 && Math.abs(vel) < 200) H.thud(2600, .05, .03); lastH = hover }   // a spine whispers against its neighbours
        if (!H.touch) stage.style.cursor = open != null ? '' : drag != null && moved > 6 ? 'grabbing' : hover >= 0 ? 'pointer' : 'grab';
        x.font = `${10 * d}px monospace`; x.fillStyle = 'rgba(200,160,90,.35)';
        x.fillText('AISLE ' + (Math.floor(pos / 1200) + 1).toLocaleString(), 14 * d, Hh - 14 * d);
      });
      H.track(() => { H.save(); stage.style.cursor = '' });
    },
    sound(ac, bus) {
      const lp = H.filter('lowpass', 500, .7, bus); H.lfo(.04, 160, lp.frequency);
      [65.4, 98, 130.8, 196].forEach((f, i) => { const g = H.gain(.012, lp); H.osc(i % 2 ? 'triangle' : 'sawtooth', f, g); H.lfo(.02 + i * .013, .005, g.gain) });
      const cr = H.gain(0, bus); H.noise(H.filter('bandpass', 2500, 1, cr));
      H.every(90, () => cr.gain.setTargetAtTime(Math.random() < .2 ? .05 : 0, H.ac.currentTime, .005));
      // the long clock at the end of the aisle
      let k = 0; H.every(1150, () => H.thud((k = !k) ? 1500 : 1150, .05, .06));
      const far = H.filter('lowpass', 800, .7, bus);
      // a page turned somewhere; a book put back
      H.sometimes(6000, 20000, () => Math.random() < .7 ? H.hush(3200, 1.5, .04, .12, .5) : H.thud(260, .25, .25, far));
      // footsteps in another aisle, never this one
      H.sometimes(15000, 45000, () => { const n = 5 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) H.thud(300 + Math.random() * 50, .12, .2 * (.4 + Math.sin(i / n * Math.PI) * .6), far, i * .72 + Math.random() * .06) });
      s = {};
    }
  });
}
