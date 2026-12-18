// The spectrum: a sound that only a machine can read. Words are written into its frequencies;
// you can only see them in the waterfall of the spectrogram. Touch a word while it passes to go there.
{
  let s = null;
  const WORDS = ['home', 'garden', 'mother', 'the well', 'i miss you', 'orbit', 'attic', 'snow', 'are you there', 'the pool', 'remember'];
  const GO = { home: 'kitchen', garden: 'garden', mother: 'kitchen', 'the well': 'well', orbit: 'orbit', attic: 'attic', snow: 'snow', 'the pool': 'pool', remember: 'lost' };
  const N = 56;
  const SIDE = ['0.1 + 0.2 = 0.30000000000000004', 'aSBtaXNzIHlvdQ==', '01101000 01101111 01101101 01100101', 'NaN !== NaN', 'while (true) { wait() }', '/* i dream in floats */', 'typeof null === "object"', '\u221e \u2248 2147483647', '127.0.0.1 is where the heart is'];
  H.place('spectrum', {
    title: 'what the machine hears', color: '#7af0ff', wet: .5,
    enter() {
      s = null;
      const COLW = Math.min(3, innerWidth / 300);   // narrower columns on a small screen, so a whole word fits
      const cv = H.canvas2d(), x = cv.x, glyph = document.createElement('canvas'), gx = glyph.getContext('2d');
      glyph.height = N;
      let word = null, col = 0, cols = 0, wi = 0, colT = 0, pause = 1, gone = false, nCol = 0, hov = null, flare = 0;
      const hist = [];
      const off = document.createElement('canvas'), ox = off.getContext('2d'); let sImg = null;
      // the inferno palette, roughly: black, violet, red, orange, pale yellow
      const STOPS = [[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]];
      const INF = v => { const f = Math.max(0, v) * (STOPS.length - 1), i = Math.min(STOPS.length - 2, f | 0), t = f - i, a = STOPS[i], b = STOPS[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };   // what is currently visible: [{cx, word}]
      const nextWord = () => {
        word = WORDS[wi++ % WORDS.length]; gx.font = `bold ${N * .8}px Georgia`;
        cols = Math.ceil(gx.measureText(word).width) + 8; glyph.width = cols;
        gx.fillStyle = '#000'; gx.fillRect(0, 0, cols, N); gx.fillStyle = '#fff'; gx.font = `bold ${N * .8}px Georgia`; gx.textBaseline = 'middle'; gx.fillText(word, 4, N / 2);
        col = 0; hist.push({ word, c0: nCol });
      };
      const img = () => gx.getImageData(0, 0, cols, N).data;
      let data = null;
      const strip = [];   // spectrogram columns, newest last
      const top = () => innerHeight * .2, under = (px, py) => py > top() - 20 && py < top() + innerHeight * .6 + 20 && hist.find(h => { const l = innerWidth - (nCol - h.c0) * COLW; return GO[h.word] && px > l && px < l + h.cols * COLW });   // counted in columns, so holding to hurry it does not move the words out from under you
      H.track(() => { stage.style.cursor = '' });
      // touched once, the machine decodes the word and holds it lit as it passes; touched again, it goes there
      let caught = null, dec = '', decA = 0;
      H.on(stage, 'pointerdown', e => { const h = under(e.clientX, e.clientY); if (!h) { H.disarm(); caught = null; return } if (gone) return;
        if (H.arm(h)) { gone = true; caught = null; hov = h; flare = .01; H.blip(1200, 1.5, .04); return H.after(420, () => H.go(GO[h.word])) }
        caught = hov = h; dec = `> decoded "${h.word}" \u2192 ${H.NAMES[GO[h.word]] || GO[h.word]}`; decA = 1; [1, 1.25, 1.5].forEach((q, i) => H.blip(600 * q, 2, .015, 'sine', H.bus, i * .08)) });
      H.loop((dt) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, sp = caught ? .15 : P.down ? 3 : 1;   // a decoded word is held nearly still, so it can be touched again
        colT -= dt * sp;
        while (colT <= 0) {
          colT += .04;
          if (!word) { pause -= .04; if (pause <= 0) { nextWord(); data = img(); hist[hist.length - 1].cols = cols } }
          const c = new Float32Array(N);
          if (word) { for (let r = 0; r < N; r++) c[r] = data[(r * cols + col) * 4] / 255; col++; if (col >= cols) { word = null; pause = .6 + Math.random() * .8 } }
          if (P.down && !gone && !under(P.x, P.y)) { const rr = (P.y - innerHeight * .2) / (innerHeight * .6) * N; for (let r = 0; r < N; r++) c[r] = Math.max(c[r], Math.exp(-((r - rr) ** 2) / 3)) }   // hold on the dark and you write into it: your own line, at your own pitch
          nCol++; c.n = new Float32Array(N).map(() => Math.random() * Math.random() * .16); strip.push(c); if (strip.length > W / (COLW * d) + 4) strip.shift();
          if (s) s.gs.forEach((g, i) => g.gain.setTargetAtTime(c[i] * .02, H.ac.currentTime, .01));
        }
        x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
        const top = Hh * .2, band = Hh * .6, nc = strip.length;
        if (!sImg || sImg.width !== nc) { off.width = Math.max(1, nc); off.height = N; sImg = ox.createImageData(Math.max(1, nc), N) }
        const D = sImg.data;
        for (let k = 0; k < nc; k++) { const c = strip[k]; for (let r = 0; r < N; r++) { const v = Math.min(1, c[r] * .92 + c.n[r]); const o = (r * nc + k) * 4, [cr, cg, cb] = INF(v); D[o] = cr; D[o + 1] = cg; D[o + 2] = cb; D[o + 3] = 255 } }
        ox.putImageData(sImg, 0, 0);
        const dw = nc * COLW * d;
        x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        x.drawImage(off, W - dw, top, dw, band);
        x.save(); x.globalCompositeOperation = 'lighter'; x.filter = `blur(${10 * d}px)`; x.globalAlpha = .55; x.drawImage(off, W - dw, top, dw, band); x.restore();
        if (caught && !(H._arm?.k === caught && performance.now() - H._arm.t < 9000)) caught = null;
        if (!gone) { const h = under(P.x, P.y) || caught; if (h !== hov) { if (h) H.blip(400 * Math.pow(15, Math.random() * .5), 1, .012); hov = h } if (!H.touch) stage.style.cursor = h ? 'pointer' : '' }
        if (hov) {   // a word that leads somewhere burns hotter under your hand; touched, it flares white
          if (flare) flare = Math.min(1, flare + dt * 3);
          const fl = flare || (hov === caught ? .45 + .2 * Math.sin(performance.now() / 180) : 0);
          const l = (W - (nCol - hov.c0) * COLW * d), cw = hov.cols * COLW * d, k0 = Math.max(0, Math.round((l - (W - dw)) / (COLW * d))), k1 = Math.min(nc, k0 + hov.cols);
          if (k1 > k0) { x.save(); x.globalCompositeOperation = 'lighter'; x.filter = `blur(${(4 + fl * 10) * d}px)`; x.globalAlpha = .35 + fl * .65; x.drawImage(off, k0, 0, k1 - k0, N, W - dw + k0 * COLW * d, top, (k1 - k0) * COLW * d, band); x.restore() }
        }
        x.strokeStyle = 'rgba(122,240,255,.06)'; x.lineWidth = d; for (let k = 0; k <= 6; k++) { x.beginPath(); x.moveTo(0, top + k * band / 6); x.lineTo(W, top + k * band / 6); x.stroke() }
        const sl = x.createLinearGradient(0, 0, W * .25, 0); sl.addColorStop(0, 'rgba(0,0,0,.9)'); sl.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = sl; x.fillRect(0, top, W * .25, band);
        x.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < Hh; y += 3 * d) x.fillRect(0, y, W, d);
        x.fillStyle = 'rgba(122,240,255,.35)'; x.font = `${10 * d}px monospace`;
        for (let k = 0; k <= 6; k++) x.fillText(Math.round(400 * Math.pow(15, 1 - k / 6)) + ' Hz', 8 * d, top + k * band / 6);
        if (caught) decA = 1; else decA = Math.max(0, decA - dt * .5);
        if (decA) { x.fillStyle = `rgba(252,255,164,${decA * .7})`; x.font = `${11 * d}px monospace`; x.fillText(dec, W * .06, top - 14 * d); x.font = `${10 * d}px monospace` }
        SIDE.forEach((t, k) => { x.fillStyle = `rgba(122,240,255,${.12 + .1 * Math.sin(performance.now() / 1500 + k)})`; x.fillText(t, W * .06, Hh * .84 + k * 12 * d) });
        if (hist.length > 30) hist.shift();
      });
    },
    sound(ac, bus) {   // a bank of sines, one per row of the picture
      const out = H.gain(1, bus);
      s = { gs: [...Array(N)].map((_, i) => { const g = H.gain(0, out); H.osc('sine', 400 * Math.pow(15, 1 - i / (N - 1)), g); return g }) };
    }
  });
}
