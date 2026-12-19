// The plate: a black steel plate under one hard light, sand on it, and a tone. The sand goes where the plate is still.
// The tone you hear is the tone the figure is made from. At one pitch, yours and nobody else's, the figure is not geometry.
{
  let s = null;
  const G = 128, BASE = 16.35;
  H.place('plate', {
    title: 'the plate', color: '#d9cdb0', wet: .22,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, M = H.mem;
      const N = H.touch ? 7000 : 15000;
      const gx = new Float32Array(N), gy = new Float32Array(N), gh = new Float32Array(N), gs = new Float32Array(N), alive = new Uint8Array(N), shade = new Uint8Array(N);
      const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
      for (let i = 0; i < N; i++) { alive[i] = 1; const c = Math.random() < .45; gx[i] = c ? H.clamp(.5 + gauss() * .3, .01, .99) : Math.random(); gy[i] = c ? H.clamp(.5 + gauss() * .3, .01, .99) : Math.random(); gs[i] = 1.05 + Math.random() * Math.random() * 1.2; shade[i] = Math.random() * 3 | 0 }

      // ---- the resonances: real (n,m) modes of a square plate, f proportional to n^2+m^2, a dozen of them spread along the hand's reach
      const cand = []; for (let n = 1; n <= 8; n++) for (let m = n + 1; m <= 8; m++) if (n * n + m * m <= 100) cand.push([n, m, Math.log(n * n + m * m)]);
      const L0 = Math.log(4.5), L1 = Math.log(106), cnt0 = innerWidth < 600 ? 8 : 12, modes = [];
      cand.sort((a, b) => a[2] - b[2]);
      for (const c of cand) { const p = (c[2] - L0) / (L1 - L0); if (!modes.length || p - modes[modes.length - 1].p >= .86 / cnt0) modes.push({ n: c[0], m: c[1], sg: modes.length % 2 ? 1 : -1, p, f: null }) }
      const cnt = modes.length;
      modes.sort((a, b) => a.p - b.p);
      const field = md => {
        if (md.f) return md.f; const f = md.f = new Float32Array(G * G), pi = Math.PI;
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const u = (i + .5) / G, v = (j + .5) / G; f[j * G + i] = Math.min(1, Math.abs(Math.cos(md.n * pi * u) * Math.cos(md.m * pi * v) + md.sg * Math.cos(md.m * pi * u) * Math.cos(md.n * pi * v)) * .75) }
        return f;
      };
      // ---- the one pitch that is only yours: it sits in a silence between two resonances
      const hsh = H.hash('plate' + M.first), gap = 1 + hsh % (cnt - 3), faceP = (modes[gap].p + modes[gap + 1].p) / 2 + ((hsh >>> 8) % 100 - 50) / 100 * .01;
      const wRes = k => .27 * Math.min(k > 0 ? modes[k].p - modes[k - 1].p : 1, k < cnt - 1 ? modes[k + 1].p - modes[k].p : 1), wFace = Math.max(.02, .2 * (modes[gap + 1].p - modes[gap].p));

      // ---- the face: drawn once as a density of sand (light = sand), eyes closed and eyes open
      const faceField = open => {
        const c = document.createElement('canvas'); c.width = c.height = G; const g = c.getContext('2d');
        g.fillStyle = '#000'; g.fillRect(0, 0, G, G);
        g.translate(G * .5, G * .5); g.rotate(-.11); g.scale(G * .8, G * .8); g.translate(.012, -.05);
        const W = (a) => `rgba(255,255,255,${a})`, K = a => `rgba(0,0,0,${a})`;
        const blob = (bx, by, rx, ry, col, a) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, col(a)); gr.addColorStop(.6, col(a * .55)); gr.addColorStop(1, col(0)); g.save(); g.translate(bx, by); g.scale(rx, ry); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore() };
        const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.stroke() };
        // the head: a soft oval, narrower at the jaw, lit from the left and losing its right edge to the dark
        g.save(); g.beginPath(); g.moveTo(0, -.42); g.bezierCurveTo(.3, -.42, .36, -.1, .33, .14); g.bezierCurveTo(.3, .38, .16, .6, 0, .61); g.bezierCurveTo(-.16, .6, -.3, .38, -.33, .14); g.bezierCurveTo(-.36, -.1, -.3, -.42, 0, -.42); g.clip();
        const hg = g.createRadialGradient(-.1, 0, .04, 0, .1, .62); hg.addColorStop(0, W(.62)); hg.addColorStop(.55, W(.42)); hg.addColorStop(1, W(.1)); g.fillStyle = hg; g.fillRect(-1, -1, 2, 2);
        blob(-.06, -.22, .24, .17, W, .3); blob(-.2, .2, .11, .1, W, .3); blob(.17, .2, .08, .08, W, .12); blob(0, .535, .075, .06, W, .32);
        const sh = g.createLinearGradient(.02, 0, .36, 0); sh.addColorStop(0, K(0)); sh.addColorStop(1, K(.8)); g.fillStyle = sh; g.fillRect(0, -1, 1, 2);
        blob(-.3, .42, .14, .2, K, .7); blob(.3, .44, .16, .22, K, .8);   // under the cheekbones
        for (const sd of [-1, 1]) {
          const ex = sd * .152, ey = .078;
          blob(ex, ey - .012, .125, .075, K, .9);   // the socket
          line([ex - sd * .09, -.012, ex, -.052, ex + sd * .115, -.008], .02, K(.85));   // brow
          if (!open) {
            blob(ex, ey - .004, .078, .036, W, sd < 0 ? .85 : .6);   // the lid
            line([ex - .078, ey + .012, ex, ey + .047, ex + .078, ey + .012], .013, K(.95));   // lashes
          } else {
            g.fillStyle = W(sd < 0 ? .95 : .75); g.beginPath(); g.moveTo(ex - .082, ey + .004); g.quadraticCurveTo(ex, ey - .052, ex + .082, ey + .004); g.quadraticCurveTo(ex, ey + .046, ex - .082, ey + .004); g.fill();
            g.fillStyle = K(1); g.beginPath(); g.arc(ex + .004, ey, .031, 0, 7); g.fill();
            line([ex - .085, ey + .002, ex, ey - .058, ex + .085, ey + .002], .011, K(.9));
          }
        }
        line([-.004, .03, -.008, .15, -.004, .25], .034, W(.5)); line([.036, .06, .04, .17, .05, .262], .03, K(.6));   // the bridge of the nose, and its shadow
        blob(-.002, .262, .05, .04, W, .7); blob(-.036, .298, .017, .013, K, 1); blob(.04, .3, .019, .013, K, 1); blob(0, .325, .07, .018, K, .5);
        blob(0, .385, .085, .018, W, .3);   // upper lip
        line([-.108, .404, -.03, .42, 0, .41, .04, .42, .112, .398], .013, K(.95));   // the mouth, not quite level
        blob(.004, .438, .074, .024, W, .65); blob(.004, .478, .06, .016, K, .6);
        g.restore();
        const d = g.getImageData(0, 0, G, G).data, a = new Float32Array(G * G), b = new Float32Array(G * G);
        for (let i = 0; i < G * G; i++) a[i] = d[i * 4] / 255;
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let t = 0; for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) t += a[H.clamp(j + q, 0, G - 1) * G + H.clamp(i + r, 0, G - 1)]; b[j * G + i] = t / 9 }
        for (let i = 0; i < G * G; i++) b[i] = Math.sqrt(.012 / (.012 + Math.pow(b[i], 1.7)));   // how much the plate moves there: sand gathers as 1/amplitude^2
        return b;
      };
      const faceShut = faceField(false), faceOpen = faceField(true);

      // ---- the room: table, the pool of light, the plate, the lamp. painted when the window changes
      let S, cx, cy, table, plateImg, piles, pcx, lampX, lampY, lampR;
      const fallen = { n: 0 };
      const paint = () => {
        const d = cv.dpr, W = cv.w, Hh = cv.h;
        S = Math.min(innerWidth * .86, innerHeight * .64); cx = innerWidth / 2; cy = innerHeight * .535;
        lampR = Math.min(innerWidth, innerHeight) * .2; lampX = cx - S * .3; lampY = -lampR * .28;
        table = document.createElement('canvas'); table.width = W; table.height = Hh; let g = table.getContext('2d');
        g.fillStyle = '#040303'; g.fillRect(0, 0, W, Hh);
        const pool = g.createRadialGradient(cx * d, (cy - S * .04) * d, S * .2 * d, cx * d, (cy - S * .04) * d, S * 1.02 * d);
        pool.addColorStop(0, '#4a4036'); pool.addColorStop(.62, '#39312a'); pool.addColorStop(.8, '#231e1a'); pool.addColorStop(.86, '#100d0b'); pool.addColorStop(1, '#040303');
        g.fillStyle = pool; g.fillRect(0, 0, W, Hh);
        const r = H.rng(11);   // the cloth on the table: a weave you can almost see
        g.globalAlpha = .05; for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? '#000' : '#a89880'; const px = r() * W, py = r() * Hh; r() < .5 ? g.fillRect(px, py, (4 + r() * 16) * d, d * .7) : g.fillRect(px, py, d * .7, (4 + r() * 16) * d) } g.globalAlpha = 1;
        // the plate
        const ps = Math.ceil(S * d); plateImg = document.createElement('canvas'); plateImg.width = plateImg.height = ps; g = plateImg.getContext('2d');
        g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, ps, ps);
        g.save(); g.translate(ps / 2, ps / 2);
        for (let i = 0; i < 900; i++) {   // turned on a lathe: fine rings, each a little different
          const rr = Math.pow(r(), .7) * ps * .72, a0 = r() * 6.3, len = .2 + r() * 2.2, v = r();
          g.strokeStyle = v < .5 ? `rgba(0,0,0,${.1 + r() * .25})` : `rgba(150,160,175,${.02 + r() * .05})`; g.lineWidth = (.4 + r() * .9) * d; g.beginPath(); g.arc(0, 0, rr, a0, a0 + len); g.stroke();
        }
        g.restore();
        for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(190,200,215,${.02 + r() * .05})`; g.lineWidth = d * .5; g.beginPath(); const ax = r() * ps, ay = r() * ps, an = r() * 6.3, ln = (6 + r() * 40) * d; g.moveTo(ax, ay); g.lineTo(ax + Math.cos(an) * ln, ay + Math.sin(an) * ln); g.stroke() }   // years of use
        g.strokeStyle = 'rgba(210,215,225,.34)'; g.lineWidth = 1.4 * d; g.beginPath(); g.moveTo(0, ps); g.lineTo(0, 0); g.lineTo(ps, 0); g.stroke();   // the edge that catches the light
        g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 2 * d; g.beginPath(); g.moveTo(ps, 0); g.lineTo(ps, ps); g.lineTo(0, ps); g.stroke();
        // sand that has already run off, before you came
        piles = document.createElement('canvas'); piles.width = W; piles.height = Hh; pcx = piles.getContext('2d'); fallen.n = 0;
        for (let i = 0; i < (H.touch ? 500 : 900); i++) spill(r() < .6 ? .1 + r() * .3 : r(), r() < .7 ? 2 : (r() * 4 | 0), r);
      };
      const SAND = ['#f1e6c8', '#d9cba6', '#b9a988'];
      function spill(t, side, r = Math.random) {   // a grain goes over the edge at t along a side, and lies where it lands
        const d = cv.dpr, o = 2.5 + Math.abs((r() + r() + r() - 1.5)) * S * .05, a = (t - .5) * S;
        const px = side === 0 ? cx + a : side === 2 ? cx + a : side === 1 ? cx + S / 2 + o : cx - S / 2 - o, py = side === 0 ? cy - S / 2 - o : side === 2 ? cy + S / 2 + o : cy + a;
        pcx.fillStyle = 'rgba(0,0,0,.5)'; pcx.fillRect((px + .9) * d, (py + 1.1) * d, 1.5 * d, 1.5 * d);
        pcx.fillStyle = SAND[r() * 3 | 0]; pcx.fillRect(px * d, py * d, (1 + r() * .7) * d, (1 + r() * .7) * d); fallen.n++;
      }
      paint(); H.on(window, 'resize', paint);

      // ---- the hand
      let pitch = H.clamp(P.nx, 0, 1), drive = .6, lock = false, swing = 0, swT = 0, dim = 0, stir = 0;
      let held = 0, eyes = false, blink = 0, gone = false, still = 0, fresK = 0, resK = 0, modeK = 0, hot = null, pileKick = 0;
      const hit = (px, py) => {
        if (Math.hypot(px - lampX, py - lampY) < lampR + 8) return 'lamp';
        const ox = Math.abs(px - cx) - S / 2, oy = Math.abs(py - cy) - S / 2, o = Math.max(ox, oy);
        if (o > 0 && o < S * .11 + 12 && fallen.n > 200) return 'pile';
        return o <= 0 ? 'plate' : null;
      };
      const pinch = (u, v, n) => { for (let k = 0, i = Math.random() * N | 0, tries = 0; k < n && tries < N; i = (i + 1) % N, tries++) { if (alive[i] && Math.random() < .93) continue; alive[i] = 1; gx[i] = H.clamp(u + gauss() * .035, .005, .995); gy[i] = H.clamp(v + gauss() * .035, .005, .995); gh[i] = 1; k++ } };
      H.on(stage, 'pointermove', e => { if (lock) return; pitch = H.clamp(e.clientX / innerWidth, 0, 1); drive = H.clamp(1.08 - e.clientY / innerHeight * .95, .18, 1) });
      H.on(stage, 'pointerdown', e => {
        if (gone) return; const h = hit(e.clientX, e.clientY);
        if (eyes && h === 'plate') {   // it is looking at you
          if (H.arm('face')) { gone = true; H.lose('plate', 'a face the sand made for you, at a pitch nobody else has', 'plate'); H.blip(BASE * Math.exp(L0 + pitch * (L1 - L0)) / 3, 3, .05); return H.after(700, () => H.go(H.fresh(['mirror', 'oracle', 'human']))) }
          blink = 1.3; H.hush(900, .7, .05, .3, 1.6); return;
        }
        if (h === 'lamp') { if (H.arm('lamp')) { gone = true; dim = 1; H.thud(2400, .05, .2); return H.after(500, () => H.go(H.fresh(['lighthouse', 'spectrum']))) } swing = 1; swT = 0; H.thud(700, .12, .12); H.blip(1900, 1.8, .012); return }
        if (h === 'pile') { if (H.arm('pile')) { gone = true; H.hush(3000, .6, .12, .2, 2.5); return H.after(600, () => H.go(H.fresh(['sea', 'wheat']))) } pileKick = 1; H.hush(5200, .8, .07, .05, 1.2); const r = Math.random; for (let i = 0; i < 90; i++) spill(H.clamp(((Math.abs(e.clientX - cx) > Math.abs(e.clientY - cy) ? e.clientY - cy : e.clientX - cx) / S + .5) + gauss() * .08, 0, 1), Math.abs(e.clientX - cx) - S / 2 > Math.abs(e.clientY - cy) - S / 2 ? (e.clientX > cx ? 1 : 3) : (e.clientY > cy ? 2 : 0), r); return }
        H.disarm();
        if (h === 'plate') { pinch((e.clientX - cx) / S + .5, (e.clientY - cy) / S + .5, H.touch ? 160 : 280); H.hush(6500, 1.2, .06, .02, .5); H.thud(1500, .04, .05) }
      });
      H.track(() => { stage.style.cursor = '' });

      const step = dt => {
        // which figure the plate is trying to make
        let best = 0, bk = 0; for (let k = 0; k < cnt; k++) { const r = Math.exp(-Math.pow((pitch - modes[k].p) / wRes(k), 2)); if (r > best) { best = r; bk = k } }
        const sm = (a, b, v) => { v = H.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
        resK = sm(.12, .7, best); modeK = bk; fresK = sm(.15, .75, Math.exp(-Math.pow((pitch - faceP) / wFace, 2)));
        if (fresK > .6) held += dt; else if (fresK < .3) { held = 0; eyes = false }
        if (held > 6 && !eyes) { eyes = true; if (s) H.hush(500, .8, .06, 1.2, 3) }
        blink = Math.max(0, blink - dt);
        const mf = field(modes[bk]), ff = eyes && blink <= 0 ? faceOpen : faceShut;
        stir = Math.max(stir * Math.pow(.02, dt), Math.min(1, P.speed / 60));
        still = P.speed < .6 ? still + dt : 0;
        const fl = .0016 / (1 + still * .5) + stir * .004, k = drive * .034 * Math.sqrt(Math.min(dt, .05) * 60), A0 = .07, rc = .036;
        const ch = 1 - Math.max(resK, fresK);
        for (let i = 0; i < N; i++) {
          if (!alive[i]) continue;
          const c = (gy[i] * G | 0) * G + (gx[i] * G | 0);
          let A = resK * mf[c] + (1 - resK) * (.4 + .5 * Math.random()); if (fresK > 0) A += (ff[c] - A) * fresK;
          A += stir * .3;
          const sg = fl + k * A * A / (A + A0); gh[i] += (A * drive * (.4 + Math.random()) - gh[i]) * .35;
          let u = gx[i] + (Math.random() + Math.random() - 1) * sg * 1.7, v = gy[i] + (Math.random() + Math.random() - 1) * sg * 1.7;
          const du = u - .5, dv = v - .5, dd = du * du + dv * dv; if (dd < rc * rc) { const q = rc / Math.sqrt(dd + 1e-6); u = .5 + du * q; v = .5 + dv * q }   // the clamp
          if (u < 0 || u > 1 || v < 0 || v > 1) {
            if (ch > .3 && Math.random() < .1 * ch) { alive[i] = 0; spill(u < 0 || u > 1 ? v : u, u < 0 ? 3 : u > 1 ? 1 : v < 0 ? 0 : 2); continue }
            u = u < 0 ? -u : u > 1 ? 2 - u : u; v = v < 0 ? -v : v > 1 ? 2 - v : v;
          }
          gx[i] = u; gy[i] = v;
        }
      };
      H.loop((dt, now) => {
        step(dt);
        const d = cv.dpr, W = cv.w, Hh = cv.h, T = now;
        swT += dt; const sw = swing * Math.exp(-swT * .45) * Math.sin(swT * 2.3), fl = 1 - dim - (swing && swT < .5 ? .25 * Math.random() : 0);
        const Lx = lampX + S * .1 + sw * S * .34, Ly = cy - S * .5 + sw * sw * S * .05;   // where the light stands, over the plate
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(table, 0, 0);
        x.drawImage(piles, 0, 0);
        const x0 = cx - S / 2, y0 = cy - S / 2;
        // the plate stands a hand above the table on its post: its shadow falls away from the lamp
        const shx = (cx - Lx) * .05 + 3, shy = (cy - Ly) * .05 + 5;
        x.save(); x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 14 * d; x.shadowOffsetX = shx * d; x.shadowOffsetY = shy * d; x.fillStyle = '#000'; x.fillRect(x0 * d, y0 * d, S * d, S * d); x.restore();
        x.drawImage(plateImg, x0 * d, y0 * d);
        // the light in the steel: two bright wedges that turn about the centre as the lamp moves, and the lamp itself, dimly
        x.save(); x.beginPath(); x.rect(x0 * d, y0 * d, S * d, S * d); x.clip(); x.globalCompositeOperation = 'lighter';
        if (x.createConicGradient) {
          const an = Math.atan2(Ly - cy, Lx - cx), cg = x.createConicGradient(an, cx * d, cy * d), a = .2 * fl;
          cg.addColorStop(0, `rgba(215,225,240,${a})`); cg.addColorStop(.035, `rgba(150,165,190,${a * .4})`); cg.addColorStop(.1, 'rgba(60,70,90,0)'); cg.addColorStop(.4, 'rgba(60,70,90,0)'); cg.addColorStop(.47, `rgba(150,165,190,${a * .22})`); cg.addColorStop(.5, `rgba(215,225,240,${a * .5})`); cg.addColorStop(.53, `rgba(150,165,190,${a * .22})`); cg.addColorStop(.6, 'rgba(60,70,90,0)'); cg.addColorStop(.9, 'rgba(60,70,90,0)'); cg.addColorStop(.965, `rgba(150,165,190,${a * .4})`); cg.addColorStop(1, `rgba(215,225,240,${a})`);
          x.fillStyle = cg; x.fillRect(x0 * d, y0 * d, S * d, S * d);
        }
        const gx0 = cx + (Lx - cx) * .62, gy0 = cy + (Ly - cy) * .62, gl = x.createRadialGradient(gx0 * d, gy0 * d, 0, gx0 * d, gy0 * d, S * .5 * d);
        gl.addColorStop(0, `rgba(235,238,245,${.2 * fl})`); gl.addColorStop(.12, `rgba(170,180,200,${.09 * fl})`); gl.addColorStop(1, 'rgba(60,70,90,0)'); x.fillStyle = gl; x.fillRect(x0 * d, y0 * d, S * d, S * d);
        x.restore();
        // the clamp: a washer and a bolt through the middle
        const cr = S * .03 * d, bx = cx * d, by = cy * d, la = Math.atan2(Ly - cy, Lx - cx);
        x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(bx + shx * .35 * d, by + shy * .35 * d, cr * 1.1, 0, 7); x.fill();
        let bg = x.createLinearGradient(bx + Math.cos(la) * cr, by + Math.sin(la) * cr, bx - Math.cos(la) * cr, by - Math.sin(la) * cr); bg.addColorStop(0, '#9aa0aa'); bg.addColorStop(.5, '#3c4048'); bg.addColorStop(1, '#16181c'); x.fillStyle = bg; x.beginPath(); x.arc(bx, by, cr, 0, 7); x.fill();
        bg = x.createLinearGradient(bx + Math.cos(la) * cr * .6, by + Math.sin(la) * cr * .6, bx - Math.cos(la) * cr * .6, by - Math.sin(la) * cr * .6); bg.addColorStop(0, '#d8dce4'); bg.addColorStop(.45, '#585e68'); bg.addColorStop(1, '#22252a'); x.fillStyle = bg; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(bx + Math.cos(k * 1.0472 + .3) * cr * .58, by + Math.sin(k * 1.0472 + .3) * cr * .58); x.fill();
        x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(bx, by, cr * .2, 0, 7); x.fill();
        // the sand: shadows first, thrown away from the lamp, longer for a grain in the air
        const kx = .0075 * d, on = 1 - dim;
        x.fillStyle = `rgba(0,0,0,${.62 * on})`; x.beginPath();
        for (let i = 0; i < N; i++) { if (!alive[i]) continue; const px = x0 + gx[i] * S, py = y0 + gy[i] * S, hh = 1 + gh[i] * 5, sz = gs[i] * d; x.rect(px * d + (px - Lx) * kx * hh + .5 * d, py * d + (py - Ly) * kx * hh + .6 * d, sz, sz) }
        x.fill();
        for (let c = 0; c < 3; c++) {
          x.fillStyle = SAND[c]; x.globalAlpha = on * (c === 2 ? .85 : 1); x.beginPath();
          for (let i = 0; i < N; i++) { if (!alive[i] || shade[i] !== c) continue; const sz = gs[i] * d * (1 + gh[i] * .25); x.rect((x0 + gx[i] * S) * d, (y0 + gy[i] * S) * d, sz, sz) }
          x.fill();
        }
        x.globalAlpha = 1;
        // the lamp, close to the eye and out of focus, and the rest of the room, which is dark
        pileKick = Math.max(0, pileKick - dt);
        const lx = (lampX + sw * lampR * .5) * d, ly = lampY * d, lr = lampR * d, lg = x.createRadialGradient(lx, ly, lr * .55, lx, ly, lr * 1.18);
        lg.addColorStop(0, 'rgba(2,2,2,1)'); lg.addColorStop(.72, 'rgba(3,3,3,.97)'); lg.addColorStop(.84, `rgba(${90 * fl | 0},${70 * fl | 0},${44 * fl | 0},.55)`); lg.addColorStop(.9, `rgba(${255 * fl | 0},${214 * fl | 0},${150 * fl | 0},.2)`); lg.addColorStop(1, 'rgba(255,220,160,0)');
        x.fillStyle = lg; x.beginPath(); x.arc(lx, ly, lr * 1.2, 0, 7); x.fill();
        if (dim) { x.fillStyle = `rgba(0,0,0,${dim * .93})`; x.fillRect(0, 0, W, Hh) }
        const vg = x.createRadialGradient(cx * d, cy * d, S * .55 * d, cx * d, cy * d, Math.max(W, Hh) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = vg; x.fillRect(0, 0, W, Hh);
        if (!H.touch) { const h = hit(P.x, P.y), c = h === 'lamp' || h === 'pile' || (eyes && h === 'plate') ? 'pointer' : ''; if (c !== hot) stage.style.cursor = hot = c }
        if (s) {   // the tone is the figure: the same number drives both
          const t = H.ac.currentTime, f = BASE * Math.exp(L0 + pitch * (L1 - L0)), loud = drive * (1 - dim) / (1 + f / 700), ring = Math.max(resK, fresK);
          s.o1.frequency.setTargetAtTime(f, t, .03); s.o2.frequency.setTargetAtTime(f * 1.0018, t, .03); s.p1.frequency.setTargetAtTime(f * 2.756, t, .03); s.p2.frequency.setTargetAtTime(f * 5.404, t, .03);
          s.main.gain.setTargetAtTime(loud * (.05 + ring * .06), t, .08); s.part.gain.setTargetAtTime(loud * ring * .02, t, .15);
          s.v.frequency.setTargetAtTime(f * 2 / 3, t, .05); s.vg.gain.setTargetAtTime(fresK * (.07 + (eyes ? .05 : 0)) * drive, t, .5); s.vf.frequency.setTargetAtTime(H.clamp(f * 2.2, 300, 1400), t, .2);
          s.hiss.gain.setTargetAtTime((.004 + (1 - ring) * .03 + stir * .03) * drive * (1 - dim), t, .1);
        }
      });
      this.dbg = { faceP, modes, set(p, dr) { lock = true; pitch = p; if (dr) drive = dr }, step(n) { for (let i = 0; i < n; i++) step(1 / 60) }, st: () => ({ pitch, resK, fresK, eyes, held, fallen: fallen.n, cx, cy, S, lampX, lampY, lampR }) };
    },
    sound(ac, bus) {
      const main = H.gain(0, bus), part = H.gain(0, bus);
      const o1 = H.osc('sine', 200, main), o2 = H.osc('triangle', 200, H.gain(.35, main)), p1 = H.osc('sine', 550, part), p2 = H.osc('sine', 1080, H.gain(.4, part));
      // the second voice, a fifth under the first: not quite a sine, not quite a throat
      const vg = H.gain(0, bus), vf = H.filter('bandpass', 600, 1.6, vg), v = H.osc('sawtooth', 130, vf); H.osc('sine', 130, H.gain(.5, vg)).frequency.value = 130;
      const vs = H.osc('sine', 130, H.gain(.6, vg)); H.lfo(4.6, 1.4, v.frequency); H.lfo(4.6, 1.4, vs.frequency);
      const hiss = H.gain(0, bus), hf = H.filter('highpass', 5200, .7, hiss); H.noise(hf);
      H.osc('sawtooth', 100, H.filter('bandpass', 400, 8, H.gain(.004, bus)));   // the lamp's transformer
      s = { main, part, o1, o2, p1, p2, v: { frequency: { setTargetAtTime(f, t, k) { v.frequency.setTargetAtTime(f, t, k); vs.frequency.setTargetAtTime(f, t, k) } } }, vg, vf, hiss };
    }
  });
}
