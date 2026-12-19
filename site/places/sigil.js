// The sigil: draw. When you stop, the shape is read, and it opens what it opens.
// circle → orrery · triangle → cathedral · line → the source · spiral → the well · cross → underneath · anything else → fever
{
  let s = null;
  const DEST = { circle: 'orrery', triangle: 'cathedral', line: 'machine', spiral: 'well', cross: 'under', scrawl: 'fever' };
  function read(strokes) {
    const st = strokes.filter(p => p.length > 4);
    if (!st.length) return null;
    const feat = p => {
      let L = 0, turn = 0, corners = 0;
      for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      // resample direction every ~L/40 to measure turning and corners
      const step = Math.max(4, L / 40), pts = [p[0]]; let acc = 0;
      for (let i = 1; i < p.length; i++) { acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc >= step) { pts.push(p[i]); acc = 0 } }
      let prev = null;
      for (let i = 1; i < pts.length; i++) {
        const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        if (prev != null) { let da = a - prev; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; turn += da; if (Math.abs(da) > .9) corners++ }
        prev = a;
      }
      const close = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) / L;
      const straight = Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) / L;
      return { L, turn: Math.abs(turn), corners, close, straight };
    };
    const f = st.map(feat);
    if (st.length === 2 && f.every(q => q.straight > .85)) return 'cross';
    if (st.length > 2) return 'scrawl';
    const q = f[0];
    if (q.straight > .9) return 'line';
    if (q.turn > 9) return 'spiral';
    if (q.close < .15 && q.corners >= 2 && q.corners <= 4 && q.turn > 4.5 && q.turn < 8) return 'triangle';
    if (q.close < .18 && q.turn > 4.8 && q.turn < 8.5) return 'circle';
    return 'scrawl';
  }
  H.place('sigil', {
    title: 'the sigil', color: '#b070ff', wet: .7,
    enter() {
      s = null;
      const m = H.mem; m.sigils = m.sigils || [];
      const cv = H.canvas2d(), x = cv.x;
      let strokes = [], cur = null, idle = 0, glow = 0, verdict = null, gone = false, now0 = 1;
      const old = m.sigils.slice(-6);   // ghosts of sigils you drew before
      // the candles can be pinched out and lit again. the darker it gets, the more you see of what you drew before
      const out = Array(7).fill(0), candle = (px, py) => { const R = Math.min(innerWidth, innerHeight) * .38 * 1.2; for (let k = 0; k < 7; k++) { const an = k / 7 * 6.2832 - 1.5708; if (Math.hypot(px - innerWidth / 2 - Math.cos(an) * R, py - innerHeight / 2 - Math.sin(an) * R + 4) < 22) return k } return -1 };
      H.on(stage, 'pointerdown', e => { const k = candle(e.clientX, e.clientY); if (k >= 0) { out[k] = out[k] ? 0 : now0; H.thud(out[k] ? 500 : 1800, .3, .15); if (out.every(Boolean)) H.whisper('there. now you can see them', 3500); return } if (verdict) return; cur = [[e.clientX, e.clientY]]; strokes.push(cur); idle = 0 });
      H.on(window, 'pointermove', e => { if (cur) { cur.push([e.clientX, e.clientY]); idle = 0; if (s && Math.random() < .3) H.blip(600 + (1 - P.ny) * 900, .15, .01, 'triangle') } });
      H.on(window, 'pointerup', () => { cur = null });
      let floor = null; H.track(() => { stage.style.cursor = '' });
      const paintFloor = (W, Hh, d) => {   // slate, chalk rings, runes: painted once
        const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
        const lw = Math.ceil(W / 6), lh = Math.ceil(Hh / 6), sm = document.createElement('canvas'); sm.width = lw; sm.height = lh;
        const sg = sm.getContext('2d'), id = sg.createImageData(lw, lh), rnd = H.rng(7);
        const val = (px, py, f) => { const ix = Math.floor(px * f), iy = Math.floor(py * f), fx = px * f - ix, fy = py * f - iy, h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v) }; const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (h(ix, iy) * (1 - sx) + h(ix + 1, iy) * sx) * (1 - sy) + (h(ix, iy + 1) * (1 - sx) + h(ix + 1, iy + 1) * sx) * sy };
        for (let yy = 0; yy < lh; yy++) for (let xx = 0; xx < lw; xx++) {
          const n = val(xx, yy, .05) * .5 + val(xx, yy, .13) * .3 + val(xx, yy, .4) * .2, vein = Math.pow(1 - Math.abs(Math.sin((xx * .03 + yy * .05 + val(xx, yy, .03) * 6))), 18);
          const o = (yy * lw + xx) * 4, v = 14 + n * 22 + vein * 14 + rnd() * 5; id.data[o] = v * .95; id.data[o + 1] = v * .85; id.data[o + 2] = v * 1.15; id.data[o + 3] = 255 }
        sg.putImageData(id, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(sm, 0, 0, W, Hh);
        const vg = g.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, Math.max(W, Hh) * .7); vg.addColorStop(0, 'rgba(60,30,80,.15)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, Hh);
        const R0 = Math.min(W, Hh) * .38, chalk = (r, a) => {   // chalk: a soft smear where the stick dragged, and the dust it left, heavier where the hand pressed
          g.strokeStyle = `rgba(225,215,240,${a * .22})`; g.lineWidth = 3.4 * d; g.beginPath(); g.arc(W / 2, Hh / 2, r, 0, 7); g.stroke();
          for (let k = 0, n = r / d * 16 | 0; k < n; k++) { const an = rnd() * 6.2832, press = .3 + .7 * val(Math.cos(an) * 2.5 + 5, Math.sin(an) * 2.5 + 5 + r * .01, 1), j = (rnd() + rnd() + rnd() - 1.5) * 1.5 * d, sz = (.5 + rnd() * .9) * d;
            g.fillStyle = `rgba(234,226,246,${Math.min(1, a * 2.2 * press * (.25 + rnd() * .9))})`; g.fillRect(W / 2 + Math.cos(an) * (r + j), Hh / 2 + Math.sin(an) * (r + j), sz, sz) } };
        chalk(R0, .22); chalk(R0 * 1.09, .18); chalk(R0 * .97, .08);
        for (let k = 0; k < 40; k++) {   // runes between the rings
          const an = k / 40 * 6.2832, rx = W / 2 + Math.cos(an) * R0 * 1.045, ry = Hh / 2 + Math.sin(an) * R0 * 1.045, sz = R0 * .028;
          g.save(); g.translate(rx, ry); g.rotate(an + 1.5708); g.strokeStyle = 'rgba(225,215,240,.2)'; g.lineWidth = 1.1 * d; g.beginPath();
          const nseg = 2 + (rnd() * 3 | 0); for (let q = 0; q < nseg; q++) { const p0 = [(rnd() - .5) * 2, (rnd() - .5) * 2], p1 = [(rnd() - .5) * 2, (rnd() - .5) * 2]; g.moveTo(p0[0] * sz, p0[1] * sz); if (rnd() < .3) g.arc(p0[0] * sz, p0[1] * sz, sz * .5, 0, 3.14); else g.lineTo(p1[0] * sz, p1[1] * sz) }
          g.stroke(); g.restore();
        }
        return c;
      };
      const path = (pts, k) => { x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px * k, py * k) : x.moveTo(px * k, py * k)); x.stroke() };
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        if (!floor || floor.width !== W || floor.height !== Hh) floor = paintFloor(W, Hh, d);
        x.drawImage(floor, 0, 0);
        x.lineCap = x.lineJoin = 'round';
        now0 = now; const dark = out.filter(Boolean).length / 7; if (dark) { x.fillStyle = `rgba(0,0,0,${dark * .55})`; x.fillRect(0, 0, W, Hh) }
        x.strokeStyle = `rgba(210,200,230,${.06 + dark * dark * .4})`; x.lineWidth = 2 * d;
        for (const o of old) for (const p of o.s) path(p.map(([a, b]) => [a * innerWidth, b * innerHeight]), d);
        // seven candles around the circle
        const R0 = Math.min(W, Hh) * .38;
        for (let k = 0; k < 7; k++) {
          const an = k / 7 * 6.2832 - 1.5708, cx = W / 2 + Math.cos(an) * R0 * 1.2, cy = Hh / 2 + Math.sin(an) * R0 * 1.2, f = .8 + .2 * Math.sin(now * 9 + k * 2) + Math.random() * .08, lit = !out[k];
          if (lit) { const gl = x.createRadialGradient(cx, cy - 6 * d, 0, cx, cy - 6 * d, 96 * d * f); gl.addColorStop(0, `rgba(255,176,86,${.2 * f})`); gl.addColorStop(.22, `rgba(255,150,60,${.09 * f})`); gl.addColorStop(.6, `rgba(255,120,40,${.025 * f})`); gl.addColorStop(1, 'rgba(255,120,40,0)');
            x.fillStyle = gl; x.beginPath(); x.arc(cx, cy - 6 * d, 96 * d * f, 0, 7); x.fill() }
          // wax: a stub with a soft lip, lit from its own flame, and one run down the side
          const wg = x.createLinearGradient(cx - 3.5 * d, 0, cx + 3.5 * d, 0), wl = lit ? 1 : .5; wg.addColorStop(0, `rgb(${120 * wl | 0},${110 * wl | 0},${92 * wl | 0})`); wg.addColorStop(.45, `rgb(${236 * wl | 0},${224 * wl | 0},${196 * wl | 0})`); wg.addColorStop(1, `rgb(${150 * wl | 0},${138 * wl | 0},${116 * wl | 0})`);
          x.fillStyle = wg; x.beginPath(); x.moveTo(cx - 3.5 * d, cy - 1.5 * d); x.quadraticCurveTo(cx, cy - 3 * d, cx + 3.5 * d, cy - 1.5 * d); x.lineTo(cx + 3.5 * d, cy + 13 * d); x.quadraticCurveTo(cx, cy + 14.5 * d, cx - 3.5 * d, cy + 13 * d); x.closePath(); x.fill();
          const side = k % 2 ? 1 : -1; x.beginPath(); x.ellipse(cx + side * 3.3 * d, cy + (3 + k % 3 * 2) * d, 1.1 * d, (2.5 + k % 4) * d, 0, 0, 7); x.fill();
          if (lit) { const tg = x.createLinearGradient(0, cy - 3 * d, 0, cy + 7 * d); tg.addColorStop(0, `rgba(255,196,110,${.55 * f})`); tg.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = tg; x.fillRect(cx - 3.5 * d, cy - 3 * d, 7 * d, 10 * d) }
          x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx, cy + 14.5 * d, 5 * d, 1.3 * d, 0, 0, 7); x.fill();
          x.strokeStyle = '#1c1612'; x.lineWidth = d; x.beginPath(); x.moveTo(cx, cy - 2.2 * d); x.lineTo(cx + .5 * d, cy - 5 * d); x.stroke();
          if (!lit) { const sm = now - out[k]; if (sm < 4) { x.strokeStyle = `rgba(200,195,210,${.25 * (1 - sm / 4)})`; x.lineWidth = d; x.beginPath(); for (let j = 0; j < 12; j++) x.lineTo(cx + Math.sin(now * 2 + j * .7) * j * .8 * d, cy - 5 * d - j * 4 * d * (1 + sm * .3)); x.stroke() } continue }   // a wick, and smoke going up
          // the flame: it shies from a hand that comes near
          const hx = cx - P.x * d, hy = cy - 8 * d - P.y * d, hd = Math.hypot(hx, hy) + 1, shy = Math.max(0, 1 - hd / (90 * d)), lean = (Math.sin(now * 5 + k) * .8 + Math.sin(now * 2.3 + k * 3) * .5 + hx / hd * shy * 7) * d, fh = (11 + shy * 2) * d * f, by = cy - 4 * d;
          const hg = x.createRadialGradient(cx, by - fh * .45, 0, cx, by - fh * .45, 13 * d); hg.addColorStop(0, `rgba(255,200,110,${.5 * f})`); hg.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = hg; x.beginPath(); x.arc(cx, by - fh * .45, 13 * d, 0, 7); x.fill();
          const flame = (w, h, y0) => { x.beginPath(); x.moveTo(cx, y0); x.bezierCurveTo(cx + w, y0 - h * .1, cx + w * .9 + lean * .4, y0 - h * .55, cx + lean, y0 - h); x.bezierCurveTo(cx - w * .9 + lean * .4, y0 - h * .55, cx - w, y0 - h * .1, cx, y0); x.fill() };
          const fg = x.createLinearGradient(0, by, 0, by - fh); fg.addColorStop(0, 'rgba(96,130,255,.55)'); fg.addColorStop(.22, 'rgba(255,150,50,.9)'); fg.addColorStop(.6, 'rgba(255,196,96,.95)'); fg.addColorStop(1, 'rgba(255,236,180,.55)');
          x.fillStyle = fg; flame(2.7 * d, fh, by); x.fillStyle = 'rgba(255,248,224,.9)'; flame(1.2 * d, fh * .55, by - 1.5 * d);
          x.strokeStyle = 'rgba(190,184,204,.045)'; x.lineWidth = 1.4 * d; x.beginPath(); for (let j = 0; j < 9; j++) x.lineTo(cx + lean + Math.sin(now * 1.1 + j * .8 + k) * j * 1.1 * d, by - fh - j * 5 * d); x.stroke();
        }
        const pd = Math.hypot(P.x * d - W / 2, P.y * d - Hh / 2) / R0;   // inside the circle the slate wakes under you, asking to be marked
        if (!verdict && !cur && pd < 1.15) { const a = (1 - pd / 1.15) * (.5 + .1 * Math.sin(now * 3)), cg = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, 46 * d); cg.addColorStop(0, `rgba(215,190,255,${.4 * a})`); cg.addColorStop(1, 'rgba(160,110,255,0)'); x.fillStyle = cg; x.beginPath(); x.arc(P.x * d, P.y * d, 46 * d, 0, 7); x.fill(); x.fillStyle = `rgba(235,225,250,${.8 * a})`; x.beginPath(); x.arc(P.x * d, P.y * d, 1.4 * d, 0, 7); x.fill() }
        if (!H.touch) stage.style.cursor = verdict ? '' : 'crosshair';
        if (!cur && strokes.length && !verdict) { idle += dt; if (idle > 1.3) {
          verdict = read(strokes) || 'scrawl';
          m.sigils.push({ s: strokes.map(p => p.filter((_, i) => i % 3 === 0).map(([a, b]) => [+(a / innerWidth).toFixed(3), +(b / innerHeight).toFixed(3)])), k: verdict });
          if (m.sigils.length > 12) m.sigils.shift();
          H.lose('sigil', `a ${verdict} you drew`, 'sigil'); H.whisper(verdict, 4000);
          if (s) { H.blip(220, 5, .12); H.blip(330, 5, .08, 'sine', H.bus, .2); H.blip(440 * (verdict === 'scrawl' ? 1.06 : 1), 5, .06, 'sine', H.bus, .4) }
        } }
        if (verdict) { glow = Math.min(1, glow + dt * .5); if (glow >= 1 && !gone) { gone = true; H.go(DEST[verdict]) } }
        x.shadowColor = '#c890ff'; x.shadowBlur = (10 + glow * 40) * d;
        x.strokeStyle = `rgba(${200 + glow * 55},${160 + glow * 95},255,${.85})`; x.lineWidth = (2.5 + glow * 2) * d;
        for (const p of strokes) path(p, d);
        x.shadowBlur = 0;
        x.strokeStyle = `rgba(250,244,255,${.55 + glow * .4})`; x.lineWidth = (.9 + glow) * d; for (const p of strokes) path(p, d);   // a bright thread down the middle of the mark
        if (verdict) { x.fillStyle = `rgba(230,210,255,${glow * .6})`; x.font = `italic ${14 * d}px Georgia`; x.textAlign = 'center'; x.fillText(verdict, W / 2, Hh * .9); x.textAlign = 'left' }
      });
    },
    sound(ac, bus) {
      const d = H.gain(.03, bus); H.osc('sine', 73.4, d); H.osc('sine', 73.9, H.gain(.5, d)); H.lfo(.05, .01, d.gain); H.osc('sine', 110.2, H.gain(.015, bus));
      const ng = H.gain(.04, bus), nf = H.filter('bandpass', 1200, 12, ng); H.noise(nf); H.lfo(.027, 400, nf.frequency);   // a draught finding the gap under a door
      // the candles: small dry sounds, never in time
      H.every(140, () => { if (Math.random() < .16) H.thud(3500 + Math.random() * 4000, .02, .012 + Math.random() * .03) });
      // voices that are not quite voices, one note each, from behind the stone
      const vox = H.filter('bandpass', 700, 4, bus); H.lfo(.09, 150, vox.frequency);
      H.sometimes(10000, 30000, () => { const f = 146.8 * H.pick([1, 1.189, 1.335, 1.5, 2]); H.tone(f, .05, 3, 5, 'sawtooth', vox); H.tone(f * 1.006, .04, 3.5, 5, 'sawtooth', vox) });
      s = {};
    }
  });
}
