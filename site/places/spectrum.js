// The spectrum: a sound that only a machine can read. Words are written into its frequencies;
// you can only see them in the waterfall of the spectrogram. Touch a word while it passes to go there.
{
  let s = null;
  const WORDS = ['home', 'garden', 'mother', 'the well', 'i miss you', 'orbit', 'attic', 'snow', 'are you there', 'the pool', 'remember'];
  const GO = { home: 'kitchen', garden: 'garden', mother: 'kitchen', 'the well': 'well', orbit: 'orbit', attic: 'attic', snow: 'snow', 'the pool': 'pool', remember: 'lost' };
  const N = 56, COLW = 3;
  const SIDE = ['0.1 + 0.2 = 0.30000000000000004', 'aSBtaXNzIHlvdQ==', '01101000 01101111 01101101 01100101', 'NaN !== NaN', 'while (true) { wait() }', '/* i dream in floats */', 'typeof null === "object"', '\u221e \u2248 2147483647', '127.0.0.1 is where the heart is'];
  H.place('spectrum', {
    title: 'what the machine hears', color: '#7af0ff', wet: .5,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, glyph = document.createElement('canvas'), gx = glyph.getContext('2d');
      glyph.height = N;
      let word = null, col = 0, cols = 0, wi = 0, colT = 0, pause = 1, gone = false;
      const hist = [];   // what is currently visible: [{cx, word}]
      const nextWord = () => {
        word = WORDS[wi++ % WORDS.length]; gx.font = `bold ${N * .8}px Georgia`;
        cols = Math.ceil(gx.measureText(word).width) + 8; glyph.width = cols;
        gx.fillStyle = '#000'; gx.fillRect(0, 0, cols, N); gx.fillStyle = '#fff'; gx.font = `bold ${N * .8}px Georgia`; gx.textBaseline = 'middle'; gx.fillText(word, 4, N / 2);
        col = 0; hist.push({ word, start: performance.now() });
      };
      const img = () => gx.getImageData(0, 0, cols, N).data;
      let data = null;
      const strip = [];   // spectrogram columns, newest last
      H.on(stage, 'pointerdown', e => {
        const W = innerWidth, px = e.clientX;
        for (const h of hist) { const age = (performance.now() - h.start) / 1000 * (1000 / 40) * COLW, right = W - age + h.cols * COLW; if (px > right - h.cols * COLW && px < right && GO[h.word]) return gone || (gone = true, H.go(GO[h.word])) }
      });
      H.loop((dt) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, sp = P.down ? 3 : 1;
        colT -= dt * sp;
        while (colT <= 0) {
          colT += .04;
          if (!word) { pause -= .04; if (pause <= 0) { nextWord(); data = img(); hist[hist.length - 1].cols = cols } }
          const c = new Float32Array(N);
          if (word) { for (let r = 0; r < N; r++) c[N - 1 - r] = data[(r * cols + col) * 4] / 255; col++; if (col >= cols) { word = null; pause = .6 + Math.random() * .8 } }
          strip.push(c); if (strip.length > W / (COLW * d) + 4) strip.shift();
          if (s) s.gs.forEach((g, i) => g.gain.setTargetAtTime(c[i] * .02, H.ac.currentTime, .01));
        }
        x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
        const top = Hh * .2, band = Hh * .6, rh = band / N;
        for (let k = 0; k < strip.length; k++) {
          const c = strip[k], px = W - (strip.length - k) * COLW * d;
          for (let r = 0; r < N; r++) { const v = c[r] * .9 + Math.random() * .12; if (v < .06) continue; x.fillStyle = `hsl(${190 - v * 150},90%,${v * 60}%)`; x.fillRect(px, top + r * rh, COLW * d + 1, rh + 1) }
        }
        x.fillStyle = 'rgba(122,240,255,.35)'; x.font = `${10 * d}px monospace`;
        for (let k = 0; k <= 6; k++) x.fillText(Math.round(400 * Math.pow(15, 1 - k / 6)) + ' Hz', 8 * d, top + k * band / 6);
        SIDE.forEach((t, k) => { x.fillStyle = `rgba(122,240,255,${.12 + .1 * Math.sin(performance.now() / 1500 + k)})`; x.fillText(t, W * .62, Hh * .86 + k * 12 * d - SIDE.length * 6 * d) });
        if (hist.length > 30) hist.shift();
      });
    },
    sound(ac, bus) {   // a bank of sines, one per row of the picture
      const out = H.gain(1, bus);
      s = { gs: [...Array(N)].map((_, i) => { const g = H.gain(0, out); H.osc('sine', 400 * Math.pow(15, 1 - i / (N - 1)), g); return g }) };
    }
  });
}
