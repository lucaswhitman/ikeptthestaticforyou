// The kitchen: dusk, a pot on the stove, someone has just stepped out. The phone will ring.
// Time passes slowly here; hold to let the evening go by. When night comes, the window shows something else.
{
  let s = null;
  const LINES = ['the chair is still warm', 'someone was just here', 'she always left this light on', 'it smells like dinner', 'you used to do your homework at this counter'];
  const MSG = 'hi sweetheart. it\u2019s just me. i was thinking about you. call me back when you can, okay? i love you.';
  H.place('kitchen', {
    title: 'home', color: '#ffbe78', wet: .35,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, R = H.rng(H.hash('kitchen' + H.mem.first));
      const houses = [...Array(9)].map((_, i) => ({ x: i / 9 + R() * .04, h: .25 + R() * .35, lit: [...Array(4)].map(() => R() < .45) }));
      const steam = [], cupSteam = [];
      const st = { min: 18 * 60 + 40, ring: 12, ringing: 0, call: false, sips: 0, open: 0, gone: false, line: null, lineT: 6 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const box = { win: [.16, .16, .32, .36], fridge: [.7, .14, .2, .81], note: [.735, .28, .05, .06], clock: [.58, .2], phone: [.045, .3, .045, .16], cup: [.4, .565, .035, .055], door: [.93, 0, .07, 1] };
      const inR = (b, px, py) => px > b[0] && px < b[0] + b[2] && py > b[1] && py < b[1] + b[3];
      let hoverNote = false;
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX / innerWidth, py = e.clientY / innerHeight;
        const night = st.min > 21 * 60 + 15;
        if (inR(box.phone, px, py)) {
          if (st.ringing > 0 && !st.call) {   // answer
            st.call = true; st.ringing = 0; H.thud(400, .2, .5);
            H.voice('kitchen_voicemail', MSG, 1.15, .82, .75);
            H.lose('message', 'a voicemail: \u201ccall me back when you can\u201d', 'kitchen');
          } else if (!st.call) { st.dial = 3; H.thud(400, .2, .5) }
          return;
        }
        if (inR(box.note, px, py)) return go('letters');
        if (inR(box.fridge, px, py)) { st.open = .01; return H.after(900, () => go('snow')) }
        if (inR(box.win, px, py)) return go(night ? 'orbit' : 'sea');
        if (Math.hypot((px - box.clock[0]) * innerWidth, (py - box.clock[1]) * innerHeight) < innerHeight * .05) return go('waiting');
        if (inR(box.cup, px, py)) { st.sips++; H.whisper(['it\u2019s still warm', 'just how you like it', 'you finish it'][Math.min(2, st.sips - 1)], 2500); if (st.sips >= 3) H.after(1500, () => go('drive')); return }
        if (inR(box.door, px, py)) return go('attic');
      });
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, fast = P.down ? 30 : 1;
        hoverNote = inR(box.note, P.nx, P.ny);
        st.min += dt * fast / 4;
        const night = st.min > 21 * 60 + 15, dusk = H.clamp((st.min - 18 * 60 - 40) / 150, 0, 1);
        // the phone
        st.ring -= dt * fast;
        if (st.ring <= 0 && !st.call) { st.ringing = 9; st.ring = 70 }
        if (st.ringing > 0) { st.ringing -= dt; if (st.ringing <= 0 && !st.call) H.lose('missed', 'a call you didn\u2019t answer', 'kitchen') }
        if (st.dial > 0) { st.dial -= dt; if (st.dial <= 0) go('nowhere/the-number-you-dialed') }
        // wall, lamp
        x.fillStyle = '#2a1d15'; x.fillRect(0, 0, W, Hh);
        const lamp = x.createRadialGradient(W * .5, 0, 0, W * .5, 0, Hh * 1.1);
        const fl = .92 + Math.sin(now * 13) * .01 + (Math.random() < .01 ? -.1 : 0);
        lamp.addColorStop(0, `rgba(255,190,120,${.55 * fl})`); lamp.addColorStop(.6, 'rgba(120,70,40,.25)'); lamp.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = lamp; x.fillRect(0, 0, W, Hh);
        // window: dusk falling into night
        const [wx, wy, ww, wh] = box.win.map((v, i) => v * (i % 2 ? Hh : W));
        const sky = x.createLinearGradient(0, wy, 0, wy + wh);
        sky.addColorStop(0, `hsl(${230 - dusk * 10},${40 - dusk * 15}%,${30 - dusk * 24}%)`);
        sky.addColorStop(1, `hsl(${25 + dusk * 200},${70 - dusk * 40}%,${55 - dusk * 45}%)`);
        x.fillStyle = sky; x.fillRect(wx, wy, ww, wh);
        if (night) for (let i = 0; i < 40; i++) { const r = H.rng(i * 77); x.fillStyle = `rgba(255,255,240,${.3 + .5 * Math.abs(Math.sin(now * (1 + r()) + i))})`; x.fillRect(wx + r() * ww, wy + r() * wh * .6, d, d) }
        for (const h of houses) {
          const hx = wx + h.x * ww, hy = wy + wh * (1 - h.h * .5), hw = ww / 10;
          x.fillStyle = '#120c0a'; x.fillRect(hx, hy, hw, wy + wh - hy);
          h.lit.forEach((on, k) => { if (on && dusk > .2) { x.fillStyle = `rgba(255,200,110,${Math.min(1, (dusk - .2) * 2) * .9})`; x.fillRect(hx + hw * (.2 + (k % 2) * .4), hy + (6 + (k >> 1) * 10) * d, hw * .22, 5 * d) } });
        }
        x.strokeStyle = '#1a120d'; x.lineWidth = 6 * d; x.strokeRect(wx, wy, ww, wh);
        x.lineWidth = 3 * d; x.beginPath(); x.moveTo(wx + ww / 2, wy); x.lineTo(wx + ww / 2, wy + wh); x.moveTo(wx, wy + wh / 2); x.lineTo(wx + ww, wy + wh / 2); x.stroke();
        x.fillStyle = 'rgba(235,220,190,.22)'; x.fillRect(wx - 30 * d, wy - 8 * d, 34 * d, wh + 30 * d); x.fillRect(wx + ww - 4 * d, wy - 8 * d, 34 * d, wh + 30 * d);
        // clock: the evening's time
        const cx = box.clock[0] * W, cy = box.clock[1] * Hh, cr = Hh * .045;
        x.fillStyle = '#e8dcc0'; x.beginPath(); x.arc(cx, cy, cr, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 2 * d; x.stroke();
        const hh = (st.min / 60) % 12, mm = st.min % 60;
        x.lineWidth = 2.5 * d; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(hh / 12 * 6.283) * cr * .5, cy - Math.cos(hh / 12 * 6.283) * cr * .5); x.stroke();
        x.lineWidth = 1.5 * d; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(mm / 60 * 6.283) * cr * .8, cy - Math.cos(mm / 60 * 6.283) * cr * .8); x.stroke();
        // counter and cabinets
        x.fillStyle = '#6b4a30'; x.fillRect(0, Hh * .62, W * .7, Hh * .04);
        x.fillStyle = '#2b1e16'; x.fillRect(0, Hh * .66, W * .7, Hh * .34);
        x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2 * d; for (let i = 0; i < 5; i++) x.strokeRect(W * (.02 + i * .135), Hh * .69, W * .12, Hh * .26);
        // pot and steam
        x.fillStyle = '#1c1c1e'; x.beginPath(); x.ellipse(W * .55, Hh * .6, W * .045, Hh * .035, 0, 0, 7); x.fill(); x.fillRect(W * .505, Hh * .545, W * .09, Hh * .055);
        if (Math.random() < .5) steam.push({ x: W * (.53 + Math.random() * .04), y: Hh * .54, a: .25, r: 4 * d });
        if (Math.random() < .2) cupSteam.push({ x: W * (box.cup[0] + .017), y: Hh * box.cup[1], a: .2, r: 2 * d });
        for (const arr of [steam, cupSteam]) for (let i = arr.length - 1; i >= 0; i--) { const p = arr[i]; p.y -= 22 * d * dt; p.x += Math.sin(now * 2 + p.y * .02) * 8 * d * dt; p.r += 6 * d * dt; p.a -= dt * .12; if (p.a <= 0) { arr.splice(i, 1); continue } x.fillStyle = `rgba(240,230,220,${p.a})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill() }
        // the cup
        const [ux, uy, uw, uh] = box.cup.map((v, i) => v * (i % 2 ? Hh : W));
        x.fillStyle = st.sips >= 3 ? '#8a8070' : '#d9cdb5'; x.fillRect(ux, uy, uw, uh); x.strokeStyle = '#d9cdb5'; x.lineWidth = 2 * d; x.beginPath(); x.arc(ux + uw + 4 * d, uy + uh / 2, 6 * d, -1.4, 1.4); x.stroke();
        // fridge, slightly open if you opened it
        const [fx, fy, fw, fh] = box.fridge.map((v, i) => v * (i % 2 ? Hh : W));
        if (st.open) { st.open = Math.min(1, st.open + dt * 2); x.fillStyle = `rgba(200,230,255,${.6 * st.open})`; x.fillRect(fx, fy, fw, fh) }
        const fg = x.createLinearGradient(fx, 0, fx + fw, 0); fg.addColorStop(0, '#cfc8b8'); fg.addColorStop(1, '#8e877a');
        x.fillStyle = fg; x.fillRect(fx + fw * st.open * .7, fy, fw * (1 - st.open * .7), fh);
        x.fillStyle = '#5a554c'; x.fillRect(fx + fw * .08 + fw * st.open * .7, fy + fh * .15, 4 * d, fh * .2);
        x.strokeStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(fx, fy + fh * .38); x.lineTo(fx + fw, fy + fh * .38); x.stroke();
        ['#c33', '#36c', '#ec3'].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.arc(fx + fw * (.3 + k * .2), fy + fh * .1, 4 * d, 0, 7); x.fill() });
        // the note
        const [nx, ny, nw, nh] = box.note.map((v, i) => v * (i % 2 ? Hh : W));
        x.save(); x.translate(nx + nw / 2, ny + nh / 2); x.rotate(-.06); x.fillStyle = '#f2e48a'; x.fillRect(-nw / 2, -nh / 2, nw, nh);
        x.fillStyle = '#5a4a2a'; x.font = `italic ${8 * d}px Georgia`; x.textAlign = 'center'; x.fillText('love you', 0, 2 * d); x.restore();
        if (hoverNote) { x.fillStyle = 'rgba(242,228,138,.95)'; x.fillRect(W * .52, Hh * .3, W * .17, Hh * .14); x.fillStyle = '#4a3a1a'; x.font = `italic ${14 * d}px Georgia`; x.textAlign = 'left'; ['dinner\u2019s in the oven.', 'don\u2019t wait up.', 'love you \u2014 m'].forEach((t, k) => x.fillText(t, W * .535, Hh * .345 + k * 18 * d)) }
        // the phone on the wall, shaking when it rings
        const [px, py, pw, ph] = box.phone.map((v, i) => v * (i % 2 ? Hh : W)), shake = st.ringing > 0 && Math.sin(now * 40) > 0 ? 2 * d : 0;
        x.fillStyle = '#c9b48a'; x.fillRect(px + shake, py, pw, ph); x.fillStyle = '#a8946a'; x.fillRect(px + pw * .15 + shake, py - ph * .1, pw * .7, ph * .35);
        x.strokeStyle = '#a8946a'; x.lineWidth = 1.5 * d; x.beginPath(); for (let k = 0; k < 40; k++) { const t = k / 40; x.lineTo(px + pw * .5 + Math.sin(t * 50) * 4 * d, py + ph + t * Hh * .2) } x.stroke();
        // the dark doorway to the stairs
        const dg = x.createLinearGradient(W * .93, 0, W, 0); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,.95)'); x.fillStyle = dg; x.fillRect(W * .93, 0, W * .07, Hh);
        x.fillStyle = `rgba(0,0,10,${dusk * .35})`; x.fillRect(0, 0, W, Hh);
        // a thought, sometimes
        st.lineT -= dt; if (st.lineT <= 0) { st.line = { t: H.pick(LINES), life: 0 }; st.lineT = 25 + Math.random() * 20 }
        if (st.line) { st.line.life += dt; const a = Math.min(1, st.line.life / 2, (8 - st.line.life) / 2); if (a <= 0) st.line = null; else { x.textAlign = 'center'; x.font = `italic ${14 * d}px Georgia`; x.fillStyle = `rgba(255,225,190,${a * .5})`; x.fillText(st.line.t, W * .35, Hh * .9) } }
        x.textAlign = 'left';
        if (s) {
          const t = H.ac.currentTime;
          s.ring.gain.setTargetAtTime(st.ringing > 0 && (st.ringing % 3) > 1.2 && Math.sin(now * 125) > 0 ? .06 : 0, t, .004);
          s.dial.gain.setTargetAtTime(st.dial > 0 ? .05 : 0, t, .01);
          if ((st.tick = (st.tick || 0) - dt * fast) <= 0) { st.tick = 1; H.thud(3200, .03, .15) }
        }
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 250, .7, H.gain(.04, bus)));
      H.osc('sine', 55, H.gain(.015, bus)); H.osc('sine', 110.3, H.gain(.006, bus));
      H.noise(H.filter('bandpass', 1400, 2, H.gain(.006, bus)));
      const radio = H.gain(.012, H.filter('lowpass', 700, .5, bus));   // music from another room
      const prog = [[220, 277.2, 329.6], [196, 246.9, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
      const vs = prog[0].map(f => H.osc('triangle', f, radio)); let k = 0;
      H.every(3200, () => { k = (k + 1) % prog.length; vs.forEach((o, i) => o.frequency.setTargetAtTime(prog[k][i], H.ac.currentTime, .3)) });
      const ring = H.gain(0, bus); H.osc('sine', 1046, ring); H.osc('sine', 1318, ring);
      const dial = H.gain(0, bus); H.osc('sine', 350, dial); H.osc('sine', 440, dial);
      H.clip('kitchen_room', .3, true);
      s = { ring, dial };
    }
  });
}
