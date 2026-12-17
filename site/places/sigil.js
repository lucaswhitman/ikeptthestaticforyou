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
      let strokes = [], cur = null, idle = 0, glow = 0, verdict = null, gone = false;
      const old = m.sigils.slice(-6);   // ghosts of sigils you drew before
      H.on(stage, 'pointerdown', e => { if (verdict) return; cur = [[e.clientX, e.clientY]]; strokes.push(cur); idle = 0 });
      H.on(window, 'pointermove', e => { if (cur) { cur.push([e.clientX, e.clientY]); idle = 0; if (s && Math.random() < .3) H.blip(600 + (1 - P.ny) * 900, .15, .01, 'triangle') } });
      H.on(window, 'pointerup', () => { cur = null });
      const path = (pts, k) => { x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px * k, py * k) : x.moveTo(px * k, py * k)); x.stroke() };
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        const bg = x.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, Math.max(W, Hh) * .7);
        bg.addColorStop(0, '#1c1028'); bg.addColorStop(1, '#06030a'); x.fillStyle = bg; x.fillRect(0, 0, W, Hh);
        x.lineCap = x.lineJoin = 'round';
        x.strokeStyle = 'rgba(176,112,255,.07)'; x.lineWidth = 2 * d;
        for (const o of old) for (const p of o.s) path(p.map(([a, b]) => [a * innerWidth, b * innerHeight]), d);
        // a faint circle of salt, so it feels like a place for this
        x.strokeStyle = 'rgba(220,200,255,.06)'; x.lineWidth = d; x.beginPath(); x.arc(W / 2, Hh / 2, Math.min(W, Hh) * .38, 0, 7); x.stroke();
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
        if (verdict) { x.fillStyle = `rgba(230,210,255,${glow * .6})`; x.font = `italic ${14 * d}px Georgia`; x.textAlign = 'center'; x.fillText(verdict, W / 2, Hh * .9); x.textAlign = 'left' }
      });
    },
    sound(ac, bus) {
      H.osc('sine', 73.4, H.gain(.03, bus)); H.osc('sine', 110.2, H.gain(.015, bus));
      H.noise(H.filter('bandpass', 1200, 12, H.gain(.01, bus)));
      s = {};
    }
  });
}
