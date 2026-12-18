// The radio: dead frequencies. Drag sideways or scroll to tune. Some stations are doors if you stay on them.
{
  let s = null;
  const ST = [
    { f: 31.3, n: 'numbers' }, { f: 88.8, n: 'tide', door: 'sea' }, { f: 144.0, n: 'choir' }, { f: 207.5, n: 'heart' },
    { f: 333.3, n: 'morse' }, { f: 512.0, n: 'snow', door: 'snow' }, { f: 666.0, n: 'wrong', door: 'nowhere/wrong-frequency' },
    { f: 741.0, n: 'music box', door: 'garden' }, { f: 999.9, n: 'silence', door: 'stillness' },
    { f: 418.0, n: 'the machine singing', door: 'machine' }, { f: 1.0, n: 'the bottom of the band', door: 'well' },
    { f: 121.0, n: 'hydrogen, singing between the stars', door: 'orbit' }, { f: 47.0, n: 'someone humming in a kitchen', door: 'kitchen' },
    { f: 256.0, n: 'a sound only machines can read', door: 'spectrum' }, { f: 611.1, n: 'they are talking about you', door: 'witness' }];
  const MC = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' };
  const MSG = 'where did everyone go';
  const SEQ = []; // [on, units]
  for (const ch of MSG) { if (ch === ' ') { SEQ.push([0, 7]); continue } for (const sym of MC[ch]) SEQ.push([1, sym === '.' ? 1 : 3], [0, 1]); SEQ.push([0, 2]) }
  SEQ.push([0, 14]);
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  H.place('radio', {
    title: '— — —', color: '#39ff7a', wet: .3,
    enter() {
      s = null;
      const m = H.mem; m.radio = m.radio || { f: 100.0, found: {} };
      const st = { f: m.radio.f, hold: 0, heartT: 0, boxT: 0, mi: 0, mt: 0, speakT: 0, gone: false, txt: '' };
      const cv = H.canvas2d(), x = cv.x, str = new Float32Array(ST.length);
      let drag = null;
      // slow movement fine-tunes, fast movement sweeps the band
      const nudge = dx => { st.f = H.clamp(st.f + dx * (.08 + Math.min(4, Math.abs(dx) * .06)), 0, 1000) };
      stage.style.cursor = 'ew-resize'; H.track(() => { stage.style.cursor = '' });   // the whole dark is a dial
      H.on(stage, 'pointerdown', e => { drag = { x: e.clientX }; st.f = H.clamp(st.f + (Math.random() - .5) * .8, 0, 1000); H.thud(2400, .05, .15) });   // a touch knocks the needle, so you know it moves
      H.on(window, 'pointermove', e => { if (drag) { nudge(e.clientX - drag.x); drag.x = e.clientX } });
      H.on(window, 'pointerup', () => { drag = null });
      H.on(window, 'wheel', e => nudge((e.deltaY + e.deltaX) * .25), { passive: true });
      H.on(window, 'keydown', e => { if (e.key === 'ArrowRight') st.f = Math.min(1000, st.f + .1); if (e.key === 'ArrowLeft') st.f = Math.max(0, st.f - .1) });
      H.track(() => { window.speechSynthesis?.cancel(); m.radio.f = st.f });
      H.loop((dt, now) => {
        st.f = H.clamp(st.f + (Math.random() - .5) * dt * .25, 0, 1000);   // the dial will not hold still
        let best = -1, bs = 0;
        ST.forEach((S, i) => { str[i] = Math.max(0, 1 - Math.abs(st.f - S.f) / 1.6); if (str[i] > bs) { bs = str[i]; best = i } });
        const S = ST[best];
        if (bs > .9) {
          st.hold += dt;
          if (!m.radio.found[S.n]) { m.radio.found[S.n] = 1; H.lose('frequency', `${S.f.toFixed(1)} \u2014 ${S.n}`, 'radio') }
          if (S.door && st.hold > 4 && !st.gone) { st.gone = true; H.go(S.door) }
        } else st.hold = 0;
        // draw
        const W = cv.w, Hh = cv.h, d = cv.dpr, sil = best === 8 ? bs : 0;
        x.fillStyle = 'rgba(1,9,4,.35)'; x.fillRect(0, 0, W, Hh);
        x.strokeStyle = '#39ff7a'; x.shadowColor = '#39ff7a'; x.shadowBlur = 10 * d; x.lineWidth = 1.5 * d;
        x.beginPath();
        if (s) { s.an.getFloatTimeDomainData(s.buf); for (let i = 0; i < s.buf.length; i++) { const px = i / (s.buf.length - 1) * W, py = Hh * .45 + s.buf[i] * Hh * .5; i ? x.lineTo(px, py) : x.moveTo(px, py) } }
        else for (let i = 0; i <= 200; i++) { const px = i / 200 * W, py = Hh * .45 + (Math.random() - .5) * 40 * d * (1 - bs) * (1 - sil); i ? x.lineTo(px, py) : x.moveTo(px, py) }
        x.stroke();
        // dial
        const dy = Hh * .82; x.lineWidth = d; x.font = `${11 * d}px monospace`; x.textAlign = 'center'; x.fillStyle = '#1d8f45'; x.strokeStyle = '#1d8f45';
        for (let i = Math.ceil(st.f - 60); i <= st.f + 60; i++) {
          if (i < 0 || i > 1000) continue; const px = W / 2 + (i - st.f) * W / 120, big = i % 10 === 0;
          x.beginPath(); x.moveTo(px, dy); x.lineTo(px, dy - (big ? 18 : 7) * d); x.stroke();
          if (i % 50 === 0) x.fillText(i, px, dy + 16 * d);
        }
        x.strokeStyle = '#7dffaa'; x.beginPath(); x.moveTo(W / 2, dy - 30 * d); x.lineTo(W / 2, dy + 4 * d); x.stroke();
        x.font = `${54 * d}px monospace`; x.fillStyle = `rgba(57,255,122,${.55 + bs * .45})`;
        x.fillText(st.f.toFixed(1).padStart(5, '0'), W / 2, Hh * .17);
        if (bs > .85) {
          x.font = `${13 * d}px monospace`; x.fillStyle = 'rgba(57,255,122,.7)';
          x.fillText(best === 4 ? SEQ.slice(0, st.mi).map(q => q[0] ? (q[1] > 1 ? '\u2014' : '\u00b7') : q[1] > 2 ? '  ' : '').join('').slice(-40) : best === 8 ? '' : S.n, W / 2, Hh * .24);
          if (S.door) { x.fillStyle = 'rgba(57,255,122,.5)'; x.fillRect(W / 2 - 60 * d, Hh * .26, 120 * d * Math.min(1, st.hold / 4), 2 * d) }
        }
        x.shadowBlur = 0; x.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < Hh; y += 3 * d) x.fillRect(0, y, W, d);
        x.textAlign = 'left';
        if (!s) return;
        // sound
        const t = H.ac.currentTime;
        s.stat.gain.setTargetAtTime((.22 * (1 - bs) + .02) * (1 - sil), t, .05);
        s.crack.gain.setTargetAtTime(Math.random() < .05 ? .3 * (1 - sil) : 0, t, .005);
        ST.forEach((_, i) => s.sg[i].gain.setTargetAtTime(str[i] * (i === 8 ? 0 : 1), t, .08));
        if (str[3] > 0 && (st.heartT -= dt) <= 0) { st.heartT = .95; H.blip(55, .25, .7, 'sine', s.sg[3]); H.blip(48, .3, .5, 'sine', s.sg[3], .24) }
        if (str[7] > 0 && (st.boxT -= dt) <= 0) { st.boxT = .35 + Math.random() * .5; H.blip(880 * Math.pow(2, H.pick([0, 3, 5, 7, 10, 12]) / 12), 1.5, .12, 'sine', s.sg[7]) }
        if ((st.mt -= dt) <= 0) { const q = SEQ[st.mi]; st.mi = (st.mi + 1) % SEQ.length; st.mt = q[1] * .09; s.mg.gain.setTargetAtTime(q[0] ? .3 : 0, t, .004) }
        if ((st.speakT -= dt) <= 0 && window.speechSynthesis && !speechSynthesis.speaking) {
          if (str[0] > .7) { st.speakT = 3; H.say([m.visits, 4, 7, 7, 1, m.visits].map(n => NUM[n % 10]).join('. '), .3, .55, str[0]) }
          if (str[6] > .8) { st.speakT = 4; H.voice('radio_notsupposed', 'you are not supposed to be here', .05, .5, str[6]) }
        }
      });
    },
    sound(ac, bus) {
      const an = ac.createAnalyser(); an.fftSize = 1024; bus.connect(an);
      const stat = H.gain(0, bus); H.noise(H.filter('bandpass', 1800, .6, stat));
      const crack = H.gain(0, bus); H.noise(H.filter('highpass', 4000, 1, crack));
      const sg = ST.map(() => H.gain(0, bus));
      const tide = H.gain(.5, sg[1]), tl = H.filter('lowpass', 500, 1, tide); H.noise(tl); H.osc('sine', .12, H.gain(300, tl.frequency));
      [110, 164.8, 261.6, 392, 493.9].forEach((f, i) => H.osc('sine', f * (1 + (i % 2 ? .003 : -.003)), H.gain(.07, sg[2])));
      H.osc('sawtooth', 46, H.filter('lowpass', 220, 8, H.gain(.25, sg[6])));
      H.noise(H.filter('highpass', 6000, 1, H.gain(.12, sg[5])));
      const mg = H.gain(0, sg[4]); H.osc('sine', 620, mg);
      H.osc('square', 1200, H.filter('bandpass', 1200, 20, H.gain(.05, sg[9]))); H.osc('square', 1203.7, H.filter('bandpass', 1800, 20, H.gain(.05, sg[9])));
      H.osc('sine', 32.7, H.gain(.5, sg[10])); H.osc('sine', 49.1, H.gain(.25, sg[10]));
      s = { an, stat, crack, sg, mg, buf: new Float32Array(1024) };
    }
  });
}
