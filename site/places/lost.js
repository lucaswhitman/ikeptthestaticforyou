// Lost and found: everything you left behind, slowly fading.
{
  let s = null;
  H.place('lost', {
    title: 'lost and found', color: '#b08a5a', wet: .6,
    enter() {
      s = null;
      const m = H.mem, R = H.rng(H.hash('lost' + m.first));
      const root = H.el('div', 'background:radial-gradient(ellipse at 50% 40%,#3a2c1e,#120c07 75%);overflow:hidden;font:italic 15px Georgia,serif;color:#e2cba6');
      const foot = H.el('div', 'position:absolute;left:0;right:0;bottom:18px;text-align:center;font-size:12px;color:rgba(226,203,166,.45);pointer-events:none', root);
      const items = m.lost.slice(-40).map(i => ({ ...i }));
      for (const [k, v] of Object.entries(m.seen)) if (k !== 'lost') items.push({ k: 'trace', t: `${H.NAMES[k] || k}, ${v} time${v > 1 ? 's' : ''}`, f: k, at: m.last });
      items.push({ k: 'trace', t: 'the first time you came', f: '', at: m.first });
      items.push({ k: 'door', t: 'a door in the floor', f: 'under', at: m.first, faint: 1 });
      for (const it of items) {
        const days = (Date.now() - it.at) / 864e5, op = it.faint ? .12 : .25 + .75 * Math.exp(-days / 7);
        const x = 6 + R() * 78, y = 8 + R() * 80, r = (R() - .5) * 16;
        const e = H.el('span', `position:absolute;left:${x}%;top:${y}%;max-width:30ch;opacity:${op};--r:${r}deg;transform:rotate(${r}deg);animation:drift ${8 + R() * 10}s ease-in-out ${-R() * 10}s infinite;transition:opacity .6s,color .6s,text-shadow .6s;cursor:${it.f != null && it.f in H.places && it.f !== 'lost' ? 'pointer' : 'default'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:4px`, root);
        e.textContent = it.k === 'trace' || it.k === 'door' ? it.t : `${it.k}: ${it.t}`;
        e.onpointerenter = () => { e.style.opacity = 1; e.style.color = '#fff3dc'; e.style.textShadow = '0 0 14px rgba(255,210,150,.5)'; foot.textContent = `found ${H.ago(it.at)}${it.f != null && H.NAMES[it.f] ? ' \u00b7 ' + H.NAMES[it.f] : ''}`; H.blip(660 * Math.pow(2, H.pick([0, 3, 5, 7, 10]) / 12), 2, .03) };
        e.onpointerleave = () => { e.style.opacity = op; e.style.color = ''; e.style.textShadow = ''; foot.textContent = '' };
        e.onclick = () => { if (it.f != null && it.f in H.places && it.f !== 'lost' && !root.dataset.gone) { root.dataset.gone = 1; e.onpointerleave = null; e.style.textShadow = '0 0 24px #ffd9a0,0 0 4px #fff'; e.style.transform = `rotate(0deg) scale(1.15)`; e.style.animation = 'none'; H.after(450, () => H.go(it.f)) } };   // what you pick up glows once in your hand
      }
      for (const [k, pos] of Object.entries(m.lastPos)) {   // where your cursor was when you left each place
        const dot = H.el('div', `position:absolute;left:${pos[0] * 100}%;top:${pos[1] * 100}%;width:5px;height:5px;border-radius:50%;background:rgba(255,220,170,.35);box-shadow:0 0 8px rgba(255,200,140,.5)`, root);
        dot.onpointerenter = () => { foot.textContent = `you were here when you left ${H.NAMES[k] || k}, ${H.ago(pos[2] || m.last)}` };
        dot.onpointerleave = () => { foot.textContent = '' };
      }
      if (!m.lost.length) foot.textContent = 'nothing has been lost yet. give it time.';
    },
    sound(ac, bus) {
      const crackle = H.gain(.03, bus); H.noise(H.filter('highpass', 3000, 2, crackle));
      H.osc('sine', .5, H.gain(.025, crackle.gain));
      const box = H.gain(.6, bus);
      let i = 0; const NOTES = [0, 7, 12, 15, 14, 12, 7, 10, 3];
      H.every(1100, () => { if (Math.random() < .8) H.blip(523.3 * Math.pow(2, NOTES[i++ % NOTES.length] / 12), 2.2, .05, 'sine', box) });
      s = { box };
    }
  });
}
