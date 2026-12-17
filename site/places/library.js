// The library: endless shelves of books no one wrote. Drag or scroll along the aisle. Open one.
// Gold words in the pages lead further down.
{
  let s = null;
  const N = ['mirror', 'salt', 'moth', 'ember', 'mother', 'tide', 'lantern', 'threshold', 'vessel', 'wound', 'orchard', 'ash', 'key', 'serpent', 'circle', 'veil', 'hour', 'mercury', 'stair', 'seed', 'bell', 'name', 'river', 'tooth', 'crown', 'wax', 'glass', 'garden', 'sea', 'snow'];
  const ADJ = ['hollow', 'burning', 'unspoken', 'patient', 'pale', 'sleeping', 'inverted', 'first', 'last', 'nameless', 'drowned', 'golden', 'quiet', 'unfinished'];
  const V = ['remember', 'burn', 'open', 'unmake', 'dream', 'carry', 'return', 'weep', 'name', 'swallow', 'forgive', 'bury'];
  const DOOR = { eye: 'oracle', orrery: 'orrery', sigil: 'sigil', fever: 'fever', well: 'well', choir: 'cathedral', machine: 'machine', moths: 'moths', garden: 'garden', sea: 'sea', snow: 'snow', mother: 'kitchen', stair: 'attic', name: 'witness', river: 'drive', hour: 'waiting' };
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
      let pos = m.libPos || 0, vel = 0, hover = -1, open = null, drag = null, moved = 0;
      const book = H.el('div', 'display:none;background:rgba(0,0,0,.55);z-index:4;align-items:center;justify-content:center');
      const page = H.el('div', 'background:#efe3c8;color:#2a1e10;font:17px/1.7 Georgia,serif;width:min(560px,88vw);max-height:80vh;overflow:auto;padding:38px 46px;box-sizing:border-box;box-shadow:0 20px 80px #000;border-radius:2px;user-select:text;-webkit-user-select:text;touch-action:pan-y', book);
      const close = () => { book.style.display = 'none'; open = null; H.thud(900, .25, .3) };
      book.onclick = e => { if (e.target === book) close() };
      page.onclick = e => { const d = e.target.dataset?.go; if (d) H.go(d) };
      const spine = i => { const r = H.rng(i * 7919 + 13); return { r, w: 18 + r() * 26, h: .55 + r() * .4, hue: H.pick([350, 15, 120, 210, 260, 35], r), lum: 12 + r() * 16, gold: r() < .5 } };
      const openBook = i => {
        const r = H.rng(i * 104729 + 7), aisle = Math.floor(i / 40) + 1, shelf = (i % 40 >> 3) + 1;
        const fill = t => t.replace(/\{(\w)\}/g, (_, k) => k === 'a' ? H.pick(ADJ, r) : k === 'v' ? H.pick(V, r) : r() < .14 ? H.pick(RARE, r) : H.pick(N, r));
        const title = fill(H.pick(['The {a} {n}', 'On the {n}', 'A Treatise on {a} {n}s', 'What the {n} Said', 'The Book of {n}'], r));
        let body;
        if (r() < .08) body = '<p style="text-align:center;margin:80px 0;font-style:italic;color:#8a7a60">this book has not been written yet.</p>';
        else if (r() < .1 && m.lost.length) body = '<p><i>a book about you.</i></p>' + m.lost.slice(-9).map((l, j) => `<p><b>${j + 1}.</b> ${l.t.replace(/[<>&]/g, '')}</p>`).join('');
        else body = [...Array(4 + (r() * 6 | 0))].map(() => '<p>' + fill(H.pick(T, r)) + '</p>').join('');
        body = body.replace(/\b(eye|orrery|sigil|fever|well|choir|machine|moths|garden|sea|snow|mother|stair|name|river|hour)s?\b/g, (w, k) => DOOR[k] && (RARE.includes(k) || r() < .3) ? `<span data-go="${DOOR[k]}" style="color:#9a6a10;border-bottom:1px solid #c9a050;cursor:default">${w}</span>` : w);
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
        x.fillStyle = '#0b0705'; x.fillRect(0, 0, W, Hh);
        layout.length = 0; hover = -1;
        const shelves = 4, sh = Hh / (shelves + .6);
        for (let k = 0; k < shelves; k++) {
          const base = sh * (k + 1) + sh * .3, off = pos * (1 + k * .07);
          let i = Math.floor(off / 30) * 1 - 2, px = (i * 30 - off) * d;
          // fixed slot width keeps books stable as you move
          for (; px < W + 40 * d; i++, px += 30 * d) {
            const b = spine(i * shelves + k), bw = b.w * d, bh = sh * b.h, bx = px + (30 * d - bw) / 2;
            const over = P.x * d > bx && P.x * d < bx + bw && P.y * d > base - bh && P.y * d < base && open == null;
            if (over) hover = i * shelves + k;
            const lift = over ? 8 * d : 0;
            x.fillStyle = `hsl(${b.hue},35%,${b.lum + (over ? 8 : 0)}%)`; x.fillRect(bx, base - bh - lift, bw, bh);
            x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(bx + bw - 3 * d, base - bh - lift, 3 * d, bh);
            if (b.gold) { x.fillStyle = 'rgba(214,170,80,.55)'; x.fillRect(bx + 3 * d, base - bh * .8 - lift, bw - 6 * d, 2 * d); x.fillRect(bx + 3 * d, base - bh * .3 - lift, bw - 6 * d, 2 * d) }
          }
          x.fillStyle = '#2a1a0e'; x.fillRect(0, base, W, 8 * d); x.fillStyle = '#000'; x.fillRect(0, base + 8 * d, W, 3 * d);
        }
        // candlelight that follows you, and flickers
        const fl = .85 + Math.random() * .1 + Math.sin(now * 7) * .03;
        const g = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, Math.max(W, Hh) * .6 * fl);
        g.addColorStop(0, 'rgba(255,190,110,.18)'); g.addColorStop(.35, 'rgba(60,30,10,.25)'); g.addColorStop(1, 'rgba(0,0,0,.92)');
        x.fillStyle = g; x.fillRect(0, 0, W, Hh);
        x.font = `${10 * d}px monospace`; x.fillStyle = 'rgba(200,160,90,.35)';
        x.fillText('AISLE ' + (Math.floor(pos / 1200) + 1).toLocaleString(), 14 * d, Hh - 14 * d);
      });
      H.track(() => H.save());
    },
    sound(ac, bus) {
      [65.4, 98, 130.8, 196].forEach((f, i) => H.osc(i % 2 ? 'triangle' : 'sawtooth', f, H.filter('lowpass', 500, .7, H.gain(.012, bus))));
      const cr = H.gain(0, bus); H.noise(H.filter('bandpass', 2500, 1, cr));
      H.every(90, () => cr.gain.setTargetAtTime(Math.random() < .2 ? .05 : 0, H.ac.currentTime, .005));
      s = {};
    }
  });
}
