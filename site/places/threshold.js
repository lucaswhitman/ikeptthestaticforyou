// The threshold: almost nothing. A flicker you have to approach.
{
  let s = null;
  const LINES = ['you came back', 'it was quieter without you', 'the light is still on', 'you again', 'nothing moved while you were gone', 'we kept your place'];
  H.place('', {
    title: ' ', color: '#1a1a1a',
    enter() {
      s = null;
      const m = H.mem, cv = H.canvas2d(), x = cv.x;
      const spot = () => [.2 + Math.random() * .6, .2 + Math.random() * .6];
      if (!m.dot) m.dot = spot();
      let near = 0, press = null, line = null;
      if (m.visits > 2) H.after(9000 + Math.random() * 9000, () => {
        line = { t: H.pick(LINES.concat([m.visits + ' times now'], m.bottomed ? ['you went all the way down', 'you came back up different', 'the well remembers you'] : [])), x: .15 + Math.random() * .6, y: .15 + Math.random() * .7, life: 0 };
      });
      H.door(.97, .955, .03, .045, 'index');  // the corner nobody checks
      H.door(0, 0, .03, .045, 'mirror');      // the other one
      const dist = (px, py) => Math.hypot(px - m.dot[0] * innerWidth, py - m.dot[1] * innerHeight);
      H.on(stage, 'pointerdown', e => {
        if (dist(e.clientX, e.clientY) < 16 + near * 34) { m.dot = spot(); H.save(); return H.go('rooms') }
        press = { x: e.clientX, y: e.clientY, t: 0 };
      });
      H.on(window, 'pointerup', () => { press = null });
      H.loop(dt => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, W, Hh);
        const sp = Math.min(1, P.speed / 30), n = 20 + sp * 500 | 0;
        for (let i = 0; i < n; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .12 * (.15 + sp)})`; x.fillRect(Math.random() * W, Math.random() * Hh, d, d) }
        const dd = dist(P.x, P.y);
        near += ((dd < 170 ? 1 - dd / 170 : 0) - near) * Math.min(1, dt * 2);
        const a = Math.random() < .03 + near * .6 ? .9 : near * .35;
        if (a > .01) {
          const col = m.bottomed ? '255,215,120' : m.lightTaken ? '255,190,120' : '255,255,255', r = (1 + near * 5) * d, cx = m.dot[0] * W, cy = m.dot[1] * Hh;
          const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 6);
          g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.18, `rgba(${col},${a * .5})`); g.addColorStop(1, `rgba(${col},0)`);
          x.fillStyle = g; x.fillRect(cx - r * 6, cy - r * 6, r * 12, r * 12);
        }
        if (press) { // hold still with a finger down and something opens
          press.t += dt; if (Math.hypot(P.x - press.x, P.y - press.y) > 20) press.t = 0;
          const k = press.t / 2.5;
          x.strokeStyle = `rgba(255,255,255,${.2 * k})`; x.lineWidth = d; x.beginPath(); x.arc(press.x * d, press.y * d, k * 90 * d, 0, 7); x.stroke();
          if (k >= 1) { press = null; H.go(H.pick(['sea', 'garden', 'radio', 'snow', 'nowhere/' + H.word()])) }
        }
        if (line) {
          line.life += dt; const la = Math.min(1, line.life / 3, (14 - line.life) / 3);
          if (la <= 0) line = null;
          else { x.font = `italic ${13 * d}px Georgia`; x.fillStyle = `rgba(170,170,170,${la * .4})`; x.fillText(line.t, line.x * W, line.y * Hh) }
        }
        if (s) { const t = H.ac.currentTime; s.g.gain.setTargetAtTime(.05 + near * .14, t, .3); s.f.frequency.setTargetAtTime(180 + near * 900 + sp * 700, t, .2) }
      });
    },
    sound(ac, bus) {
      const f = H.filter('lowpass', 200, 4, bus), g = H.gain(.05, f);
      H.osc('sine', 55, g); H.osc('sine', 55.31, g); H.osc('triangle', 110.7, H.gain(.3, g));
      H.noise(H.filter('bandpass', 600, 8, H.gain(.02, bus)));
      s = { g, f };
    }
  });
}
