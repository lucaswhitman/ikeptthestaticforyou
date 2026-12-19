// Underneath: nothing on the page. It is written in the console. (On touch screens it bleeds through.)
{
  const POEM = ['you found the floor beneath the floor.', 'nothing here is drawn. it is only written.', 'the page above you is still running.', 'it does not know you left it.', 'every place you visited is a room in the same house.', 'the house is very large and very quiet.', 'some of the doors are only doors when no one is looking.', 'some of them are just you, waiting.', 'go back up when you are ready.', 'type  up  and press enter.', '(there is also down.)'];
  H.place('under', {
    title: '', color: '#000', noStill: true, out: 1200,
    sound(ac, bus) {
      bus.connect(H.gain(.5, H.verb));   // more of the cellar than a place gets by default
      const lo = H.gain(.024, H.filter('lowpass', 120, 1, bus)); H.osc('sine', 41.2, lo); H.osc('sine', 41.5, lo); H.lfo(.05, .009, lo.gain);
      const ag = H.gain(.08, bus), af = H.filter('bandpass', 180, .7, ag); H.noise(af); H.lfo(.03, 50, af.frequency);
      const up = H.filter('lowpass', 260, .7, bus);   // everything from the floor above arrives through the floor
      // the page above is still running: somebody walks across it
      H.sometimes(8000, 26000, () => { let w = 0; for (let i = 0, n = 4 + Math.random() * 6 | 0; i < n; i++) { H.thud(110 + Math.random() * 40, .3, .5, up, w); H.thud(240, .08, .2, up, w + .09); w += .55 + Math.random() * .2 } });
      // water going somewhere through the pipes
      H.sometimes(16000, 48000, () => H.hush(900 + Math.random() * 500, 2.5, .1, 2, 5));
      // one drip, a long way off in the dark
      H.sometimes(4000, 13000, () => H.blip(1100 + Math.random() * 500, .09, .012));
      // and music up there, too far down to be a tune
      H.sometimes(22000, 60000, () => [0, 3, 7, 5].forEach((n, i) => H.tone(220 * Math.pow(2, n / 12), .012, .4, 1.6, 'triangle', up, i * 1.3)));
    },
    enter() {
      // nothing is drawn, still. but the floor above lets a little through: a seam of light, dust coming down in it, and now and then someone crossing
      const cv = H.canvas2d(), x = cv.x, gr = document.createElement('canvas'); gr.width = gr.height = 160;
      { const g = gr.getContext('2d'), id = g.createImageData(160, 160); for (let k = 0; k < id.data.length; k += 4) { id.data[k] = id.data[k + 1] = id.data[k + 2] = 255; id.data[k + 3] = Math.random() * Math.random() * 255 } g.putImageData(id, 0, 0) }
      const grain = x.createPattern(gr, 'repeat'), motes = []; let tt = 0, walk = null, nextWalk = 6 + Math.random() * 6;
      H.loop(dt => {
        tt += dt; const W = cv.w, Hh = cv.h, d = cv.dpr;
        x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
        const br = .82 + .14 * Math.sin(tt * .37) + .04 * Math.sin(tt * 2.9);
        x.save(); x.translate(W / 2, 0); x.scale(Math.max(1, W / Hh) * .9, 1);
        const g = x.createRadialGradient(0, -Hh * .3, 0, 0, -Hh * .3, Hh * .95);
        g.addColorStop(0, `rgba(96,80,58,${.5 * br})`); g.addColorStop(.32, `rgba(60,49,36,${.34 * br})`); g.addColorStop(.55, `rgba(30,25,19,${.2 * br})`); g.addColorStop(.8, `rgba(12,10,8,${.1 * br})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g; x.fillRect(-W, 0, W * 2, Hh); x.restore();
        if ((nextWalk -= dt) <= 0 && !walk) { const dir = Math.random() < .5 ? 1 : -1; walk = { t: 0, dir, x0: dir > 0 ? -.1 : 1.1, n: -1 }; nextWalk = 22 + Math.random() * 34 }
        if (walk) {   // a shadow goes over, one step at a time, and shakes a little dust loose
          walk.t += dt; const n = Math.floor(walk.t / .62), f = walk.t / .62 - n, wx = (walk.x0 + walk.dir * (n + f * f * (3 - 2 * f)) * .085) * W;
          if (n !== walk.n) { walk.n = n; for (let k = 0; k < 5; k++) motes.push({ x: wx + (Math.random() - .5) * 60 * d, y: 0, vy: (9 + Math.random() * 16) * d, ph: Math.random() * 6, a: 1 }) }
          const sg = x.createRadialGradient(wx, -Hh * .04, 0, wx, -Hh * .04, Hh * .42); sg.addColorStop(0, 'rgba(0,0,0,.92)'); sg.addColorStop(.45, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
          x.fillStyle = sg; x.fillRect(0, 0, W, Hh * .5);
          if (wx < -.2 * W || wx > 1.2 * W) walk = null;
        }
        if (Math.random() < dt * 1.6 && motes.length < 90) motes.push({ x: (.15 + Math.random() * .7) * W, y: 0, vy: (5 + Math.random() * 9) * d, ph: Math.random() * 6, a: .7 });
        for (let k = motes.length; k--;) { const q = motes[k]; q.y += q.vy * dt; q.x += Math.sin(tt * .8 + q.ph) * 5 * d * dt; const a = q.a * (1 - q.y / (Hh * .42)); if (a <= 0) { motes.splice(k, 1); continue } x.fillStyle = `rgba(214,190,150,${a * .3 * (.6 + .4 * Math.sin(tt * 2 + q.ph * 2))})`; x.beginPath(); x.arc(q.x, q.y, .75 * d, 0, 7); x.fill() }
        const ox = Math.random() * 160 | 0, oy = Math.random() * 160 | 0; x.save(); x.translate(ox, oy); x.globalAlpha = .03; x.fillStyle = grain; x.fillRect(-ox, -oy, W, Hh); x.restore();
      });
      const root = H.el('div', 'display:flex;align-items:flex-end;justify-content:center;padding-bottom:28px;box-sizing:border-box;color:#1a1a1a;font:11px monospace;pointer-events:none');
      // the console has it first; the page catches up slowly, as if the words were bleeding through
      const lines = H.el('div', `position:absolute;left:10%;right:10%;top:18%;color:${H.touch ? '#444' : '#0a0a0a'};font:italic 14px Georgia;line-height:2.2;pointer-events:none;transition:color 30s linear`, root);
      if (!H.touch) H.after(100, () => lines.style.color = '#4a4a4a');
      try { console.clear() } catch (e) {}
      let i = 0;
      const next = () => {
        if (i >= POEM.length) return;
        const l = POEM[i];
        console.log('%c' + l, 'color:#999;font:italic 14px Georgia;padding:4px 0');
        if (l.startsWith('type')) {   // the way out, written so it can also be touched
          const d = lines.appendChild(document.createElement('div')); d.append('go ');
          [['up', ''], ['down', H.fresh(['well', 'stairwell', 'trench', 'bloom'])]].forEach(([w, to], k) => { const a = d.appendChild(document.createElement('span')); a.textContent = w; a.style.cssText = 'pointer-events:auto;cursor:pointer;border-bottom:1px solid rgba(160,160,160,.35);padding:0 2px;transition:color .6s,text-shadow .6s';
            // the word warms under you, and flares when taken
            a.onpointerenter = () => { a.style.color = '#bbb'; H.blip(k ? 110 : 440, 1.2, .012) }; a.onpointerleave = () => { a.style.color = '' };
            // the first touch only leans that way: up lifts, down sinks, and the floor says something. the second goes
            a.onclick = e => { e.stopPropagation(); if (H.arm(w)) { a.style.color = '#fff'; a.style.textShadow = '0 0 14px rgba(255,255,255,.7)'; return H.after(260, () => H.go(to)) }
              d.querySelectorAll('span').forEach(o => { o.style.transform = ''; o.style.textShadow = '' }); a.style.cssText += `;display:inline-block;transition:color .6s,text-shadow .6s,transform 2s;transform:translateY(${k ? 7 : -7}px);text-shadow:0 0 9px rgba(200,200,200,.45)`;
              const l = k ? H.pick(['it is further than it looks.', 'something down there heard you.', 'down is also a direction.']) : H.pick(['the floor above creaks.', 'the page up there is still warm.', 'someone left the light on up there.']);
              console.log('%c' + l, 'color:#666;font:italic 13px Georgia'); H.whisper(l, 3000); H.blip(k ? 73 : 660, 2.5, .02);
              H.after(9000, () => { if (H._arm?.k !== w || performance.now() - H._arm.t > 8900) { a.style.transform = ''; a.style.textShadow = '' } }) }; if (!k) d.append(' or ') });
          d.append('.');
        } else if (!l.startsWith('(')) {   // a written line can be touched: it goes dim, and the console says it back to you wrong
          const t = lines.appendChild(document.createElement('div')); t.textContent = l; t.style.cssText = 'pointer-events:auto;transition:opacity 3s,letter-spacing 3s';
          t.onclick = () => { t.dim = !t.dim; t.style.opacity = t.dim ? .15 : 1; t.style.letterSpacing = t.dim ? '.12em' : ''; console.log('%c' + [...l].reverse().join(''), 'color:#533;font:italic 13px Georgia'); H.blip(110 + Math.random() * 40, 1.6, .012) };
        }
        i++;
      };
      H.every(2400, next);
      H.on(window, 'pointerdown', () => { if (i < POEM.length) next() });   // impatient? it reads faster
      H.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') next() });
      const hint = H.touch ? null : H.el('div', 'position:absolute;bottom:28px;left:0;right:0;text-align:center;color:#262626;font:11px monospace;pointer-events:none', root);
      if (hint) H.after(6000, () => hint.textContent = 'it is written underneath. (\u2325\u2318J)');
      let b = ''; H.on(window, 'keydown', e => { if (e.key.length === 1) b = (b + e.key).slice(-4); if (b.endsWith('up')) H.go(''); if (b === 'down') H.go(H.fresh(['well', 'stairwell', 'trench', 'bloom'])) });
    }
  });
}
