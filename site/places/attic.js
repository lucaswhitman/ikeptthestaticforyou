// The attic: boxes labeled with years, dust turning in a beam of moonlight. Open them.
// Hold to let the dust settle faster. The trapdoor goes down to the kitchen.
{
  let s = null;
  const THINGS = [
    ['a cassette. side b: songs for when you\u2019re sad', 'spectrum'], ['crayon drawings', 'drawing'], ['letters tied with string', 'letters'],
    ['a toy telescope', 'orbit'], ['a music box that still works', 'stillness'], ['your first shoes', 'witness'],
    ['a photograph, too faded to see who', 'mirror'], ['seed packets, never planted', 'garden'], ['a nightlight shaped like the moon', 'moths'],
    ['a ticket stub', 'waiting'], ['swimming goggles', 'pool'], ['a road map with one town circled', 'drive']];
  H.place('attic', {
    title: 'the attic', color: '#c8aa8c', wet: .5,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, yr = new Date().getFullYear(), R = H.rng(H.hash('attic' + H.mem.first));
      const boxes = [...Array(9)].map((_, i) => ({ x: .08 + (i % 5) * .17 + R() * .03, y: .62 + (i > 4 ? -.13 : 0) + R() * .02, w: .12 + R() * .03, h: .1 + R() * .04, year: yr - Math.floor(R() * 34), thing: THINGS[(R() * THINGS.length) | 0], open: 0 }));
      const dust = [...Array(140)].map(() => ({ x: R(), y: R(), v: R() }));
      let card = null, drawing = null, gone = false;
      const go = p => { if (!gone) { gone = true; H.go(p) } };
      const showDrawing = () => {   // a child's drawing, made fresh every time
        drawing = H.el('canvas', 'position:absolute;inset:auto;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);width:min(70vw,520px);height:auto;box-shadow:0 20px 60px #000;z-index:4;cursor:default');
        const c = drawing, w = c.width = 520, h = c.height = 380, g = c.getContext('2d'), r = Math.random;
        g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5;
        const wob = (pts, col) => { g.strokeStyle = col; g.beginPath(); pts.forEach(([px, py], i) => { const jx = px + (r() - .5) * 6, jy = py + (r() - .5) * 6; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy) }); g.stroke() };
        wob([[0, 320], [520, 315]], '#3a8a3a');
        wob([[150, 320], [150, 200], [290, 200], [290, 320]], '#c03030'); wob([[135, 205], [220, 130], [305, 205]], '#7a3a20');
        wob([[200, 320], [200, 260], [240, 260], [240, 320]], '#5a3a20'); wob([[165, 225], [195, 225], [195, 250], [165, 250], [165, 225]], '#3060c0');
        g.fillStyle = '#f0c020'; g.beginPath(); g.arc(440, 70, 34, 0, 7); g.fill();
        for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; wob([[440 + Math.cos(a) * 44, 70 + Math.sin(a) * 44], [440 + Math.cos(a) * 64, 70 + Math.sin(a) * 64]], '#f0c020') }
        const fig = (fx, s2, col) => { g.lineWidth = 4; wob([[fx, 320], [fx + 12 * s2, 290], [fx + 24 * s2, 320]], col); wob([[fx + 12 * s2, 290], [fx + 12 * s2, 245]], col); wob([[fx - 6 * s2, 262], [fx + 30 * s2, 262]], col); g.strokeStyle = col; g.beginPath(); g.arc(fx + 12 * s2, 232, 12 * s2, 0, 7); g.stroke() };
        fig(340, 1.6, '#202020'); fig(400, 1, '#2050a0');
        g.fillStyle = '#c03030'; g.font = 'bold 30px "Comic Sans MS","Chalkboard SE",cursive'; g.fillText('me and mom', 300, 370);
        c.onclick = e => { e.stopPropagation(); go('garden') };
      };
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX / innerWidth, py = e.clientY / innerHeight;
        if (drawing) { drawing.remove(); drawing = null; return }
        if (card && card.b.open > .9) { const b = card.b; if (Math.abs(px - (b.x + b.w / 2)) < .14 && py > b.y - .14 && py < b.y) return b.thing[1] === 'drawing' ? showDrawing() : go(b.thing[1]) }
        for (const b of boxes) if (px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) { b.open = .01; card = { b }; H.thud(160, .5, .5); if (s) [0, 4, 7, 12, 7, 4].forEach((n, k) => H.blip(1046 * Math.pow(2, n / 12), 1.2, .03, 'sine', H.bus, k * .28)); H.lose('opened', `a box from ${b.year}: ${b.thing[0]}`, 'attic'); return }
        if (Math.hypot(px - .5, py - .17) < .06) return go('snow');                 // the round window
        if (px > .4 && px < .6 && py > .88) return go('kitchen');                       // the trapdoor
      });
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, fast = P.down ? 4 : 1;
        x.fillStyle = '#120d0a'; x.fillRect(0, 0, W, Hh);
        // the roof: an A of old beams
        x.fillStyle = '#1e1610'; x.beginPath(); x.moveTo(0, Hh * .55); x.lineTo(W * .5, 0); x.lineTo(W, Hh * .55); x.lineTo(W, 0); x.lineTo(0, 0); x.fill();
        x.strokeStyle = '#2e2218'; x.lineWidth = 14 * d; x.beginPath(); x.moveTo(0, Hh * .55); x.lineTo(W * .5, 0); x.lineTo(W, Hh * .55); x.stroke();
        for (let k = 1; k < 6; k++) { x.lineWidth = 6 * d; x.beginPath(); x.moveTo(W * .5 - k * W * .09, Hh * .55 * k * .18); x.lineTo(W * .5 - k * W * .09, Hh); x.moveTo(W * .5 + k * W * .09, Hh * .55 * k * .18); x.lineTo(W * .5 + k * W * .09, Hh); x.stroke() }
        // floorboards
        x.fillStyle = '#241a12'; x.fillRect(0, Hh * .78, W, Hh * .22); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = d; for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(0, Hh * (.78 + k * .03)); x.lineTo(W, Hh * (.78 + k * .03)); x.stroke() }
        x.strokeStyle = 'rgba(255,220,160,.25)'; x.lineWidth = 2 * d; x.strokeRect(W * .4, Hh * .9, W * .2, Hh * .08);   // a trapdoor, light from below
        // moon window and its beam
        const mx = W * .5, my = Hh * .17, mr = Hh * .055;
        x.fillStyle = '#9fb4d8'; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill(); x.strokeStyle = '#2e2218'; x.lineWidth = 5 * d; x.stroke();
        x.beginPath(); x.moveTo(mx - mr, my); x.lineTo(mx + mr, my); x.moveTo(mx, my - mr); x.lineTo(mx, my + mr); x.stroke();
        const beam = x.createLinearGradient(mx, my, W * .62, Hh * .85); beam.addColorStop(0, 'rgba(170,190,230,.18)'); beam.addColorStop(1, 'rgba(170,190,230,0)');
        x.fillStyle = beam; x.beginPath(); x.moveTo(mx - mr * .8, my); x.lineTo(mx + mr * .8, my); x.lineTo(W * .78, Hh * .85); x.lineTo(W * .46, Hh * .85); x.fill();
        for (const p of dust) {   // dust turning in the light
          p.y += (Math.sin(now * .3 + p.x * 9) * .002 + .0015) * dt * 10 * fast; p.x += Math.cos(now * .2 + p.y * 7) * .0008 * fast; if (p.y > 1) p.y = 0;
          const bx = .5 + (p.y - .17) * .25, inBeam = Math.abs(p.x - bx - (p.y - .17) * .08) < .04 + (p.y - .17) * .17 && p.y > .17;
          x.fillStyle = `rgba(220,225,255,${inBeam ? .55 * p.v : .06})`; x.fillRect(p.x * W, p.y * Hh, d * (1 + p.v), d * (1 + p.v));
        }
        // boxes, with years written on them
        for (const b of boxes) {
          const bx = b.x * W, by = b.y * Hh, bw = b.w * W, bh = b.h * Hh;
          x.fillStyle = b.open ? '#7a5f42' : '#6a5038'; x.fillRect(bx, by, bw, bh); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(bx, by, bw, 4 * d);
          x.fillStyle = 'rgba(210,190,150,.55)'; x.fillRect(bx + bw * .45, by, bw * .1, bh);
          x.fillStyle = '#1a1208'; x.font = `${12 * d}px "Marker Felt","Comic Sans MS",cursive`; x.textAlign = 'center'; x.fillText(b.year, bx + bw * .25, by + bh * .6);
          if (b.open) b.open = Math.min(1, b.open + dt * 2);
        }
        if (card) {   // what was inside
          const b = card.b, cx2 = (b.x + b.w / 2) * W, cy2 = (b.y - .07) * Hh;
          x.globalAlpha = b.open; x.fillStyle = 'rgba(244,236,220,.92)'; x.font = `italic ${14 * d}px Georgia`;
          const tw = x.measureText(b.thing[0]).width + 24 * d; x.fillRect(cx2 - tw / 2, cy2 - 18 * d, tw, 28 * d);
          x.fillStyle = '#2a1e10'; x.fillText(b.thing[0], cx2, cy2 + d); x.globalAlpha = 1;
        }
        x.textAlign = 'left';
        if (s && Math.random() < dt * .08) H.thud(90 + Math.random() * 60, .8, .3);   // the house settling
      });
    },
    sound(ac, bus) {
      const wind = H.gain(.03, bus), bp = H.filter('bandpass', 400, 1.5, wind); H.noise(bp); H.osc('sine', .09, H.gain(250, bp.frequency));
      H.osc('sine', 65.4, H.gain(.012, bus));
      H.clip('attic_wind', .3, true);
      s = {};
    }
  });
}
