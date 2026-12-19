// The well: a fall into a pattern that never ends — until the machine can no longer see.
// Fall: scroll / drag down / hold. The sound is a tone that descends forever.
{
  let s = null;
  const FRAG = `
uniform float DEPTH,SPIN;
float hs(float n){return fract(sin(n*91.3458)*47453.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(hs(n),hs(n+1.),f.x),mix(hs(n+57.),hs(n+58.),f.x),f.y);}
// what it is made of: dark water, moss, lichen, bone, and something the colour of the inside of a mouth
vec3 grad(float t){t=fract(t);
  vec3 c=mix(vec3(.025,.04,.09),vec3(.05,.24,.23),smoothstep(0.,.2,t));
  c=mix(c,vec3(.5,.62,.46),smoothstep(.2,.4,t));
  c=mix(c,vec3(.95,.88,.76),smoothstep(.4,.55,t));
  c=mix(c,vec3(.58,.2,.25),smoothstep(.55,.78,t));
  return mix(c,vec3(.025,.04,.09),smoothstep(.78,1.,t));}
void main(){
  vec2 u0=(gl_FragCoord.xy-.5*R)/R.y,uv=u0*(1.+.012*sin(T*.5));   // it breathes
  float a=SPIN;uv*=mat2(cos(a),-sin(a),sin(a),cos(a));
  float sc=3.*exp(-DEPTH);
  vec2 c=vec2(-.743643887037151,.131825904205330)+uv*sc;
  vec2 z=vec2(0.),dz=vec2(0.);float it=0.,mx=120.+DEPTH*28.,tr=1e9,tl=1e9,m=0.;
  for(int i=0;i<520;i++){
    if(float(i)>mx)break;
    dz=2.*vec2(z.x*dz.x-z.y*dz.y,z.x*dz.y+z.y*dz.x)+vec2(1.,0.);
    z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
    m=dot(z,z);tr=min(tr,m);tl=min(tl,abs(z.x+z.y*.6));
    if(m>256.)break;
    it+=1.;
  }
  vec3 col;
  if(it<mx){
    float sm=it-log2(log2(m))+4.,dd=max(dot(dz,dz),1e-20);
    float de=.5*sqrt(m/dd)*log(m)/sc;                       // how far this point is from the body of the thing, in screens
    vec2 nn=normalize(vec2(z.x*dz.x+z.y*dz.y,z.y*dz.x-z.x*dz.y)+1e-9);
    float lg=.5+.5*dot(nn,vec2(-.6,.8));                    // lit from above, from where you came in
    col=grad(sm*.021+DEPTH*.075-T*.012)*(.22+1.05*lg*lg)*(.86+.14*sin(sm*.55));
    col*=mix(.3,1.,exp(-de*3.2));                          // the open dark between its limbs
    col+=vec3(.95,.7,.5)*exp(-tl*34.)*.13*exp(-de*6.);      // veins
    float pulse=.6+.4*sin(T*.9-sm*.16);                     // a slow pulse, travelling outward along it
    col+=mix(vec3(.5,1.,.82),vec3(1.,.82,.7),smoothstep(4.,9.,DEPTH))*exp(-de*46.)*.42*pulse;
    col=mix(vec3(.4,.6,.52)*(.5+.3*pulse),col,smoothstep(0.,1.6/R.y,de));   // where it is finer than the eye, only its glow
  }else{float w=pow(tr,.22);col=vec3(.01,.035,.045)+vec3(.02,.2,.19)*w*w*(.55+.45*sin(log(tr+1e-6)*2.6-T*.6))+vec3(.5,.8,.7)*.06*smoothstep(.9,1.,sin(log(tr+1e-6)*7.8-T*.9))*w;}   // inside it: still water
  // the mouth of the well, for a moment, before it is too far above to see
  float rr=length(u0),rim=.43*exp(DEPTH*1.7);
  if(DEPTH<2.6){
    col*=1.-.75*smoothstep(rim*.45,rim,rr);
    vec2 pc=vec2(atan(u0.y,u0.x)/6.2832*17.,log(rr/rim)*4.2);float row=floor(pc.y);pc.x+=row*.5+hs(row)*.3;
    vec2 f=fract(pc);float id=hs(floor(pc.x)+row*17.3);
    float mo=smoothstep(0.,.07,min(min(f.x,1.-f.x)*.45,min(f.y,1.-f.y)));
    vec3 stn=mix(vec3(.2,.21,.21),vec3(.38,.37,.33),id)*(.35+.65*mo)*(.8+.4*vn(u0*90.));
    stn=mix(stn,vec3(.13,.24,.1)*(.6+.8*vn(u0*40.)),smoothstep(.5,.8,vn(u0*7.+3.))*.75*(1.-.5*mo));
    stn*=.35+.9*smoothstep(0.,.9,log(rr/rim))+.5*smoothstep(.06,0.,log(rr/rim));
    col=mix(col,stn,smoothstep(rim*.985,rim*1.015,rr));
  }
  col*=1.-.55*length(u0);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+T)*43758.)-.5)*.035;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.92)),1.);
}
`;
  const SAY = [[1.5, 'deeper'], [3.5, 'the pattern was here before you'], [5.5, 'every edge contains the whole'], [7.5, 'it does not end. it only repeats'], [9.5, 'this is as far as the machine can see'], [11.6, 'beyond this, only you'], [13.2, '']];
  H.place('well', {
    title: 'the well', color: '#7fb0a0', wet: .8, out: 2200,
    enter() {
      s = null;
      const st = { d: 0, v: .04, gone: false, said: 0, ph: 0 };
      const g = H.shader(FRAG, { scale: .6 }); H.dbg = st;
      const txt = H.el('div', 'display:flex;align-items:center;justify-content:center;color:rgba(225,236,216,0);font:italic 20px Georgia;letter-spacing:.06em;line-height:1.5;pointer-events:none;transition:color 1.6s;text-shadow:0 0 34px #000,0 0 34px #000,0 0 18px #000,0 0 8px #000,0 0 3px #000,0 1px 1px #000;padding:0 12%;box-sizing:border-box;text-align:center');
      let drag = null;
      H.on(window, 'wheel', e => { st.v += Math.max(0, e.deltaY) * .0015 }, { passive: true });
      let moved = 0, t0 = 0;
      H.on(stage, 'pointerdown', e => { drag = e.clientY; moved = 0; t0 = performance.now() });
      H.on(window, 'pointermove', e => { if (drag != null) { moved += Math.abs(e.clientY - drag); st.v += Math.max(0, e.clientY - drag) * .005; drag = e.clientY } });
      H.on(window, 'pointerup', e => { if (drag != null && moved < 8 && performance.now() - t0 < 350) pebble(e.clientX, e.clientY); drag = null });
      // a quick touch drops a pebble. it spirals in toward the middle, and you listen for it to land. sometimes it doesn't
      const pebble = (px, py) => {
        const p = H.el('div', `left:${px - 3}px;top:${py - 3}px;right:auto;bottom:auto;width:6px;height:6px;border-radius:50%;background:#eef4e2;box-shadow:0 0 9px #bfe6d4;pointer-events:none;transition:transform 2.6s cubic-bezier(.3,0,.9,.6),opacity 2.6s ease-in`);
        requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = `translate(${innerWidth / 2 - px}px,${innerHeight / 2 - py}px) rotate(400deg) scale(.1)`; p.style.opacity = 0 }));
        [0, .5, 1, 1.5, 2].forEach((w, i) => H.blip(900 * Math.pow(.7, i), .25, .02, 'sine', H.bus, w));
        const ok = Math.random() < .8; H.after(ok ? 3500 + Math.random() * 3000 : 6000, () => { if (ok) { H.thud(400, .5, .12); H.blip(1600, .8, .01); H.blip(1210, 1.4, .006, 'sine', H.verb, .12) } else H.whisper('it has not landed yet', 3500) });
        H.after(2700, () => p.remove());
      };
      H.loop((dt, now) => {
        st.v = Math.min(1.5, st.v * Math.pow(.6, dt) + (P.down ? .8 : 0) * dt + .06 * dt);   // drifts down by itself in about two minutes; hold to plunge
        st.d += st.v * dt; st.ph += st.v * dt * .6;
        while (st.said < SAY.length && st.d > SAY[st.said][0]) {
          const t = SAY[st.said++][1];
          if (!t) { if (!st.gone) { st.gone = true; H.mem.bottomed = (H.mem.bottomed || 0) + 1; H.lose('bottom', 'you reached the bottom of the well', 'well'); H.go(H.fresh(['', 'under', 'sea', 'stairwell', 'trench', 'nowhere/the-bottom-of-the-well'])) } }
          else { txt.textContent = t; txt.style.color = 'rgba(244,248,236,1)'; H.after(3200 + t.length * 70, () => { if (txt.textContent === t) txt.style.color = 'rgba(225,236,216,0)' }) }
        }
        g?.draw({ DEPTH: st.d, SPIN: now * .03 + st.d * .2 });
        if (s) {   // the endless falling tone
          const t = H.ac.currentTime;
          s.vs.forEach((v, i) => {
            const pos = ((i - st.ph) % 8 + 8) % 8, f = 30 * Math.pow(2, pos);
            v.o.frequency.setTargetAtTime(f, t, .05);
            v.g.gain.setTargetAtTime(.05 * Math.pow(Math.sin(Math.PI * pos / 8), 2), t, .05);
          });
          s.d = st.d; s.rim.gain.setTargetAtTime(.05 * Math.exp(-st.d * 1.2), t, .3);
        }
      });
    },
    sound(ac, bus) {
      const out = H.filter('lowpass', 2500, .5, bus);
      s = { vs: [...Array(8)].map(() => { const g = H.gain(0, out); return { g, o: H.osc('sine', 100, g) } }) };
      H.noise(H.filter('bandpass', 90, 1, H.gain(.04, bus)));
      const rim = H.gain(.05, bus), rb = H.filter('bandpass', 420, 1.5, rim); H.noise(rb); H.osc('sine', .11, H.gain(120, rb.frequency));   // wind across the mouth of it, soon too far above to hear
      const br = H.gain(0, bus); H.noise(H.filter('bandpass', 240, 2.5, br)); H.osc('sine', .13, H.gain(.022, br.gain));   // and under that, slower than you, something breathing
      s.rim = rim; s.d = 0;
      // water finding its way down. the further you fall the longer each drop takes to arrive
      const drip = () => { H.after(500 + Math.random() * 3800, drip); const f = 1300 + Math.random() * 1900; H.blip(f, .09, .02, 'sine', H.verb); H.blip(f * .62, .16, .012, 'sine', H.verb, .05 + s.d * .03) }; drip();
      // deep enough, and it has a pulse
      const beat = () => { H.after(2600 + Math.random() * 500, beat); const v = H.clamp((s.d - 3.5) / 5, 0, 1) * .5; if (v > .01) { H.thud(46, .5, v); H.after(330, () => H.thud(40, .6, v * .7)) } }; beat();
    }
  });
}
