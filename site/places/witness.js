// The witness: it tells you what your own machine already knows about you. Nothing here leaves your browser.
// Each thing it knows becomes a star; together they draw a figure. Click or hold to hear it faster.
{
  let s = null;
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  async function gather() {
    const m = H.mem, f = [], nav = navigator;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '', city = tz.split('/').pop().replace(/_/g, ' ');
    const now = new Date(), hr = now.getHours();
    f.push(`it is ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} where you are${city ? ', near ' + city : ''}.`);
    f.push(hr < 5 ? 'you should be asleep.' : hr < 9 ? 'it is early. the light is still thin where you are.' : hr < 17 ? 'it is daytime. you chose to come here instead of the sun.' : hr < 21 ? 'the evening is coming on where you are.' : 'it is late. everyone else has gone to bed.');
    const langs = nav.languages || [nav.language];
    f.push(`you think in ${langs[0]}${langs[1] ? `, and sometimes in ${langs.slice(1, 3).join(' and ')}` : ''}.`);
    if (nav.hardwareConcurrency) f.push(`the machine in front of you has ${nav.hardwareConcurrency} hearts, beating at once.`);
    if (nav.deviceMemory) f.push(`it can hold about ${nav.deviceMemory} gigabytes of anything. right now it is holding this.`);
    f.push(`you look at the world through a window ${screen.width} wide and ${screen.height} tall.${devicePixelRatio > 1 ? ` each point of light is made of ${Math.round(devicePixelRatio * devicePixelRatio)} smaller ones.` : ''}`);
    try {
      const gl = document.createElement('canvas').getContext('webgl'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (r) f.push(`a thing called \u201c${r.replace(/ANGLE \(|\)$|, OpenGL.*|Direct3D.*|vs_.*$/g, '').split(',').slice(0, 2).join(',').trim()}\u201d is drawing these words for you.`);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (e) {}
    try { const b = await nav.getBattery?.(); if (b) f.push(`you have ${Math.round(b.level * 100)}% left. ${b.charging ? 'something is feeding you.' : 'you are not plugged in. it is running out.'}`) } catch (e) {}
    if (nav.connection?.downlink) f.push(`the world reaches you at about ${nav.connection.downlink} megabits a second.`);
    if (matchMedia('(prefers-color-scheme: dark)').matches) f.push('you prefer the dark. so do we.');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) f.push('you asked things to move less. we tried.');
    f.push(H.touch ? `you are touching this with your fingers. it can feel ${nav.maxTouchPoints} of them at once.` : 'you are holding a small arrow and pushing it through the dark.');
    if (history.length > 2) f.push(`you have walked through ${history.length} pages in this window to get here.`);
    f.push(document.referrer ? `you came here from ${new URL(document.referrer).hostname}.` : 'you came from nowhere. you typed us in, or someone told you.');
    const meters = M.travel / 96 * .0254;
    if (meters > 1) f.push(`your hand has moved ${meters.toFixed(meters < 10 ? 1 : 0)} meters across the glass since you first came. you have touched it ${M.touches.toLocaleString()} times.`);
    f.push(`this is your ${ord(m.visits)} time here. the first was ${new Date(m.first).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}, at ${new Date(m.first).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`);
    const seen = Object.entries(m.seen).filter(([k]) => k in H.NAMES).sort((a, b) => b[1] - a[1]);
    if (seen.length > 2) f.push(`you have been in ${seen.length} of the rooms in this house. you keep returning to ${H.NAMES[seen[0][0]]}.`);
    if (m.lost.length) f.push(`you have left ${m.lost.length} things behind. we kept them.`);
    try { const e = await nav.storage?.estimate?.(); if (e?.quota) f.push(`there is room in you for ${Math.round(e.quota / 1e9)} more gigabytes of memory.`) } catch (e) {}
    f.push(`you have been here ${Math.max(1, Math.round(performance.now() / 60000))} minute${performance.now() < 90000 ? '' : 's'} this time.`);
    f.push('none of this left your machine.', 'it was always here, written in you.', 'we only read it back, the way a mirror would.');
    return f;
  }
  H.place('witness', {
    title: 'the witness', color: '#e8e8f0', wet: .5,
    enter() {
      s = null;
      const cv = H.canvas2d(), x = cv.x, R = H.rng(H.hash('witness' + H.mem.first));
      const text = H.el('div', 'position:absolute;left:8vw;right:8vw;bottom:12vh;top:auto;font:italic 17px/1.9 Georgia;color:#cfd0dc;pointer-events:none;text-shadow:0 0 12px #000');
      const end = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:13px Georgia;letter-spacing:.2em;color:rgba(220,220,235,0);transition:color 3s');
      const stars = [];
      let facts = [], i = 0, typing = null, ch = 0, wait = 1.2, done = false;
      gather().then(f => { facts = f });
      const next = () => { if (typing && ch < typing.length) { ch = typing.length; return } wait = 0 };
      H.on(stage, 'pointerdown', next); H.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') next() });
      end.innerHTML = '<span data-go="mirror" style="cursor:default">look</span> \u00a0\u00b7\u00a0 <span data-go="kitchen" style="cursor:default">go home</span>';
      end.onclick = e => { const d = e.target.dataset?.go; if (d && done) H.go(d) };
      let line = null;
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, fast = P.down ? 4 : 1;
        if (!typing) { wait -= dt * fast; if (wait <= 0 && i < facts.length) { typing = facts[i++]; ch = 0; line = document.createElement('div'); text.appendChild(line); while (text.children.length > 5) text.firstChild.remove(); [...text.children].forEach((c, k, a) => { c.style.opacity = .25 + .75 * (k + 1) / a.length }); stars.push({ x: .15 + R() * .7, y: .1 + R() * .5, b: 0 }) } }
        if (typing) {
          ch += dt * 38 * fast; line.textContent = typing.slice(0, ch | 0);
          if (s && Math.random() < dt * 30) H.blip(1800 + Math.random() * 600, .02, .008, 'square');
          if (ch >= typing.length) { typing = null; wait = 2.2 }
        }
        if (!done && facts.length && i >= facts.length && !typing) { done = true; end.style.color = 'rgba(220,220,235,.7)'; H.lose('known', 'everything your machine knew about you, read aloud once', 'witness') }
        x.fillStyle = 'rgba(5,5,10,.35)'; x.fillRect(0, 0, W, Hh);
        x.strokeStyle = 'rgba(200,200,230,.12)'; x.lineWidth = d; x.beginPath();
        stars.forEach((st, k) => { k ? x.lineTo(st.x * W, st.y * Hh) : x.moveTo(st.x * W, st.y * Hh) }); x.stroke();
        for (const st of stars) {
          st.b = Math.min(1, st.b + dt * .8);
          const r = (1.2 + Math.sin(now * 2 + st.x * 30) * .4) * d * st.b;
          x.fillStyle = `rgba(235,235,255,${.8 * st.b})`; x.beginPath(); x.arc(st.x * W, st.y * Hh, r * 1.5, 0, 7); x.fill();
        }
      });
    },
    sound(ac, bus) {
      H.osc('sine', 98, H.gain(.02, bus)); H.osc('sine', 146.8, H.gain(.012, bus)); H.osc('sine', 196.4, H.gain(.008, bus));
      s = {};
    }
  });
}
