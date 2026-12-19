// The sea: vast and slow. Something small floats out there. Scroll or drag down to sink.
{
  let s = null;
  const FRAG = `
uniform float CAM,WIND,HOV,SH,SX;uniform vec3 L;
float wv(vec2 p,int N){float h=0.,a=1.,f=.14,s=0.;
  for(int i=0;i<12;i++){if(i>=N)break;float fi=float(i);vec2 d=vec2(sin(fi*2.39+.3),cos(fi*2.39+.3));d.y=abs(d.y)*.6+.4*d.y;
    float x=dot(d,p)*f+T*(.7+fi*.12)+fi*1.3;float w=exp(sin(x)-1.);float dw=w*cos(x);p-=d*dw*a*.22/f*f;h+=w*a;s+=a;a*=.8;f*=1.24;}
  return (h/s-.42)*WIND*2.6;}
float wave(vec2 p){return wv(p,7);}
float hash1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nz(p);p*=2.02;a*=.5;}return s;}
#define SUN normalize(vec3(SX/1.5,.06,1.))
vec3 skyc(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(vec3(1.,.45,.18),vec3(.12,.06,.18),pow(y,.4));
  c=mix(c,vec3(.02,.01,.05),smoothstep(.2,.7,y));
  float s=max(dot(d,SUN),0.);
  // the sun, low in thick air: a wide aureole, a bloom, and a disc with a soft limb, flattened a little and reddening toward its lower edge
  vec3 sd=d-SUN;float a=length(vec2(sd.x,sd.y*1.16)),r=.037,hz=exp(-y*7.);
  c+=vec3(1.,.5,.22)*(.28*exp(-a*4.5)*(.5+.5*hz)+.35*exp(-a*15.))*(1.+SH*1.5)+vec3(1.,.7,.45)*exp(-a*40.)*SH*1.2;
  c+=vec3(1.,.74,.42)*.22*exp(-a*a*500.)*(1.+SH*.6);
  if(a<r*1.2){float lw=smoothstep(r,-r,sd.y),limb=sqrt(max(1.-a*a/(r*r),0.));
    float band=smoothstep(.35,.75,nz(vec2(d.x*6.,d.y*330.)));   // thin layers of air crossing its face
    vec3 dc=mix(vec3(1.,.95,.74),vec3(1.,.62,.3),lw*lw)*(.8+.2*limb)*(1.-.16*band*lw);
    c=mix(c,max(dc*1.25,c*1.12),smoothstep(r,r*.93,a)*(1.-.3*lw*lw));}
  if(d.y>.005){vec2 cp=d.xz/(d.y+.04)*.6+vec2(T*.01,0.);float cl=smoothstep(.45,.85,fbm(cp*1.3));
    vec3 cc=mix(vec3(.25,.08,.12),vec3(1.,.5,.25),pow(s,4.))*(1.-smoothstep(.0,.5,y)*.6);c=mix(c,cc,cl*smoothstep(.0,.06,y)*(1.-smoothstep(.3,.8,y))*.85);}
  vec2 sp=floor(d.xy/max(d.z,.1)*300.);
  c+=step(.997,fract(sin(dot(sp,vec2(12.9,78.2)))*43758.))*smoothstep(.25,.6,y)*.7;
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(0.,CAM,0.),rd=normalize(vec3(uv,1.5));
  float hw=wave(ro.xz);
  vec3 col;
  vec3 lp=L-ro;float tl=dot(lp,rd);float ang=length(lp-rd*tl)/max(tl,.001);
  float glow=tl>0.?(smoothstep(.004,.0,ang)*3.+.00015/(ang*ang+.0002))*(1.+HOV*2.)+HOV*.0012/(ang*ang+.003):0.;
  if(ro.y>hw){
    col=skyc(rd);
    if(rd.y<0.){
      float t=.1;
      float tp=t;
      for(int i=0;i<160;i++){vec3 p=ro+rd*t;float d=p.y-wave(p.xz);if(d<.001*t){break;}tp=t;t+=max(d*.7,.004*t);if(t>300.)break;}
      float a0=tp,b0=t;for(int i=0;i<6;i++){float mid=(a0+b0)*.5;vec3 q=ro+rd*mid;if(q.y-wave(q.xz)<0.)b0=mid;else a0=mid;}t=(a0+b0)*.5;
      vec3 p=ro+rd*t;vec2 e=vec2(.02+.0015*t,0.);
      vec3 n=normalize(vec3(wv(p.xz-e.xy,11)-wv(p.xz+e.xy,11),2.*e.x,wv(p.xz-e.yx,11)-wv(p.xz+e.yx,11)));
      n=normalize(mix(n,vec3(0,1,0),smoothstep(40.,250.,t)*.35));
      vec3 rf=reflect(rd,n);rf.y=abs(rf.y);
      float fr=pow(1.-max(dot(-rd,n),0.),5.)*.9+.05;
      vec3 w=mix(vec3(.02,.03,.06)+vec3(.25,.08,.03)*max(dot(n,SUN),0.)*.3,skyc(rf),fr);
      // the path of light: it does not lie flat, it breaks on every face that happens to tilt toward the sun
      float sg=max(dot(rf,SUN),0.),spk=nz(p.xz*vec2(2.2,1.3)+vec2(T*.9,T*.5))*nz(p.xz*5.-T*1.3);
      w+=vec3(1.,.62,.3)*(pow(sg,180.)*2.+pow(sg,90.)*(.06+spk*.7)*exp(-t*.01));
      float hn=(p.y/max(WIND,.01))/2.6+.42;
      w+=vec3(.25,.35,.22)*.35*pow(max(dot(normalize(vec3(rd.x,.1,rd.z)),SUN),0.),3.)*smoothstep(.35,.9,hn)*exp(-t*.01);
      w+=vec3(1.,.85,.75)*.25*smoothstep(.78,.98,hn)*nz(p.xz*6.+T)*exp(-t*.02);
      vec2 luv=(L.xy-ro.xy)/L.z*1.5;
      w+=vec3(1.,.75,.45)*exp(-abs(uv.x-luv.x+n.x*.22)*70.)*step(uv.y,luv.y)*exp(-(luv.y-uv.y)*3.5)*(.35+.9*smoothstep(.2,.6,nz(p.xz*9.+T)))*fr*1.6;
      col=mix(w,skyc(vec3(rd.x,0.,rd.z)),1.-exp(-t*.012));
      if(t<tl)glow*=.0;
    }
    col+=vec3(1.,.85,.6)*glow;
    if(rd.y>=0.){   // far out, things that are not for you: a ship going somewhere, and birds going home
      vec3 hzc=skyc(vec3(rd.x,.004,rd.z));
      vec2 sq=uv-vec2(mod(T*.0035+.42,1.9)-.95,.0);
      float hull=step(abs(sq.x),.016-sq.y*1.2)*step(0.,sq.y)*step(sq.y,.0035)+step(abs(sq.x+.006),.004)*step(0.,sq.y)*step(sq.y,.0075)+step(abs(sq.x-.004),.0007)*step(0.,sq.y)*step(sq.y,.011);
      col=mix(col,hzc*.32,min(hull,1.)*.8);
      col+=vec3(1.,.8,.5)*.0000022/(dot(sq-vec2(-.006,.0085),sq-vec2(-.006,.0085))+.0000035)*(.6+.4*sin(T*2.3));
      for(int i=0;i<5;i++){float fi=float(i);
        vec2 bp=vec2(mod(T*.006+.2+fi*.031+.02*sin(fi*7.),2.2)-1.1,.085+.03*sin(fi*5.3)+.012*sin(T*.23+fi*2.));
        vec2 e=(uv-bp)/(.017+.005*sin(fi*3.1));float fl=.2+.6*sin(T*(3.2+fi*.3)+fi*2.);
        col=mix(col,col*.3,smoothstep(.2,.05,abs(e.y-fl*abs(e.x)+.45*e.x*e.x))*smoothstep(1.,.7,abs(e.x))*.7);}
    }
  }else{
    float depth=hw-ro.y;
    col=vec3(.0,.06,.08)*exp(-depth*.08)*(.4+.6*max(rd.y,0.));
    if(rd.y>0.){float ts=depth/rd.y;vec2 sp=(ro+rd*ts).xz;float ca=pow(abs(sin(sp.x*2.+T)*sin(sp.y*2.3-T*.8)),4.);
      col+=(vec3(.3,.5,.45)*ca*.5+vec3(.6,.35,.2)*pow(rd.y,3.)*.5)*exp(-ts*.08);}
    col+=vec3(.15,.25,.25)*pow(max(sin(uv.x*14.+sin(T*.3+uv.x*5.)*2.),0.),8.)*max(uv.y+.5,0.)*exp(-depth*.1);
    vec2 g=uv*40.+vec2(0.,T*.6+CAM*2.);vec2 id=floor(g);float h=fract(sin(dot(id,vec2(27.1,61.7)))*4375.);
    col+=step(.985,h)*smoothstep(.15,0.,length(fract(g)-.5))*.25*exp(-depth*.02);
    col+=vec3(1.,.85,.6)*glow*exp(-depth*.3)*.3;
  }
  col*=1.-.4*length(uv);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+T)*43758.)-.5)*.03;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);
}`;
  H.place('sea', {
    title: 'the sea', color: '#ff8a3a', wet: .6,
    enter() {
      s = null;
      const st = { cam: 1.6, tc: 1.6, wind: .6, gone: false, L: [0, .1, 38] }, keys = {};
      const g = H.shader(FRAG, { scale: .6 });
      const deep = H.el('div', 'display:flex;align-items:center;justify-content:center;color:rgba(160,220,220,0);font:italic 14px Georgia;pointer-events:none;transition:color 4s');
      deep.textContent = 'it is so quiet down here';
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const lightAt = () => { const k = 1.5 / st.L[2]; return [innerWidth / 2 + st.L[0] * k * innerHeight, innerHeight / 2 - (st.L[1] - st.cam) * k * innerHeight] };
      let drag = null, hov = 0, sh = 0, took = null, lz = 38; const op = { light: 0, sun: 0 };
      // the small light and the low sun both know when a hand is near
      const onLight = (ex, ey) => { const [lx, ly] = lightAt(); return st.cam > 0 && Math.hypot(ex - lx, ey - ly) < 28 };
      const sunX = () => Math.min(.45, innerWidth / innerHeight * .5 - .11);   // on a narrow screen the sun stands closer in, so a hand can still reach it
      const onSun = (ex, ey) => st.cam > 0 && Math.hypot(ex - (innerWidth / 2 + sunX() * innerHeight), ey - innerHeight * .41) < 45;
      const take = (to, k) => { took = k; H.blip(k === 'sun' ? 392 : 1175, 3, .05); H.blip(k === 'sun' ? 587 : 1760, 3, .025, 'sine', H.bus, .15); H.after(800, () => go(to)) };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (took) return;
        // first touch: the light swims toward you, or the sun leans down and the water goes gold. touch it again to take it
        if (onLight(e.clientX, e.clientY) && !H.arm('light')) { op.light = 9; op.sun = 0; H.blip(1175, 2, .03); H.blip(1568, 3, .015, 'sine', H.bus, .4); H.whisper('it is coming closer', 3500); return }
        if (onSun(e.clientX, e.clientY) && !H.arm('sun')) { op.sun = 9; op.light = 0; H.blip(196, 5, .04, 'triangle'); H.blip(294, 5, .02, 'triangle', H.bus, .3); H.whisper('it is warm', 3500); return }
        if (onLight(e.clientX, e.clientY)) { H.mem.seed = 1; H.mem.lightTaken = 1; H.lose('light', 'a small light you pulled out of the sea', 'sea'); return take('garden', 'light') }
        if (onSun(e.clientX, e.clientY)) { H.lose('sun', 'you touched the sun as it set', 'sea'); return take('orrery', 'sun') }   // the sun is a planet in a bigger machine
        H.disarm(); op.light = op.sun = 0; drag = { y: e.clientY, c: st.tc }; stage.style.cursor = 'grabbing';
      });
      H.on(window, 'pointermove', e => { if (drag) st.tc = H.clamp(drag.c - (e.clientY - drag.y) * .04, -34, 6); else if (!took) stage.style.cursor = onLight(e.clientX, e.clientY) || onSun(e.clientX, e.clientY) ? 'pointer' : '' });
      H.on(window, 'pointerup', () => { drag = null; stage.style.cursor = '' });
      H.on(window, 'wheel', e => { st.tc = H.clamp(st.tc - e.deltaY * .01, -34, 6) }, { passive: true });
      H.on(window, 'keydown', e => { if (e.key === 'ArrowDown') st.tc = Math.max(-34, st.tc - 1); if (e.key === 'ArrowUp') st.tc = Math.min(6, st.tc + 1) });
      H.loop((dt, now) => {
        st.cam += (st.tc - st.cam) * Math.min(1, dt * 1.2);
        st.wind += ((.35 + P.nx * 1.1) - st.wind) * dt * .3;
        op.light = Math.max(0, op.light - dt); op.sun = Math.max(0, op.sun - dt); lz += ((op.light || took === 'light' ? 16 : 38) - lz) * Math.min(1, dt * .6);
        st.L = [Math.sin(now * .07) * 4 * lz / 38, .1 + Math.sin(now * 1.3) * .08 * st.wind, lz];
        deep.style.color = st.cam < -12 ? 'rgba(160,220,220,.4)' : 'rgba(160,220,220,0)';
        if (st.cam < -32) { H.lose('sank', 'you sank all the way down', 'sea'); go(H.fresh(['lost', 'trench', 'trench'])) }   // things that sink end up somewhere
        const [lx, ly] = lightAt(), near = (px, py, r) => H.clamp(1 - (Math.hypot(P.x - px, P.y - py) - r) / 140, 0, 1);
        hov += ((took === 'light' ? 8 : op.light ? 2.2 + Math.sin(now * 3) * .6 : st.cam > 0 ? near(lx, ly, 20) : 0) - hov) * Math.min(1, dt * (took ? 2 : 4));
        sh += ((took === 'sun' ? 6 : op.sun ? 1.3 + Math.sin(now * 1.5) * .3 : st.cam > 0 ? near(innerWidth / 2 + sunX() * innerHeight, innerHeight * .41, 40) : 0) - sh) * Math.min(1, dt * (took ? 2 : 4));
        g?.draw({ CAM: st.cam, WIND: st.wind, L: st.L, HOV: hov, SH: sh, SX: sunX() });
        if (s) {
          const t = H.ac.currentTime, under = st.cam < 0;
          s.lp.frequency.setTargetAtTime(under ? 160 : 500 + st.wind * 300, t, .3);
          s.swell.gain.setTargetAtTime((.18 + .12 * Math.sin(now * .4)) * (under ? .6 : 1) * (.5 + st.wind * .6), t, .3);
          s.low.gain.setTargetAtTime(under ? .12 * H.clamp(-st.cam / 20, 0, 1) : 0, t, .5);
          s.wind.gain.setTargetAtTime(under ? 0 : st.wind * .025, t, .4); s.under = under;
        }
      });
    },
    sound(ac, bus) {
      const swell = H.gain(.2, bus), lp = H.filter('lowpass', 500, .7, swell); H.noise(lp);
      const wind = H.gain(.02, bus); H.noise(H.filter('bandpass', 900, 2, wind));
      const low = H.gain(0, bus); H.osc('sine', 38, low); H.osc('sine', 57.2, H.gain(.5, low));
      const foam = H.gain(0, bus); H.noise(H.filter('highpass', 2600, .5, foam)); H.osc('sine', .09, H.gain(.006, foam.gain)); H.osc('sine', .137, H.gain(.004, foam.gain));   // the hiss of each swell as it folds
      // a bell on a buoy, rocked by the same water; a gull, once in a while; and under the surface, something very large and far away
      const cry = (f, when) => { const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + .12); o.frequency.exponentialRampToValueAtTime(f * .7, t + .7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.012, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .75); o.connect(g).connect(H.verb); o.start(t); o.stop(t + .8) };
      const ev = () => { H.after(7000 + Math.random() * 15000, ev); const r = Math.random();
        if (s.under) { if (r < .5) { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(70 + Math.random() * 40, t); o.frequency.exponentialRampToValueAtTime(140 + Math.random() * 120, t + 3); o.frequency.exponentialRampToValueAtTime(60, t + 7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + 2); g.gain.linearRampToValueAtTime(0, t + 7); o.connect(g).connect(H.verb); o.start(t); o.stop(t + 7.2) } return }
        if (r < .5) { H.blip(622, 5, .012, 'sine', H.verb); H.blip(622 * 2.76, 3, .004, 'sine', H.verb); if (Math.random() < .5) H.blip(622, 5, .008, 'sine', H.verb, 1.1 + Math.random()) }
        else if (r < .75) for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) cry(900 + Math.random() * 300, i * .85) };
      s = { swell, lp, wind, low, foam };
      ev();
    }
  });
}
