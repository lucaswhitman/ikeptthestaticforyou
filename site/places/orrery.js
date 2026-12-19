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
      const stars = [...Array(260)].map(() => [R(), R(), R(), R()]);
      // the dark behind the works, the dust in the lamp light, and one body nobody put on the dial
      const motes = [...Array(46)].map(() => ({ a: Math.random() * 6.28, r: .25 + Math.random() * 1.1, w: (.01 + Math.random() * .03) * (Math.random() < .5 ? 1 : -1), ph: Math.random() * 6, z: .4 + Math.random() * .6 }));
      let bg = null, comet = null, nextComet = 9 + Math.random() * 10;
      const paintBg = (W, Hh) => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), v = g.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, Math.hypot(W, Hh) * .56);
        v.addColorStop(0, '#0d1024'); v.addColorStop(.3, '#080a18'); v.addColorStop(.7, '#04050e'); v.addColorStop(1, '#020207'); g.fillStyle = v; g.fillRect(0, 0, W, Hh);
        const id = g.getImageData(0, 0, W, Hh), D = id.data; for (let k = 0; k < D.length; k += 4) { const n = (Math.random() - .5) * 5; D[k] += n; D[k + 1] += n; D[k + 2] += n } g.putImageData(id, 0, 0); return c };
      const brassAt = (cx, cy, ang) => { if (!x.createConicGradient) return null; const g = x.createConicGradient(ang, cx, cy);
        [[0, '255,238,186'], [.05, '232,190,112'], [.2, '150,112,56'], [.42, '98,72,36'], [.5, '120,90,46'], [.56, '206,166,96'], [.62, '128,96,48'], [.8, '112,82,40'], [.95, '232,190,112'], [1, '255,238,186']].forEach(([t, c]) => g.addColorStop(t, `rgb(${c})`)); return g };
      let open = 0, gone = false;
      const geo = () => { const W = cv.w, Hh = cv.h, cx = W / 2, cy = Hh / 2, r0 = Math.min(W, Hh) * .08, dr = Math.min(W, Hh) * .06; return { cx, cy, r0, dr } };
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
        if (h === 'sun' && !gone) { gone = true; flare = .01; H.blip(98, 3, .08); H.lose('touched', 'you touched the sun of the orrery', 'orrery'); return H.after(380, () => H.go(H.fresh(['library', 'orbit', 'spectrum', 'plate']))) }
        if (h >= 0) { rings[h].stop = !rings[h].stop; rings[h].ping = 1; H.thud(300 + h * 80, .3, .4) }
      });
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, { cx, cy, r0, dr } = geo();
        if (!bg || bg.width !== W || bg.height !== Hh) bg = paintBg(W, Hh);
        x.globalAlpha = .5; x.drawImage(bg, 0, 0); x.globalAlpha = 1;
        const brass = brassAt(cx, cy, -2.25 + (P.nx - .5) * .7 + (P.ny - .5) * .3);   // the highlight on the brass follows your hand a little, as it would a lamp
        const h = hit(P.x, P.y); if (h !== hov) { if (h === 'sun') H.blip(196, 2, .02); else if (h >= 0) H.blip(196 * RATIO[h], 1.2, .012); hov = h }   // what is under you hums its note
        if (!H.touch) stage.style.cursor = h === 'sun' || h >= 0 ? 'pointer' : '';
        hot += ((h === 'sun' ? 1 : 0) - hot) * Math.min(1, dt * 4);
        const lean = H._arm?.k === 'sun' && performance.now() - H._arm.t < 9000; pull += ((lean || flare ? 1 : 0) - pull) * Math.min(1, dt * 1.5); if (flare) flare += dt * 3;
        for (const [sx, sy, b, t] of stars) { const a = b * b * .7 * (.55 + .45 * Math.sin(now * (1 + b * 3) + sx * 40)), c = t < .3 ? '255,214,170' : t < .7 ? '255,244,224' : '196,214,255';
          if (b > .88) { x.fillStyle = `rgba(${c},${a * .16})`; x.beginPath(); x.arc(sx * W, sy * Hh, 3.2 * d, 0, 7); x.fill(); x.fillStyle = `rgba(${c},${a})`; x.beginPath(); x.arc(sx * W, sy * Hh, .9 * d, 0, 7); x.fill() }
          else { x.fillStyle = `rgba(${c},${a})`; x.fillRect(sx * W, sy * Hh, d, d) } }
        // engraved dial
        const outer = r0 + dr * rings.length;
        x.strokeStyle = brass || 'rgba(201,160,80,.25)'; x.globalAlpha = brass ? .42 : 1; x.lineWidth = d;
        for (let k = 0; k < 144; k++) { const a = k / 144 * 6.283, l = k % 12 ? k % 2 ? 3 : 6 : 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer); x.lineTo(cx + Math.cos(a) * (outer + l * d), cy + Math.sin(a) * (outer + l * d)); x.stroke() }
        x.lineWidth = .6 * d; x.beginPath(); x.arc(cx, cy, outer + 16 * d, 0, 7); x.stroke();
        if (outer + 34 * d < Math.min(W, Hh) / 2) { x.fillStyle = brass || 'rgba(201,160,80,.3)'; x.font = `${8.5 * d}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle';
          ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, k) => { const a = k / 12 * 6.283 - 1.5708; x.save(); x.translate(cx + Math.cos(a) * (outer + 25 * d), cy + Math.sin(a) * (outer + 25 * d)); x.rotate(a + 1.5708); x.fillText(t, 0, 0); x.restore() }); x.textAlign = 'start'; x.textBaseline = 'alphabetic' }
        x.globalAlpha = 1;
        // dust turning in the light of the sun
        for (const q of motes) { q.a += q.w * dt; const mr = q.r * outer, mx = cx + Math.cos(q.a) * mr, my = cy + Math.sin(q.a) * mr * (.86 + .1 * Math.sin(q.ph)); x.fillStyle = `rgba(255,226,170,${Math.min(.5, .12 / (q.r * q.r + .08)) * q.z * (.5 + .5 * Math.sin(now * .9 + q.ph))})`; x.beginPath(); x.arc(mx, my, (.5 + q.z * .6) * d, 0, 7); x.fill() }
        if ((nextComet -= dt) <= 0 && !comet) { const a = Math.random() * 6.28, off = (.3 + Math.random() * .6) * outer * (Math.random() < .5 ? 1 : -1); comet = { t: 0, a, off }; nextComet = 40 + Math.random() * 50 }
        if (comet) { comet.t += dt / 11; const L = Math.hypot(W, Hh) * .6, u = (comet.t * 2 - 1) * L, ca = Math.cos(comet.a), sa = Math.sin(comet.a), hx = cx + ca * u - sa * comet.off, hy = cy + sa * u + ca * comet.off, tl = Math.hypot(hx - cx, hy - cy), tx = (hx - cx) / tl, ty = (hy - cy) / tl, len = Math.min(90 * d, 9000 * d * d / (tl + 60 * d)), al = Math.sin(Math.min(1, comet.t) * 3.1416);
          const cg = x.createLinearGradient(hx, hy, hx + tx * len, hy + ty * len); cg.addColorStop(0, `rgba(215,230,255,${.5 * al})`); cg.addColorStop(1, 'rgba(160,190,255,0)'); x.strokeStyle = cg; x.lineWidth = 1.1 * d; x.lineCap = 'round'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + tx * len, hy + ty * len); x.stroke();   // its tail points away from the sun, whichever way it is going
          x.fillStyle = `rgba(235,242,255,${.8 * al})`; x.beginPath(); x.arc(hx, hy, 1.2 * d, 0, 7); x.fill(); x.lineCap = 'butt'; if (comet.t >= 1) comet = null }
        // sun
        const sr = r0 * (.9 + hot * .12 + pull * (.25 + .08 * Math.sin(now * 4)) + flare * 1.4), sg = x.createRadialGradient(cx, cy, 0, cx, cy, sr);   // the sun swells toward a hand, and blooms when touched
        sg.addColorStop(0, `rgba(255,230,160,${.9 + open * .1})`); sg.addColorStop(.35, 'rgba(230,150,60,.6)'); sg.addColorStop(1, 'rgba(230,150,60,0)');
        x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, sr, 0, 7); x.fill();
        for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + now * .04 + Math.sin(k * 5.3) * .2, l0 = sr * .5, l1 = sr * (1.15 + .5 * (.5 + .5 * Math.sin(now * (.6 + k * .13) + k * 2.1))); x.strokeStyle = `rgba(255,214,140,${.05 + .05 * Math.sin(now * .8 + k)})`; x.lineWidth = d; x.beginPath(); x.moveTo(cx + Math.cos(a) * l0, cy + Math.sin(a) * l0); x.lineTo(cx + Math.cos(a) * l1, cy + Math.sin(a) * l1); x.stroke() }
        const hc = x.createRadialGradient(cx, cy, 0, cx, cy, sr * .22); hc.addColorStop(0, 'rgba(255,252,238,.95)'); hc.addColorStop(1, 'rgba(255,236,180,0)'); x.fillStyle = hc; x.beginPath(); x.arc(cx, cy, sr * .22, 0, 7); x.fill();
        let allStop = true; const angs = [];
        rings.forEach((g, i) => {
          if (!g.stop) g.a += g.w * dt * (1 + open * 6) * (P.down ? 5 : 1);   // hold to turn the heavens faster
          allStop = allStop && g.stop; angs.push(g.a);
          const rr = r0 + i * dr * (1 - pull * .45) + pull * r0 * .2;   // drawn in toward the sun while it is touched
          g.ping = Math.max(0, (g.ping || 0) - dt * 2); const lean = (hov === i ? .25 : 0) + g.ping * .5;   // a ring brightens under your hand
          x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 3.4 * d; x.beginPath(); x.arc(cx, cy, rr + .8 * d, 0, 7); x.stroke();   // each ring stands a little off the one beneath
          if (brass) { x.strokeStyle = brass; x.globalAlpha = Math.min(1, (g.stop ? .95 : .55) + lean) } else x.strokeStyle = g.stop ? `rgba(255,215,140,${.75 + lean * .5})` : `rgba(220,180,100,${.35 + lean})`;
          x.lineWidth = (g.stop ? 1.8 : 1.2) * (1 + lean) * d; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.stroke();
          x.globalAlpha *= .45; x.lineWidth = .6 * d; x.beginPath(); x.arc(cx, cy, rr - 2.6 * d, 0, 7); x.stroke(); x.globalAlpha = 1;
          if (g.stop) { x.strokeStyle = `rgba(255,220,150,${.1 + lean * .2})`; x.lineWidth = 5 * d; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.stroke() }
          // glyphs etched into each ring
          x.strokeStyle = 'rgba(214,172,92,.38)'; x.lineWidth = d;
          g.glyph.forEach(([ga, gb]) => { const a = ga + g.a * .3, px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; x.beginPath(); x.moveTo(px - Math.cos(gb) * 4 * d, py - Math.sin(gb) * 4 * d); x.lineTo(px + Math.cos(gb) * 4 * d, py + Math.sin(gb) * 4 * d); x.stroke() });
          const px = cx + Math.cos(g.a) * rr, py = cy + Math.sin(g.a) * rr;
          const pr = (3 + i * .7) * d, ux = Math.cos(g.a), uy = Math.sin(g.a), hue = 30 + i * 40, pg = x.createRadialGradient(px - ux * pr * .45, py - uy * pr * .45, pr * .05, px, py, pr);   // a day side toward the sun, a night side away
          pg.addColorStop(0, `hsl(${hue},55%,${g.stop ? 90 : 82}%)`); pg.addColorStop(.45, `hsl(${hue},46%,${g.stop ? 68 : 56}%)`); pg.addColorStop(1, `hsl(${hue},40%,14%)`);
          x.shadowColor = `hsla(${hue},50%,62%,${g.stop ? .9 : .6})`; x.shadowBlur = 10 * d; x.fillStyle = pg;
          x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); x.shadowBlur = 0;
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
          if (open >= 1 && !gone) { gone = true; H.lose('aligned', 'you aligned the heavens', 'orrery'); H.go(H.fresh(['cathedral', 'orbit', 'stillness', 'eclipse', 'wheels'])) }
        } else open = Math.max(0, open - dt);
        if (s) s.vs.forEach((v, i) => v.gain.setTargetAtTime(rings[i].stop ? .025 : 0, H.ac.currentTime, .5));
      });
    },
    sound(ac, bus) {
      const vs = RATIO.map(q => { const g = H.gain(0, bus); H.osc('sine', 98 * q, g); H.osc('sine', 196.5 * q, H.gain(.3, g)); return g });
      // the works: a low brass hum, gears turning, an escapement that is very slightly uneven
      const hum = H.gain(.014, H.filter('lowpass', 300, .7, bus)); H.osc('triangle', 49, hum); H.osc('triangle', 73.6, hum); H.lfo(.045, .006, hum.gain);
      const wg = H.gain(.08, bus), wf = H.filter('bandpass', 1300, 7, wg); H.noise(wf); H.lfo(.06, 300, wf.frequency); H.lfo(.021, .03, wg.gain);
      let k = 0; H.every(250, () => { if (++k % 16 !== 15) H.thud(k % 4 ? 3400 : 2700, .02, k % 4 ? .025 : .045, H.bus, k % 2 * .012) });   // it drops one tooth every fourth second
      // something winds itself
      H.sometimes(12000, 36000, () => { let w = 0; for (let i = 0; i < 12; i++) { H.thud(1900 + i * 40, .03, .07, H.bus, w); w += .05 + i * .012 } });
      // a ring that is not one of the planets
      H.sometimes(18000, 50000, () => { const f = 392 * H.pick(RATIO); H.blip(f, 6, .008); H.blip(f * 2.76, 3, .003) });
      s = { vs };
    }
  });
}
