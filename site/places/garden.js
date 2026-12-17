// The garden: it grows while you watch and wilts while you are gone. Touch the soil to plant.
{
  let s = null;
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17, 19];
  const rr = n => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v) };
  H.place('garden', {
    title: 'the garden', color: '#d9b8c4', wet: .7,
    enter() {
      s = null;
      const m = H.mem, g = m.garden || (m.garden = { plants: [], health: 1, left: 0 }), now = Date.now();
      let away = 0;
      if (g.left) { away = (now - g.left) / 864e5; g.health = Math.max(0, g.health - away * .9) }
      if (!g.plants.length) for (let i = 0; i < 3; i++) g.plants.push({ x: .2 + i * .3 + Math.random() * .1, s: Math.random() * 1e6 | 0, gr: .7 });
      if (m.seed) { g.plants.push({ x: .15 + Math.random() * .7, s: Math.random() * 1e6 | 0, gr: 0, glow: 1 }); m.seed = 0 }
      const cv = H.canvas2d(), x = cv.x, petals = [];
      let tips = [], t = 0, msg = away > 1 ? { t: 'you were gone ' + Math.round(away) + ' days', life: 0 } : null;
      const gy = () => cv.h * .8;
      H.door(.86, .775, .06, .05, 'rooms');   // a hollow in the ground
      const hr = new Date().getHours(), night = hr >= 22 || hr < 5 || g.health < .3;
      const moth = night ? { x: .5, y: .45 } : null;   // at night, or when it is dying, something comes to the flowers
      H.on(stage, 'pointerdown', e => {
        const d = cv.dpr, px = e.clientX * d, py = e.clientY * d;
        if (moth && Math.hypot(e.clientX - moth.x * innerWidth, e.clientY - moth.y * innerHeight) < 26) return H.go('moths');
        for (const tp of tips) if (tp.fruit && Math.hypot(px - tp.x, py - tp.y) < 24 * d) return H.go('snow');
        for (const p of petals) if (!p.landed && Math.hypot(px - p.x, py - p.y) < 18 * d) { H.lose('petal', 'a petal, caught before it landed', 'garden'); return H.go('lost') }
        if (py > gy() - 10 * d) {
          g.plants.push({ x: e.clientX / innerWidth, s: Math.random() * 1e6 | 0, gr: 0 });
          if (g.plants.length > 12) { g.plants.shift(); H.lose('plant', 'something you planted, gone to make room', 'garden') }
          H.blip(880, 2.5, .04); H.save();
        }
      });
      function branch(px, py, a, len, dep, p, id, hl) {
        const grow = Math.min(1, p.gr * 7 - dep); if (grow <= 0) return;
        a += Math.sin(t * .7 + dep * .6 + p.x * 9) * .025 * dep;
        const dx = px / cv.dpr - P.x, dd = Math.hypot(dx, py / cv.dpr - P.y);
        if (dd < 150) a += Math.sign(dx) * (1 - dd / 150) * .22;          // they flinch from you
        a += Math.sign(a || 1) * (1 - hl) * .12 * dep;                      // and droop when neglected
        const L = len * grow, nx = px + Math.sin(a) * L, ny = py - Math.cos(a) * L;
        x.strokeStyle = `hsla(${95 - dep * 7 - (1 - hl) * 50},${15 + 40 * hl}%,${30 + dep * 5 + (1 - hl) * 25}%,.9)`;
        x.lineWidth = Math.max(1, (7 - dep) * 1.3 * cv.dpr * Math.min(1, p.gr * 1.6));
        x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
        if (grow < 1 || dep >= 6) { tips.push({ x: nx, y: ny, p, dep }); return }
        const n = rr(id * 1.7 + p.s) < .3 ? 3 : 2;
        for (let i = 0; i < n; i++) branch(nx, ny, a + (rr(id * 3.1 + i + p.s) - .5) * 1.1 + (i - (n - 1) / 2) * .4, len * (.66 + rr(id * 5.3 + i) * .14), dep + 1, p, id * 4 + i + 1, hl);
      }
      H.loop(dt => {
        t += dt; const W = cv.w, Hh = cv.h, d = cv.dpr, hl = g.health;
        g.health = Math.min(1, g.health + dt * .003);
        const sky = x.createLinearGradient(0, 0, 0, Hh);
        sky.addColorStop(0, `hsl(${330 - (1 - hl) * 300},${8 + 25 * hl}%,${78 + 10 * hl}%)`);
        sky.addColorStop(1, `hsl(40,${10 + 25 * hl}%,${86 + 6 * hl}%)`);
        x.fillStyle = sky; x.fillRect(0, 0, W, Hh);
        x.fillStyle = `hsl(${90 - (1 - hl) * 60},${10 + 18 * hl}%,${70 + 8 * hl}%)`;
        x.beginPath(); x.moveTo(0, Hh); for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * W, gy() + Math.sin(i * .9 + 1) * 6 * d); x.lineTo(W, Hh); x.fill();
        x.fillStyle = 'rgba(30,20,30,.75)'; x.beginPath(); x.ellipse(.89 * W, gy(), 22 * d, 6 * d, 0, 0, 7); x.fill();
        tips = [];
        for (const p of g.plants) {
          const before = p.gr * 7 | 0;
          p.gr = Math.min(1.3, p.gr + dt * .02 * (.3 + hl) * (P.down ? 6 : 1));   // hold your warmth over them and they grow
          if ((p.gr * 7 | 0) > before && s) H.blip(440 * Math.pow(2, H.pick(PENTA) / 12), 3, .035);
          const n0 = tips.length;
          branch(p.x * W, gy(), 0, 52 * d, 0, p, 1, hl);
          let top = null;
          for (let i = n0; i < tips.length; i++) {
            const tp = tips[i]; if (!top || tp.y < top.y) top = tp;
            if (tp.dep >= 4 && p.gr > .6) {
              x.fillStyle = `hsla(${(330 + p.s % 70) % 360},${55 * hl}%,${82 - (1 - hl) * 20}%,${.5 + .4 * hl})`;
              x.beginPath(); x.arc(tp.x, tp.y, (2 + hl * 3) * d, 0, 7); x.fill();
              if (Math.random() < dt * .04 * (1.2 - hl)) petals.push({ x: tp.x, y: tp.y, ph: Math.random() * 6, h: (330 + p.s % 70) % 360, life: 0 });
            }
          }
          if (top && p.gr > 1.15 && hl > .55) { top.fruit = true; const r = (4 + Math.sin(t * 2) * 1.5) * d; x.fillStyle = 'rgba(255,255,250,.95)'; x.shadowColor = '#fff'; x.shadowBlur = 20 * d; x.beginPath(); x.arc(top.x, top.y - 6 * d, r, 0, 7); x.fill(); x.shadowBlur = 0; top.y -= 6 * d }
          if (p.glow) { p.glow = Math.max(0, p.glow - dt * .05); x.fillStyle = `rgba(255,200,140,${p.glow * .5})`; x.beginPath(); x.arc(p.x * W, gy(), 30 * d * p.glow, 0, 7); x.fill() }
        }
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i]; p.life += dt;
          if (!p.landed) { p.y += 22 * d * dt; p.x += Math.sin(t * 1.3 + p.ph) * 18 * d * dt; if (p.y > gy()) p.landed = true }
          const a = p.landed ? Math.max(0, 1 - (p.life - 6) / 20) : 1; if (a <= 0) { petals.splice(i, 1); continue }
          x.fillStyle = `hsla(${p.h},45%,85%,${a * .8})`; x.beginPath(); x.ellipse(p.x, p.y, 3 * d, 1.6 * d, p.ph + t, 0, 7); x.fill();
        }
        if (moth) {
          moth.x = .5 + Math.sin(t * .37) * .3 + Math.sin(t * 1.9) * .04; moth.y = .5 + Math.sin(t * .53) * .15 + Math.cos(t * 2.3) * .03;
          const f = Math.abs(Math.sin(t * 25)) * 5 * d; x.fillStyle = 'rgba(120,105,90,.75)';
          x.beginPath(); x.ellipse(moth.x * W - f * .6, moth.y * Hh, f + d, 2 * d, .4, 0, 7); x.ellipse(moth.x * W + f * .6, moth.y * Hh, f + d, 2 * d, -.4, 0, 7); x.fill();
        }
        x.fillStyle = 'rgba(255,250,245,.14)'; x.fillRect(0, 0, W, Hh);   // overexposed, like a photo left in the sun
        x.font = `italic ${13 * d}px Georgia`; x.textAlign = 'center';
        if (hl < .15) { x.fillStyle = 'rgba(80,70,70,.35)'; x.fillText('it waited', W / 2, gy() + 40 * d) }
        if (msg) { msg.life += dt; const a = Math.min(1, msg.life / 2, (9 - msg.life) / 2); if (a <= 0) msg = null; else { x.fillStyle = `rgba(90,80,80,${a * .45})`; x.fillText(msg.t, W / 2, Hh * .3) } }
        x.textAlign = 'left';
        if (s) s.pad.gain.setTargetAtTime(.012 + hl * .02, H.ac.currentTime, 1);
      });
    },
    leave() { H.mem.garden.left = Date.now(); H.save() },
    sound(ac, bus) {
      const pad = H.gain(.02, H.filter('lowpass', 1100, .5, bus));
      [220, 261.6, 329.6, 392].forEach((f, i) => H.osc('triangle', f * (1 + (i % 2 ? .004 : -.004)), H.gain(.5, pad)));
      const wind = H.gain(.03, bus), bp = H.filter('bandpass', 500, .8, wind); H.noise(bp);
      const lfo = H.osc('sine', .07, H.gain(300, bp.frequency));
      s = { pad, lfo };
    }
  });
}
