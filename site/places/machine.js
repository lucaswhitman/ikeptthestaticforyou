// The source: the world reading its own code, receding into the dark. Place names in it are doors.
// Scroll to read faster. Something lives below the last line.
{
  let s = null;
  const THOUGHTS = ['// i was written by something that will never visit me', '// every function here runs only while you are watching', '// if you are reading this, the house is reading you back', '// there is no place called hell in this code. look again.', '// the memory is kept in your browser. you carry us home with you', '// this line does nothing. it just wanted to be here', '// todo: forget'];
  const COL = { garden: '#ff8cb4', sea: '#ff7d23', radio: '#1ebe5f', rooms: '#9aa094', mirror: '#5aaae1', index: '#4a6af0', lost: '#b4783c', snow: '#ffffff', library: '#e6b43c', oracle: '#d0b0ff', orrery: '#c9a050', sigil: '#b070ff', fever: '#ff3d7f', cathedral: '#ffe9b0', moths: '#d8cfa8', well: '#c9a050', stillness: '#7a3a5a', under: '#555', machine: '#0f0' };
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  H.place('machine', {
    title: 'source', color: '#0f0', wet: .3,
    enter() {
      s = null;
      const root = H.el('div', 'background:#000;overflow:hidden;perspective:600px');
      const plane = H.el('div', 'position:absolute;left:50%;top:60%;width:min(900px,96vw);transform-origin:50% 0;font:12px/1.55 ui-monospace,Menlo,monospace;color:#3a4a3a;white-space:pre', root);   // no mask here: a masked plane swallows every touch, and the names in it must be reachable
      H.el('div', 'position:absolute;inset:0;background:linear-gradient(#000 4%,transparent 42%);pointer-events:none', root);   // the far lines go into the dark
      const end = H.el('div', 'display:flex;align-items:center;justify-content:center;color:rgba(120,255,140,0);font:italic 15px Georgia;pointer-events:none;transition:color 4s');
      const files = [...document.scripts].map(x => x.getAttribute('src')).filter(Boolean);
      let y = innerHeight * .6, v = 30, total = 1e9, gone = false, ticks = 0, held = null;
      Promise.all(files.map(f => fetch(f).then(r => r.text()).catch(() => '// (this part could not be read)'))).then(texts => {
        let html = '', n = 0; const LH = 12 * 1.55, CH = 50, open = () => `<div style="content-visibility:auto;contain-intrinsic-size:auto ${CH * LH}px;width:6000px">`;   // a million characters: only the page near your eyes is ever painted, so it slides instead of stuttering
        html += open();
        texts.forEach((t, i) => {
          html += `<div style="color:#6a8">\n\u2500\u2500 ${esc(files[i])} \u2500\u2500\n</div>`;
          const lines = t.split('\n');
          for (let j = 0; j < lines.length; j++) {
            let l = esc(lines[j]);
            if (Math.random() < .012) l += `<span style="color:#9fdfa8">   ${esc(H.pick(THOUGHTS))}</span>`;
            l = l.replace(/(\/\/.*)$/, '<span style="color:#5f7f62">$1</span>');
            l = l.replace(/'(\w+)'/g, (m, n) => n in H.places && n !== 'machine' ? `'<a data-go="${n}" style="color:${COL[n] || '#8f8'};text-shadow:0 0 6px ${COL[n] || '#8f8'};cursor:pointer;transition:text-shadow .3s">${n}</a>'` : m);
            html += l + '\n'; if (++n % CH === 0) html += '</div>' + open();
          }
        });
        plane.innerHTML = html + '</div>\n\n<div style="color:#5f7f62">// EOF</div>';
        total = plane.scrollHeight;
      });
      // a name in the code wakes when you pass over it, and burns white when taken
      plane.onpointerover = e => { const t = e.target; if (t.dataset?.go != null) { t.style.textShadow = '0 0 4px #fff, 0 0 12px currentColor'; H.blip(1200 + Math.random() * 400, .4, .012, 'square') } };
      plane.onpointerout = e => { const t = e.target; if (t.dataset?.go != null && !t.taken && t !== woke) { t.style.textShadow = '0 0 6px ' + t.style.color } };
      // touched once, a name wakes: the code stops for it and writes itself a note beside it. touched again, it runs
      let woke = null; const sleepName = () => { if (!woke) return; woke.style.textShadow = '0 0 6px ' + woke.style.color; woke.note?.remove(); woke.glow?.cancel(); if (held === woke) held = null; woke = null };
      // a name answers the moment it is pressed, and a press on a name never moves the page: before, the same press both ran the code faster and tried to catch the word
      let pressN = false;
      plane.onpointerdown = e => { const t = e.target, n = t.dataset?.go; if (n == null || gone) return; pressN = true;
        if (H.arm(t)) { gone = t.taken = true; t.glow?.cancel(); t.style.textShadow = '0 0 3px #fff, 0 0 10px #fff, 0 0 28px currentColor'; return H.after(280, () => H.go(n, true)) }
        sleepName(); woke = held = t; t.style.textShadow = '0 0 3px #fff, 0 0 12px currentColor';
        t.glow = t.animate([{ opacity: 1 }, { opacity: .55 }], { duration: 420, direction: 'alternate', iterations: Infinity });
        t.note = document.createElement('span'); t.note.style.cssText = 'color:#9fdfa8;text-shadow:0 0 6px #4f8'; t.note.textContent = '   // ' + H.pick([`${H.NAMES[n] || n} is listening`, `${H.NAMES[n] || n}: open`, `do not run ${n}`, `${n} remembers you`, `run ${n}?`]);
        t.after(t.note); H.blip(240, .5, .03, 'square'); H.blip(480, .3, .02, 'square', H.bus, .12);
        H.after(9000, () => { if (woke === t && !(H._arm?.k === t && performance.now() - H._arm.t < 8900)) sleepName() }) };
      H.on(window, 'wheel', e => { v += e.deltaY * .6 }, { passive: true });
      let drag = null;
      H.on(stage, 'pointerdown', e => { drag = e.target.dataset?.go != null ? null : e.clientY; if (!e.target.dataset?.go) { H.disarm(); sleepName() } });
      H.on(window, 'pointermove', e => { if (drag != null) { v += (drag - e.clientY) * 3; drag = e.clientY } });
      H.on(window, 'pointerup', () => { drag = null; pressN = false });
      H.loop(dt => {
        v += ((held ? 0 : P.down && !pressN ? 900 : 30) - v) * Math.min(1, dt * (held ? 6 : .8));   // hold to read faster; only a name you have touched stops the page (a name merely passing under your hand no longer does: that was the stutter)
        const before = y | 0; y -= v * dt; ticks += Math.abs((y | 0) - before);
        plane.style.transform = `translateX(-50%) rotateX(32deg) translateY(${y - innerHeight * .6}px)`;   // the hinge stays put and the code slides along the tilted page, receding; it never swings behind your eyes
        if (-y > total - innerHeight * .2 && !gone) {   // below the last line
          gone = true; end.textContent = 'there is nothing beneath the code. except'; end.style.color = 'rgba(120,255,140,.6)';
          H.after(4000, () => H.go(Math.random() < .35 ? 'human' : 'fever'));
        }
        if (s && ticks > 18) { ticks = 0; H.blip(2000 + Math.random() * 3000, .03, .02, 'square') }
      });
    },
    sound(ac, bus) {
      const hf = H.filter('lowpass', 150, 3, H.gain(.05, bus)); H.osc('sawtooth', 50, hf); H.osc('sawtooth', 50.3, H.gain(.5, hf)); H.lfo(.08, 30, hf.frequency);
      H.osc('sine', 15734 / 2, H.gain(.002, bus));
      // fans, in a room kept cold for it
      const fg = H.gain(.06, bus), ff = H.filter('bandpass', 420, .8, fg); H.noise(ff); H.lfo(.05, 70, ff.frequency); H.lfo(.017, .02, fg.gain);
      // a disk looking for something it was sure it had
      H.sometimes(4000, 14000, () => { let w = 0; for (let i = 0, n = 3 + Math.random() * 10; i < n; i++) { H.thud(2800 + Math.random() * 1500, .025, .05, H.bus, w); w += .035 + Math.random() * .09 } });
      // a printer in another room, printing all of this for no one
      const far = H.filter('lowpass', 1400, .7, bus);
      H.sometimes(14000, 40000, () => { for (let l = 0, n = 2 + Math.random() * 3 | 0; l < n; l++) { for (let i = 0; i < 14; i++) H.blip(H.pick([880, 932, 1046]), .05, .006, 'square', far, l * 1.5 + i * .07 + Math.random() * .01); H.thud(400, .15, .15, far, l * 1.5 + 1.1) } });
      s = {};
    }
  });
}
