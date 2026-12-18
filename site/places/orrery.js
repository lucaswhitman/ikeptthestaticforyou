// The orrery: a machine of heavens. Each ring sings when its planet crosses the top.
// Touch a ring to stop or free it. Stop them all in a line and the heavens open. The sun is a door.
{
  let s = null;
  const RATIO = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
  H.place('orrery', {
    title: 'the orrery', color: '#c9a050', wet: .85,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, R = H.rng(H.hash('orrery' + (H.mem.first || 0)));
      const rings = RATIO.map((q, i) => ({ a: R() * 6.28, w: (.35 / (i + 1)) * (R() < .5 ? 1 : -1) * (1 + R() * .4), stop: false, glyph: [...Array(5)].map(() => [R() * 6.28, R() * 6.28]), last: 0 }));
      const stars = [...Array(260)].map(() => [R(), R(), R()]);
      let open = 0, gone = false;
      const geo = () => { const W = cv.w, Hh = cv.h, cx = W / 2, cy = Hh / 2, r0 = Math.min(W, Hh) * .085, dr = Math.min(W, Hh) * .066; return { cx, cy, r0, dr } };
      const hit = (px, py) => {   // 'sun', a ring's index, or nothing
        const { cx, cy, r0, dr } = geo(), d = Math.hypot(px * cv.dpr - cx, py * cv.dpr - cy);
        if (d < r0 * .55) return 'sun';
        const o = r0 + pull * r0 * .2, k = dr * (1 - pull * .45), i = Math.round((d - o) / k);   // the rings as they are drawn, leaning in or not
        return i >= 0 && i < rings.length && Math.abs(d - o - i * k) < k * .45 ? i : -1;
      };
      let hov = -1, hot = 0, flare = 0, pull = 0;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        const h = hit(e.clientX, e.clientY);
        if (h === 'sun' && !gone && !H.arm('sun')) { H.blip(98, 5, .05); H.blip(147, 5, .03, 'sine', H.bus, .3); H.whisper('the heavens lean in', 3000); return }   // first touch: the planets swing in close to the sun, and wait
        if (h !== 'sun') H.disarm();
        if (h === 'sun' && !gone) { gone = true; flare = .01; H.blip(98, 3, .08); H.lose('touched', 'you touched the sun of the orrery', 'orrery'); return H.after(380, () => H.go(H.fresh(['library', 'orbit', 'spectrum']))) }
        if (h >= 0) { rings[h].stop = !rings[h].stop; rings[h].ping = 1; H.thud(300 + h * 80, .3, .4) }
      });
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, { cx, cy, r0, dr } = geo();
        x.fillStyle = 'rgba(4,6,16,.5)'; x.fillRect(0, 0, W, Hh);
        const h = hit(P.x, P.y); if (h !== hov) { if (h === 'sun') H.blip(196, 2, .02); else if (h >= 0) H.blip(196 * RATIO[h], 1.2, .012); hov = h }   // what is under you hums its note
        if (!H.touch) stage.style.cursor = h === 'sun' || h >= 0 ? 'pointer' : '';
        hot += ((h === 'sun' ? 1 : 0) - hot) * Math.min(1, dt * 4);
        const lean = H._arm?.k === 'sun' && performance.now() - H._arm.t < 9000; pull += ((lean || flare ? 1 : 0) - pull) * Math.min(1, dt * 1.5); if (flare) flare += dt * 3;
        for (const [sx, sy, b] of stars) { x.fillStyle = `rgba(255,240,210,${b * .5 * (.6 + .4 * Math.sin(now * (1 + b * 3) + sx * 40))})`; x.fillRect(sx * W, sy * Hh, d, d) }
        // engraved dial
        x.strokeStyle = 'rgba(201,160,80,.25)'; x.lineWidth = d;
        const outer = r0 + dr * rings.length;
        for (let k = 0; k < 72; k++) { const a = k / 72 * 6.283, l = k % 6 ? 6 : 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer); x.lineTo(cx + Math.cos(a) * (outer + l * d), cy + Math.sin(a) * (outer + l * d)); x.stroke() }
        // sun
        const sr = r0 * (.9 + hot * .12 + pull * (.25 + .08 * Math.sin(now * 4)) + flare * 1.4), sg = x.createRadialGradient(cx, cy, 0, cx, cy, sr);   // the sun swells toward a hand, and blooms when touched
        sg.addColorStop(0, `rgba(255,230,160,${.9 + open * .1})`); sg.addColorStop(.35, 'rgba(230,150,60,.6)'); sg.addColorStop(1, 'rgba(230,150,60,0)');
        x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, sr, 0, 7); x.fill();
        let allStop = true; const angs = [];
        rings.forEach((g, i) => {
          if (!g.stop) g.a += g.w * dt * (1 + open * 6) * (P.down ? 5 : 1);   // hold to turn the heavens faster
          allStop = allStop && g.stop; angs.push(g.a);
          const rr = r0 + i * dr * (1 - pull * .45) + pull * r0 * .2;   // drawn in toward the sun while it is touched
          g.ping = Math.max(0, (g.ping || 0) - dt * 2); const lean = (hov === i ? .25 : 0) + g.ping * .5;   // a ring brightens under your hand
          x.strokeStyle = g.stop ? `rgba(255,215,140,${.75 + lean * .5})` : `rgba(220,180,100,${.35 + lean})`; x.lineWidth = (g.stop ? 1.6 : 1) * (1 + lean) * d;
          x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.stroke();
          // glyphs etched into each ring
          x.strokeStyle = 'rgba(201,160,80,.3)';
          g.glyph.forEach(([ga, gb]) => { const a = ga + g.a * .3, px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; x.beginPath(); x.moveTo(px - Math.cos(gb) * 4 * d, py - Math.sin(gb) * 4 * d); x.lineTo(px + Math.cos(gb) * 4 * d, py + Math.sin(gb) * 4 * d); x.stroke() });
          const px = cx + Math.cos(g.a) * rr, py = cy + Math.sin(g.a) * rr;
          x.fillStyle = `hsl(${30 + i * 40},45%,${g.stop ? 75 : 60}%)`; x.shadowColor = x.fillStyle; x.shadowBlur = 12 * d;
          x.beginPath(); x.arc(px, py, (3 + i * .7) * d, 0, 7); x.fill(); x.shadowBlur = 0;
          // crossing the top: a note
          const top = ((g.a + Math.PI / 2) % 6.283 + 6.283) % 6.283, lastTop = g.last; g.last = top;
          if (!g.stop && Math.abs(top - lastTop) > 3) H.blip(196 * RATIO[i], 4, .06, 'sine');
        });
        // alignment
        const c = Math.cos, sn = Math.sin, mx = angs.reduce((a, b) => a + c(b), 0) / angs.length, my = angs.reduce((a, b) => a + sn(b), 0) / angs.length;
        const aligned = allStop && Math.hypot(mx, my) > .985;
        if (aligned) {
          open = Math.min(1, open + dt * .3);
          const a = Math.atan2(my, mx);
          x.strokeStyle = `rgba(255,235,180,${open})`; x.lineWidth = 2 * d * open; x.shadowColor = '#ffd890'; x.shadowBlur = 30 * d;
          x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W); x.stroke(); x.shadowBlur = 0;
          if (open >= 1 && !gone) { gone = true; H.lose('aligned', 'you aligned the heavens', 'orrery'); H.go(H.fresh(['cathedral', 'orbit', 'stillness'])) }
        } else open = Math.max(0, open - dt);
        if (s) s.vs.forEach((v, i) => v.gain.setTargetAtTime(rings[i].stop ? .025 : 0, H.ac.currentTime, .5));
      });
    },
    sound(ac, bus) {
      s = { vs: RATIO.map(q => { const g = H.gain(0, bus); H.osc('sine', 98 * q, g); H.osc('sine', 196.5 * q, H.gain(.3, g)); return g }) };
    }
  });
}
