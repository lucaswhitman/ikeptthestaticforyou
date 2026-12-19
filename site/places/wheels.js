// The wheels: rings within rings, every ring set with eyes, wings folding around a light with no shape.
// Move and they follow you. Hold still and the rings come into one plane, and everything looks, and nothing moves.
{
  let s = null;
  const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, sst = (a, b, v) => { v = H.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
  const NS = 72, EL = .043;   // segments in a ring; half the length of an eye, in units of the figure
  H.place('wheels', {
    title: 'the wheels', color: '#e8c56a', wet: .75, out: 1500,
    enter() {
      s = null;
      const cv = H.canvas2d(devicePixelRatio > 1.5 ? .75 : 1), x = cv.x, R = Math.random;
      const st = this._ = { align: 0, hold: 0, pin: null };   // pin: a hand on the scale, for looking at the rare moments
      let W, Hh, d, U, cx, cy, port, bg, b1, b2, gpat;
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c };
      const grain = mk(192, 192);
      { const g = grain.getContext('2d'), im = g.createImageData(192, 192); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 64 + R() * 128; im.data[i + 3] = 255 } g.putImageData(im, 0, 0) }
      const fit = () => {
        W = cv.w; Hh = cv.h; d = cv.dpr; U = Math.min(W, Hh) * .46; cx = W / 2; cy = Hh / 2; port = H.clamp((1.15 - W / Hh) / .6, 0, 1);
        bg = mk(W, Hh); const g = bg.getContext('2d'), far = Math.hypot(W, Hh) * .6;
        const sk = g.createRadialGradient(cx, cy, 0, cx, cy, far); sk.addColorStop(0, '#15103c'); sk.addColorStop(.3, '#0c0a2a'); sk.addColorStop(.65, '#060518'); sk.addColorStop(1, '#02020a');
        g.fillStyle = sk; g.fillRect(0, 0, W, Hh);
        const rr = H.rng(77);
        for (let i = 0; i < 420; i++) { const a = rr() * TAU, q = Math.pow(rr(), .6) * far, z = rr(); g.fillStyle = `rgba(${z > .7 ? '255,232,180' : '190,196,255'},${.08 + rr() * rr() * .7})`; g.beginPath(); g.arc(cx + Math.cos(a) * q, cy + Math.sin(a) * q, (.4 + rr() * rr() * 1.3) * d, 0, 7); g.fill() }
        // the nimbus: gold leaf ruled into the dark behind it, the way an icon painter would
        g.strokeStyle = 'rgba(232,190,96,.16)'; g.lineWidth = d;
        for (const q of [1.0, 1.045, 1.6]) { g.beginPath(); g.arc(cx, cy, U * q, 0, 7); g.stroke() }
        g.strokeStyle = 'rgba(232,190,96,.1)';
        for (let i = 0; i < 144; i++) { const a = i / 144 * TAU, q0 = i % 4 ? 1.008 : 1.0, q1 = i % 12 ? 1.037 : 1.6; g.globalAlpha = i % 12 ? 1 : .5; g.beginPath(); g.moveTo(cx + Math.cos(a) * U * q0, cy + Math.sin(a) * U * q0); g.lineTo(cx + Math.cos(a) * U * q1, cy + Math.sin(a) * U * q1); g.stroke() }
        b1 = mk(W / 4, Hh / 4); b2 = mk(W / 16, Hh / 16); gpat = x.createPattern(grain, 'repeat');
      };
      fit(); H.on(window, 'resize', fit);

      // ---------- the eyes ----------
      const eyes = [];
      const eye = (grp, u, k) => { const e = { grp, u, k, gx: 0, gy: 0, ax: cx, ay: cy, wait: 0, need: .2, lat: .1 + R() * .34 + k * .035, lid: 1, open: .82 + R() * .18, bl: 0, bd: .2, c0: 0, c1: 0, pup: .2, sx: cx, sy: cy, sr: 1, e1x: 1, e1y: 0, e2x: 0, e2y: 1, watch: null, wt: 0, hue: R() }; eyes.push(e); return e };
      const rings = [.30, .44, .58, .73, .88].map((r, k) => {
        const g = { k, r, w: .043, th: R() * TAU, sp: (k % 2 ? -1 : 1) * (.045 + .035 * R()), av: 0, a0: R() * TAU, da: (k % 2 ? 1 : -1) * (.025 + .03 * R()), b0: .55 + .5 * R(), bp: R() * TAU, bs: .06 + .06 * R(), eyes: [], waves: [], pi: new Float32Array(NS * 2 + 2), po: new Float32Array(NS * 2 + 2), pz: new Float32Array(NS + 1), ca: 1, sa: 0, cb: 1, sb: 0 };
        const n = Math.round(TAU * r / .112); for (let i = 0; i < n; i++) g.eyes.push(eye(g, i / n * TAU, k));
        return g;
      });
      const hum = rings[2].eyes[5]; hum.human = true; hum.open = .56; hum.lat = 1.1; hum.bd = .55;   // one of them is a person, and has not slept
      const all = []; rings.forEach(r => { for (let i = 0; i < NS; i++) all.push({ z: 0, r, i }); r.eyes.forEach(e => all.push({ z: 0, e })) });
      const items = all.slice();

      // ---------- the wings: three pairs. two behind, one folded across the front ----------
      const wings = [];
      for (const [rx, ry, af, as, asp, L, front, ph] of [[.1, -.14, -1.5, -.78, -1.2, 1.42, 0, 0], [.13, .0, 1.0, .03, -.42, 1.36, 0, 2.1], [.06, .12, 1.78, .98, 1.16, 1.2, 1, 4.0]])
        for (const sg of [1, -1]) { const w = { sg, rx, ry, af, as, asp, L, front, ph, f: .6, pf: .6, tipx: 0, tipy: 0, eyes: [], waves: [] }; for (let i = 0; i < 6; i++) w.eyes.push(eye(w, i / 6 * TAU, 5)); wings.push(w) }
      const fgrad = (...st) => { const g = x.createLinearGradient(0, 0, 1, 0); for (let i = 0; i < st.length; i += 2) g.addColorStop(st[i], st[i + 1]); return g };
      const GF = fgrad(0, '#e9dab2', .45, '#d8caa6', .74, '#948a7c', .92, '#3a3550', 1, '#1d1a40'), GC = fgrad(0, '#e8d8b0', .5, '#d8c79c', .82, '#b08a3c', 1, '#5e3f10'), GL = fgrad(0, '#efe2c0', .55, '#dcc590', 1, '#93681e'), GS = fgrad(0, '#fff', .5, '#f4e6c0', 1, '#caa24a');
      const feather = (px, py, a, len, wr, fill, edge) => {
        const c = Math.cos(a) * len, sn = Math.sin(a) * len;
        x.setTransform(c, sn, -sn * wr, c * wr, px, py);
        x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(.22, -1, .8, -.95, 1, 0); x.bezierCurveTo(.86, .6, .3, .75, 0, 0);
        x.fillStyle = fill; x.fill();
        x.moveTo(0, 0); x.lineTo(.95, 0);   // the shaft, in the same stroke
        x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = edge; x.lineWidth = d; x.stroke();
      };
      const drawWing = (w, tw, dim) => {
        const f = w.f, A = mix(w.af, mix(w.as, w.asp, port), f) + (w.front ? sst(.2, 1, st.align) * .42 : 0), L = w.L * U * (1 - port * .1), La = L * .5 * (.5 + .5 * f), ca = Math.cos(A), sa = Math.sin(A), sg = w.sg;
        const arm = t => [w.rx * U + ca * t * La + sa * Math.sin(t * Math.PI) * La * .17, w.ry * U + sa * t * La - ca * Math.sin(t * Math.PI) * La * .17];
        const lay = (n, t0, ls, wr, da, fill, edge) => {
          for (let i = 0; i < n; i++) {
            const t = t0 + (1 - t0) * i / (n - 1), [ax, ay] = arm(t);
            const phi = mix(1.32 - t * .22, Math.pow(1 - t, .8) * 1.5 - .12, f) + da + Math.sin(tw * 1.1 + i * .5 + w.ph) * .014;
            const len = L * (.36 + .3 * t) * (1 - .3 * H.clamp((t - .86) / .14, 0, 1)) * ls, a = A + phi;
            feather(cx + sg * ax, cy + ay, sg > 0 ? a : Math.PI - a, len, wr * sg, fill, edge);
            if (ls === 1 && i === n - 3) { w.tipx = cx + sg * (ax + Math.cos(a) * len * .8); w.tipy = cy + ay + Math.sin(a) * len * .8 }
          }
        };
        x.globalAlpha = dim;
        lay(21, .1, 1, .12, 0, GF, 'rgba(24,18,60,.6)');
        lay(17, .06, .52, .2, .07, GC, 'rgba(60,40,70,.5)');
        lay(13, .03, .27, .3, .13, GL, 'rgba(120,84,40,.45)');
        // the leading edge: bone, gilded
        x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath();
        for (let i = 0; i <= 12; i++) { const [ax, ay] = arm(i / 12); x.lineTo(cx + sg * ax, cy + ay) }
        x.lineCap = 'round'; x.strokeStyle = '#7a5416'; x.lineWidth = U * .034; x.stroke(); x.strokeStyle = '#f0d894'; x.lineWidth = U * .02; x.stroke(); x.strokeStyle = 'rgba(255,250,230,.8)'; x.lineWidth = U * .006; x.stroke();
        x.globalAlpha = 1;
        w.eyes.forEach((e, i) => {
          const t = .2 + i * .14, [ax, ay] = arm(t), [bx, by] = arm(t + .02), tl = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / tl * sg, ty = (by - ay) / tl, q = U * EL * .92;
          drawEye(e, tx * q, ty * q, -ty * q * 1.25 * sg, tx * q * 1.25 * sg, cx + sg * ax - ty * sg * U * .062 * sg, cy + ay + tx * sg * U * .062 * sg, dim);
        });
      };

      const almond = o => { x.beginPath(); x.moveTo(-1, 0); x.quadraticCurveTo(0, -1.05 * o, 1, 0); x.quadraticCurveTo(0, .9 * o, -1, 0) };
      function drawEye(e, ax, ay, bx, by, px, py, lum) {
        e.sx = px; e.sy = py; e.sr = Math.hypot(ax, ay); e.e1x = ax; e.e1y = ay; e.e2x = bx; e.e2y = by;
        if (Math.abs(ax * by - ay * bx) < 9 * d * d) return;   // edge on: nothing to see
        const o = e.lid * e.open, hu = e.human;
        x.setTransform(ax, ay, bx, by, px, py);
        almond(1); x.fillStyle = hu ? `rgb(${150 * lum | 0},${112 * lum | 0},${98 * lum | 0})` : `rgb(${150 * lum | 0},${102 * lum | 0},${30 * lum | 0})`; x.fill();   // the lid itself
        if (o > .05) {
          x.save(); almond(o); x.clip();
          x.fillStyle = hu ? `rgb(${236 * lum | 0},${212 * lum | 0},${204 * lum | 0})` : `rgb(${238 * lum | 0},${228 * lum | 0},${202 * lum | 0})`; x.fillRect(-1, -1, 2, 2);
          const ix = e.gx * .46, iy = e.gy * .3 * o + (hu ? .06 : 0);
          if (hu) { x.strokeStyle = `rgba(170,40,40,${.5 * lum})`; x.lineWidth = .035; x.beginPath(); x.moveTo(-.95, .05); x.quadraticCurveTo(-.6, -.12, ix - .4, iy); x.moveTo(.95, .1); x.quadraticCurveTo(.7, .22, ix + .4, iy + .08); x.moveTo(-.8, .2); x.lineTo(ix - .35, iy + .15); x.stroke() }
          x.beginPath(); x.arc(ix, iy, .44, 0, 7); x.fillStyle = hu ? `rgb(${74 * lum | 0},${92 * lum | 0},${88 * lum | 0})` : `rgb(${(226 + e.hue * 20) * lum | 0},${(160 + e.hue * 30) * lum | 0},${(40 + e.hue * 30) * lum | 0})`; x.fill();
          x.lineWidth = .09; x.strokeStyle = hu ? `rgba(20,30,30,${.8 * lum})` : `rgba(96,48,6,${.85 * lum})`; x.stroke();
          x.beginPath(); x.arc(ix, iy, .3, 0, 7); x.lineWidth = .05; x.strokeStyle = hu ? 'rgba(150,160,140,.35)' : `rgba(255,232,150,${.5 * lum})`; x.stroke();
          x.beginPath(); x.arc(ix, iy, e.pup, 0, 7); x.fillStyle = '#06030c'; x.fill();
          x.beginPath(); x.arc(ix - .15, iy - .15 * o, .075, 0, 7); x.fillStyle = `rgba(255,255,255,${.9 * lum})`; x.fill();
          almond(o); x.lineWidth = .3; x.strokeStyle = hu ? 'rgba(90,30,30,.4)' : 'rgba(60,28,4,.42)'; x.stroke();   // the shadow the lid lays on it
          x.restore();
        }
        almond(Math.max(o, .02)); x.setTransform(1, 0, 0, 1, 0, 0);
        x.lineWidth = 1.15 * d; x.strokeStyle = hu ? `rgba(60,26,22,${lum})` : `rgba(48,24,4,${lum})`; x.stroke();
        if (hu) { x.setTransform(ax, ay, bx, by, px, py); x.beginPath(); x.moveTo(-.75, .62); x.quadraticCurveTo(0, 1.25, .75, .62); x.setTransform(1, 0, 0, 1, 0, 0); x.lineWidth = d; x.strokeStyle = `rgba(70,40,60,${.55 * lum})`; x.stroke() }   // what is under a tired eye
      }

      // ---------- what falls from them ----------
      const shed = []; let fid = 0, leaving = false;
      const drop = () => { if (shed.length > 4) return; const w = H.pick(wings); shed.push({ id: ++fid, x: w.tipx || cx, y: w.tipy || cy - U, ph: R() * 6, a: R() * 6, len: U * (.13 + R() * .07), t: 0, held: 0 }); H.hush(900, .6, .012, .3, 1.5) };
      st.shed = drop; st.feathers = () => shed.map(f => ({ x: f.x / d, y: f.y / d })); st.eye = () => { const e = rings[4].eyes.filter(e => !e.human).sort((a, b) => b.sr - a.sr)[0]; return [e.sx / d, e.sy / d] }; st.human = () => [hum.sx / d, hum.sy / d];   // for looking closely
      (function again() { H.after(5000 + R() * 9000, () => { if (!document.hidden && st.align < .8) drop(); again() }) })();

      // ---------- now and then, all of them look past you ----------
      let lookT = 0, lookX = 0, lookY = 0;
      const look = st.look = () => { const a = -.4 - R() * 2.3; lookT = 3 + R() * 1.6; lookX = cx + Math.cos(a) * U * 60; lookY = cy + Math.sin(a) * U * 60; H.tone(61.7, .05, .05, 4) };
      (function again() { H.after(38000 + R() * 60000, () => { if (!document.hidden && st.align < .3) look(); again() }) })();

      // ---------- hands ----------
      let press = null, flare = 0, clock = 0, tw = R() * 100, still = 0, lmx = P.x, lmy = P.y, hover = '';
      const eyeAt = (px, py) => { let b = null, bd = 1e9; for (const e of eyes) { const q = Math.hypot(px - e.sx, py - e.sy); if (q < Math.max(e.sr * 1.15, 13 * d) && q < bd) { bd = q; b = e } } return b };
      const ringAt = (px, py) => { let b = null, bd = U * .07; for (const r of rings) for (let i = 0; i < NS; i += 2) { const q = Math.hypot(px - (r.pi[i * 2] + r.po[i * 2]) / 2, py - (r.pi[i * 2 + 1] + r.po[i * 2 + 1]) / 2); if (q < bd) { bd = q; b = r } } return b };
      const featherAt = (px, py) => shed.find(f => Math.hypot(px - f.x, py - f.y) < Math.max(f.len * .7, 30 * d));
      const shut = (e, at, dur) => { e.c0 = at; e.c1 = at + dur };
      H.on(stage, 'pointerdown', ev => {
        if (leaving) return; const px = ev.clientX * d, py = ev.clientY * d, f = featherAt(px, py);
        if (f) {
          if (H.arm('f' + f.id)) { leaving = true; f.take = 1; H.blip(1320, 2, .02); H.after(600, () => H.go(H.fresh(['moths', 'starlings', 'attic']))) }
          else { f.held = 1; H.blip(990, 2.5, .02); H.blip(1485, 2, .01, 'sine', H.bus, .15); for (const e of eyes) { e.watch = f; e.wt = clock + 9 } }   // caught: it stays where your hand is, and every one of them watches it
          return;
        }
        if (Math.hypot(px - cx, py - cy) < U * .17) {
          if (H.arm('centre')) { leaving = true; flare = 3; H.tone(880, .03, .1, 3); H.after(900, () => H.go(H.fresh(['cathedral', 'oracle', 'witness']))) }
          else { flare = 1; for (const e of eyes) shut(e, clock + e.k * .16, 1.5); H.tone(293.7, .04, .05, 4); H.tone(440.5, .03, .3, 4) }   // they lower their eyes, ring by ring, outward
          return;
        }
        H.disarm(); press = { x: px, y: py, e: eyeAt(px, py), r: ringAt(px, py), moved: false, a: Math.atan2(py - cy, px - cx), da: 0 };
      });
      H.on(window, 'pointermove', ev => {
        if (!press) return; const px = ev.clientX * d, py = ev.clientY * d;
        if (Math.hypot(px - press.x, py - press.y) > 9 * d) press.moved = true;
        let a = Math.atan2(py - cy, px - cx), q = a - press.a; if (q > Math.PI) q -= TAU; if (q < -Math.PI) q += TAU; press.a = a; press.da += q;
      });
      const up = () => {
        const p = press; press = null; if (!p || p.moved || !p.e || leaving) return;
        const e = p.e; shut(e, clock, 7); H.blip(e.human ? 196 : 587 + R() * 200, 1.2, .02);
        for (const n of eyes) if (n !== e && Math.hypot(n.sx - e.sx, n.sy - e.sy) < U * .34) { n.watch = e; n.wt = clock + 3.5 + R() * 2.5 }   // the ones beside it turn to see what happened
      };
      H.on(window, 'pointerup', up); H.on(window, 'pointercancel', up);
      H.track(() => { stage.style.cursor = '' });

      H.loop(dt => {
        // ----- stillness, alignment -----
        const mv = Math.hypot(P.x - lmx, P.y - lmy); lmx = P.x; lmy = P.y;
        still = mv < 1.5 && !P.down && !leaving ? still + dt : 0;
        const was = st.align;
        if (st.pin != null) st.align = st.pin;
        else if (still > 2.5) st.align = Math.min(1, st.align + dt / 19);
        else if (st.align > 0) { if (still === 0 && was > .25 && !st.broke) { st.broke = true; for (const r of rings) r.av += (R() - .5) * 2.4 * was; H.thud(90, 1.2, .2 * was); H.hush(2400, .5, .03 * was, .02, 2) } st.align = Math.max(0, st.align - dt * (.35 + st.align * 1.6)) }
        if (st.align === 0 || st.align > was) st.broke = false;
        const al = st.align, ea = sst(0, 1, al), ts = 1 - sst(.82, 1, al);
        if (al >= 1 && !leaving) { st.hold += dt; if (st.hold > 8 && st.pin == null) { leaving = true; H.lose('wheels', 'the moment it looked at all of you at once', 'wheels'); H.go(H.fresh(['stillness', 'orbit'])) } } else st.hold = 0;
        clock += dt; tw += dt * ts; flare = Math.max(0, flare - dt * (flare > 1.5 ? 0 : .6)); lookT -= dt;
        const mx = P.x * d, my = P.y * d;

        // ----- the rings turn -----
        for (const r of rings) {
          if (press && press.r === r && press.moved) { r.av += (press.da / Math.max(dt, .016) * .3 - r.av) * Math.min(1, dt * 2.2) }   // it gives, slowly: it is heavier than you
          else r.av *= Math.exp(-dt * .55);
          r.th += (r.sp * ts + r.av) * dt;
          const b = Math.min(1.32, r.b0 + .32 * Math.sin(tw * r.bs + r.bp)) * (1 - ea), a = r.a0 + tw * r.da;
          r.ca = Math.cos(a); r.sa = Math.sin(a); r.cb = Math.cos(b); r.sb = Math.sin(b);
          for (let i = 0; i <= NS; i++) {
            const u = i / NS * TAU, cu = Math.cos(u), su = Math.sin(u), z = su * r.sb * r.r, p = (1 + z * .16) * U, X = cu * r.ca - su * r.cb * r.sa, Y = cu * r.sa + su * r.cb * r.ca;
            r.pi[i * 2] = cx + X * (r.r - r.w) * p; r.pi[i * 2 + 1] = cy + Y * (r.r - r.w) * p; r.po[i * 2] = cx + X * (r.r + r.w) * p; r.po[i * 2 + 1] = cy + Y * (r.r + r.w) * p; r.pz[i] = z;
          }
          // blinks travel
          for (let k = r.waves.length; k--;) { const w = r.waves[k], p0 = w.d; w.d += dt * w.v * ts; for (const e of r.eyes) { const o = (((e.u - w.u) * w.dir) % TAU + TAU) % TAU; if (o >= p0 && o < w.d && !e.human) e.bl = e.bd } if (w.d >= TAU) { r.waves.splice(k, 1); if (R() < .55) { const n = rings[r.k + (R() < .5 ? 1 : -1)]; n && n.waves.push({ u: w.u, dir: w.dir, d: 0, v: w.v }) } } }
          if (R() < dt * .11 && al < .85) r.waves.push({ u: R() * TAU, dir: R() < .5 ? 1 : -1, d: 0, v: 2.5 + R() * 3 });
        }
        if (press) press.da = 0;
        for (const w of wings) { for (let k = w.waves.length; k--;) { const q = w.waves[k], p0 = q.d; q.d += dt * 5 * ts; for (const e of w.eyes) if (e.u >= p0 && e.u < q.d) e.bl = e.bd; if (q.d >= TAU) w.waves.splice(k, 1) } if (R() < dt * .1 && al < .85) w.waves.push({ d: 0 }) }
        if (R() < dt * .08) hum.bl = hum.bd;

        // ----- every eye finds you: wait, jump, fall a little short, correct, settle -----
        const thr = 7 * d, calm = 1 - sst(.55, 1, al);
        for (const e of eyes) {
          let tx = mx, ty = my, lat = e.lat;
          if (lookT > 0 && !e.human) { tx = lookX; ty = lookY; lat = .03 + e.lat * .12 }
          else if (e.watch && clock < e.wt) { tx = e.watch.sx ?? e.watch.x; ty = e.watch.sy ?? e.watch.y }
          else if (e.human && Math.sin(clock * .13 + 1) > .78) { tx = e.sx - U * .2; ty = e.sy + U * .6 }   // it looks at the floor a while
          const dd = Math.hypot(tx - e.ax, ty - e.ay);
          if (dd > thr) { e.wait += dt; if (e.wait >= e.need) { const k = dd < 50 * d ? 1 : .8 + R() * .28; e.ax = mix(e.ax, tx, k); e.ay = mix(e.ay, ty, k); e.wait = 0; e.need = .08 + R() * .1 } }
          else { e.wait = 0; e.need = lat * (.6 + R() * .8) }
          const dx = e.ax - e.sx, dy = e.ay - e.sy, dist = Math.hypot(dx, dy) || 1, mag = Math.min(1, dist / (U * .5)) * calm, n1 = Math.hypot(e.e1x, e.e1y) || 1, n2 = Math.hypot(e.e2x, e.e2y) || 1;
          const gx = (dx * e.e1x + dy * e.e1y) / dist / n1 * mag, gy = (dx * e.e2x + dy * e.e2y) / dist / n2 * mag, q = 1 - Math.exp(-dt * (e.human ? 9 : 30));
          e.gx += (gx - e.gx) * q; e.gy += (gy - e.gy) * q;
          e.bl = al > .9 ? 0 : Math.max(0, e.bl - dt);
          const lt = clock >= e.c0 && clock < e.c1 ? 0 : e.bl > 0 ? 0 : 1;
          e.lid += (lt - e.lid) * (1 - Math.exp(-dt * (lt ? (e.human ? 5 : 11) : 22)));
          e.pup += ((lookT > 0 ? .11 : .2 + .17 * ea + flare * .05) - e.pup) * Math.min(1, dt * 5);
        }

        // ----- paint -----
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(bg, 0, 0);
        for (const w of wings) { const tf = mix(.6 + .4 * Math.sin(tw * .19 + w.ph + w.sg * .22), w.front ? .3 : 1, ea); w.pf = w.f; w.f = tf }
        for (const w of wings) if (!w.front) drawWing(w, tw, 1);
        // the wings are lit from the middle and nowhere else
        { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; const g = x.createRadialGradient(cx, cy, U * .25, cx, cy, U * 1.75); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#d9cdb8'); g.addColorStop(.62, '#6f6890'); g.addColorStop(1, '#19163a'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'source-over' }
        let ii = 0;
        for (const r of rings) { for (let i = 0; i < NS; i++) all[ii++].z = (r.pz[i] + r.pz[i + 1]) / 2; for (const e of r.eyes) all[ii++].z = Math.sin(e.u + r.th) * r.sb * r.r + .002 }
        items.sort((a, b) => a.z - b.z);
        const L = .6 + .4 * ea + flare * .5 + .03 * Math.sin(tw * 1.7) + .02 * Math.sin(tw * 4.3);
        let lit = false;
        const light = () => {
          lit = true; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'lighter';
          let g = x.createRadialGradient(cx, cy, 0, cx, cy, U * (1.3 + .5 * ea)); g.addColorStop(0, `rgba(255,226,150,${.42 * L})`); g.addColorStop(.22, `rgba(255,176,80,${.15 * L})`); g.addColorStop(.6, `rgba(90,70,190,${.04 * L})`); g.addColorStop(1, 'rgba(60,40,160,0)');
          x.fillStyle = g; x.fillRect(0, 0, W, Hh);
          for (let i = 0; i < 44; i++) {   // it has no edge, only directions
            const a = i / 44 * TAU + tw * .013 + Math.sin(i * 7.3) * .05, ln = U * (.45 + .95 * Math.abs(Math.sin(i * 3.7 + tw * .23 + Math.sin(i * 1.3) * 3))) * (1 + .5 * ea), wd = .012 + .02 * Math.abs(Math.sin(i * 5.1));
            const rg = x.createLinearGradient(cx, cy, cx + Math.cos(a) * ln, cy + Math.sin(a) * ln); rg.addColorStop(0, `rgba(255,236,180,${.2 * L})`); rg.addColorStop(1, 'rgba(255,220,150,0)');
            x.fillStyle = rg; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - wd) * ln, cy + Math.sin(a - wd) * ln); x.lineTo(cx + Math.cos(a + wd) * ln, cy + Math.sin(a + wd) * ln); x.fill();
          }
          const cr = U * (.36 + .16 * ea + .1 * Math.min(1, flare)); g = x.createRadialGradient(cx, cy, 0, cx, cy, cr); g.addColorStop(0, '#fff'); g.addColorStop(.14, '#fff'); g.addColorStop(.3, 'rgba(255,246,216,.7)'); g.addColorStop(.55, `rgba(255,216,140,${.26 * L})`); g.addColorStop(1, 'rgba(255,200,110,0)');
          x.fillStyle = g; x.beginPath(); x.arc(cx, cy, cr, 0, 7); x.fill();
          x.globalCompositeOperation = 'source-over';
        };
        for (const it of items) {
          if (!lit && it.z >= 0) light();
          const r = it.r, z = it.z;
          if (it.e) {
            const e = it.e, g = e.grp, u = e.u + g.th, cu = Math.cos(u), su = Math.sin(u), p = (1 + su * g.sb * g.r * .16) * U;
            const X = cu * g.ca - su * g.cb * g.sa, Y = cu * g.sa + su * g.cb * g.ca, TX = -su * g.ca - cu * g.cb * g.sa, TY = -su * g.sa + cu * g.cb * g.ca;
            drawEye(e, TX * EL * p, TY * EL * p, X * g.w * 1.2 * p, Y * g.w * 1.2 * p, cx + X * g.r * p, cy + Y * g.r * p, 1 - H.clamp(-z * .9, 0, .6));
            continue;
          }
          const i = it.i, um = (i + .5) / NS * TAU, hl = Math.pow(.5 + .5 * Math.cos(2 * um + r.k * 1.3 + tw * .04), 2), dep = H.clamp(-z * 1.15, 0, .72), fc = (.5 + .5 * r.cb) * (1 + (.25 + .5 * ea) * (1 - r.r));
          const cr = mix(mix(104, 255, hl) * fc, 26, dep) | 0, cg = mix(mix(64, 214, hl) * fc, 20, dep) | 0, cb = mix(mix(18, 122, hl) * fc, 66, dep) | 0;
          x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.moveTo(r.pi[i * 2], r.pi[i * 2 + 1]); x.lineTo(r.po[i * 2], r.po[i * 2 + 1]); x.lineTo(r.po[i * 2 + 2] * 1.25 - r.po[i * 2] * .25, r.po[i * 2 + 3] * 1.25 - r.po[i * 2 + 1] * .25); x.lineTo(r.pi[i * 2 + 2] * 1.25 - r.pi[i * 2] * .25, r.pi[i * 2 + 3] * 1.25 - r.pi[i * 2 + 1] * .25); x.closePath();
          x.fillStyle = `rgb(${cr},${cg},${cb})`; x.fill();
          x.beginPath(); x.moveTo(r.po[i * 2], r.po[i * 2 + 1]); x.lineTo(r.po[i * 2 + 2], r.po[i * 2 + 3]); x.moveTo(r.pi[i * 2], r.pi[i * 2 + 1]); x.lineTo(r.pi[i * 2 + 2], r.pi[i * 2 + 3]); x.strokeStyle = `rgba(255,240,190,${.75 * (1 - dep)})`; x.lineWidth = 1.3 * d; x.stroke();
        }
        if (!lit) light();
        for (const w of wings) if (w.front) drawWing(w, tw, 1);
        x.setTransform(1, 0, 0, 1, 0, 0);
        // the light gets in front of everything a little
        { x.globalCompositeOperation = 'lighter'; const vr = U * (.55 + .75 * ea + .3 * Math.min(1, flare)), g = x.createRadialGradient(cx, cy, 0, cx, cy, vr), a = .12 + .5 * ea + .3 * Math.min(1, flare); g.addColorStop(0, `rgba(255,246,214,${a})`); g.addColorStop(.4, `rgba(255,214,140,${a * .35})`); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'source-over' }
        // feathers, falling
        let fh = null;
        for (let k = shed.length; k--;) {
          const f = shed[k]; f.t += dt * ts;
          const armed = H._arm?.k === 'f' + f.id && performance.now() - H._arm.t < 9000; if (f.held && !armed && !f.take) f.held = 0;
          if (f.held) { f.x += (mx - f.x) * Math.min(1, dt * 4); f.y += (my - 26 * d - f.y) * Math.min(1, dt * 4); f.a += (-1.2 - f.a) * Math.min(1, dt * 3) }
          else { const sw = Math.sin(f.t * 1.3 + f.ph); f.x += sw * 26 * d * dt * ts; f.y += (16 + 12 * Math.cos(f.t * 2.6 + f.ph * 2)) * d * dt * ts; f.a = 1.2 + sw * .9 }
          if (f.y > Hh + f.len) { shed.splice(k, 1); continue }
          const gl = f.take ? 1 : f.held ? .6 + .2 * Math.sin(clock * 5) : 0;
          if (gl) { x.shadowColor = 'rgba(255,214,130,.95)'; x.shadowBlur = (14 + 30 * gl) * d }
          feather(f.x - Math.cos(f.a) * f.len / 2, f.y - Math.sin(f.a) * f.len / 2, f.a, f.len, .16 * Math.cos(f.t * .9 + f.ph), GS, 'rgba(90,70,60,.5)'); x.shadowBlur = 0;
          if (Math.hypot(mx - f.x, my - f.y) < Math.max(f.len * .7, 30 * d)) fh = f;
        }
        x.setTransform(1, 0, 0, 1, 0, 0);
        // dark at the edges, the way a painted panel darkens
        { x.globalCompositeOperation = 'multiply'; const g = x.createRadialGradient(cx, cy, U * .5, cx, cy, Math.hypot(W, Hh) * .56); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#b4aec6'); g.addColorStop(1, '#262040'); x.fillStyle = g; x.fillRect(0, 0, W, Hh) }
        // bloom
        b1.getContext('2d').drawImage(cv.c, 0, 0, b1.width, b1.height); b2.getContext('2d').drawImage(b1, 0, 0, b2.width, b2.height);
        x.globalCompositeOperation = 'lighter'; x.imageSmoothingQuality = 'high'; x.globalAlpha = .2 + .25 * ea; x.drawImage(b2, 0, 0, W, Hh); x.globalAlpha = .09; x.drawImage(b1, 0, 0, W, Hh);
        // at the end of the hold the light is all there is
        const wo = Math.max(sst(5.5, 8.4, st.hold) * .9, flare > 1.5 ? (3 - flare) * 2 : 0); if (wo > 0) { x.globalAlpha = Math.min(1, wo); x.fillStyle = '#fff8e6'; x.fillRect(0, 0, W, Hh) }
        // grain (it stops too)
        x.globalCompositeOperation = 'overlay'; x.globalAlpha = .2; if (ts > .02) { st.gx = R() * 192 | 0; st.gy = R() * 192 | 0 }
        x.setTransform(d, 0, 0, d, -st.gx || 0, -st.gy || 0); x.fillStyle = gpat; x.fillRect(0, 0, W / d + 192, Hh / d + 192);
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';

        if (!H.touch) { const h = fh || Math.hypot(mx - cx, my - cy) < U * .17 || eyeAt(mx, my) ? 'pointer' : press?.moved && press.r ? 'grabbing' : ringAt(mx, my) ? 'grab' : ''; if (h !== hover) stage.style.cursor = hover = h }

        if (s) {
          const t = H.ac.currentTime, tight = sst(0, .92, al);
          s.out.gain.setTargetAtTime(1 - sst(.9, 1, al), t, .12);
          s.V.forEach((v, i) => v.o.frequency.setTargetAtTime(146.83 * Math.pow(2, mix(Math.log2(v.r) + v.c / 1200, Math.log2(v.u), tight)), t, .3));
          s.glass.gain.setTargetAtTime(.012 * al * al * al, t, .3);
          let wv = 0; for (const w of wings) wv += Math.abs(w.f - w.pf); s.wg.gain.setTargetAtTime(Math.min(.12, .012 + wv / Math.max(dt, .016) * .22), t, .25);
          let gv = 0; for (const r of rings) gv = Math.max(gv, Math.abs(r.av)); s.gg.gain.setTargetAtTime(Math.min(.09, gv * .1), t, .15);
        }
      });
    },
    sound(ac, bus) {
      const out = H.gain(1, bus), ch = H.gain(1, null);
      // a choir with no mouths: saws through the shape of a held vowel
      for (const [f, q, g] of [[540, 6, .5], [960, 8, .28], [2450, 9, .07]]) ch.connect(H.filter('bandpass', f, q, H.gain(g, out)));
      const V = [[1, 1], [1.122, 1], [1.189, 1], [1.335, 1], [1.498, 1.5], [1.782, 2], [2.245, 2], [.749, .5], [.5, .5]].map(([r, u], i) => {
        const o = H.osc('sawtooth', 146.83 * r, H.gain(.016, ch)); H.lfo(4.3 + i * .31, 146.83 * r * .004, o.frequency);
        return { o, r, u, c: (Math.random() - .5) * 60 };
      });
      const breath = H.gain(.004, ch); H.noise(breath);
      const glass = H.gain(0, out); H.osc('sine', 146.83 * 8, glass); H.osc('sine', 146.83 * 8.02, glass);
      const wg = H.gain(.012, out); H.noise(H.filter('lowpass', 170, .7, wg));   // the wings move a great deal of air
      const gg = H.gain(0, out); H.osc('sawtooth', 36.7, H.filter('lowpass', 130, 4, gg)); H.osc('sawtooth', 55.3, H.filter('lowpass', 130, 4, gg));   // gold, turning against its will
      H.osc('sine', 36.71, H.gain(.05, out));
      s = { out, V, glass, wg, gg };
    }
  });
}
