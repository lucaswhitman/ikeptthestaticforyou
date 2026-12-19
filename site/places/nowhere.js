// Nowhere: every unknown address is a place, grown from the letters of its name. Doors lead deeper.
{
  let s = null, seed = 0;
  const REAL = ['garden', 'sea', 'radio', 'rooms', 'snow', 'index', 'lost', 'kitchen', 'attic', 'pool', 'waiting', 'drive', 'laundromat', 'platform', 'stairwell', 'hotel', 'foodcourt', 'fort', 'elevator', 'showroom', 'cinema', 'payphone', 'ballroom', 'raincheck', 'stranger', 'dusk'];
  const DEEP = ['library', 'oracle', 'orrery', 'sigil', 'machine', 'fever', 'cathedral', 'moths', 'orbit', 'letters', 'witness', 'spectrum', 'aurora', 'human', 'jisei', 'starlings', 'aquarium', 'wheat', 'dollhouse', 'lighthouse'];
  const ERR = ['This page isn\u2019t here', 'Nothing lives at this address', 'The connection was reset', 'This address is no longer in use'];
  const FRAGS = ['the {a} remembers the {b}', '{a}, then {b}, then nothing', 'no one has opened the {a} in years', 'there was a {a} here once', '{a} {a} {a}', 'all the {a} went somewhere', 'i kept the {a} for you', 'it smells like {a} here', 'the {a} is still warm'];
  const FRAG = `
uniform float MODE,SC,SP,WP,DEP;uniform vec3 CA,CB,Q0,Q1,Q2;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
vec3 pal(float t){return .5+.5*cos(6.283*(CA*t+CB));}
float lure(vec3 q,vec2 uv){return q.z*exp(-length((uv-q.xy)*vec2(R.x/R.y,1.))*10.);}
void main(){
  vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y*SC;float t=T*SP;
  float lu=lure(Q0,uv)+lure(Q1,uv)+lure(Q2,uv);
  float gt=floor(T*.4),gp=fract(T*.4);
  float seam=step(.7,h21(vec2(gt,9.)))*exp(-pow((uv.y-h21(vec2(gt,3.)))*46.,2.))*sin(gp*3.1416);
  p.x+=seam*.07*SC;
  p+=(vec2(fbm(p+t),fbm(p-t+4.))-.5)*WP*3.*(1.+lu*4.);
  float v;
  if(MODE<.5)v=fbm(p*1.5+fbm(p+t));
  else if(MODE<1.5)v=.5+.5*sin(length(p)*8.-T*SP*20.+fbm(p)*4.);
  else if(MODE<2.5){vec2 i=floor(p*2.),f=fract(p*2.);float m=1.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 c=o+.5+.4*sin(t*3.+6.283*vec2(h21(i+o),h21(i+o+7.)));m=min(m,length(f-c));}
    v=m;}
  else if(MODE<3.5){float w=fbm(p*.9+t)*5.;v=.5+.5*sin(p.x*4.+p.y*1.5+w);v=pow(v,3.)*.9+.1*fbm(p*3.);}
  else if(MODE<4.5){float cy=(fbm(vec2(p.x*.5,t*.5))-.5)*2.;v=exp(-abs(p.y-cy)*2.5)*(.4+.8*fbm(vec2(p.x*5.,p.y*.4+t)));v=pow(v,.8);}
  else{float hz=uv.y-.42+(fbm(vec2(p.x*.4,t))-.5)*.08;v=smoothstep(.5,-.3,hz)*.6+.5*exp(-length((uv-vec2(.5+.2*sin(t*.3),.43))*vec2(R.x/R.y,4.))*4.)+.15*fbm(p*2.+t);}
  float k=smoothstep(0.,1.,v);
  vec3 c=pal(v*.8+t*.1);
  c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1),0.);c=mix(c,c*c,.45)*(.2+.9*k);
  vec3 sh=(vec3(.016,.02,.044)+.12*pal(v*.8+t*.1+.45))*(.6+1.2*v);
  c=mix(sh,c,smoothstep(0.,.55,k));
  c+=pal(v+.5)*.2*smoothstep(.62,1.,v)*k;
  c+=seam*.05;
  c=mix(c,c*c,clamp(DEP/8.,0.,1.));
  c+=lu*.5;
  c*=1.-.55*pow(length(uv-.5)*1.2,2.);
  c+=(h21(gl_FragCoord.xy+fract(T*7.))-.5)*.035;
  gl_FragColor=vec4(c,1.);
}`;
  H.place('nowhere', {
    title: '', wet: .7,
    fav() { },
    enter(args, path) {
      s = null; seed = H.hash(path);
      const r = H.rng(seed), segs = path.split('/').filter(Boolean), depth = segs.length;
      const name = (segs[segs.length - 1] || 'nowhere').replace(/-/g, ' ');
      document.title = name; H.favDot(`hsl(${r() * 360 | 0},60%,50%)`);
      const PH = [[0, .1, .2], [.3, .2, .2], [.0, .15, .25], [.8, .9, .3], [.5, .2, .25], [.66, .33, .0], [.1, .05, .0], [.6, .55, .7]];
      const ph = H.pick(PH, r), f0 = .5 + r() * .5;
      const p = { mode: r() * 6 | 0, a: [f0, f0 * (.9 + r() * .2), f0 * (.85 + r() * .3)], b: ph.map(v => v + (r() - .5) * .08), sc: 1 + r() * 1.8, sp: .04 + r() * .2, wp: r() * .8 };
      const g = H.shader(FRAG, { scale: .6 });
      const doors = [], n = 2 + (r() * 2 | 0), home = .2 + depth * .15;   // the deeper you wander, the more doors lead back into the house
      for (let i = 0; i < n; i++) {
        const dx = .08 + r() * .84, dy = .1 + r() * .8, q = r();
        const out = i === 0;   // every nowhere has one way out: it glows steadily while the others flicker
        const to = depth >= 5 ? (r() < .5 ? 'under' : 'well') : out ? H.fresh(REAL.concat(DEEP), r) : q < home * .55 ? H.fresh(DEEP, r) : q < home ? H.fresh(REAL, r) : q < .3 && depth > 1 ? segs.slice(0, -1).join('/') + '/' + H.word(r) : path + '/' + H.word(r);
        const d = { x: dx, y: dy, h: 0, on: false, out, k: 'door' + i }; doors.push(d);
        // touched once it opens a crack and stays lit; touched again it flares and takes you
        H.door(dx - .04, dy - .05, .08, .1, null, { hover: v => { d.on = v }, go: () => { if (H.arm(d.k)) { d.on = true; d.h = 2.2; H.go(to) } else { d.ajar = 1; H.thud(160 + r() * 120, .9, .25); H.blip(90, 3, .03) } }, tone: 200 + r() * 600, cursor: 'pointer' });
      }
      while (doors.length < 3) doors.push({ x: -9, y: -9, h: 0, pad: 1 });
      if (r() < .55) {
        const f = H.pick(FRAGS, r).replace(/\{a\}/g, H.word(r)).replace(/\{b\}/g, H.word(r));
        H.el('div', `position:absolute;left:0;right:0;top:${20 + r() * 60}%;text-align:center;font:italic 15px Georgia;color:rgba(255,255,255,.35);mix-blend-mode:difference;pointer-events:none`).textContent = f;
      }
      H.el('div', 'position:absolute;left:12px;bottom:10px;inset:auto auto 10px 12px;font:10px monospace;color:rgba(255,255,255,.18);pointer-events:none').textContent = '/' + path;
      if (depth <= 2 && r() < .7) {   // it pretends to be an error first
        const e = H.el('div', 'background:#202124;color:#bdc1c6;font:15px system-ui,sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 12vw;box-sizing:border-box;z-index:6;transition:opacity 3s');
        e.innerHTML = `<div style="font-size:22px;color:#e8eaed;margin-bottom:14px">${H.pick(ERR, r)}</div><div><b></b> could not be found.</div><div style="font:12px monospace;margin-top:22px;color:#9aa0a6">ERR_${segs.join('_').toUpperCase().replace(/[^A-Z0-9_]/g, '_')}</div>`;
        e.querySelector('b').textContent = name;
        H.after(2600 + r() * 1500, () => {
          [...e.querySelectorAll('div')].forEach(el => { el.style.transition = 'transform 4s, filter 4s'; el.style.transform = `translate(${(r() - .5) * 200}px,${200 + r() * 300}px) rotate(${(r() - .5) * 40}deg)`; el.style.filter = 'blur(6px)' });
          e.style.opacity = 0; e.style.pointerEvents = 'none';
        });
      }
      // touch the empty air and a word is left there, drifting up; it closes any door you had opened
      H.on(stage, 'click', e => { H.disarm(); const w = H.el('div', `left:${e.clientX}px;top:${e.clientY}px;right:auto;bottom:auto;transform:translate(-50%,-50%);font:italic 14px Georgia;color:#fff;mix-blend-mode:difference;pointer-events:none;transition:transform 7s ease-out,opacity 7s,filter 7s;white-space:nowrap`);
        w.textContent = Math.random() < .15 ? name : Math.random() < .1 ? 'you' : H.word(); H.blip(300 + Math.random() * 900, 2, .015);
        requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transform = `translate(-50%,-${120 + Math.random() * 160}px)`; w.style.opacity = 0; w.style.filter = 'blur(4px)' })); H.after(7200, () => w.remove()) });
      const ajar = d => d.ajar && H._arm?.k === d.k && performance.now() - H._arm.t < 9000;
      H.loop(dt => {
        for (const d of doors) {   // doors breathe faintly, and stir as you draw near
          const near = Math.max(0, 1 - Math.hypot(P.nx - d.x, (P.ny - d.y) * innerHeight / innerWidth) / .25);
          if (d.ajar && !ajar(d)) d.ajar = 0
          const want = d.ajar ? 1.5 + .3 * Math.sin(performance.now() / 300) : d.on ? 1 : Math.max(near * .6, d.out ? .32 : .1 + .1 * Math.sin(performance.now() / 700 + d.x * 9) * (Math.random() < .1 ? 0 : 1));
          d.h += (want - d.h) * Math.min(1, dt * 3);
        }
        const Q = i => [doors[i].x, 1 - doors[i].y, doors[i].h];
        g?.draw({ MODE: p.mode, CA: p.a, CB: p.b, SC: p.sc, SP: p.sp, WP: p.wp, DEP: depth, Q0: Q(0), Q1: Q(1), Q2: Q(2) });
        if (s) s.f.frequency.setTargetAtTime(300 + doors.reduce((a, d) => a + d.h, 0) * 1500, H.ac.currentTime, .2);
      });
    },
    sound(ac, bus) {
      const r = H.rng(seed ^ 0x5bd1e995), base = 35 + r() * 70, types = ['sine', 'triangle', 'sawtooth', 'square'];
      const f = H.filter('lowpass', 400, 2 + r() * 8, H.gain(.06, bus));
      H.osc(H.pick(types, r), base, f); H.osc(H.pick(types, r), base * (1.498 + r() * .01), H.gain(.6, f)); H.osc('sine', base * 2.01, H.gain(.5, f));
      H.osc('sine', .05 + r() * .3, H.gain(150, f.frequency));
      // every address has its own weather, grown from its name
      const wfq = 200 + r() * 900, wq = .8 + r() * 3, wv = .005 / (.577 * Math.sqrt(wfq / wq / 24000));
      const wg = H.gain(wv, bus), wf = H.filter('bandpass', wfq, wq, wg); H.noise(wf); H.lfo(.03 + r() * .08, wfq * .35, wf.frequency); H.lfo(.05 + r() * .1, wv * .6, wg.gain);
      // and one thing that lives there, always the same thing at the same address
      const far = H.filter('lowpass', 700 + r() * 900, .7, bus), note = base * 4 * Math.pow(2, (r() * 12 | 0) / 12), tick = 900 + r() * 400; let k = 0;
      [
        () => H.every(tick, () => H.thud((k = !k) ? 2100 : 1650, .03, .04)),   // a clock in a room no one is in
        () => H.sometimes(5000, 16000, () => H.blip(note * 4 * (1 + Math.random() * .2), .08, .014)),   // a drip
        () => H.sometimes(14000, 40000, () => { H.tone(note * .5, .008, 1.5, 4, 'sawtooth', far); H.tone(note * .595, .007, 1.5, 4, 'sawtooth', far); H.hush(160, 1, .2, 4, 8, far) }),   // a train that does not stop here
        () => H.sometimes(9000, 20000, () => { H.hush(520, 1.4, .1, 1.5, 1.6, far); H.hush(380, 1.2, .08, 1.2, 2.6, far, 2.6) }),   // breathing
        () => H.sometimes(12000, 34000, () => [0, 2, -3].forEach((n, i) => H.tone(note * Math.pow(2, n / 12), .008, .3, 1.8, 'sine', far, i * 1.1)))   // someone humming three notes of something
      ][r() * 5 | 0]();
      s = { f };
    }
  });
}
