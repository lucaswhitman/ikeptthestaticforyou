// The drive: the back seat, late at night. Streetlights sweep over you. The grown-ups talk quietly up front.
// Green signs go by — touch one to take that exit. Lie still (or hold) and you fall asleep; someone carries you inside.
{
  let s = null;
  const SIGNS = [['the sea', 'sea'], ['garden', 'garden'], ['the old house', 'attic'], ['nowhere', 'nowhere/exit'], ['the cathedral', 'cathedral'], ['the waiting room', 'waiting'], ['the well', 'well'], ['home', 'kitchen']];
  const TALK = ['are they asleep?', 'yeah. finally.', 'we\u2019ll be home soon.', 'do you remember when we used to drive all night?', 'don\u2019t wake them.'];
  H.place('drive', {
    title: 'are we there yet', color: '#3a6a5a', wet: .3,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x;
      const st = { t: 0, light: 0, sign: null, signT: 4, sleep: 0, talkT: 9, ti: 0, blink: 0, rain: [], wipe: -1, gone: false };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      H.on(stage, 'pointerdown', e => {
        const g = st.sign; if (!g) return;
        const px = e.clientX * cv.dpr, py = e.clientY * cv.dpr;
        if (Math.abs(px - g.sx) < g.sw && Math.abs(py - g.sy) < g.sh) go(g.to);
      });
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        st.t += dt;
        st.sleep = H.clamp(st.sleep + (P.down ? dt / 4 : P.speed < .5 ? dt / 14 : -dt / 3), 0, 1);   // eyes closing
        if (st.sleep >= 1) { H.lose('carried', 'someone carried you inside', 'drive'); go('kitchen') }
        const hz = Hh * .42, road = x.createLinearGradient(0, hz, 0, Hh);
        // night sky and road through the windshield
        x.fillStyle = '#04060a'; x.fillRect(0, 0, W, Hh);
        road.addColorStop(0, '#0a0c10'); road.addColorStop(1, '#1a1c20'); x.fillStyle = road;
        x.beginPath(); x.moveTo(W * .47, hz); x.lineTo(W * .53, hz); x.lineTo(W * 1.1, Hh); x.lineTo(-W * .1, Hh); x.fill();
        for (let k = 0; k < 12; k++) {   // lane dashes rushing toward you
          const z = ((k / 12 + st.t * .55) % 1), p = z * z, y = hz + p * (Hh - hz), w2 = (2 + p * 14) * d;
          x.fillStyle = `rgba(220,210,170,${.25 + p * .6})`; x.fillRect(W / 2 - w2 / 2, y, w2, (2 + p * 40) * d);
        }
        // streetlights: sweep of orange across the car every couple of seconds
        st.light = (st.light + dt * .45) % 1;
        const lp = st.light, ly = hz - (lp * lp) * hz * .9, lx = W / 2 + (lp * lp) * W * .55;
        x.fillStyle = `rgba(255,170,80,${.8 * lp})`; x.beginPath(); x.arc(lx, ly, (1 + lp * 8) * d, 0, 7); x.fill();
        // a green sign, now and then
        st.signT -= dt;
        if (st.signT <= 0 && !st.sign) { const [txt, to] = SIGNS[Math.random() * SIGNS.length | 0]; st.sign = { txt, to, z: 0, exit: 1 + (Math.random() * 30 | 0) }; st.signT = 7 + Math.random() * 6 }
        if (st.sign) {
          const g = st.sign; g.z += dt * .18; const p = g.z * g.z;
          g.sx = W / 2 - p * W * .5 - W * .03; g.sy = hz - p * Hh * .25; g.sw = (20 + p * 160) * d; g.sh = (10 + p * 70) * d;
          x.fillStyle = '#0d5a34'; x.fillRect(g.sx - g.sw, g.sy - g.sh, g.sw * 2, g.sh * 2); x.strokeStyle = '#ddd'; x.lineWidth = Math.max(1, p * 3) * d; x.strokeRect(g.sx - g.sw + 3 * d, g.sy - g.sh + 3 * d, g.sw * 2 - 6 * d, g.sh * 2 - 6 * d);
          x.fillStyle = '#eee'; x.textAlign = 'center'; x.font = `${Math.max(4, p * 30) * d}px Helvetica,Arial,sans-serif`; x.fillText(g.txt, g.sx, g.sy + p * 4 * d); x.font = `${Math.max(3, p * 14) * d}px Helvetica,Arial,sans-serif`; x.fillText('EXIT ' + g.exit, g.sx, g.sy - g.sh * .55);
          if (g.z > 1.15) st.sign = null;
        }
        // rain on the glass, and the wiper
        if (Math.random() < .6) st.rain.push({ x: Math.random() * W, y: Math.random() * Hh * .6, r: (1 + Math.random() * 2.5) * d, a: .5 });
        if (st.wipe < 0 && Math.random() < dt * .25) st.wipe = 0;
        if (st.wipe >= 0) { st.wipe += dt * 1.6; const a = Math.sin(st.wipe * Math.PI) * 1.7 - .2; x.strokeStyle = '#050505'; x.lineWidth = 6 * d; x.beginPath(); x.moveTo(W * .3, Hh * .62); x.lineTo(W * .3 + Math.cos(-a) * W * .45, Hh * .62 + Math.sin(-a) * W * .45); x.stroke(); if (st.wipe > .45 && st.wipe < .55) st.rain.length = 0; if (st.wipe >= 1) { st.wipe = -1; if (s) H.thud(120, .15, .4) } }
        for (const r of st.rain) { r.y += dt * 4 * d; x.fillStyle = `rgba(200,210,230,${r.a * .5})`; x.beginPath(); x.arc(r.x, r.y, r.r, 0, 7); x.fill() }
        if (st.rain.length > 400) st.rain.splice(0, 100);
        // the inside of the car: dashboard glow, two headrests, the frame of the windshield
        x.fillStyle = '#050505';
        x.fillRect(0, Hh * .62, W, Hh * .38);
        x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .12, 0); x.lineTo(0, Hh * .62); x.fill(); x.beginPath(); x.moveTo(W, 0); x.lineTo(W * .88, 0); x.lineTo(W, Hh * .62); x.fill();
        x.fillRect(0, 0, W, Hh * .06);
        const dg = x.createRadialGradient(W * .3, Hh * .66, 0, W * .3, Hh * .66, W * .2); dg.addColorStop(0, 'rgba(60,200,150,.25)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = dg; x.fillRect(0, Hh * .5, W, Hh * .5);
        x.fillStyle = 'rgba(80,230,170,.8)'; x.font = `${11 * d}px monospace`; x.textAlign = 'center'; x.fillText('88.8', W * .5, Hh * .7);
        st.blink = (st.blink + dt) % 1.2; if (Math.floor(st.t / 9) % 3 === 1 && st.blink < .6) { x.fillStyle = 'rgba(80,230,120,.9)'; x.fillText('\u25c0', W * .22, Hh * .7); if (st.blink < dt * 1.5 && s) H.thud(2500, .04, .2) }
        [[.3, 0], [.7, 1]].forEach(([hx]) => { x.fillStyle = '#0b0b0b'; x.beginPath(); x.ellipse(W * hx, Hh * .8, W * .11, Hh * .14, 0, 0, 7); x.fill(); x.fillRect(W * hx - W * .02, Hh * .9, W * .04, Hh * .1) });
        // the streetlight passing over the seats
        const sw = Math.max(0, Math.sin(lp * Math.PI) - .3) * .35; x.fillStyle = `rgba(255,160,70,${sw})`; x.fillRect(0, 0, W, Hh);
        // voices from the front seat, quietly
        st.talkT -= dt; if (st.talkT <= 0 && s) { { const k = st.ti++ % TALK.length; H.voice('drive_' + k, TALK[k], k % 2 ? 1.2 : .8, .85, .4) } st.talkT = 12 + Math.random() * 10 }
        // eyelids
        if (st.sleep > 0) { const lid = st.sleep * Hh * .5; x.fillStyle = '#000'; x.fillRect(0, 0, W, lid); x.fillRect(0, Hh - lid, W, lid) }
        x.textAlign = 'left';
      });
    },
    sound(ac, bus) {
      H.osc('sawtooth', 38, H.filter('lowpass', 120, 2, H.gain(.06, bus)));
      H.noise(H.filter('lowpass', 400, .7, H.gain(.08, bus)));
      H.noise(H.filter('highpass', 3000, .5, H.gain(.015, bus)));
      const radio = H.gain(.01, H.filter('lowpass', 900, .7, bus));
      [261.6, 329.6, 392, 523.3].forEach((f, i) => H.osc('sine', f * (1 + i * .001), radio));
      H.clip('drive_rain', .35, true);
      s = {};
    }
  });
}
