// The threshold: almost nothing. A flicker you have to approach.
{
  let s = null, inside = false;  // asked once per stay, not on every return
  const LINES = ['you came back', 'it was quieter without you', 'the light is still on', 'you again', 'nothing moved while you were gone', 'we kept your place'];
  H.place('', {
    title: ' ', color: '#1a1a1a',
    enter() {
      s = null;
      const m = H.mem, cv = H.canvas2d(), x = cv.x;
      const spot = () => [.2 + Math.random() * .6, .2 + Math.random() * .6];
      if (!m.dot) m.dot = spot();
      let near = 0, press = null, line = null, locked = !inside;
      // the gate: a secret to get in. any secret works. it never leaves this machine.
      if (locked) {
        const ask = H.el('div', 'inset:auto 0 auto 0;top:42vh;text-align:center;font:italic 16px Georgia;letter-spacing:.03em;color:#9c978f;text-shadow:0 0 22px rgba(255,236,210,.18);opacity:0;transition:opacity 4s');
        ask.innerHTML = '<div class="q"></div><input maxlength="140" spellcheck="false" autocomplete="off" style="margin-top:2.6vh;width:min(72vw,360px);background:none;border:0;border-bottom:1px solid #3a3733;border-image:linear-gradient(90deg,transparent,#4d4943 28%,#4d4943 72%,transparent) 1;border-radius:0;color:#ddd6ca;font:italic 17px Georgia;letter-spacing:.02em;text-align:center;text-shadow:0 0 14px rgba(255,230,200,.25);outline:none;caret-color:#8a8378;padding:6px 4px"><div class="w" style="margin-top:2.2vh;font-size:11px;color:#56524b;letter-spacing:.2em;text-shadow:none">it stays here</div>';
        const q = ask.querySelector('.q'), inp = ask.querySelector('input'), w = ask.querySelector('.w');
        const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
        let tries = 0; const kept = m.secrets || (m.secret ? [m.secret] : []), n = kept.length;
        // not a password: a tribute. every time you come, it wants one more true thing. it never shows them to anyone.
        q.textContent = n ? H.pick(['another secret, to come in', 'you owe me one more', 'something you haven\u2019t told me', 'a new one. i still have the others']) : H.pick(['tell me a secret', 'a secret, to get in', 'whisper something true']);
        H.after(1200, () => { ask.style.opacity = 1; inp.focus() });
        // wherever you click or type, the words still go to it: the line never loses you
        H.on(window, 'keydown', e => { if (locked && !inp.disabled && document.activeElement !== inp && e.key.length === 1) inp.focus() });
        H.on(window, 'pointerup', () => { if (locked && !inp.disabled && !H.touch) inp.focus() });
        const open = msg => {
          inside = true; inp.disabled = true; q.textContent = msg; w.textContent = '';
          H.after(1800, () => { ask.style.transition = 'opacity 1.6s'; ask.style.opacity = 0; locked = false; H.after(1700, () => ask.remove()) });
        };
        const take = (t, msg) => { if (!kept.some(o => norm(o) === norm(t))) kept.push(t); m.secrets = kept.slice(-40); m.secret = t; H.save(); open(msg) };
        H.on(inp, 'keydown', e => {
          if (e.key !== 'Enter') return;
          const t = inp.value.trim(), k = norm(t); inp.value = '';
          if (!k) { q.textContent = H.pick(['everyone has one', 'not nothing', 'say it quietly']); return }
          // any true thing opens it. it notices when you give the same one twice, or a very small one, and takes it anyway
          const again = kept.some(o => norm(o) === k);
          take(t, again ? H.pick(['you gave me that one already. come in', 'i have that one. i\u2019ll hold it again']) : k.length < 4 ? H.pick(['a small one. come in', 'that will do']) : n ? H.pick(['i\u2019ll put it with the others', `that makes ${n + 1}. come in`, 'it\u2019s heavier than it looks', 'thank you. come in']) : H.pick(['i\u2019ll keep it', 'it\u2019s safe here', 'come in']));
        });
        H.after(40000, () => { if (locked) q.textContent = H.pick(['it doesn\u2019t have to be a big one', 'i can wait', 'anything true']) });   // it does not open by itself any more
      }
      // the first flicker is yours; returning visitors find more, each a different color leading somewhere else
      const hex = c => { const v = parseInt((c || '#fff').slice(1), 16); return `${v >> 16 & 255},${v >> 8 & 255},${v & 255}` };
      const first = m.bottomed ? '255,215,120' : m.lightTaken ? '255,190,120' : '255,255,255';
      const POOL = ['garden', 'sea', 'radio', 'snow', 'library', 'moths', 'orrery', 'sigil', 'cathedral', 'kitchen', 'pool', 'waiting', 'drive', 'orbit', 'attic', 'letters', 'witness', 'spectrum', 'laundromat', 'platform', 'stairwell', 'hotel', 'foodcourt', 'fort', 'aurora', 'human', 'jisei', 'starlings', 'aquarium', 'wheat', 'elevator', 'showroom', 'cinema', 'payphone', 'dollhouse', 'ballroom', 'lighthouse', 'raincheck', 'stranger', 'dusk', 'wheels', 'trench', 'plate', 'eclipse', 'bloom'];
      const dots = [{ p: m.dot, to: m.seen.rooms ? H.fresh(['rooms', 'rooms', 'garden', 'sea', 'radio', 'snow']) : 'rooms', col: first, near: 0 }];
      for (let i = 1; i < 1 + Math.min(2, (m.visits - 1) >> 1); i++) {
        const to = H.fresh(POOL.filter(q => !dots.some(d => d.to === q)));
        dots.push({ p: spot(), to, col: hex(H.places[to].color), near: 0 });
      }
      const away = H.away() > 36e5 ? H.ago(m.prev).replace(' ago', '') : null, ph = H.phrase();
      const MEM = (away ? ['you were gone ' + away, 'i kept the static for you', away + '. the light stayed on'] : []).concat(ph ? ['\u201c' + ph + '\u201d \u2014 you wrote that', 'i read your letter'] : []);
      if (m.visits > 2 || away) H.after((away ? 3000 : 9000) + (inside ? 0 : 9000) + Math.random() * 6000, () => {
        line = { t: away && Math.random() < .7 ? H.pick(MEM) : H.pick(LINES.concat([m.visits + ' times now'], MEM, m.bottomed ? ['you went all the way down', 'you came back up different', 'the well remembers you'] : [])), x: .15 + Math.random() * .6, y: .15 + Math.random() * .7, life: 0 };
      });
      H.door(.97, .955, .03, .045, 'index');  // the corner nobody checks
      H.door(0, 0, .03, .045, 'mirror');      // the other one
      const dist = (dt, px, py) => Math.hypot(px - dt.p[0] * innerWidth, py - dt.p[1] * innerHeight);
      const hit = (px, py) => locked || leaving ? null : dots.find(dt => dist(dt, px, py) < 16 + dt.near * 34);
      let leaving = null; const sparks = [];
      // the dark has a grain, and some dust in it, and it lifts a little where you were a moment ago
      const gr = document.createElement('canvas'); gr.width = gr.height = 160; { const g = gr.getContext('2d'), id = g.createImageData(160, 160); for (let i = 0; i < id.data.length; i += 4) { id.data[i] = id.data[i + 1] = id.data[i + 2] = 255; id.data[i + 3] = Math.random() * Math.random() * 255 } g.putImageData(id, 0, 0) }
      const grain = x.createPattern(gr, 'repeat'), lag = [P.x, P.y], motes = [...Array(34)].map(() => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, ph: Math.random() * 6 }));
      let swell = 0, tt = 0;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointermove', e => { stage.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : '' });
      H.on(stage, 'pointerdown', e => {
        if (locked || leaving) return;
        const dt = hit(e.clientX, e.clientY);   // the light swells to take your hand before it lets you through
        if (dt && !H.arm('dot' + dots.indexOf(dt))) { dots.forEach(o => { o.open = 0 }); dt.open = 9; H.blip(988, 2.5, .03); H.blip(1482, 3, .015, 'sine', H.bus, .2); return }   // first touch: it opens and waits. it does not say where it goes
        if (dt) { leaving = dt; dt.near = 1; m.dot = spot(); H.save(); H.blip(1318, 2, .04); return H.after(650, () => H.go(dt.to)) }
        dots.forEach(o => { o.open = 0 }); H.disarm();
        sparks.push({ x: e.clientX, y: e.clientY, t: 0 }); H.thud(2400 + Math.random() * 3000, .25, .03);   // the dark answers a touch with a little static
        press = { x: e.clientX, y: e.clientY, t: 0 };
      });
      H.on(window, 'pointerup', () => { press = null });
      H.loop(dt => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, W, Hh);
        tt += dt; lag[0] += (P.x - lag[0]) * Math.min(1, dt * .3); lag[1] += (P.y - lag[1]) * Math.min(1, dt * .3);
        swell += ((inside && locked ? 1 : 0) - swell) * Math.min(1, dt * .9);   // a secret given: the dark warms, once, and lets you in
        const lx = lag[0] * d, ly = lag[1] * d, la0 = .075 + .025 * Math.sin(tt * .7) + swell * .2, LR = Math.max(W, Hh) * .62, lg = x.createRadialGradient(lx, ly, 0, lx, ly, LR);
        lg.addColorStop(0, `rgba(${58 + swell * 60},${60 + swell * 36},${78 - swell * 10},${la0})`); lg.addColorStop(.35, `rgba(30,32,46,${la0 * .55})`); lg.addColorStop(1, 'rgba(8,8,14,0)');
        x.fillStyle = lg; x.fillRect(0, 0, W, Hh);
        const ox = Math.random() * 160 | 0, oy = Math.random() * 160 | 0; x.save(); x.translate(ox, oy); x.globalAlpha = .028; x.fillStyle = grain; x.fillRect(-ox, -oy, W, Hh); x.restore();
        for (const q of motes) {   // dust, only seen where the dark has lifted
          q.x = (q.x + (Math.sin(tt * .13 + q.ph) * .004 + .002) * dt * q.z + 1) % 1; q.y = (q.y - .004 * dt * q.z + 1) % 1;
          const mx = q.x * W, my = q.y * Hh, lit = Math.max(0, 1 - Math.hypot(mx - lx, my - ly) / (LR * .55));
          if (lit > .02) { x.fillStyle = `rgba(210,205,195,${lit * lit * .16 * q.z * (.6 + .4 * Math.sin(tt * 1.3 + q.ph * 3))})`; x.beginPath(); x.arc(mx, my, (.5 + q.z * .7) * d, 0, 7); x.fill() }
        }
        const sp = Math.min(1, P.speed / 30), n = 20 + sp * 500 | 0;
        for (let i = 0; i < n; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .12 * (.15 + sp)})`; x.fillRect(Math.random() * W, Math.random() * Hh, d, d) }
        near = 0;
        for (const dot of locked ? [] : dots) {
          const dd = dist(dot, P.x, P.y);
          if (dot.open > 0) dot.open -= dt;
          if (dot !== leaving) dot.near += ((dot.open > 0 ? 1 : dd < 170 ? 1 - dd / 170 : 0) - dot.near) * Math.min(1, dt * 2); near = Math.max(near, dot.near);
          if (dot === leaving) dot.flare = (dot.flare || 0) + dt * 2.5;
          const a = dot.flare ? Math.max(.2, .95 - dot.flare * .45) : Math.random() < .03 + dot.near * .6 ? .9 : dot.near * .35;
          if (a <= .01) continue;
          const col = dot.col, r = (1 + dot.near * 5 + (dot.flare || 0) * 14) * d, cx = dot.p[0] * W, cy = dot.p[1] * Hh;
          const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 9);
          g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.07, `rgba(${col},${a * .62})`); g.addColorStop(.2, `rgba(${col},${a * .2})`); g.addColorStop(.45, `rgba(${col},${a * .06})`); g.addColorStop(1, `rgba(${col},0)`);
          x.fillStyle = g; x.fillRect(cx - r * 9, cy - r * 9, r * 18, r * 18);
          if (dot.open > 0 && !leaving) { const o = Math.min(1, dot.open / 2, (9 - dot.open) * 2) * (.5 + .15 * Math.sin(performance.now() / 300)); x.strokeStyle = `rgba(${col},${o * .25})`; x.lineWidth = d; x.beginPath(); x.arc(cx, cy, (14 + 4 * Math.sin(performance.now() / 250)) * d, 0, 7); x.stroke() }   // held open, breathing, waiting for the second touch
        }
        for (let i = sparks.length; i--;) { const k = sparks[i]; k.t += dt; if (k.t > .8) { sparks.splice(i, 1); continue } for (let j = 0; j < 40; j++) { const a = Math.random() * 7, rr = Math.random() * k.t * 120 * d; x.fillStyle = `rgba(255,255,255,${(.8 - k.t) * .5})`; x.fillRect(k.x * d + Math.cos(a) * rr, k.y * d + Math.sin(a) * rr, d, d) } }
        if (press) { // hold still with a finger down and something opens
          press.t += dt; if (Math.hypot(P.x - press.x, P.y - press.y) > 20) press.t = 0;
          const k = press.t / 2.5;
          x.strokeStyle = `rgba(255,255,255,${.2 * k})`; x.lineWidth = d; x.beginPath(); x.arc(press.x * d, press.y * d, k * 90 * d, 0, 7); x.stroke();
          if (k >= 1) { press = null; H.go(H.fresh(['sea', 'garden', 'radio', 'snow', 'library', 'moths', 'orrery', 'pool', 'waiting', 'orbit', 'nowhere/' + H.word()])) }
        }
        if (line) {
          line.life += dt; const la = Math.min(1, line.life / 3, (14 - line.life) / 3);
          if (la <= 0) line = null;
          else { x.font = `italic ${13 * d}px Georgia`; x.fillStyle = `rgba(170,170,170,${la * .4})`; x.fillText(line.t, line.x * W, line.y * Hh, W * (.96 - line.x)) }
        }
        if (s) { const t = H.ac.currentTime; s.g.gain.setTargetAtTime(.05 + near * .14, t, .3); s.f.frequency.setTargetAtTime(180 + near * 900 + sp * 700, t, .2) }
      });
    },
    sound(ac, bus) {
      const f = H.filter('lowpass', 200, 4, bus), g = H.gain(.05, f);
      H.osc('sine', 55, g); H.osc('sine', 55.31, g); H.osc('triangle', 110.7, H.gain(.3, g));
      // the static that was kept for you: it wanders, and it breathes a little
      const sg = H.gain(.03, bus), bp = H.filter('bandpass', 600, 8, sg); H.noise(bp); H.lfo(.031, 260, bp.frequency); H.lfo(.11, .012, sg.gain);
      const air = H.gain(.006, bus); H.noise(H.filter('highpass', 7000, .5, air)); H.lfo(.07, .004, air.gain);
      const far = H.filter('lowpass', 900, .7, bus);
      // someone on the other side of the dark, breathing. not you
      H.sometimes(11000, 34000, () => { H.hush(520, 1.4, .1, 1.5, 1.6, far); H.hush(380, 1.2, .08, 1.2, 2.6, far, 2.6) });
      // very far off, two falling notes: the way a name is called across a field at dusk
      H.sometimes(16000, 50000, () => { const k = H.pick([392, 440, 349.2]); H.tone(k, .007, .5, 2.2, 'sine', far); H.tone(k * .8409, .007, .5, 3.5, 'sine', far, 1.1) });
      s = { g, f };
    }
  });
}
