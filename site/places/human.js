// Are you human: a gentle check that keeps asking. The questions get softer and stranger. It never decides.
// "having trouble?" leads to the witness; the audio challenge is only the radio; enough rounds and it lets you go.
// The audio challenge plays once before it takes you to the radio; help answers once before it takes you to the witness.
{
  let s = null;
  const ROUNDS = [
    ['Select all squares with', 'traffic lights', ['traffic', 'traffic', 'traffic', 'street', 'street', 'window', 'sea', 'house', 'static']],
    ['Select all images with', 'a window someone is awake behind', ['window', 'window', 'window', 'house', 'street', 'kitchen', 'stairs', 'moon', 'static']],
    ['Select all images with', 'your mother', ['kitchen', 'coat', 'cup', 'note', 'polaroid', 'window', 'bed', 'swing', 'sea']],
    ['Select all squares that are', 'still warm', ['cup', 'bed', 'kitchen', 'window', 'static', 'coat', 'swing', 'traffic', 'polaroid']],
    ['Select all images', 'you have been inside', ['kitchen', 'stairs', 'bed', 'house', 'window', 'clock', 'polaroid', 'sea', 'outlet']],
    ['Select all images with', 'a face that is not one', ['outlet', 'house', 'outlet', 'static', 'moon', 'polaroid', 'window', 'coat', 'cup']],
    ['Select the ones', 'you would save in a fire', ['polaroid', 'note', 'coat', 'cup', 'polaroid', 'bed', 'swing', 'static', 'kitchen']],
    ['Select all images', 'where you were happy', ['sea', 'swing', 'kitchen', 'moon', 'street', 'bed', 'polaroid', 'house', 'cup']],
    ['Select every square', 'that is looking back', ['watcher', 'outlet', 'house', 'watcher', 'polaroid', 'watcher', 'window', 'static', 'watcher']],
  ];
  const NOPE = ['Please try again.', 'Please select all matching images.', 'You missed one. You always miss one.', 'Are you sure?', 'That is not how she looked.', 'Please look more carefully.', 'Almost.', 'We are not angry.'];

  // ---- the tiles: small paintings, each a little photograph of somewhere ----
  const T = {};
  const rg = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q };
  const lg = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q };
  const glow = (g, x, y, r, c, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = rg(g, x, y, r, [[0, c], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore() };
  const bokeh = (g, w, h, r, n, cols, y0 = 0, y1 = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = r() * w, y = (y0 + r() * (y1 - y0)) * h, rr = (4 + r() * 16) * w / 260; g.globalAlpha = .15 + r() * .35; g.fillStyle = rg(g, x, y, rr, [[0, H.pick(cols, r)], [.7, H.pick(cols, r)], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill() } g.restore() };
  const facade = (g, w, h, r, top, bot) => { g.fillStyle = lg(g, 0, 0, 0, h, [[0, top], [1, bot]]); g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * .035})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1) } };
  T.street = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0b1630'], [.55, '#3a3350'], [.7, '#b0683e'], [1, '#160f14']]); g.fillRect(0, 0, w, h);
    for (let x = -10; x < w; x += 18 + r() * 40) { const bh = h * (.25 + r() * .3), bw = 20 + r() * 50; g.fillStyle = '#0c0a10'; g.fillRect(x, h * .68 - bh, bw, bh); for (let k = 0; k < bw * bh / 300; k++) if (r() < .35) { g.fillStyle = `rgba(255,${180 + r() * 60 | 0},${90 + r() * 60 | 0},${.5 + r() * .5})`; g.fillRect(x + 3 + r() * (bw - 8), h * .68 - bh + 4 + r() * (bh - 10), 3, 4) } }
    g.fillStyle = lg(g, 0, h * .68, 0, h, [[0, '#1a1418'], [1, '#07060a']]); g.fillRect(0, h * .68, w, h);
    bokeh(g, w, h, r, 18, ['rgba(255,170,90,.9)', 'rgba(255,220,160,.9)', 'rgba(255,60,50,.8)'], .55, .75);
    g.save(); g.globalAlpha = .35; g.scale(1, -1); g.translate(0, -h * 1.36); g.filter = 'blur(3px)'; g.drawImage(g.canvas, 0, h * .4, w, h * .28, 0, h * .4, w, h * .28); g.restore();
  };
  T.traffic = (g, w, h, r) => {
    T.street(g, w, h, r); g.filter = 'blur(5px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none';
    const x = w * (.3 + r() * .4), y = h * (.15 + r() * .15), c = H.pick(['255,40,30', '255,170,20', '40,255,140'], r), lit = ['255,40,30', '255,170,20', '40,255,140'].indexOf(c);
    g.fillStyle = '#0a0a0c'; g.fillRect(x - 2, y + h * .3, 5, h); g.beginPath(); g.roundRect(x - w * .07, y, w * .14, h * .36, 8); g.fill();
    for (let k = 0; k < 3; k++) { const ly = y + h * (.06 + k * .12); g.fillStyle = k === lit ? `rgb(${c})` : '#1b1a1e'; g.beginPath(); g.arc(x + 1, ly, w * .042, 0, 7); g.fill(); if (k === lit) glow(g, x, ly, w * .3, `rgba(${c},.55)`) }
  };
  T.window = (g, w, h, r) => {
    facade(g, w, h, r, '#141a2a', '#0a0c14');
    const x = w * (.22 + r() * .2), y = h * (.2 + r() * .15), ww = w * .42, hh = h * .5;
    glow(g, x + ww / 2, y + hh / 2, w * .7, 'rgba(255,150,60,.25)');
    g.fillStyle = lg(g, x, y, x, y + hh, [[0, '#ffcf86'], [1, '#e48a3c']]); g.fillRect(x, y, ww, hh);
    g.fillStyle = 'rgba(120,40,20,.45)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + ww * .3, y + hh * .5, x + ww * .12, y + hh); g.lineTo(x, y + hh); g.fill();
    if (r() < .6) { g.fillStyle = 'rgba(40,14,8,.7)'; g.beginPath(); const fx = x + ww * (.45 + r() * .3); g.arc(fx, y + hh * .45, ww * .09, 0, 7); g.fill(); g.beginPath(); g.ellipse(fx, y + hh * .85, ww * .17, hh * .28, 0, Math.PI, 0); g.fill() }
    g.strokeStyle = '#0a0a0e'; g.lineWidth = w * .02; g.strokeRect(x, y, ww, hh); g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.moveTo(x, y + hh / 2); g.lineTo(x + ww, y + hh / 2); g.stroke();
    g.fillStyle = '#2a2e3a'; g.fillRect(x - 6, y + hh, ww + 12, 6);
  };
  T.house = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0d1428'], [1, '#26314a']]); g.fillRect(0, 0, w, h); bokeh(g, w, h, r, 30, ['rgba(255,255,255,.6)'], 0, .4);
    g.fillStyle = '#0b0c12'; g.beginPath(); g.moveTo(w * .12, h * .55); g.lineTo(w * .5, h * .22); g.lineTo(w * .88, h * .55); g.lineTo(w * .88, h); g.lineTo(w * .12, h); g.fill();
    for (const wx of [.3, .62]) { g.fillStyle = '#ffc070'; g.fillRect(w * wx, h * .6, w * .1, h * .1); glow(g, w * (wx + .05), h * .65, w * .25, 'rgba(255,150,60,.35)') }
    g.fillStyle = '#1e1a1a'; g.fillRect(w * .45, h * .78, w * .1, h * .22);
    g.fillStyle = lg(g, 0, h * .9, 0, h, [[0, '#1a2234'], [1, '#0a0e18']]); g.fillRect(0, h * .9, w, h * .1);
  };
  T.kitchen = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#2a1d14'], [1, '#120c08']]); g.fillRect(0, 0, w, h);
    glow(g, w * .5, h * .55, w * .75, 'rgba(255,190,110,.55)');
    g.fillStyle = '#0c0806'; g.fillRect(w * .495, 0, 2, h * .3); g.beginPath(); g.moveTo(w * .4, h * .36); g.lineTo(w * .46, h * .28); g.lineTo(w * .54, h * .28); g.lineTo(w * .6, h * .36); g.fill();
    glow(g, w * .5, h * .38, w * .2, 'rgba(255,230,170,.9)');
    g.fillStyle = lg(g, 0, h * .68, 0, h * .76, [[0, '#a8744a'], [1, '#5a3a22']]); g.beginPath(); g.ellipse(w * .5, h * .72, w * .42, h * .06, 0, 0, 7); g.fill();
    g.fillStyle = '#1a110a'; g.fillRect(w * .14, h * .74, w * .03, h * .3); g.fillRect(w * .83, h * .74, w * .03, h * .3);
    g.fillStyle = '#f2e6cf'; g.beginPath(); g.ellipse(w * .6, h * .7, w * .06, h * .015, 0, 0, 7); g.fill();
  };
  T.static = (g, w, h, r) => {
    g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, w, h);
    const sx = w * .14, sy = h * .16, sw = w * .72, sh = h * .6, id = g.createImageData(sw | 0, sh | 0), seedN = r() * 100;
    const iw = sw | 0, bw = (iw >> 1) + 1, bv = Array.from({ length: bw * ((sh >> 1) + 2) }, () => r());
    for (let i = 0; i < id.data.length; i += 4) { const px = (i / 4) % iw, py = (i / 4) / iw | 0, b = bv[(py >> 1) * bw + (px >> 1)] * 235 * (.85 + .15 * (py & 2 ? 1 : .8)); id.data[i] = b * .9; id.data[i + 1] = b; id.data[i + 2] = b * 1.08; id.data[i + 3] = 255 }
    g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, w * .06); g.clip(); g.putImageData(id, sx, sy); g.fillStyle = rg(g, w / 2, h * .46, w * .5, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]); g.fillRect(sx, sy, sw, sh); g.restore();
    glow(g, w / 2, h * .46, w * .6, 'rgba(160,180,255,.18)');
    g.strokeStyle = '#26221e'; g.lineWidth = w * .035; g.beginPath(); g.roundRect(sx, sy, sw, sh, w * .06); g.stroke();
  };
  T.sea = (g, w, h, r) => {
    const hz = h * (.42 + r() * .12);
    g.fillStyle = lg(g, 0, 0, 0, hz, [[0, '#26345e'], [.7, '#c77b6b'], [1, '#f3c58a']]); g.fillRect(0, 0, w, hz);
    g.fillStyle = lg(g, 0, hz, 0, h, [[0, '#6a5a6e'], [1, '#141c30']]); g.fillRect(0, hz, w, h - hz);
    const sx = w * (.3 + r() * .4); glow(g, sx, hz - 2, w * .25, 'rgba(255,220,160,.8)');
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 260; i++) { const y = hz + Math.pow(r(), 1.6) * (h - hz), sp = (y - hz) * .45 + 4; g.fillStyle = `rgba(255,215,160,${.5 * (1 - (y - hz) / (h - hz))})`; g.fillRect(sx + (r() - .5) * sp, y, 2 + r() * 6, 1) } g.restore();
  };
  T.outlet = (g, w, h, r) => {
    facade(g, w, h, r, H.pick(['#d8cbb5', '#b9c3b8', '#c9b9b2'], r), '#8c8070');
    glow(g, w * .8, h * .1, w * .9, 'rgba(255,220,170,.18)');
    g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#efe9dd'; g.beginPath(); g.roundRect(w * .3, h * .22, w * .4, h * .56, 8); g.fill(); g.restore();
    g.fillStyle = '#e4ddcf'; g.beginPath(); g.roundRect(w * .36, h * .3, w * .28, h * .4, 10); g.fill();
    g.fillStyle = '#2a2622'; g.fillRect(w * .42, h * .38, w * .03, h * .09); g.fillRect(w * .55, h * .38, w * .03, h * .09);
    g.beginPath(); g.arc(w * .5, h * .58, w * .035, Math.PI, 0); g.lineTo(w * .535, h * .62); g.lineTo(w * .465, h * .62); g.fill();
  };
  T.clock = (g, w, h, r) => {   // a clock on somebody's wall. it says what every stopped clock in this house says
    facade(g, w, h, r, '#5a4c3c', '#2a2018'); glow(g, w * .25, h * .1, w * .9, 'rgba(255,200,130,.3)');
    const cx = w * (.44 + r() * .12), cy = h * (.42 + r() * .08), R = w * .27, c = H.motif.clock, hand = (a, l, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke() };
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(cx + 7, cy + 10, R * 1.04, 0, 7); g.fill();
    g.fillStyle = '#2a1c10'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.fillStyle = rg(g, cx - R * .3, cy - R * .3, R * 1.3, [[0, '#f4ecd8'], [1, '#b8a888']]); g.beginPath(); g.arc(cx, cy, R * .9, 0, 7); g.fill();
    g.strokeStyle = '#2a2018'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; g.lineWidth = i % 3 ? 1.5 : 3; g.beginPath(); g.moveTo(cx + Math.sin(a) * R * .74, cy - Math.cos(a) * R * .74); g.lineTo(cx + Math.sin(a) * R * .82, cy - Math.cos(a) * R * .82); g.stroke() }
    hand(c.h12 / 12 * 6.2832, R * .45, 5); hand(c.m / 60 * 6.2832, R * .7, 3); g.fillStyle = '#2a2018'; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
  };
  T.cup = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, w, h, [[0, '#3a2a20'], [1, '#0f0a08']]); g.fillRect(0, 0, w, h); glow(g, w * .2, h * .2, w * .8, 'rgba(255,190,120,.35)');
    g.fillStyle = lg(g, 0, h * .7, 0, h, [[0, '#6a4a30'], [1, '#2a1a10']]); g.fillRect(0, h * .72, w, h * .28);
    g.fillStyle = lg(g, w * .3, 0, w * .7, 0, [[0, '#e8e0d4'], [.4, '#fffaf2'], [1, '#9a9288']]); g.beginPath(); g.moveTo(w * .32, h * .45); g.lineTo(w * .68, h * .45); g.lineTo(w * .65, h * .78); g.quadraticCurveTo(w * .5, h * .82, w * .35, h * .78); g.fill();
    g.strokeStyle = '#d8d0c4'; g.lineWidth = w * .04; g.beginPath(); g.arc(w * .7, h * .6, w * .08, -1.2, 1.2); g.stroke();
    g.fillStyle = '#3a200f'; g.beginPath(); g.ellipse(w * .5, h * .46, w * .17, h * .03, 0, 0, 7); g.fill();
    g.save(); g.filter = 'blur(3px)'; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = w * .025; for (let k = 0; k < 3; k++) { g.beginPath(); const x0 = w * (.43 + k * .07); g.moveTo(x0, h * .42); g.bezierCurveTo(x0 - w * .1, h * .3, x0 + w * .1, h * .22, x0 - w * .02, h * .08); g.stroke() } g.restore();
  };
  T.bed = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#4a4f5e'], [1, '#22242e']]); g.fillRect(0, 0, w, h);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,170,.35)'; g.beginPath(); g.moveTo(w * .55, 0); g.lineTo(w * .85, 0); g.lineTo(w * .6, h); g.lineTo(w * .2, h); g.fill(); g.restore();
    g.fillStyle = lg(g, 0, h * .45, 0, h, [[0, '#e9e4dc'], [1, '#9b978f']]); g.beginPath(); g.moveTo(0, h * .5); g.bezierCurveTo(w * .3, h * .42, w * .5, h * .62, w, h * .5); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#f6f2ea'; g.beginPath(); g.ellipse(w * .3, h * .46, w * .2, h * .08, -.1, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,110,100,.3)'; g.beginPath(); g.ellipse(w * .32, h * .47, w * .08, h * .03, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(90,85,80,.35)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); const y = h * (.6 + k * .06); g.moveTo(w * r(), y); g.quadraticCurveTo(w * .5, y + h * (r() - .5) * .1, w * r(), y + h * .04); g.stroke() }
  };
  T.coat = (g, w, h, r) => {
    facade(g, w, h, r, '#5a5248', '#2e2a26'); glow(g, w * .3, h * .1, w, 'rgba(255,210,150,.25)');
    g.fillStyle = '#8a7a5a'; g.fillRect(w * .48, h * .12, w * .04, h * .04);
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; g.shadowOffsetX = 6;
    g.fillStyle = lg(g, w * .3, 0, w * .7, 0, [[0, '#2a3a4a'], [.5, '#3e5266'], [1, '#1e2a36']]);
    g.beginPath(); g.moveTo(w * .5, h * .16); g.bezierCurveTo(w * .3, h * .2, w * .24, h * .4, w * .26, h); g.lineTo(w * .74, h); g.bezierCurveTo(w * .76, h * .4, w * .7, h * .2, w * .5, h * .16); g.fill(); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .5, h * .18); g.lineTo(w * .48, h); g.stroke();
    g.fillStyle = '#9a8a6a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(w * .45, h * (.4 + k * .15), w * .012, 0, 7); g.fill() }
  };
  T.polaroid = (g, w, h, r) => {
    g.fillStyle = '#2a2422'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate((r() - .5) * .2); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.fillStyle = '#eee8dc'; g.fillRect(-w * .38, -h * .42, w * .76, h * .86); g.shadowBlur = 0;
    const px = -w * .32, py = -h * .36, pw = w * .64, ph = h * .6;
    g.fillStyle = lg(g, 0, py, 0, py + ph, [[0, H.pick(['#c9a878', '#9fb0b8', '#d2b49c'], r)], [1, '#6a5a4a']]); g.fillRect(px, py, pw, ph);
    g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(60,40,30,.75)';
    const fx = px + pw * (.35 + r() * .3); g.beginPath(); g.arc(fx, py + ph * .38, pw * .12, 0, 7); g.fill(); g.beginPath(); g.ellipse(fx, py + ph * .95, pw * .26, ph * .4, 0, Math.PI, 0); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(px, py, pw, ph); g.restore();
  };
  T.note = (g, w, h, r, extra) => {
    g.fillStyle = '#3a2e26'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate((r() - .5) * .15); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#f4e48c'; g.fillRect(-w * .36, -h * .36, w * .72, h * .72); g.shadowBlur = 0;
    g.fillStyle = '#4a3a1a'; g.font = `italic ${w * .075}px "Bradley Hand","Segoe Print",cursive`; g.textAlign = 'center';
    const words = (extra || 'call your mother. she misses you. \u2014 m').split(' '), lines = ['']; for (const wd of words) { if ((lines[lines.length - 1] + ' ' + wd).length > 16) lines.push(wd); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + wd).trim() }
    lines.slice(0, 5).forEach((l, i) => g.fillText(l, 0, -h * .2 + i * h * .11)); g.restore();
  };
  T.stairs = (g, w, h, r) => {
    g.fillStyle = '#0a0908'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const y = h * (.95 - k * .085), s2 = 1 - k * .09; g.fillStyle = `rgb(${70 - k * 7},${58 - k * 6},${48 - k * 5})`; g.fillRect(w * (.5 - .4 * s2), y, w * .8 * s2, h * .05) }
    g.fillStyle = '#ffd59a'; g.fillRect(w * .44, h * .08, w * .12, h * .16); glow(g, w * .5, h * .16, w * .4, 'rgba(255,190,110,.45)');
  };
  T.swing = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#6a7088'], [.7, '#b8a49a'], [1, '#4a4440']]); g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = .5; g.fillStyle = '#e8e0e0'; g.fillRect(0, h * .55, w, h * .2); g.restore();
    g.strokeStyle = '#1a1818'; g.lineWidth = w * .03; g.beginPath(); g.moveTo(w * .08, h); g.lineTo(w * .2, h * .15); g.lineTo(w * .8, h * .15); g.lineTo(w * .92, h); g.stroke();
    const sw = Math.sin(r() * 6) * .08; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * .42, h * .15); g.lineTo(w * (.42 + sw), h * .7); g.moveTo(w * .58, h * .15); g.lineTo(w * (.58 + sw), h * .7); g.stroke();
    g.fillStyle = '#2a2020'; g.fillRect(w * (.4 + sw), h * .7, w * .2, h * .025);
  };
  T.moon = (g, w, h, r) => {
    g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0a1024'], [1, '#1c2440']]); g.fillRect(0, 0, w, h);
    const mx = w * (.4 + r() * .3), my = h * (.3 + r() * .2); glow(g, mx, my, w * .55, 'rgba(200,215,255,.3)');
    g.fillStyle = '#eef0f6'; g.beginPath(); g.arc(mx, my, w * .1, 0, 7); g.fill(); g.fillStyle = 'rgba(150,160,180,.35)'; g.beginPath(); g.arc(mx - w * .03, my - h * .02, w * .025, 0, 7); g.arc(mx + w * .03, my + h * .03, w * .018, 0, 7); g.fill();
    g.strokeStyle = '#05070c'; const br = (x, y, a, l, d) => { if (d > 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = Math.max(.6, 6 - d); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); br(x2, y2, a - .3 - r() * .4, l * .72, d + 1); if (r() < .8) br(x2, y2, a + .3 + r() * .4, l * .7, d + 1) };
    br(-5, h * .9, -.7, w * .3, 0);
  };
  T.watcher = (g, w, h, r) => {
    g.fillStyle = '#060507'; g.fillRect(0, 0, w, h); bokeh(g, w, h, r, 6, ['rgba(90,80,120,.4)']);
    const ex = w * (.35 + r() * .3), ey = h * (.4 + r() * .2), sp = w * .16;
    for (const d of [-1, 1]) { glow(g, ex + d * sp / 2, ey, w * .05, 'rgba(255,240,220,.9)'); g.fillStyle = '#fff'; g.fillRect(ex + d * sp / 2 - 1, ey - 1, 2, 2) }
  };
  // a painting, then a photograph's skin: grade, grain, falloff
  const paint = (kind, seed, extra) => {
    const c = document.createElement('canvas'), w = c.width = 260, h = c.height = 260, g = c.getContext('2d'), r = H.rng(seed);
    T[kind](g, w, h, r, extra);
    g.fillStyle = rg(g, w / 2, h / 2, w * .75, [[.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = lg(g, 0, 0, w, h, [[0, 'rgba(255,200,150,.35)'], [1, 'rgba(60,90,160,.35)']]); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    const id = g.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const n = (r() - .5) * 18; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n } g.putImageData(id, 0, 0);
    return c.toDataURL('image/jpeg', .9);
  };

  H.place('human', {
    title: 'are you human', color: '#9ab', wet: .3,
    enter() {
      s = null;
      const m = H.mem, ph = H.phrase();
      const bg = H.shader(`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;
  vec3 c=mix(vec3(.84,.86,.88),vec3(.62,.66,.72),uv.y*.6+.2*length(uv-.5));
  for(int i=0;i<9;i++){float fi=float(i);vec2 p=vec2(h2(vec2(fi,1.))*as,h2(vec2(fi,2.)))+.03*vec2(sin(T*.05+fi),cos(T*.04+fi*2.));float d=length((uv*vec2(as,1.))-p);
    c+=vec3(1.,.95,.85)*smoothstep(.12+.08*h2(vec2(fi,3.)),.0,d)*.05;}
  c+=(h2(gl_FragCoord.xy+fract(T))-.5)*.02;c*=1.-.25*pow(length(uv-.5)*1.4,2.);gl_FragColor=vec4(c,1.);}`, { scale: .4 });
      const css = H.el('style'); css.textContent = `
.hv{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:14px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#222;user-select:none;-webkit-user-select:none}
.hv-box{background:#f9f9f9;border:1px solid #d3d3d3;border-radius:3px;box-shadow:0 0 4px 1px rgba(0,0,0,.08),0 18px 50px rgba(20,30,50,.25);width:300px;height:76px;display:flex;align-items:center;padding:0 12px;box-sizing:border-box;gap:12px}
.hv-ck{width:26px;height:26px;border:2px solid #c1c1c1;border-radius:2px;background:#fff;cursor:pointer;position:relative;flex:none;transition:border-color .2s}
.hv-ck:hover{border-color:#8a8a8a}
.hv-ck.spin{border:4px solid #4a90e2;border-top-color:transparent;border-radius:50%;animation:hvs .9s linear infinite;width:20px;height:20px}
.hv-ck.ok{border:0;background:none}.hv-ck.ok::after{content:"";position:absolute;left:8px;top:-2px;width:9px;height:20px;border:solid #2b9348;border-width:0 4px 4px 0;transform:rotate(45deg)}
@keyframes hvs{to{transform:rotate(360deg)}}
.hv-mark{margin-left:auto;flex:none;width:84px;text-align:center;font-size:9px;color:#666;line-height:1.4}
.hv-ch{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:2;width:min(400px,94vw,64vh);background:#fff;border:1px solid #cfcfcf;box-shadow:0 0 5px rgba(0,0,0,.12),0 30px 80px rgba(20,30,50,.35);padding:7px;box-sizing:border-box;opacity:0;transition:opacity .35s}
.hv-hd{background:var(--hd,#3b6a8a);color:#fff;padding:22px 18px;transition:background 3s}
.hv-hd small{display:block;font-size:14px;opacity:.95}.hv-hd b{display:block;font-size:24px;font-weight:600;margin:4px 0 2px;line-height:1.15}.hv-hd i{font-style:normal;font-size:12px;opacity:.85}
.hv-gr{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:7px 0}
.hv-t{position:relative;aspect-ratio:1;background:#ddd center/cover;cursor:pointer;transition:transform .12s ease-out,opacity .6s}
.hv-t.sel{transform:scale(.82)}.hv-t.sel::after{content:"";position:absolute;left:-6px;top:-6px;width:22px;height:22px;border-radius:50%;background:#4a90e2 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12l5 5 9-10' stroke='white' stroke-width='3' fill='none'/%3E%3C/svg%3E") center/14px no-repeat}
.hv-ft{display:flex;align-items:center;border-top:1px solid #e4e4e4;padding-top:8px;gap:14px;color:#6a6a6a}
.hv-ft span{cursor:pointer;font-size:18px;line-height:1}.hv-ft span:hover{color:#222}
.hv-msg{color:#d0342c;font-size:13px;min-height:18px;padding:2px 2px 0}
.hv-btn{margin-left:auto;background:#4a90e2;color:#fff;border:0;border-radius:2px;font:600 14px inherit;font-family:inherit;letter-spacing:.04em;padding:12px 22px;cursor:pointer;text-transform:uppercase}
.hv-btn:hover{background:#3d7fcf}.hv-help{font-size:11px;color:#8a8a8a;cursor:pointer;text-decoration:underline;text-underline-offset:2px;transition:color .3s}.hv-help:hover{color:#4a5560}
@media (max-width:480px){.hv-ch{width:min(94vw,64vh)}}
.hv-hd{padding:min(22px,2.6vh) 18px}`;
      const wrap = H.el('div', 'pointer-events:none'), root = wrap.appendChild(document.createElement('div')); root.className = 'hv'; root.style.pointerEvents = 'auto';
      root.innerHTML = `<div class="hv-ch"><div class="hv-hd"><small></small><b></b><i></i></div><div class="hv-msg"></div><div class="hv-gr"></div>
        <div class="hv-ft"><span title="get a new challenge">\u21bb</span><span title="get an audio challenge">\u260a</span><span title="help">\u24d8</span><button class="hv-btn">Verify</button></div></div>
        <div class="hv-box"><div class="hv-ck"></div><div>I am human</div><div class="hv-mark"><svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="none" stroke="#8aa4bc" stroke-width="2.5" stroke-dasharray="52 18" transform="rotate(-40 15 15)"/><circle cx="15" cy="15" r="3.5" fill="#4a6a8a"/></svg><br>it is only a check<br><span class="hv-help">having trouble?</span></div></div>`;
      const $ = q => root.querySelector(q), ch = $('.hv-ch'), gr = $('.hv-gr'), ck = $('.hv-ck'), msg = $('.hv-msg'), btn = $('.hv-btn'), [reload, audio, help] = root.querySelectorAll('.hv-ft span');
      const st = { round: 0, open: false, gone: false, tries: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const click = () => { if (s) H.blip(2400, .05, .02, 'triangle') };
      const deal = (keep) => {
        const [a, b, kinds] = ROUNDS[st.round];
        $('.hv-hd small').textContent = a; $('.hv-hd b').textContent = b;
        $('.hv-hd i').textContent = st.round === 0 ? 'If there are none, click skip' : st.round > 5 ? 'Take your time.' : 'Click verify once there are none left';
        // the header cools, then warms, as it gets more personal
        $('.hv-hd').style.setProperty('--hd', ['#3b6a8a', '#3b6a8a', '#5a5e7a', '#7a5a5a', '#6a5a4a', '#4a4a4a', '#7a4a3a', '#5a6a5a', '#1a1a1a'][st.round]);
        btn.textContent = st.round === 0 ? 'Skip' : 'Verify';
        const order = kinds.slice().sort(() => Math.random() - .5);
        gr.innerHTML = '';
        order.forEach((k, i) => {
          const t = document.createElement('div'); t.className = 'hv-t';
          t.style.backgroundImage = `url(${paint(k, (keep ? st.seed : Math.random() * 1e9) + i, k === 'note' ? ph : null)})`;
          t.onclick = () => { t.classList.toggle('sel'); click(); btn.textContent = 'Verify';
            if (!t.classList.contains('sel') && Math.random() < .25) { t.style.opacity = 0; H.after(600, () => { t.style.backgroundImage = `url(${paint(H.pick(kinds), Math.random() * 1e9)})`; t.style.opacity = 1 }) } };   // let go of one and it is not the same when it comes back
          gr.appendChild(t);
        });
        if (!keep) st.seed = Math.random() * 1e9;
      };
      ck.onclick = () => {
        if (st.open || st.done || ck.classList.contains('spin')) return;
        ck.classList.add('spin'); click();
        H.after(P.down ? 300 : 1100, () => { ck.classList.remove('spin'); st.open = true; deal(); ch.style.opacity = 1; ch.style.pointerEvents = 'auto' });
      };
      btn.onclick = () => {
        if (st.done) return;
        if (s) H.blip(660, .3, .02);
        btn.textContent = '\u2026'; gr.style.opacity = .5;
        H.after(700, () => {
          gr.style.opacity = 1; st.tries++;
          if (st.round >= ROUNDS.length - 1 && st.tries > 1) {
            st.done = true; st.open = false; ch.style.opacity = 0; ch.style.pointerEvents = 'none'; ck.classList.add('ok'); root.querySelector('.hv-box > div:nth-child(2)').textContent = 'thank you. we already knew.';
            if (s) [0, 4, 7].forEach((n, k) => H.blip(523 * Math.pow(2, n / 12), 2, .03, 'sine', H.bus, k * .15));
            H.lose('passed', 'a check you passed, eventually', 'human');
            const c = H.el('div', 'position:absolute;inset:auto 0 12vh 0;text-align:center;font:italic 14px Georgia;color:rgba(40,50,60,.0);transition:color 2s;cursor:pointer'); c.textContent = 'continue \u2192';
            H.after(1500, () => c.style.color = 'rgba(40,50,60,.7)'); c.onpointerenter = () => { c.style.transition = 'color .4s,letter-spacing .6s'; c.style.color = 'rgba(20,25,30,.95)'; c.style.letterSpacing = '.08em' }; c.onpointerleave = () => { c.style.color = 'rgba(40,50,60,.7)'; c.style.letterSpacing = '' };
            c.onclick = () => { c.onpointerenter(); c.onpointerenter = c.onpointerleave = null; H.after(450, () => go(H.fresh(['waiting', 'rooms', 'machine', 'kitchen', 'witness']))) };
            return;
          }
          msg.textContent = H.pick(st.round > 2 ? NOPE : NOPE.slice(0, 4)); if (s) H.blip(196, .5, .02, 'triangle');
          st.round = Math.min(ROUNDS.length - 1, st.round + 1); deal();
        });
      };
      reload.onclick = () => { click(); deal(Math.random() < .3) };   // sometimes a new challenge is the same challenge
      audio.onclick = () => {
        if (!H.arm('audio')) {   // the challenge itself: static, and a voice reading something under it
          msg.textContent = 'Type what you hear.'; if (s) H.thud(1800, 1.2, .2);
          H.say(H.pick(['seven. four. the kitchen light is on.', 'she is not angry. she is waiting.', 'blue. coat. stairs. you.', 'one of these is your name', 'please stay on the line']), .2, .6, .5); return }
        msg.textContent = 'Press play and listen carefully.'; H.after(900, () => go('radio')) };
      const away = (el, to) => () => {
        if (!H.arm('help')) { msg.textContent = H.pick(['Help is on its way.', 'Many people have trouble. You are not many people.', 'Take a breath. Then select the squares.', 'We can wait.']); $('.hv-help').textContent = 'still having trouble?'; click(); return }
        el.style.color = '#d0342c'; click(); H.after(450, () => go(to)) };   // it answers before it lets you go
      help.onclick = away(help, 'witness'); $('.hv-help').onclick = away($('.hv-help'), 'witness');
      H.on(window, 'keydown', e => { if (e.key === 'Enter') (st.open ? btn : ck).onclick() });
      H.loop(() => bg?.draw({}));
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 900, .3, H.gain(.006, bus)));
      H.osc('sine', 120, H.gain(.004, bus)); H.osc('sine', 60, H.gain(.006, bus));
      s = {};
    }
  });
}
