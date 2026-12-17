// Underneath: nothing on the page. It is written in the console. (On touch screens it bleeds through.)
{
  const POEM = ['you found the floor beneath the floor.', 'nothing here is drawn. it is only written.', 'the page above you is still running.', 'it does not know you left it.', 'every place you visited is a room in the same house.', 'the house is very large and very quiet.', 'some of the doors are only doors when no one is looking.', 'some of them are just you, waiting.', 'go back up when you are ready.', 'type  up  and press enter.', '(there is also down.)'];
  H.place('under', {
    title: '', color: '#000', noStill: true, out: 1200,
    enter() {
      const root = H.el('div', 'background:#000;display:flex;align-items:flex-end;justify-content:center;padding-bottom:28px;box-sizing:border-box;color:#1a1a1a;font:11px monospace;pointer-events:none');
      const lines = H.touch ? H.el('div', 'position:absolute;left:10%;right:10%;top:18%;color:#333;font:italic 14px Georgia;line-height:2.2;pointer-events:none', root) : null;
      try { console.clear() } catch (e) {}
      let i = 0;
      const next = () => {
        if (i >= POEM.length) return;
        const l = H.touch && POEM[i].startsWith('type') ? 'touch the dark to go back up.' : POEM[i];
        console.log('%c' + l, 'color:#999;font:italic 14px Georgia;padding:4px 0');
        if (lines) lines.appendChild(document.createElement('div')).textContent = l;
        i++;
      };
      H.every(2400, next);
      H.on(window, 'pointerdown', () => { if (i < POEM.length) next() });   // impatient? it reads faster
      H.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') next() });
      H.after(16000, () => { if (!H.touch) root.textContent = 'it is written underneath.' });
      if (H.touch) H.on(stage, 'pointerdown', () => { if (i >= POEM.length) H.after(50, () => H.go('')) });
      let b = ''; H.on(window, 'keydown', e => { if (e.key.length === 1) b = (b + e.key).slice(-4); if (b.endsWith('up')) H.go(''); if (b === 'down') H.go('well') });
    }
  });
}
