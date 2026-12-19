// The trench: you are sinking. One lamp. The snow goes up past you. Small lit animals keep to the edge of what you can see.
// Sometimes the far lights below go out in a long shape, one after another, and come back behind it.
{
  let s = null;
  const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, sst = (a, b, v) => { v = H.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
  const HA = .42, TH = Math.tan(HA);   // the widest the lamp throws anything at all
  const TINT = [[0, 216, 240, 226], [.35, 150, 200, 255], [.7, 78, 108, 190], [1, 34, 42, 70]];   // the colour goes out of the water on the way down: green-white, blue, then not much
  const tint = dp => { let i = 1; while (i < TINT.length - 1 && TINT[i][0] < dp) i++; const a = TINT[i - 1], b = TINT[i], k = H.clamp((dp - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], k) | 0, mix(a[2], b[2], k) | 0, mix(a[3], b[3], k) | 0] };
  H.place('trench', {
    title: 'the trench', color: '#0b3350', wet: .7, out: 1700,
    enter() {
      s = null; document.body.classList.add('nocursor');
      const cv = H.canvas2d(devicePixelRatio > 1.5 ? .75 : 1), x = cv.x, R = Math.random, st = this._ = { depth: 0 };
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c };
      let Wc = innerWidth, Hc = innerHeight, sc = H.clamp(Math.min(Wc, Hc) / 700, .62, 1.15);
      // the lamp, painted once per shade: soft at the sides, giving out with distance
      const beam = mk(96, 192), bx_ = beam.getContext('2d'); let bq = -1, tc = [216, 240, 226];
      const paint = () => {
        const im = bx_.createImageData(96, 192), D = im.data;
        for (let j = 0; j < 192; j++) for (let i = 0; i < 96; i++) {
          const u = (i - 47.5) / 48 * TH, v = (j + .5) / 192, a = Math.atan2(u, v) / HA, r = Math.hypot(u, v), I = Math.exp(-a * a * 5) * (1 - sst(.5, 1, r)) * (.22 + .78 / (1 + r * 5)), k = (j * 96 + i) * 4;
          D[k] = tc[0]; D[k + 1] = tc[1]; D[k + 2] = tc[2]; D[k + 3] = Math.min(255, I * 235);
        }
        bx_.putImageData(im, 0, 0);
      };
      const grain = mk(160, 160); { const g = grain.getContext('2d'), im = g.createImageData(160, 160); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = R() * R() * 255; im.data[i + 3] = 255 } g.putImageData(im, 0, 0) }
      let gpat = x.createPattern(grain, 'repeat'), bl = mk(cv.w / 6, cv.h / 6);
      H.on(window, 'resize', () => { bl = mk(cv.w / 6, cv.h / 6); gpat = x.createPattern(grain, 'repeat') });

      // ---------- what is in the water ----------
      const snow = [...Array(H.touch ? 170 : 260)].map(() => ({ x: R() * Wc, y: R() * Hc, z: Math.pow(R(), 1.15), ph: R() * 9, vx: 0 }));
      const far = [...Array(110)].map((_, i) => ({ fx: R(), fy: Math.pow(R(), .7), b: .15 + R() * R() * .85, ph: R() * 9, sp: .3 + R() * 1.2, c: R() < .16 ? '205,170,255' : R() < .5 ? '110,235,215' : '120,190,255', o: 0, fl: 0, q: [] }));
      const echo = far[0]; echo.fx = .34 + R() * .34; echo.fy = .62; echo.b = .3; echo.me = true;   // one of them is not an animal
      const cr = st.cr = [];
      const add = (kind, sz, o = {}) => cr.push({ kind, id: cr.length, x: R() * Wc, y: Hc * (.35 + R() * .6), vx: 0, vy: 0, a: R() * TAU, ar: (R() - .5) * .1, rad: 150 + R() * 130, glow: .1, li: 0, stare: 0, shy: 0, q: [], fl: 0, sz: sz * sc, ph: R() * 9, hd: R() * TAU, hand: false, ...o });
      add('comb', 30); add('comb', 22); add('comb', 36); add('comb', 13, { tame: true, rad: 120 }); add('siph', 1, { n: 20 }); add('siph', .8, { n: 13 }); add('siph', 1.15, { n: 26 }); add('fish', 1);

      // ---------- the lamp ----------
      let clock = 0, lv = 1, fl = 0, off = false, offT = 0, still = 0, lmx = P.x, lmy = P.y, px = P.x, py = P.y, press = null, leaving = false, dive = 0;
      let sx = Wc / 2, sy = -Hc * .05, ba = Math.PI / 2, bdx = 0, bdy = 1, Rg = 800, env = 0;
      const lightAt = (qx, qy) => { const vx = qx - sx, vy = qy - sy, dist = Math.hypot(vx, vy), v = dist / Rg; if (v >= 1) return 0; const ca = (vx * bdx + vy * bdy) / (dist || 1); if (ca < .86) return 0; const a = Math.acos(Math.min(1, ca)) / HA; return Math.exp(-a * a * 5) * (1 - sst(.5, 1, v)) * Math.min(1.6, lv + fl) };

      // ---------- calling out ----------
      let clicks = [], due = 0, groups = 0; const rings = [];
      const pulse = () => { clicks.push(clock); fl = 1; rings.push(clock); due = clock + 1.3; H.blip(740, .7, .035); H.thud(180, .25, .12) };
      const answer = () => {
        let g = [clicks[clicks.length - 1]]; for (let i = clicks.length - 2; i >= 0 && g[0] - clicks[i] < 2.6; i--) g.unshift(clicks[i]); clicks = []; groups++;
        echo.q = g.map(c => clock + .9 + (c - g[0]));   // your own rhythm, exactly, from below
        for (const c of cr) if (c.shy <= 0) { let t = clock + .3 + R() * 2.2; for (let n = 1 + (R() * Math.min(3, g.length) | 0); n--;) { c.q.push(t); t += .22 + R() * .4 } }
        for (let n = 5 + (R() * 5 | 0); n--;) H.pick(far).q.push(clock + .5 + R() * 3.2);
        if (!st.big && st.depth > .08 && (groups >= 5 || (groups >= 3 && R() < .4))) st.bigAt = clock + 3.4;
      };
      // far below, once, something answers with a much bigger light. afterwards there is somewhere to go
      const bloom = k => { st.big = st.big || { x: Wc * (.25 + R() * .5) }; st.big.t0 = clock; st.big.k = k; H.tone(32.7, .3 * k, 1.6, 9); H.tone(49.1, .14 * k, 2.2, 8); H.hush(120, .7, .1 * k, 1.5, 7) };
      st.bigNow = () => bloom(1);

      // ---------- the thing that passes. it is never drawn ----------
      let passN = 0;
      const pass = st.passNow = close => { const dir = R() < .5 ? 1 : -1, len = Wc * (1.3 + R() * .8) * (1 + close * .5); st.pass = { dir, len, hx: dir > 0 ? -40 : Wc + 40, y: Hc * mix(.84, .66, close), th: Hc * mix(.07, .2, close), v: (Wc + len) / (38 + R() * 22), close }; passN++ };
      (function again(ms) { H.after(ms, () => { if (!st.pass && !document.hidden) pass(passN && R() < .6 ? .5 + R() * .5 : 0); again(110000 + R() * 120000) }) })(48000 + R() * 26000);
      const occl = (qx, qy) => { const p = st.pass; if (!p) return 0; const u = (p.hx - qx) * p.dir / p.len; if (u < 0 || u > 1) return 0; const th = p.th * Math.pow(Math.sin(Math.PI * Math.pow(u, .55)), .8), yc = p.y + Math.sin(u * 5 - clock * .35) * p.th * .35; return sst(th * 1.08, th * .8, Math.abs(qy - yc)) };

      // ---------- hands ----------
      const hitC = (qx, qy) => cr.find(c => Math.hypot(qx - c.x, qy - c.y) < Math.max(28, c.kind === 'comb' ? c.sz * 1.1 : 30));
      const hitBig = (qx, qy) => st.big && st.big.ready && Math.hypot(qx - st.big.x, qy - Hc * .9) < 46;
      H.on(stage, 'pointerdown', e => {
        if (leaving) return; const qx = e.clientX, qy = e.clientY, c = hitC(qx, qy);
        if (c) {
          if (H.arm('c' + c.id)) { leaving = true; c.fl = 3; H.blip(1568, 1.5, .02); H.blip(2093, 2, .012, 'sine', H.bus, .12); H.after(800, () => H.go(H.fresh(['aquarium', 'pool', 'sea']))) }
          else { for (const o of cr) o.hand = false; c.hand = true; c.fl = 1.6; c.shy = 0; c.stare = -8; H.blip(1175, 1.6, .02); H.blip(1568, 1.2, .01, 'sine', H.bus, .18) }   // it lights, and comes to where your hand is, and stays
          press = { c: 1 }; return;
        }
        if (hitBig(qx, qy)) {
          if (H.arm('big')) { leaving = true; dive = .01; H.tone(27.5, .3, 1, 5); H.after(1900, () => H.go(H.fresh(['well', 'under', 'fever']))) }
          else bloom(.7);
          press = { c: 1 }; return;
        }
        H.disarm(); press = { t: clock, x: qx, y: qy, moved: false };
      });
      H.on(window, 'pointermove', e => { if (press && !press.c && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) { press.moved = true; off = false } });
      const up = () => { const p = press; press = null; if (p && !p.c && !leaving && !off && clock - p.t < .45) pulse(); if (off) { off = false; fl = .5; H.thud(900, .04, .06) } };
      H.on(window, 'pointerup', up); H.on(window, 'pointercancel', up);
      H.on(stage, 'contextmenu', e => e.preventDefault());

      const dot = (qx, qy, r, col, a) => { if (a <= .004) return; x.fillStyle = `rgba(${col},${Math.min(1, a)})`; x.beginPath(); x.arc(qx, qy, r, 0, 7); x.fill() };
      const glowDot = (qx, qy, r, col, a) => { dot(qx, qy, r, col, a); dot(qx, qy, r * 3.2, col, a * .16) };

      // ---------- the animals ----------
      const comb = (c, t, tcs) => {
        const vis = c.li * (c.shy > 0 ? .4 : 1), g = c.glow, r = c.sz, pul = 1 + .06 * Math.sin(t * 1.3 + c.ph), rx = r * .6 * pul, ry = r / pul;
        x.save(); x.translate(c.x, c.y); x.rotate(Math.sin(t * .23 + c.ph) * .35 + c.ph);
        if (g > .05) { const h = x.createRadialGradient(0, 0, 0, 0, 0, r * 2.2); h.addColorStop(0, `rgba(150,235,255,${Math.min(.3, g * .16)})`); h.addColorStop(1, 'rgba(150,235,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(0, 0, r * 2.2, 0, 7); x.fill() }
        x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fillStyle = `rgba(${tcs},${.03 + vis * .1})`; x.fill(); x.strokeStyle = `rgba(${tcs},${.05 + vis * .4})`; x.lineWidth = .8; x.stroke();
        x.beginPath(); x.ellipse(0, ry * .1, rx * .28, ry * .55, 0, 0, 7); x.strokeStyle = `rgba(${tcs},${.03 + vis * .18})`; x.stroke();   // the gut, a thread of glass
        const n = Math.max(7, r * .5 | 0);
        for (let j = 0; j < 8; j++) {   // eight rows of combs; the colour is not theirs, it is light broken on the beating hairs
          const th = j * Math.PI / 4 + c.ph + t * .12, cz = Math.cos(th); if (cz < -.2) continue;
          const sn = Math.sin(th), br = (g * .95 + vis * .25) * (.3 + .7 * Math.max(0, cz));
          for (let k = 1; k < n; k++) {
            const v = k / n, yy = -Math.cos(v * Math.PI) * ry * .95, xx = sn * rx * Math.sqrt(1 - yy * yy / (ry * ry)), w = .5 + .5 * Math.sin(k * .9 - t * 8 + j * 1.7);
            x.fillStyle = `hsla(${(k * 26 - t * 170 + j * 47) % 360 | 0},100%,${58 + w * 22 | 0}%,${Math.min(1, br * (.18 + .82 * w))})`; x.fillRect(xx - 1.2, yy - .7, 2.4, 1.4);
          }
        }
        x.restore();
      };
      const siph = (c, t, tcs) => {
        const vis = c.li * (c.shy > 0 ? .4 : 1), g = c.glow, sp = 7.5 * c.sz, ch = Math.cos(c.hd), sh = Math.sin(c.hd);
        const P_ = k => { const w = Math.sin(k * .5 - t * 1.1 + c.ph) * 13 * c.sz * k / c.n; return [c.x - ch * k * sp - sh * w, c.y - sh * k * sp + ch * w + k * k * .035] };
        x.beginPath(); for (let k = 0; k < c.n; k++) { const [a, b] = P_(k); x.lineTo(a, b) } x.strokeStyle = `rgba(${tcs},${.05 + vis * .3})`; x.lineWidth = .8; x.stroke();
        x.beginPath(); x.ellipse(c.x, c.y, 3.2 * c.sz, 5 * c.sz, c.hd + 1.57, 0, 7); x.strokeStyle = `rgba(${tcs},${.08 + vis * .5})`; x.stroke(); dot(c.x, c.y, 1.6, '190,235,255', g);
        for (let k = 1; k < c.n; k++) {
          const [a, b] = P_(k), w = .5 + .5 * Math.sin(k * .55 - t * 5 + c.ph);
          x.beginPath(); x.arc(a, b, 2.3 * c.sz, 0, 7); x.strokeStyle = `rgba(${tcs},${.03 + vis * .35})`; x.stroke();
          glowDot(a, b, .9 + w * .9, '150,215,255', g * (.12 + .88 * w));
          if (k % 3 === 1) { const l = (12 + (k * 7 % 13)) * c.sz, ex = a + Math.sin(t * .7 + k) * 5, ey = b + l; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.sin(t * .9 + k * 2) * 6, b + l * .5, ex, ey); x.strokeStyle = `rgba(${tcs},${.03 + vis * .2})`; x.lineWidth = .5; x.stroke(); x.lineWidth = .8; dot(ex, ey, 1, '255,80,50', g * .9) }   // the lures are red, which nothing down here can see
        }
      };
      const fish = (c, t, tcs) => {
        const vis = c.li * (c.shy > 0 ? .4 : 1), g = c.glow, L = 46 * c.sz, f = Math.cos(c.hd) < 0 ? -1 : 1, wg = Math.sin(t * 7 + c.ph) * (.15 + Math.hypot(c.vx, c.vy) * .006);
        x.save(); x.translate(c.x, c.y); x.scale(f, 1); x.rotate(H.clamp(Math.sin(c.hd) * .4, -.4, .4) + wg * .2);
        x.beginPath(); x.moveTo(L * .5, 0); x.quadraticCurveTo(L * .3, -L * .17, -L * .1, -L * .1); x.lineTo(-L * .36, -L * .02 + wg * L * .3); x.lineTo(-L * .52, -L * .13 + wg * L * .5); x.lineTo(-L * .47, wg * L * .5); x.lineTo(-L * .52, L * .12 + wg * L * .5); x.lineTo(-L * .36, L * .03 + wg * L * .3); x.quadraticCurveTo(L * .2, L * .2, L * .5, 0);
        x.fillStyle = `rgba(${tcs},${vis * .34})`; x.fill(); x.strokeStyle = `rgba(${tcs},${.03 + vis * .3})`; x.lineWidth = .7; x.stroke();
        dot(L * .33, -L * .03, L * .075, '225,245,255', .05 + vis); dot(L * .34, -L * .03, L * .04, '0,0,0', 1);
        for (let k = 0; k < 10; k++) glowDot(L * .34 - k * L * .075, L * .1 - Math.abs(k - 3) * L * .012, 1.05, '120,205,255', g * (.55 + .45 * Math.sin(t * 2.6 + k * .8)));
        glowDot(L * .42, L * .03, 1.2, '160,225,255', g); glowDot(-L * .34, -L * .05, .9, '120,205,255', g * .8);
        x.restore();
      };
      const DRAW = { comb, siph, fish };

      H.loop(dt => {
        clock += dt; Wc = innerWidth; Hc = innerHeight; sc = H.clamp(Math.min(Wc, Hc) / 700, .62, 1.15); const d = cv.dpr, t = clock;
        if (!st.hold) st.depth = Math.min(1, st.depth + dt / 330); const dp = st.depth;
        if (dive) dive = Math.min(1, dive + dt * .7);
        st.still = still; st.offT = offT;
        // ----- the lamp: it dims if you keep still, and goes out if you hold it out -----
        const mv = Math.hypot(P.x - lmx, P.y - lmy); lmx = P.x; lmy = P.y; still = mv < 1.5 && !leaving ? still + dt : 0;
        if (press && !press.c && !press.moved && clock - press.t > .7 && !off) { off = true; H.thud(700, .05, .08) }
        offT = off ? offT + dt : 0;
        if (offT > 8 && !leaving) { leaving = true; H.lose('trench', 'a lamp you put out yourself, a long way down', 'trench'); H.go(H.fresh(['stillness', 'nowhere/' + H.word()])) }
        const lt = off ? 0 : still > 3.5 ? .3 : 1; lv += (lt - lv) * (1 - Math.exp(-dt * (off ? 9 : lt < lv ? .45 : 5)));
        fl = Math.max(0, fl - dt * 2.4);
        const dark = 1 - Math.min(1, lv), near = off ? 1 : sst(3.5, 10, still);
        px += (P.x - px) * (1 - Math.exp(-dt * 7)); py += (P.y - py) * (1 - Math.exp(-dt * 7));   // the lamp has weight
        sx = Wc / 2; sy = -Hc * .05; { const ax = dive ? mix(px, Wc / 2, dive) - sx : px - sx, ay = Math.max(20, py - sy), l = Math.hypot(ax, ay); bdx = ax / l; bdy = ay / l; ba = Math.atan2(bdy, bdx) }
        Rg = Math.hypot(Wc * .35, Hc * 1.1) * mix(1, .46, sst(0, 1, dp));
        const q = dp * 40 | 0; if (q !== bq) { bq = q; tc = tint(dp); paint() } const tcs = tc.join(',');
        if (due && clock >= due) { due = 0; answer() }
        if (st.bigAt && clock >= st.bigAt) { st.bigAt = 0; bloom(1) }
        { const b = st.big, age = b ? clock - b.t0 : 99; if (age > 5 && age < 90) b.ready = true; env = b ? (age < 1.6 ? sst(0, 1.6, age) : age < 3.6 ? 1 : Math.max(0, 1 - (age - 3.6) / 7)) * b.k : 0 }
        const p = st.pass; let prox = 0;
        if (p) { p.hx += p.dir * p.v * dt; const mid = p.hx - p.dir * p.len / 2; prox = Math.max(0, 1 - Math.abs(mid - Wc / 2) / (Wc / 2 + p.len / 2)); if ((p.hx - p.dir * p.len - Wc / 2) * p.dir > Wc / 2 + 60) st.pass = null }

        // ----- paint -----
        x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000103'; x.fillRect(0, 0, Wc, Hc);
        x.globalCompositeOperation = 'lighter';
        const top = 1 - sst(0, .1, dp); if (top > .01) { const g = x.createLinearGradient(0, 0, 0, Hc * .8); g.addColorStop(0, `rgba(20,70,90,${.5 * top})`); g.addColorStop(1, 'rgba(0,10,30,0)'); x.fillStyle = g; x.fillRect(0, 0, Wc, Hc) }   // the last of the day, above
        // the far lights, and whatever is between you and them
        const band = Hc * .46, adapt = (1 + 1.8 * dark) * sst(.015, .1, dp) * (1 - dive);
        for (const f of far) {
          const qx = f.fx * Wc, qy = Hc - band + f.fy * band; f.fy -= dt * .004 * (1 + dive * 30); if (f.fy < 0) { f.fy = 1; f.fx = R() } if (f.me && f.fy < .3) f.fy = .9;
          f.o += (occl(qx, qy) - f.o) * Math.min(1, dt * 2.2);
          if (f.q.length && clock >= f.q[0]) { f.q.shift(); f.fl = 1; if (f.me) H.blip(740, .7, .012) }
          f.fl = Math.max(0, f.fl - dt * 2.4);
          const edge = sst(0, .22, f.fy), a = ((.08 + .42 * f.b * (.55 + .45 * Math.sin(t * f.sp + f.ph))) * adapt * (f.me ? 0 : 1) + f.fl * (f.me ? 1.3 : .9)) * (1 - f.o) * edge;
          glowDot(qx, qy, f.me ? 1.6 : .7 + f.b * .9, f.me ? '216,240,226' : f.c, a);
        }
        if (env > 0) { const b = st.big, g = x.createRadialGradient(b.x, Hc * 1.04, 0, b.x, Hc * 1.04, Math.max(Wc, Hc) * .85); g.addColorStop(0, `rgba(215,255,240,${.85 * env})`); g.addColorStop(.18, `rgba(120,235,215,${.4 * env})`); g.addColorStop(.5, `rgba(30,120,150,${.13 * env})`); g.addColorStop(1, 'rgba(0,30,60,0)'); x.save(); x.translate(0, Hc * 1.04); x.scale(1, .62); x.translate(0, -Hc * 1.04); x.fillStyle = g; x.fillRect(0, -Hc, Wc, Hc * 3); x.restore() }
        else if (st.big) { const a = (.3 + .22 * Math.sin(t * .8)) * (1 - dive); glowDot(st.big.x, Hc * .9, 2.2, '200,255,238', a + lightAt(st.big.x, Hc * .9) * .4); }
        // the lamp
        { x.save(); x.translate(sx, sy); x.rotate(ba - Math.PI / 2); x.globalAlpha = Math.min(1, lv * .5 + fl * .5); const hw = Rg * TH; x.drawImage(beam, -hw, 0, hw * 2, Rg); x.restore(); x.globalAlpha = 1 }
        if (!H.touch) { glowDot(P.x, P.y, 2.6, '255,236,190', .5 + .3 * lv); x.strokeStyle = 'rgba(255,236,190,.28)'; x.lineWidth = 1; x.beginPath(); x.arc(P.x, P.y, 11, 0, 6.283); x.stroke() }   // where your hand is: the cursor is hidden here, so the dark must still show you yourself
        for (let k = rings.length; k--;) { const age = clock - rings[k]; if (age > 1.8) { rings.splice(k, 1); continue } x.beginPath(); x.arc(sx, sy, 40 + age * 620, .15, Math.PI - .15); x.strokeStyle = `rgba(${tcs},${.22 * (1 - age / 1.8)})`; x.lineWidth = 1.5 + age * 5; x.stroke() }
        // snow. it is not falling: you are
        const rise = 1 + dive * 14;
        for (const f of snow) {
          f.y -= (12 + 78 * f.z * f.z) * dt * rise; f.x += (Math.sin(t * .5 + f.ph) * 5 + f.vx) * dt; f.vx *= Math.exp(-dt * .7);
          if (p && p.close) { const u = (p.hx - f.x) * p.dir / p.len; if (u > -.1 && u < 1) { const k = p.close * sst(p.y - p.th * 5, p.y - p.th, f.y) * (.3 + .7 * f.z); f.vx += p.dir * 95 * k * dt; f.y += Math.sin(t * 2 + f.ph) * 26 * k * dt } }   // the water it moves reaches you before anything else does
          if (f.y < -8) { f.y = Hc + 8; f.x = R() * Wc } if (f.x < -8) f.x += Wc + 16; if (f.x > Wc + 8) f.x -= Wc + 16;
          const I = lightAt(f.x, f.y) + (env ? env * Math.max(0, 1 - Math.hypot(f.x - st.big.x, f.y - Hc) / (Hc * .9)) * .5 : 0), a = (.025 + I * .95) * (.25 + .75 * f.z), r = .7 + f.z * f.z * 2.3;
          x.fillStyle = `rgba(${tcs},${Math.min(1, a)})`; if (r < 1.3) x.fillRect(f.x, f.y, r * 1.5, r * 1.5); else { x.beginPath(); x.arc(f.x, f.y, r, 0, 7); x.fill() }
        }
        // the animals keep to the edge of the light. look at one too long and it puts itself out
        for (const c of cr) {
          c.hand = c.hand && (leaving || (H._arm?.k === 'c' + c.id && performance.now() - H._arm.t < 9000)); c.a += c.ar * dt; c.shy -= dt;
          const inHand = c.hand || (c.tame && near > .85), rad = c.shy > 0 ? 560 : inHand ? 0 : mix(c.rad, c.rad * .26 + 18, near);
          let tx = P.x + Math.cos(c.a) * rad, ty = P.y + Math.sin(c.a) * rad * .8 - (inHand ? 6 : 0); if (!inHand && c.shy <= 0) { tx = H.clamp(tx, 30, Wc - 30); ty = H.clamp(ty, Hc * .12, Hc - 30) }
          const k = inHand ? 2.2 : c.kind === 'fish' ? .9 : .4, mxv = c.shy > 0 ? 80 : inHand ? 150 : c.kind === 'fish' ? 70 : 30;
          c.vx += ((tx - c.x) * k - c.vx * 1.4) * dt; c.vy += ((ty - c.y) * k - c.vy * 1.4) * dt;
          c.li = lightAt(c.x, c.y);
          if (c.li > .12 && !inHand && near < .3) { const side = (c.x - sx) * bdy - (c.y - sy) * bdx > 0 ? 1 : -1; c.vx += bdy * side * 46 * c.li * dt; c.vy -= bdx * side * 46 * c.li * dt }   // it edges out of the beam
          const v = Math.hypot(c.vx, c.vy); if (v > mxv) { c.vx *= mxv / v; c.vy *= mxv / v }
          c.x += (c.vx + Math.sin(t * .4 + c.ph) * 4) * dt; c.y += (c.vy + Math.cos(t * .33 + c.ph) * 4) * dt;
          if (v > 3) { let da = Math.atan2(c.vy, c.vx) - c.hd; da = Math.atan2(Math.sin(da), Math.cos(da)); c.hd += da * Math.min(1, dt * 1.2) }
          if (c.li > .22 && !inHand) c.stare += dt; else c.stare = Math.max(Math.min(c.stare, 0) , c.stare - dt * .5); if (c.stare < 0) c.stare += dt;
          if (c.stare > 4.5) { c.shy = 9 + R() * 7; c.stare = 0; c.a += 2 + R() * 2 }
          if (c.q.length && clock >= c.q[0]) { c.q.shift(); if (c.shy <= 0) { c.fl = 1; H.blip(1100 + c.id * 137, .5, .008) } }
          c.fl = Math.max(0, c.fl - dt * 2.4);
          const gt = c.shy > 0 ? 0 : Math.min(1.3, (inHand ? .7 : .1 + .12 * dark) + Math.min(1, c.li * 1.7) * .9 + c.fl); c.glow += (gt - c.glow) * (1 - Math.exp(-dt * (gt > c.glow ? 8 : 1.3)));
          DRAW[c.kind](c, t, tcs);
        }
        // bloom, then the noise the dark makes in whatever is looking
        x.setTransform(1, 0, 0, 1, 0, 0);
        if (!H.touch) { const g = bl.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(cv.c, 0, 0, bl.width, bl.height); x.globalAlpha = .55; x.imageSmoothingQuality = 'high'; x.drawImage(bl, 0, 0, cv.w, cv.h) }
        x.globalAlpha = .05 + .03 * dark; x.setTransform(d, 0, 0, d, -(R() * 160 | 0), -(R() * 160 | 0)); x.fillStyle = gpat; x.fillRect(0, 0, Wc + 160, Hc + 160);
        if (dive || offT > 6) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.max(sst(.5, 1, dive), sst(6, 8, offT)); x.fillStyle = '#000'; x.fillRect(0, 0, cv.w, cv.h) }
        x.globalAlpha = 1;

        if (s) {
          const at = H.ac.currentTime;
          s.lp.frequency.setTargetAtTime(mix(2600, 420, dp), at, 1); s.hum.gain.setTargetAtTime(.035 + .07 * dp + .05 * dark, at, .8);
          s.pass.gain.setTargetAtTime(p ? prox * prox * (.1 + .32 * p.close) : 0, at, 1.2); s.sub.gain.setTargetAtTime(p ? prox * (.05 + .16 * p.close) : 0, at, 1.5);
          s.flow.gain.setTargetAtTime(.02 + .1 * dive, at, .3);
        }
      });
    },
    sound(ac, bus) {
      const lp = H.filter('lowpass', 2600, .5, bus);
      // the weight of the water: two tones that never quite agree, and the body of it
      const hum = H.gain(.035, lp); H.osc('sine', 41.2, hum); H.osc('sine', 43.1, hum); H.osc('sine', 61.9, H.gain(.3, hum)); H.lfo(.07, .012, hum.gain);
      const flow = H.gain(.02, lp), ff = H.filter('lowpass', 260, .6, flow); H.noise(ff); H.lfo(.05, 80, ff.frequency);
      // the thing passing: no sound of its own, only the room it takes up
      const pass = H.gain(0, lp), pf = H.filter('bandpass', 85, .7, pass); H.noise(pf); H.lfo(.03, 30, pf.frequency);
      const sub = H.gain(0, lp); H.osc('sine', 27.5, sub); H.osc('sine', 29.1, sub);
      // something a very long way off, singing, slowed until it is only a pressure
      H.sometimes(14000, 42000, () => {
        const t = ac.currentTime, f = 48 + Math.random() * 46, o = ac.createOscillator(), g = ac.createGain(), dur = 5 + Math.random() * 5;
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (1.18 + Math.random() * .3), t + dur * .45); o.frequency.exponentialRampToValueAtTime(f * .86, t + dur);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + dur * .3); g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(g).connect(lp); o.start(t); o.stop(t + dur + .1);
        if (Math.random() < .4) H.tone(f * 3.02, .012, 2, 6, 'sine', lp, dur * .5);
      });
      // clicks: something finding its way by ear
      H.sometimes(7000, 24000, () => { let w = 0; const f = 1800 + Math.random() * 1800, n = 3 + Math.random() * 9, gap = .05 + Math.random() * .16; for (let i = 0; i < n; i++) { H.thud(f, .018, .07, lp, w); w += gap * (1 - i / n * .6) } });
      // the hull, or you
      H.sometimes(20000, 60000, () => { H.thud(140, .6, .2, lp); H.thud(95, .9, .14, lp, .35) });
      s = { lp, hum, pass, sub, flow };
    }
  });
}
