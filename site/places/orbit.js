// The dark between stars: far out, drifting. Home is a dot smaller than one of your pixels.
// The things you lost drift here like satellites. Touch the dot to go home. Scroll or hold to drift farther.
{
  let s = null;
  const FRAG = `
uniform float DRIFT;uniform vec2 DOT,DISC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec2 q=uv+vec2(T*.004,DRIFT*.02);
  float neb=fbm(q*2.2+fbm(q*1.3+T*.01));
  vec3 col=vec3(.01,.008,.02)+vec3(.12,.05,.18)*pow(neb,3.)*1.6+vec3(.02,.08,.12)*pow(fbm(q*3.+5.),4.);
  for(int l=0;l<3;l++){float fl=float(l);vec2 g=q*(60.+fl*70.)+fl*13.;vec2 id=floor(g);float r=h(id);
    if(r>.985-fl*.004){vec2 o=vec2(h(id+1.),h(id+2.))-.5;float d=length(fract(g)-.5-o*.6);col+=vec3(.9,.92,1.)*smoothstep(.12,.0,d)*(.4+.6*sin(T*(1.+r*3.)+r*50.)*.5+.3)*(1.-fl*.25);}}
  float dd=length(uv-DOT);
  col+=vec3(.45,.65,1.)*(smoothstep(.0035,.0,dd)+.00025/(dd*dd+.0003))*(1./(1.+DRIFT*.05));
  vec2 dv=(uv-DISC)*vec2(1.,2.4);float dr=length(dv);
  if(dr<.06){float gr=.5+.5*sin(dr*900.);col=mix(col,vec3(.85,.65,.25)*(.6+.4*gr)*(.7+.3*dv.x/.06),smoothstep(.06,.057,dr));col=mix(col,vec3(.3,.22,.1),smoothstep(.008,.006,dr));}
  col*=1.-.35*length(uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('orbit', {
    title: 'far', color: '#6a90ff', wet: 1.2,
    enter() {
      s = null;
      const m = H.mem, st = { drift: 0, v: 0, gone: false, msgT: 6 };
      const g = H.shader(FRAG, { scale: .6 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const say = H.el('div', 'display:flex;align-items:flex-end;justify-content:center;padding-bottom:12vh;box-sizing:border-box;font:italic 15px Georgia;color:rgba(200,215,255,0);transition:color 3s;pointer-events:none;text-align:center');
      const sats = m.lost.slice(-12).map((l, i) => { const e = H.el('div', `position:absolute;inset:auto;left:0;top:0;font:italic 11px Georgia;color:rgba(200,200,220,.35);white-space:nowrap;cursor:default`); e.textContent = '\u00b7 ' + l.t.slice(0, 40); e.onclick = () => go('lost'); return { e, a: Math.random() * 6.28, r: .25 + Math.random() * .3, w: (.01 + Math.random() * .02) * (Math.random() < .5 ? 1 : -1) } });
      const LINES = ['everyone you have ever loved is on that dot.', 'it is smaller than a single point of light on your screen.', `a signal you sent ${H.ago(m.first)} is only now arriving here.`, 'from this far away, there are no borders. only the light.', 'it is very quiet. it is not lonely. it is just far.'];
      let li = 0;
      const dotPos = () => [.18 - st.drift * .002, -.04 + Math.sin(performance.now() / 9000) * .01], discPos = [-.38, .2];
      H.on(stage, 'pointerdown', e => {
        const u = [(e.clientX - innerWidth / 2) / innerHeight, -(e.clientY - innerHeight / 2) / innerHeight], [dx, dy] = dotPos();
        if (Math.hypot(u[0] - dx, u[1] - dy) < .03) { H.lose('home', 'you touched home from very far away', 'orbit'); return go('kitchen') }
        if (Math.hypot(u[0] - discPos[0], (u[1] - discPos[1]) * 2.4) < .06) return go('spectrum');   // a golden record
      });
      H.on(window, 'wheel', e => { st.v += Math.max(0, e.deltaY) * .002 }, { passive: true });
      H.loop((dt, now) => {
        st.v = st.v * Math.pow(.5, dt) + (P.down ? 1.2 : 0) * dt; st.drift += (st.v + .02) * dt;
        if (st.drift > 40) { H.lose('drifted', 'you drifted until home went out', 'orbit'); go('well') }
        st.msgT -= dt; if (st.msgT <= 0) { say.textContent = LINES[li++ % LINES.length]; say.style.color = 'rgba(200,215,255,.6)'; H.after(6000, () => { say.style.color = 'rgba(200,215,255,0)' }); st.msgT = 11 }
        sats.forEach(q => { q.a += q.w * dt; q.e.style.transform = `translate(${innerWidth / 2 + Math.cos(q.a) * q.r * innerHeight * 1.4}px,${innerHeight / 2 + Math.sin(q.a) * q.r * innerHeight * .5}px)` });
        g?.draw({ DRIFT: st.drift, DOT: dotPos(), DISC: discPos });
        if (s) s.g.gain.setTargetAtTime(.03 / (1 + st.drift * .03), H.ac.currentTime, .5);
      });
    },
    sound(ac, bus) {
      const g = H.gain(.03, bus);
      [55, 82.4, 110, 164.8].forEach((f, i) => { const o = H.osc('sine', f, H.gain(.5 / (i + 1), g)); H.osc('sine', .03 + i * .01, H.gain(f * .004, o.frequency)) });
      H.noise(H.filter('bandpass', 5000, 20, H.gain(.004, bus)));
      s = { g };
    }
  });
}
