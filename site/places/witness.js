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
    const langs = [...new Set((nav.languages || [nav.language]).map(l => l.split('-')[0] === (nav.language || '').split('-')[0] ? null : l))].filter(Boolean); langs.unshift(nav.language || 'silence');
    // a language has a name, not a code: en-US is American English; en-IN is English, as it is spoken in India
    const tongue = l => { try { const n = new Intl.DisplayNames(['en'], { type: 'language' }).of(l); const m2 = n && n.match(/^(.*) \((.*)\)$/); return !n || n === l ? l : m2 ? `${m2[1]}, as it is spoken in ${m2[2].split(', ').pop()}` : n } catch (e) { return l } };
    f.push(`you think in ${tongue(langs[0])}${langs[1] ? `, and sometimes in ${langs.slice(1, 3).map(tongue).join(' and ')}` : ''}.`);
    if (nav.hardwareConcurrency) f.push(`the machine in front of you has ${nav.hardwareConcurrency} hearts, beating at once.`);
    if (nav.deviceMemory) f.push(`it can hold about ${nav.deviceMemory} gigabytes of anything. right now it is holding this.`);
    f.push(`you look at the world through a window ${screen.width.toLocaleString()} points of light wide and ${screen.height.toLocaleString()} tall.${devicePixelRatio > 1 ? ` each point of light is made of ${Math.round(devicePixelRatio * devicePixelRatio)} smaller ones.` : ''}`);
    try {
      const gl = document.createElement('canvas').getContext('webgl'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (r) f.push(`a thing called \u201c${r.replace(/ANGLE \(|\)$|, OpenGL.*|Direct3D.*|vs_.*$/g, '').split(',').slice(0, 2).join(',').trim()}\u201d is drawing these words for you.`);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (e) {}
    try { const b = await nav.getBattery?.(); if (b) f.push(`you have ${Math.round(b.level * 100)}% left. ${b.charging ? 'something is feeding you.' : 'you are not plugged in. it is running out.'}`) } catch (e) {}
    if (nav.connection?.downlink) f.push(`the world reaches you at about ${Math.round(nav.connection.downlink) || 1} million small yeses and nos a second.`);
    if (matchMedia('(prefers-color-scheme: dark)').matches) f.push('you prefer the dark. so do we.');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) f.push('you asked things to move less. we tried.');
    f.push(H.touch ? `you are touching this with your fingers. it can feel ${nav.maxTouchPoints} of them at once.` : 'you are holding a small arrow and pushing it through the dark.');
    if (history.length > 2) f.push(`you have walked through ${history.length} pages in this window to get here.`);
    f.push(document.referrer ? `you came here from ${new URL(document.referrer).hostname.replace(/^www\./, '')}. someone there left a door open.` : 'you came from nowhere. you typed us in, or someone told you.');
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
      const bg = H.shader(`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y+vec2(T*.002,0.);
  float neb=fbm(uv*1.8+fbm(uv*2.5+T*.01));
  vec2 b=mat2(.9,.44,-.44,.9)*uv;float band=exp(-pow(b.y+.12+.06*sin(b.x*1.7),2.)*9.),lane=fbm(b*vec2(2.4,6.)+4.);
  vec3 col=vec3(.012,.012,.022)+vec3(.06,.05,.1)*pow(neb,3.)*2.+vec3(.03,.04,.07)*pow(fbm(uv*3.+9.),4.)*2.;
  col+=vec3(.045,.045,.07)*band*(.3+neb)*(1.-.8*smoothstep(.42,.6,lane));   // a river of far stars, and the dust that crosses it
  for(int l=0;l<4;l++){float fl=float(l);vec2 g=(uv+(M-.5)*.004*(fl+1.))*(46.+fl*62.)+fl*11.;vec2 id=floor(g);float r=h2(id);
    float th=.972-fl*.012-band*.03*step(1.5,fl);
    if(r>th){vec2 o=vec2(h2(id+1.),h2(id+2.))-.5;float d=length(fract(g)-.5-o*.6),mag=(r-th)/(1.-th);mag*=mag;
      vec3 tc=mix(vec3(1.,.76,.56),vec3(.68,.8,1.),h2(id+5.));tc=mix(vec3(1.),tc,.7);
      col+=tc*(smoothstep(.07+.1*mag,.0,d)*(.2+.9*mag)+mag*.1*exp(-d*9.))*(.7+.3*sin(T*(.5+r*2.5)+r*40.))*(1.15-fl*.2);}}
  col*=1.-.4*dot(uv,uv);
  col+=(h2(gl_FragCoord.xy+fract(T*5.))-.5)*.012;
  gl_FragColor=vec4(col,1.);
}`, { scale: .6 });
      const cv = H.canvas2d(), x = cv.x, R = H.rng(H.hash('witness' + H.mem.first));
      const text = H.el('div', 'position:absolute;left:8vw;right:8vw;bottom:12vh;top:auto;font:italic 17px/1.9 Georgia;color:#cfd0dc;pointer-events:none;text-shadow:0 0 12px #000');
      const end = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:13px Georgia;letter-spacing:.2em;color:rgba(220,220,235,0);transition:color 3s');
      const stars = [];
      let facts = [], i = 0, typing = null, ch = 0, wait = 1.2, done = false;
      gather().then(f => { facts = f });
      const next = () => { if (typing && ch < typing.length) { ch = typing.length; return } wait = 0 };
      // every star is something it knows about you; touch one and it takes you where that knowledge lives
      const KIN = [[/asleep|early|late|evening|daytime|sun/, ['stillness', 'snow', 'aurora', 'bloom']], [/think in/, ['library', 'letters']], [/hearts|gigabytes|drawing these/, ['machine', 'spectrum']], [/window \d/, ['mirror', 'spectrum']],
        [/left\.|plugged|feeding/, ['machine', 'laundromat']], [/yeses|came here from|came from nowhere|walked through/, ['hotel', 'platform', 'radio']], [/dark/, ['orbit', 'aurora', 'wheels', 'eclipse']], [/fingers|arrow|hand has moved/, ['moths', 'human']],
        [/time here/, ['rooms', 'index']], [/rooms in this house/, ['index', 'rooms']], [/left .* things/, ['lost']], [/room in you/, ['attic', 'well']], [/minute/, ['waiting', 'drive']]];
      const near = (ex, ey) => stars.find(st => Math.hypot(st.x * innerWidth - ex, st.y * innerHeight - ey) < 24);
      let leaving = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'mousemove', e => { const st = near(e.clientX, e.clientY); stars.forEach(o => o.hov = o === st); stage.style.cursor = st ? 'pointer' : '' });
      H.on(stage, 'pointerdown', e => {
        const st = !leaving && near(e.clientX, e.clientY); if (!st) return next();
        if (!H.arm('star' + stars.indexOf(st))) {   // first touch: it says that one again, and the star stays lit; touch it again to go
          stars.forEach(o => o.lit = o === st); if (typing) line.textContent = typing;
          typing = st.fact; ch = 0; line = H.el('div', 'color:#fff', text); while (text.children.length > 5) text.firstChild.remove();
          if (s) H.blip(1175, 1.4, .02); return;
        }
        leaving = st; st.flare = 0;
        text.innerHTML = ''; const l = H.el('div', 'opacity:1', text); l.textContent = st.fact;
        if (s) [0, 7, 12].forEach((n, k) => H.blip(784 * Math.pow(2, n / 12), 1.8, .03, 'sine', H.bus, k * .12));
        H.after(1600, () => H.go(H.fresh((KIN.find(([re]) => re.test(st.fact)) || [0, ['orbit', 'orrery', 'sigil', 'aurora']])[1])));
      }); H.on(window, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') next() });
      end.innerHTML = '<span data-go="mirror" style="cursor:default;padding:12px 8px">look</span> \u00a0\u00b7\u00a0 <span data-go="kitchen" style="cursor:default;padding:12px 8px">go home</span>';
      end.onclick = e => { const d = e.target.dataset?.go; if (d && done) { e.target.style.color = '#fff'; e.target.style.textShadow = '0 0 14px rgba(190,205,255,.9)'; H.go(d) } };
      // the two ways out lean toward a hand, like the stars do
      end.onpointerover = e => { if (e.target.dataset?.go && done) { e.target.style.color = 'rgba(245,245,255,.95)'; e.target.style.textShadow = '0 0 10px rgba(170,190,255,.6)'; if (s) H.blip(1175, 1, .01) } };
      end.onpointerout = e => { if (e.target.dataset?.go) { e.target.style.color = ''; e.target.style.textShadow = '' } };
      let line = null;
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, fast = P.down ? 4 : 1;
        if (leaving) typing = null;
        if (!typing && !leaving) { wait -= dt * fast; if (wait <= 0 && i < facts.length) { typing = facts[i++]; ch = 0; line = document.createElement('div'); text.appendChild(line); while (text.children.length > 5) text.firstChild.remove(); [...text.children].forEach((c, k, a) => { c.style.opacity = .25 + .75 * (k + 1) / a.length }); stars.push({ x: .15 + R() * .7, y: .1 + R() * .5, b: 0, fact: typing }) } }
        if (typing) {
          ch += dt * 38 * fast; line.textContent = typing.slice(0, ch | 0);
          if (s && Math.random() < dt * 30) H.blip(1800 + Math.random() * 600, .02, .008, 'square');
          if (ch >= typing.length) { typing = null; wait = 2.2 }
        }
        if (!done && facts.length && i >= facts.length && !typing) { done = true; end.style.color = 'rgba(220,220,235,.7)'; end.querySelectorAll('span').forEach(o => { o.style.cursor = 'pointer'; o.style.transition = 'color .5s,text-shadow .5s' }); H.lose('known', 'everything your machine knew about you, read aloud once', 'witness') }
        bg?.draw({}); x.clearRect(0, 0, W, Hh);
        x.strokeStyle = 'rgba(190,200,240,.22)'; x.lineWidth = d; x.shadowColor = 'rgba(160,180,255,.8)'; x.shadowBlur = 6 * d; x.beginPath();
        stars.forEach((st, k) => { const f = k === stars.length - 1 && k ? st.b * st.b * (3 - 2 * st.b) : 1, pv = stars[k - 1]; k ? x.lineTo((pv.x + (st.x - pv.x) * f) * W, (pv.y + (st.y - pv.y) * f) * Hh) : x.moveTo(st.x * W, st.y * Hh) }); x.stroke(); x.shadowBlur = 0;   // the newest line reaches out to its star as the star comes on
        for (const st of stars) {
          st.b = Math.min(1, st.b + dt * .8);
          if (st.flare != null) st.flare += dt;
          const r = (1.2 + Math.sin(now * 2 + st.x * 30) * .4) * d * st.b * (st.hov ? 1.7 : 1) * (st.lit ? 1.8 : 1) * (1 + (st.flare || 0) * 4);
          const sx = st.x * W, sy = st.y * Hh, hg = x.createRadialGradient(sx, sy, 0, sx, sy, r * 14);
          hg.addColorStop(0, `rgba(235,240,255,${.9 * st.b})`); hg.addColorStop(.12, `rgba(190,205,255,${.35 * st.b})`); hg.addColorStop(1, 'rgba(120,140,255,0)');
          x.fillStyle = hg; x.beginPath(); x.arc(sx, sy, r * 14, 0, 7); x.fill();
          x.strokeStyle = `rgba(220,228,255,${.35 * st.b})`; x.lineWidth = .7 * d; x.beginPath(); x.moveTo(sx - r * 10, sy); x.lineTo(sx + r * 10, sy); x.moveTo(sx, sy - r * 10); x.lineTo(sx, sy + r * 10); x.stroke();
          if (st.lit || st.hov || st.flare != null) { const q = r * 4.2; x.strokeStyle = `rgba(220,228,255,${.22 * st.b})`; x.lineWidth = .5 * d; x.beginPath(); x.moveTo(sx - q, sy - q); x.lineTo(sx + q, sy + q); x.moveTo(sx - q, sy + q); x.lineTo(sx + q, sy - q); x.stroke() }   // a star you are looking at has more points
          x.fillStyle = `rgba(255,255,255,${st.b})`; x.beginPath(); x.arc(sx, sy, Math.max(.6 * d, r * .7), 0, 7); x.fill();
        }
      });
    },
    sound(ac, bus) {
      [[98, .02], [146.8, .012], [196.4, .008]].forEach(([f, v], i) => { const g = H.gain(v, bus); H.osc('sine', f, g); H.lfo(.03 + i * .017, v * .5, g.gain) });
      // the machine that knows you: its fan, its disk
      const fg = H.gain(.05, bus), ff = H.filter('bandpass', 500, .9, fg); H.noise(ff); H.lfo(.04, 90, ff.frequency);
      H.sometimes(6000, 18000, () => { let w = 0; for (let i = 0, n = 2 + Math.random() * 6; i < n; i++) { H.thud(3000 + Math.random() * 1200, .025, .04, H.bus, w); w += .04 + Math.random() * .1 } });
      // in the next room someone is typing. about you, probably
      const wall = H.filter('lowpass', 1300, .7, bus);
      H.sometimes(8000, 24000, () => { let w = 0; for (let i = 0, n = 6 + Math.random() * 18; i < n; i++) { H.thud(1700 + Math.random() * 900, .03, .1, wall, w); w += .09 + Math.random() * .16 + (Math.random() < .12 ? .5 : 0) } H.thud(900, .06, .12, wall, w + .2) });
      // a lens somewhere finds its focus
      H.sometimes(22000, 60000, () => { H.blip(3200, .04, .005, 'square'); H.thud(4000, .04, .04, H.bus, .09) });
      s = {};
    }
  });
}
