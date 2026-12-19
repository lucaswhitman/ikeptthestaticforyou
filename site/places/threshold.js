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
        const ask = H.el('div', 'inset:auto 0 auto 0;top:44vh;text-align:center;font:italic 15px Georgia;color:#888;opacity:0;transition:opacity 4s');
        ask.innerHTML = '<div class="q"></div><input maxlength="140" spellcheck="false" autocomplete="off" style="margin-top:2.2vh;width:min(70vw,360px);background:none;border:0;border-bottom:1px solid #333;color:#ccc;font:italic 17px Georgia;text-align:center;outline:none;caret-color:#777;padding:4px"><div class="w" style="margin-top:2vh;font-size:11px;color:#444;letter-spacing:.1em">it stays here</div>';
        const q = ask.querySelector('.q'), inp = ask.querySelector('input'), w = ask.querySelector('.w');
        const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
        let tries = 0;
        q.textContent = m.secret ? H.pick(['what was the secret?', 'say the secret again', 'you told me something once']) : H.pick(['tell me a secret', 'a secret, to get in', 'whisper something true']);
        H.after(1200, () => { ask.style.opacity = 1; inp.focus() });
        const open = msg => {
          inside = true; inp.disabled = true; q.textContent = msg; w.textContent = '';
          H.after(2600, () => { ask.style.opacity = 0; locked = false; H.after(4000, () => ask.remove()) });
        };
        H.on(inp, 'keydown', e => {
          if (e.key !== 'Enter') return;
          const t = inp.value.trim(); inp.value = '';
          if (!t) { q.textContent = H.pick(['everyone has one', 'not nothing', 'say it quietly']); return }
          if (!m.secret) { m.secret = t; H.save(); return open(H.pick(['i\u2019ll keep it', 'it\u2019s safe here', 'come in'])) }
          if (norm(t) === norm(m.secret)) return open(H.pick(['you remembered', 'yes. come in', 'i never forgot it either']));
          tries++;
          if (tries < 3) { q.textContent = H.pick(['that\u2019s not what you told me', 'no. try again', 'you said something else']); return }
          // madness, gently: the house can't hold a door shut against you
          m.secret = t; H.save(); open(H.pick(['come in anyway', 'i\u2019ll believe this one', 'that\u2019s your secret now']));
        });
        H.after(45000, () => { if (locked) open(H.pick(['never mind. come in', 'i\u2019ll keep the door open'])) });  // waiting is also an answer
      }
      // the first flicker is yours; returning visitors find more, each a different color leading somewhere else
      const hex = c => { const v = parseInt((c || '#fff').slice(1), 16); return `${v >> 16 & 255},${v >> 8 & 255},${v & 255}` };
      const first = m.bottomed ? '255,215,120' : m.lightTaken ? '255,190,120' : '255,255,255';
      const POOL = ['garden', 'sea', 'radio', 'snow', 'library', 'moths', 'orrery', 'sigil', 'cathedral', 'kitchen', 'pool', 'waiting', 'drive', 'orbit', 'attic', 'letters', 'witness', 'spectrum', 'laundromat', 'platform', 'stairwell', 'hotel', 'foodcourt', 'fort', 'aurora', 'human', 'jisei', 'starlings', 'aquarium', 'wheat', 'elevator', 'showroom', 'cinema', 'payphone', 'dollhouse', 'ballroom', 'lighthouse', 'raincheck'];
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
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointermove', e => { stage.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : '' });
      H.on(stage, 'pointerdown', e => {
        if (locked || leaving) return;
        const dt = hit(e.clientX, e.clientY);   // the light swells to take your hand before it lets you through
        if (dt && !H.arm('dot' + dots.indexOf(dt))) { dots.forEach(o => { o.open = 0 }); dt.open = 9; H.blip(988, 2.5, .03); H.blip(1482, 3, .015, 'sine', H.bus, .2); H.whisper(H.NAMES[dt.to.split('/')[0]] || dt.to, 4000); return }   // first touch: it opens and says where it goes
        if (dt) { leaving = dt; dt.near = 1; m.dot = spot(); H.save(); H.blip(1318, 2, .04); return H.after(650, () => H.go(dt.to)) }
        dots.forEach(o => { o.open = 0 }); H.disarm();
        sparks.push({ x: e.clientX, y: e.clientY, t: 0 }); H.thud(2400 + Math.random() * 3000, .25, .03);   // the dark answers a touch with a little static
        press = { x: e.clientX, y: e.clientY, t: 0 };
      });
      H.on(window, 'pointerup', () => { press = null });
      H.loop(dt => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, W, Hh);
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
          const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 6);
          g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.18, `rgba(${col},${a * .5})`); g.addColorStop(1, `rgba(${col},0)`);
          x.fillStyle = g; x.fillRect(cx - r * 6, cy - r * 6, r * 12, r * 12);
          if (dot.open > 0 && !leaving) { const o = Math.min(1, dot.open / 2, (9 - dot.open) * 2) * (.5 + .15 * Math.sin(performance.now() / 300)); x.font = `italic ${12 * d}px Georgia`; x.textAlign = 'center'; x.fillStyle = `rgba(${col},${o * .6})`; x.fillText(H.NAMES[dot.to.split('/')[0]] || dot.to, cx, cy + 34 * d); x.textAlign = 'start'; x.strokeStyle = `rgba(${col},${o * .25})`; x.lineWidth = d; x.beginPath(); x.arc(cx, cy, (14 + 4 * Math.sin(performance.now() / 250)) * d, 0, 7); x.stroke() }   // held open, breathing, waiting for the second touch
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
      H.noise(H.filter('bandpass', 600, 8, H.gain(.02, bus)));
      s = { g, f };
    }
  });
}
