// The letters: a desk, a lamp, a sheet of paper. Write to someone. When you send it, it folds into a bird and goes.
// Where you end up depends on what you wrote. The drawer keeps every letter you never really sent.
{
  let s = null;
  const ROUTE = [[/\b(mom|mum|mother|mama|ma|mommy)\b/i, 'kitchen'], [/\b(dad|father|papa)\b/i, 'drive'], [/\b(star|stars|space|far|sky)\b/i, 'orbit'], [/\b(sorry|forgive)\b/i, 'snow'], [/\b(miss|missing|gone|lost)\b/i, 'lost'], [/\b(home|house)\b/i, 'attic'], [/\b(god|why|pray)\b/i, 'cathedral'], [/\b(busy|next week|rain ?check|cancel+ed|waited)\b/i, 'raincheck'], [/\b(love)\b/i, 'garden']];
  H.place('letters', {
    title: 'unsent', color: '#e8dcc0', wet: .4, ownKeys: true,
    enter() {
      s = null;
      const m = H.mem; m.letters = m.letters || [];
      const root = H.el('div', 'background:radial-gradient(ellipse at 50% 30%,#4a3524,#1a120c 70%,#080503);display:flex;align-items:center;justify-content:center');
      const wrap = H.el('div', 'position:relative;transform:rotate(-1deg);transition:transform 1.6s cubic-bezier(.6,0,.4,1),opacity 1.6s', root);
      const paper = H.el('textarea', 'display:block;width:min(520px,82vw);height:min(560px,64vh);background:#f1e8d4;color:#2a2018;border:0;outline:0;resize:none;padding:46px 44px;box-sizing:border-box;font:21px/1.75 "Bradley Hand","Segoe Print","Snell Roundhand",cursive;box-shadow:0 30px 80px rgba(0,0,0,.7);user-select:text;-webkit-user-select:text;touch-action:auto;background-image:repeating-linear-gradient(transparent 0 36px,rgba(80,110,160,.14) 36px 37px);background-position:0 30px', wrap);
      // a dog-eared corner: lift it (click or drag) and the letter folds itself
      const ear = H.el('div', 'position:absolute;right:0;bottom:0;width:44px;height:44px;cursor:pointer;opacity:0;transition:opacity 1.5s,width .3s,height .3s;background:linear-gradient(315deg,transparent 50%,#d9cdb2 50%,#efe5cf 75%);box-shadow:-3px -3px 6px rgba(0,0,0,.12)', wrap);
      ear.title = 'fold it';
      ear.onmouseenter = () => { ear.style.width = ear.style.height = '64px' }; ear.onmouseleave = () => { ear.style.width = ear.style.height = '44px' };
      paper.placeholder = 'dear \u2014'; paper.spellcheck = false;
      const send = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:italic 18px Georgia;letter-spacing:.06em;color:rgba(240,225,200,.0);transition:color 1.5s;cursor:pointer;padding:10px 0', root);
      send.onmouseenter = () => { if (paper.value.trim()) send.style.color = 'rgba(255,240,215,.95)' };
      send.onmouseleave = () => paper.oninput();
      send.textContent = '\u2934\ufe0e  fold it and let it go';
      send.title = 'or \u2318/ctrl + enter';
      const drawer = H.el('div', 'position:absolute;inset:auto 4vw 4vh auto;font:11px Georgia;letter-spacing:.15em;color:rgba(240,225,200,.35);cursor:default', root);
      drawer.textContent = m.letters.length ? `THE DRAWER \u00b7 ${m.letters.length}` : '';
      const list = H.el('div', 'display:none;position:absolute;inset:8vh 10vw;background:#e9dfc8;color:#2a2018;overflow:auto;padding:30px 40px;font:17px/1.6 "Bradley Hand","Segoe Print",cursive;box-shadow:0 30px 80px #000;z-index:3', root);
      const bird = H.el('canvas', 'position:absolute;inset:0;pointer-events:none;width:100%;height:100%', root);
      H.after(500, () => paper.focus());
      paper.oninput = () => { const ok = !!paper.value.trim(); send.style.color = ok ? 'rgba(240,225,200,.8)' : 'rgba(240,225,200,0)'; ear.style.opacity = ok ? 1 : 0; if (s && Math.random() < .5) H.thud(2400 + Math.random() * 800, .03, .08) };
      drawer.onclick = () => { list.style.display = 'block'; list.innerHTML = '';
        const words = m.letters.flatMap(l => l.t.toLowerCase().match(/[a-z\u2019']+/g) || []);
        if (m.letters.length > 1 && words.length > 12) {   // one letter in the drawer that nobody wrote
          // walk your own word pairs: it sounds like you, and then it doesn't
          const r = H.rng(H.hash(words.join('') + new Date().toDateString())), nx = {};
          words.forEach((w, k) => { if (words[k + 1]) (nx[w] = nx[w] || []).push(words[k + 1]) });
          let w = H.pick(words, r); const g = [w];
          for (let k = 0; k < 16 + (r() * 14 | 0); k++) { w = nx[w] && r() > .12 ? H.pick(nx[w], r) : H.pick(words, r); g.push(w) }
          const p = document.createElement('p'); p.style.cssText = 'border-bottom:1px solid rgba(0,0,0,.1);padding-bottom:14px;white-space:pre-wrap;opacity:.8;transform:rotate(.6deg)';
          p.textContent = 'dear you,\n' + g.join(' ') + '.';
          const dt = document.createElement('div'); dt.style.cssText = 'font:11px Georgia;color:#8a7a60;margin-top:6px'; dt.textContent = 'written tomorrow. not by you.'; p.appendChild(dt); list.appendChild(p);
        }
        m.letters.slice().reverse().forEach(l => { const p = document.createElement('p'); p.style.cssText = 'border-bottom:1px solid rgba(0,0,0,.1);padding-bottom:14px;white-space:pre-wrap'; p.textContent = l.t; const dt = document.createElement('div'); dt.style.cssText = 'font:11px Georgia;color:#8a7a60;margin-top:6px'; dt.textContent = 'written ' + H.ago(l.at) + ', never sent'; p.appendChild(dt); list.appendChild(p) }) };
      list.onclick = () => { list.style.display = 'none' };
      let flying = null, gone = false, folded = false;
      ear.onpointerdown = e => { e.preventDefault(); send.onclick() };
      // or take it by an edge and pull: the paper bends after your hand, and past a point it folds
      // (a finger needs the edges to itself, or the page scrolls instead of bending: a frame of paper that will not pan)
      if (H.touch) { const fr = document.createElement('div'); fr.style.cssText = 'position:absolute;inset:0;touch-action:none;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,34px 34px,34px calc(100% - 34px),calc(100% - 34px) calc(100% - 34px),calc(100% - 34px) 34px,34px 34px)'; wrap.insertBefore(fr, ear); fr.onpointerdown = () => { if (!paper.value.trim()) paper.focus() } }
      let pull = null;
      H.on(wrap, 'pointerdown', e => {
        const r = wrap.getBoundingClientRect(), b = 34, x = e.clientX - r.left, y = e.clientY - r.top;
        if (folded || !paper.value.trim() || e.target === ear || (x > b && x < r.width - b && y > b && y < r.height - b)) return;   // the middle is for writing
        e.preventDefault(); wrap.setPointerCapture(e.pointerId); wrap.style.transition = 'none';
        pull = { x0: e.clientX, y0: e.clientY, sx: Math.sign(x - r.width / 2), sy: Math.sign(y - r.height / 2) };
      });
      H.on(wrap, 'pointermove', e => {
        if (!pull) return;
        const dx = e.clientX - pull.x0, dy = e.clientY - pull.y0, d = Math.hypot(dx, dy);
        pull.d = d; wrap.style.transform = `perspective(1100px) rotate(${-1 + dx * .02}deg) translate(${dx * .25}px,${dy * .25}px) rotateY(${H.clamp(-dx * pull.sx * .12, -60, 60) * pull.sx}deg) rotateX(${H.clamp(dy * pull.sy * .1, -50, 50) * -pull.sy}deg)`;
      });
      const letgo = () => {
        if (!pull) return; const far = pull.d > 140; pull = null;
        wrap.style.transition = 'transform 1.6s cubic-bezier(.6,0,.4,1),opacity 1.6s'; if (far) send.onclick(); else wrap.style.transform = 'rotate(-1deg)';
      };
      H.on(window, 'pointerup', letgo); H.on(wrap, 'lostpointercapture', letgo);
      H.on(wrap, 'mousemove', e => {   // the edge tells you it can be held
        const r = wrap.getBoundingClientRect(), b = 34, x = e.clientX - r.left, y = e.clientY - r.top;
        paper.style.cursor = paper.value.trim() && (x < b || x > r.width - b || y < b || y > r.height - b) ? 'grab' : '';
      });
      paper.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send.onclick() } };
      send.onclick = () => {
        const t = paper.value.trim(); if (!t || flying || folded) return; folded = true;
        m.letters.push({ t: t.slice(0, 2000), at: Date.now() }); if (m.letters.length > 40) m.letters.shift();
        H.lose('letter', 'a letter: \u201c' + t.slice(0, 60) + (t.length > 60 ? '\u2026' : '') + '\u201d', 'letters');
        const to = (ROUTE.find(([re]) => re.test(t)) || [0, H.fresh(['orbit', 'snow', 'sea', 'garden', 'kitchen', 'radio', 'rooms', 'oracle', 'fort', 'laundromat', 'jisei', 'raincheck'])])[1];
        wrap.style.transform = 'rotate(8deg) scale(.08)'; wrap.style.opacity = '0'; send.style.color = 'rgba(0,0,0,0)';
        if (s) [0, 5, 9].forEach((n, k) => H.blip(523 * Math.pow(2, n / 12), 2.5, .05, 'sine', H.bus, k * .2));
        H.after(900, () => { flying = { x: innerWidth / 2, y: innerHeight / 2, t: 0, to } });
      };
      H.loop(dt => {
        if (!flying) return;
        const d = Math.min(devicePixelRatio, 2); bird.width = innerWidth * d; bird.height = innerHeight * d;
        const g = bird.getContext('2d'); flying.t += dt; flying.x += (120 + flying.t * 220) * dt; flying.y -= (90 + flying.t * 120) * dt;
        const flap = Math.sin(flying.t * 14) * 10;
        g.fillStyle = '#f1e8d4'; g.beginPath(); g.moveTo(flying.x * d, flying.y * d); g.lineTo((flying.x - 26) * d, (flying.y - 14 - flap) * d); g.lineTo((flying.x - 8) * d, (flying.y + 2) * d); g.lineTo((flying.x - 26) * d, (flying.y + 14 + flap) * d); g.closePath(); g.fill();
        if (flying.t > 1.8 && !gone) { gone = true; H.go(flying.to) }
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 300, .7, H.gain(.025, bus)));
      H.osc('sine', 110, H.gain(.01, bus)); H.osc('sine', 164.8, H.gain(.006, bus));
      s = {};
    }
  });
}
