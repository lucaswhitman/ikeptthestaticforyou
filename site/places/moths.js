// The moths: you are the only light. They come to you. Writing hides in the dark — your light reveals it.
// Stay still too long and they come too close.
{
  let s = null;
  const HIDDEN = [['the library', 'library', .2, .25], ['the garden', 'garden', .75, .7], ['the well', 'well', .62, .2], ['a sigil', 'sigil', .15, .78], ['we only wanted to be warm', null, .4, .5], ['go toward the light', null, .78, .42], ['the eye is open', 'oracle', .3, .9], ['the porch light is still on', 'kitchen', .55, .12], ['up in the attic', 'attic', .88, .86]];
  H.place('moths', {
    title: 'the moths', color: '#d8cfa8', wet: .6,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, hid = document.createElement('canvas'), hx = hid.getContext('2d');
      const moths = [...Array(110)].map(() => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 0, vy: 0, ph: Math.random() * 6, dead: false, burn: 0 }));
      let still = 0, lx = P.x, ly = P.y, burned = 0; const dust = [];
      let spots = [], warm = null, taken = null, tk = 0;   // where each line of writing sits, in css px, kept on screen even when it is narrow
      const drawHidden = () => {
        hid.width = cv.w; hid.height = cv.h; const d = cv.dpr;
        hx.textAlign = 'center'; hx.font = `italic ${17 * d}px Georgia`; hx.fillStyle = 'rgba(255,225,170,.9)';
        spots = HIDDEN.map(([t, to, px, py]) => { const w = hx.measureText(t).width / d, cx = H.clamp(px * innerWidth, w / 2 + 10, innerWidth - w / 2 - 10); hx.fillText(t, cx * d, py * cv.h); return { t, to, cx, cy: py * innerHeight - 5, w } });
      };
      drawHidden(); H.on(window, 'resize', drawHidden);
      const at = (px, py) => spots.find(o => o.to && Math.abs(px - o.cx) < o.w / 2 + 6 && Math.abs(py - o.cy) < 16);
      H.track(() => { stage.style.cursor = '' });
      // the first touch: the phrase catches the light and keeps it, and a moth comes down to sit on it. the second: the words catch fire and take you
      let caught = null; const held = () => caught && H._arm?.k === caught.t && performance.now() - H._arm.t < 9000;
      H.on(stage, 'pointerdown', e => { const o = at(e.clientX, e.clientY); if (!o) { H.disarm(); return } if (taken) return;
        if (H.arm(o.t)) { taken = o; H.blip(660, 1.5, .03); return H.after(450, () => H.go(o.to)) }
        caught = o; o.ck = 0; H.blip(523, 2.5, .02); H.blip(784, 2, .01, 'sine', H.bus, .2);
        const m = moths.filter(m => !m.dead).sort((a, b) => Math.hypot(a.x - o.cx, a.y - o.cy) - Math.hypot(b.x - o.cx, b.y - o.cy))[0]; if (m) { moths.forEach(q => { if (q.land === o) q.land = null }); m.land = o; m.lx = (Math.random() - .5) * o.w * .7 } });
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        const mv = Math.hypot(P.x - lx, P.y - ly); lx = P.x; ly = P.y;
        still = mv < 1 ? still + dt : Math.max(0, still - dt * 3);
        const scare = Math.min(1, P.speed / 25);
        x.fillStyle = '#030201'; x.fillRect(0, 0, W, Hh);
        // the lantern
        const r = (150 + Math.sin(now * 9) * 4 + Math.random() * 4) * d;
        x.save(); x.beginPath(); x.arc(P.x * d, P.y * d, r * 1.1, 0, 7); x.clip();
        const lg = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, r * 1.1);
        lg.addColorStop(0, 'rgba(255,190,110,.35)'); lg.addColorStop(.5, 'rgba(120,70,30,.12)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = lg; x.fillRect(0, 0, W, Hh);
        x.globalAlpha = .55; x.drawImage(hid, 0, 0); x.globalAlpha = 1;
        const fade = x.createRadialGradient(P.x * d, P.y * d, r * .3, P.x * d, P.y * d, r * 1.1);
        fade.addColorStop(0, 'rgba(3,2,1,0)'); fade.addColorStop(1, 'rgba(3,2,1,1)'); x.fillStyle = fade; x.fillRect(0, 0, W, Hh);
        x.restore();
        { const sg = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, 520 * d); sg.addColorStop(0, 'rgba(70,40,16,.16)'); sg.addColorStop(.3, 'rgba(46,26,12,.09)'); sg.addColorStop(.65, 'rgba(20,12,8,.04)'); sg.addColorStop(1, 'rgba(8,6,6,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = sg; x.fillRect(0, 0, W, Hh); x.restore() }   // the dark is not flat: the light gets a little further than it seems to
        if (caught && !held() && !taken) { moths.forEach(q => { if (q.land === caught) q.land = null }); caught = null }
        if (caught && caught !== taken) {   // a caught phrase stays lit, out in the dark, wherever the lantern goes
          caught.ck = Math.min(1, caught.ck + dt * 1.5); const c = caught.ck * (.75 + .25 * Math.sin(now * 3));
          x.save(); x.font = `italic ${17 * d}px Georgia`; x.textAlign = 'center'; x.shadowColor = 'rgba(255,170,70,.9)'; x.shadowBlur = 16 * c * d;
          x.fillStyle = `rgba(255,215,160,${.75 * c})`; x.fillText(caught.t, caught.cx * d, (caught.cy + 5) * d); x.restore();
        }
        const o = taken || at(P.x, P.y); if (o !== warm) { if (o && !taken) H.blip(523 + Math.random() * 20, 1.4, .01); warm = o }
        if (!H.touch) stage.style.cursor = o ? 'pointer' : '';
        if (o) {   // a phrase that leads somewhere glows warmer under the lantern, as if the paper were singed
          tk = taken ? Math.min(1, tk + dt * 3) : .35 + .1 * Math.sin(now * 6);
          x.save(); x.font = `italic ${17 * d}px Georgia`; x.textAlign = 'center'; x.shadowColor = 'rgba(255,170,70,.9)'; x.shadowBlur = (8 + tk * 24) * d;
          x.fillStyle = `rgba(255,${200 + tk * 40},${140 + tk * 80},${.35 + tk * .6})`; x.fillText(o.t, o.cx * d, (o.cy + 5) * d); x.restore();
        }
        { const fk = 1 + .12 * Math.sin(now * 13) + .08 * Math.sin(now * 31), cg = x.createRadialGradient(P.x * d, P.y * d, 0, P.x * d, P.y * d, 22 * d * fk); cg.addColorStop(0, 'rgba(255,240,205,.95)'); cg.addColorStop(.1, 'rgba(255,214,140,.6)'); cg.addColorStop(.35, 'rgba(255,170,80,.16)'); cg.addColorStop(1, 'rgba(255,140,50,0)'); x.fillStyle = cg; x.beginPath(); x.arc(P.x * d, P.y * d, 22 * d * fk, 0, 7); x.fill() }
        for (let k = dust.length; k--;) { const q = dust[k]; q.t += dt; if (q.t > 2.6) { dust.splice(k, 1); continue } q.y += 9 * dt; q.x += Math.sin(now * 2 + q.p) * 5 * dt; x.fillStyle = `rgba(255,222,160,${(1 - q.t / 2.6) * .55 * (.5 + .5 * Math.sin(now * 9 + q.p))})`; x.fillRect(q.x * d, q.y * d, d, d) }   // the dust off their wings, falling through the light
        for (const m of moths) {
          if (m.dead) { if (m.y < innerHeight + 10) { m.y += 60 * dt; m.x += Math.sin(now * 3 + m.ph) * 20 * dt; x.fillStyle = 'rgba(80,60,40,.6)'; x.fillRect(m.x * d, m.y * d, 2 * d, 2 * d) } continue }
          if (m.land) {   // settled on the words: wings slow, folding and opening
            m.x += (m.land.cx + m.lx - m.x) * Math.min(1, dt * 2.5); m.y += (m.land.cy - 9 - m.y) * Math.min(1, dt * 2.5);
            const fw = (1 + Math.abs(Math.sin(now * 2.2 + m.ph)) * 3.5) * d; x.fillStyle = 'rgba(240,225,190,.95)';
            x.beginPath(); x.ellipse(m.x * d - fw * .6, m.y * d, fw + d, 2 * d, .5, 0, 7); x.ellipse(m.x * d + fw * .6, m.y * d, fw + d, 2 * d, -.5, 0, 7); x.fill(); continue;
          }
          const dx = P.x - m.x, dy = P.y - m.y, dist = Math.hypot(dx, dy) + .01;
          const pull = scare > .4 ? -120 * scare : 40 + still * 25;
          m.vx += (dx / dist * pull + Math.sin(now * 4 + m.ph) * 90 + (dy / dist) * 50) * dt;
          m.vy += (dy / dist * pull + Math.cos(now * 3.3 + m.ph * 2) * 90 - (dx / dist) * 50) * dt;
          m.vx *= Math.pow(.3, dt); m.vy *= Math.pow(.3, dt);
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (still > 6 && dist < 10 && Math.random() < dt * .5) { m.dead = true; burned++; H.blip(3000 + Math.random() * 2000, .08, .03, 'square'); continue }
          const lit = Math.max(.08, 1 - dist / 220), flap = Math.abs(Math.sin(now * 28 + m.ph)) * 4 * d;
          if (lit > .55 && dust.length < 70 && Math.random() < dt * .35) dust.push({ x: m.x, y: m.y, t: 0, p: m.ph });
          x.fillStyle = `rgba(${236 + lit * 19 | 0},${212 + lit * 12 | 0},${172 - lit * 20 | 0},${lit * .82})`;
          x.beginPath(); x.ellipse(m.x * d - flap * .6, m.y * d, flap + d, 1.7 * d, .4, 0, 7); x.ellipse(m.x * d + flap * .6, m.y * d, flap + d, 1.7 * d, -.4, 0, 7); x.fill();
          x.fillStyle = `rgba(200,176,140,${lit * .6})`; x.beginPath(); x.ellipse(m.x * d - flap * .4, m.y * d + 1.6 * d, flap * .6 + d * .6, 1.2 * d, .9, 0, 7); x.ellipse(m.x * d + flap * .4, m.y * d + 1.6 * d, flap * .6 + d * .6, 1.2 * d, -.9, 0, 7); x.fill();   // hindwings, and a body between
          x.fillStyle = `rgba(96,78,58,${Math.min(1, lit * 1.4)})`; x.beginPath(); x.ellipse(m.x * d, m.y * d + .6 * d, .7 * d, 2.2 * d, 0, 0, 7); x.fill();
        }
        if (s) { const near = moths.filter(m => !m.dead && Math.hypot(P.x - m.x, P.y - m.y) < 80).length; s.flutter.gain.setTargetAtTime(near * .002, H.ac.currentTime, .2) }
      });
      H.track(() => { if (burned) H.lose('moths', `${burned} moth${burned > 1 ? 's' : ''} that came too close to you`, 'moths') });
    },
    sound(ac, bus) {
      const flutter = H.gain(0, bus), bp = H.filter('bandpass', 180, 2, flutter); H.noise(bp);
      H.osc('sine', 146.8, H.gain(.012, bus)); H.osc('sine', 220.4, H.gain(.008, bus)); H.osc('sine', 147.3, H.gain(.006, bus));
      H.osc('sawtooth', 120, H.filter('bandpass', 480, 9, H.gain(.008, bus)));   // the bulb
      // night air moving in leaves
      const wg = H.gain(.03, bus), wf = H.filter('bandpass', 900, .7, wg); H.noise(wf); H.lfo(.045, 350, wf.frequency); H.lfo(.071, .018, wg.gain);
      // crickets, far enough off to be one animal; they come and go
      H.every(700, () => { if (Math.random() < .45 + .45 * Math.sin(performance.now() / 9000)) for (let i = 0; i < 3; i++) H.blip(4300, .035, .004, 'sine', H.bus, i * .055) });
      // one of them finds the glass
      H.sometimes(5000, 16000, () => { for (let i = 0, n = 2 + Math.random() * 4; i < n; i++) H.thud(1300 + Math.random() * 600, .03, .05, H.bus, i * .07 + Math.random() * .03) });
      // a train a long way off, going somewhere with its windows lit
      const far = H.filter('lowpass', 800, .7, bus);
      H.sometimes(22000, 70000, () => { [311.1, 370, 466.2].forEach(f => H.tone(f, .006, 1.2, 5, 'sawtooth', far)); H.hush(140, 1, .2, 5, 9, far) });
      s = { flutter };
    }
  });
}
