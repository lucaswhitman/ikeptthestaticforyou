// Underneath: nothing on the page. It is written in the console. (On touch screens it bleeds through.)
{
  const POEM = ['you found the floor beneath the floor.', 'nothing here is drawn. it is only written.', 'the page above you is still running.', 'it does not know you left it.', 'every place you visited is a room in the same house.', 'the house is very large and very quiet.', 'some of the doors are only doors when no one is looking.', 'some of them are just you, waiting.', 'go back up when you are ready.', 'type  up  and press enter.', '(there is also down.)'];
  H.place('under', {
    title: '', color: '#000', noStill: true, out: 1200,
    enter() {
      const root = H.el('div', 'background:#000;display:flex;align-items:flex-end;justify-content:center;padding-bottom:28px;box-sizing:border-box;color:#1a1a1a;font:11px monospace;pointer-events:none');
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
          [['up', ''], ['down', H.fresh(['well', 'stairwell'])]].forEach(([w, to], k) => { const a = d.appendChild(document.createElement('span')); a.textContent = w; a.style.cssText = 'pointer-events:auto;cursor:pointer;border-bottom:1px solid rgba(160,160,160,.35);padding:0 2px;transition:color .6s,text-shadow .6s';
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
      let b = ''; H.on(window, 'keydown', e => { if (e.key.length === 1) b = (b + e.key).slice(-4); if (b.endsWith('up')) H.go(''); if (b === 'down') H.go(H.fresh(['well', 'stairwell'])) });
    }
  });
}
