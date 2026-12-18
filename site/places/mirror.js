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
      H.track(() => { stage.style.cursor = '' });
      const up = H.el('div', 'position:absolute;left:50%;top:6px;transform:translateX(-50%);color:#3a3a3a;font:13px monospace;animation:pulse 3s infinite;padding:6px;cursor:default', root);
      up.textContent = '\u2191';
      up.onclick = () => H.whisper('not down there. up here.', 4000);
      const ghost = H.el('div', 'position:absolute;left:0;top:0;pointer-events:none;opacity:.8;transition:opacity .4s,filter .4s', root); ghost.innerHTML = ARROW;
      up.onpointerenter = () => { up.style.color = '#888' }; up.onpointerleave = () => { up.style.color = '' };
      // a phone has no tab to look at: there, the title surfaces faintly in the glass itself, backwards
      const refl = H.touch ? H.el('div', 'position:absolute;left:0;right:0;top:44px;text-align:center;font:13px Georgia;letter-spacing:.08em;color:#2c2c2e;transform:scaleX(-1);white-space:nowrap;overflow:hidden;pointer-events:none', root) : null;
      if (refl) H.every(220, () => { refl.textContent = document.title });
      const marq = 'you are looking in the wrong place \u00b7 ';
      let held = 0, typed = '', mi = 0, quiet = 0, gx = innerWidth - P.x, gy = P.y, blink = 0, caught = false;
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
        if (!caught && Math.hypot(e.clientX - gx, e.clientY - gy) < (held > performance.now() ? 40 : 22)) {
          if (!H.arm('ghost')) { held = performance.now() + 9000; H.blip(2400, .8, .03); H.blip(1200, 2, .02, 'sine', H.bus, .1); H.whisper(H.pick(['it stopped', 'it is looking at you', 'don\u2019t move']), 3500); return }   // first touch: it stops copying you, and turns around
          caught = true; ghost.style.transition = 'opacity 1.2s,filter 1.2s'; ghost.style.filter = 'drop-shadow(0 0 10px #fff) drop-shadow(0 0 30px #aac) brightness(2)'; H.blip(2400, 2, .04); H.lose('caught', 'you caught yourself, once', 'mirror'); H.whisper('oh. it\u2019s you.', 4000); H.after(1200, () => H.go(H.fresh(['lost', 'witness', 'letters'])));
        }
      });
      H.on(stage, 'pointerdown', () => { if (held && Math.hypot(P.x - gx, P.y - gy) > 40) { held = 0; H.disarm() } });   // touch anywhere else and it goes back to copying you
      H.loop(dt => {
        const still = held > performance.now();
        if (!still) { gx += (innerWidth - P.x - gx) * Math.min(1, dt * 3.5); gy += (P.y - gy) * Math.min(1, dt * 3.5) }
        const nr = Math.hypot(P.x - gx, P.y - gy), hot = nr < 22;   // close, it starts to tremble, as if it could feel you too
        ghost.style.transform = `translate(${gx + (nr < 80 ? (Math.random() - .5) * (80 - nr) / 25 : 0)}px,${gy}px) ${still && !caught ? '' : 'scaleX(-1)'}${caught ? ' scale(1.6)' : ''}`;
        if (!caught) { ghost.style.opacity = hot || still ? 1 : .8; ghost.style.filter = still ? `drop-shadow(0 0 ${8 + 5 * Math.sin(performance.now() / 250)}px rgba(220,220,255,.9))` : hot ? 'drop-shadow(0 0 6px rgba(220,220,255,.7))' : ''; stage.style.cursor = hot || (still && nr < 40) ? 'pointer' : '' }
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
