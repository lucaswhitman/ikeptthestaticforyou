// The mirror: the page is nearly empty. The tab is where things happen. Something copies you.
{
  let s = null;
  const ANS = { hello: 'hello?', hi: 'hi.', who: 'you', 'who are you': 'who are you', where: 'here', help: 'no', why: 'because you looked', 'i love you': 'i know', goodbye: 'not yet', sorry: 'me too' };
  const ARROW = '<svg width="14" height="20" viewBox="0 0 14 20"><path d="M1 1 L1 16 L5 12 L8 19 L10 18 L7 11 L12 11 Z" fill="#ddd" stroke="#000" stroke-width="1"/></svg>';
  H.place('mirror', {
    title: '', wet: .5, ownKeys: true,
    fav() { },
    enter() {
      s = null;
      const root = H.el('div', 'background:#0b0b0c');
      const up = H.el('div', 'position:absolute;left:50%;top:6px;transform:translateX(-50%);color:#3a3a3a;font:13px monospace;animation:pulse 3s infinite;padding:6px;cursor:default', root);
      up.textContent = '\u2191';
      up.onclick = () => H.whisper('not down there. up here.', 4000);
      const ghost = H.el('div', 'position:absolute;left:0;top:0;pointer-events:none;opacity:.8', root); ghost.innerHTML = ARROW;
      const marq = 'you are looking in the wrong place \u00b7 ';
      let typed = '', mi = 0, quiet = 0, gx = innerWidth - P.x, gy = P.y, blink = 0, caught = false;
      H.every(220, () => { if (typed || quiet > Date.now()) return; mi = (mi + 1) % marq.length; document.title = marq.slice(mi) + marq.slice(0, mi) });
      H.every(110, () => {   // the tab icon watches the cursor
        blink = Math.random() < .03 ? 3 : Math.max(0, blink - 1);
        const a = Math.atan2(P.y, P.x);
        H.favicon(f => {
          f.fillStyle = '#000'; f.fillRect(0, 0, 32, 32);
          if (blink) { f.strokeStyle = '#ddd'; f.lineWidth = 2; f.beginPath(); f.moveTo(4, 16); f.lineTo(28, 16); f.stroke(); return }
          f.fillStyle = '#e8e4dc'; f.beginPath(); f.ellipse(16, 16, 13, 8, 0, 0, 7); f.fill();
          f.fillStyle = '#111'; f.beginPath(); f.arc(16 + Math.cos(a) * 6, 16 + Math.sin(a) * 3, 4, 0, 7); f.fill();
        });
      });
      H.on(window, 'keydown', e => {
        if (e.metaKey || e.ctrlKey) return;
        if (e.key === 'Backspace') typed = typed.slice(0, -1);
        else if (e.key === 'Enter') {
          const q = typed.trim().toLowerCase(); if (!q) return;
          H.lose('said', typed.trim(), 'mirror');
          if (['eye', 'oracle', 'i see you'].includes(q)) { typed = ''; document.title = 'i see you too'; return H.after(1500, () => H.go('oracle')) }
          document.title = ANS[q] || [...typed.trim()].reverse().join('') + '?';
          typed = ''; quiet = Date.now() + 3500; H.blip(330, 2, .05); return;
        } else if (e.key.length === 1) typed += e.key;
        else return;
        document.title = typed ? '\u203a ' + [...typed].reverse().join('') : ' ';
      });
      H.on(stage, 'pointerdown', e => {
        if (!caught && Math.hypot(e.clientX - gx, e.clientY - gy) < 22) {
          caught = true; H.lose('caught', 'you caught yourself, once', 'mirror'); H.whisper('oh. it\u2019s you.', 4000); H.after(1200, () => H.go(H.fresh(['lost', 'witness', 'letters'])));
        }
      });
      H.loop(dt => {
        gx += (innerWidth - P.x - gx) * Math.min(1, dt * 3.5); gy += (P.y - gy) * Math.min(1, dt * 3.5);
        ghost.style.transform = `translate(${gx}px,${gy}px) scaleX(-1)`;
        if (s) { const near = Math.max(0, 1 - Math.hypot(P.x - gx, P.y - gy) / 200); s.whine.gain.setTargetAtTime(near * near * .02, H.ac.currentTime, .1) }
      });
    },
    sound(ac, bus) {
      H.osc('sine', 70, H.gain(.03, bus));
      const whine = H.gain(0, bus); H.osc('sine', 2400, whine); H.osc('sine', 2403, whine);
      s = { whine };
    }
  });
}
