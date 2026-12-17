// The sea: vast and slow. Something small floats out there. Scroll or drag down to sink.
{
  let s = null;
  const FRAG = `
uniform float CAM,WIND;uniform vec3 L;
float wave(vec2 p){
  float h=0.,a=.5,f=.25;mat2 m=mat2(.8,-.6,.6,.8);
  for(int i=0;i<5;i++){float w=p.x*f+T*(.8-float(i)*.1);h+=a*(1.-abs(sin(w+sin(p.y*f*.6)*.8)));p=m*p;a*=.48;f*=1.85;}
  return (h-.35)*WIND;
}
#define SUN normalize(vec3(.3,.06,1.))
vec3 skyc(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(vec3(1.,.45,.18),vec3(.12,.06,.18),pow(y,.4));
  c=mix(c,vec3(.02,.01,.05),smoothstep(.2,.7,y));
  float s=max(dot(d,SUN),0.);
  c+=vec3(1.,.55,.25)*pow(s,40.)*.8+vec3(1.,.85,.6)*smoothstep(.9993,.9996,s);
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
  float glow=tl>0.?smoothstep(.004,.0,ang)*3.+.00015/(ang*ang+.0002):0.;
  if(ro.y>hw){
    col=skyc(rd);
    if(rd.y<0.){
      float t=.1;
      for(int i=0;i<100;i++){vec3 p=ro+rd*t;float d=p.y-wave(p.xz);if(d<.002*t)break;t+=max(d*.6,.01*t);if(t>300.)break;}
      vec3 p=ro+rd*t;vec2 e=vec2(.05,0.);
      vec3 n=normalize(vec3(wave(p.xz-e.xy)-wave(p.xz+e.xy),2.*e.x,wave(p.xz-e.yx)-wave(p.xz+e.yx)));
      vec3 rf=reflect(rd,n);rf.y=abs(rf.y);
      float fr=pow(1.-max(dot(-rd,n),0.),5.)*.9+.05;
      vec3 w=mix(vec3(.02,.03,.06)+vec3(.25,.08,.03)*max(dot(n,SUN),0.)*.3,skyc(rf),fr);
      w+=vec3(1.,.6,.3)*pow(max(dot(rf,SUN),0.),180.)*2.;
      vec2 luv=(L.xy-ro.xy)/L.z*1.5;
      w+=vec3(1.,.75,.45)*exp(-abs(uv.x-luv.x)*90.)*step(uv.y,luv.y)*.25*fr*4.;
      col=mix(w,skyc(vec3(rd.x,0.,rd.z)),1.-exp(-t*.012));
      if(t<tl)glow*=.0;
    }
    col+=vec3(1.,.85,.6)*glow;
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
      let drag = null;
      H.on(stage, 'pointerdown', e => {
        const [lx, ly] = lightAt();
        if (st.cam > 0 && Math.hypot(e.clientX - lx, e.clientY - ly) < 28) {
          H.mem.seed = 1; H.mem.lightTaken = 1; H.lose('light', 'a small light you pulled out of the sea', 'sea'); return go('garden');
        }
        const sx = innerWidth / 2 + .45 * innerHeight, sy = innerHeight / 2 - (.09 - (st.cam - 1.6) * 0) * innerHeight;
        if (st.cam > 0 && Math.hypot(e.clientX - sx, e.clientY - sy) < 45) { H.lose('sun', 'you touched the sun as it set', 'sea'); return go('orrery') }   // the sun is a planet in a bigger machine
        drag = { y: e.clientY, c: st.tc };
      });
      H.on(window, 'pointermove', e => { if (drag) st.tc = H.clamp(drag.c - (e.clientY - drag.y) * .04, -34, 6) });
      H.on(window, 'pointerup', () => { drag = null });
      H.on(window, 'wheel', e => { st.tc = H.clamp(st.tc - e.deltaY * .01, -34, 6) }, { passive: true });
      H.on(window, 'keydown', e => { if (e.key === 'ArrowDown') st.tc = Math.max(-34, st.tc - 1); if (e.key === 'ArrowUp') st.tc = Math.min(6, st.tc + 1) });
      H.loop((dt, now) => {
        st.cam += (st.tc - st.cam) * Math.min(1, dt * 1.2);
        st.wind += ((.35 + P.nx * 1.1) - st.wind) * dt * .3;
        st.L = [Math.sin(now * .07) * 4, .1 + Math.sin(now * 1.3) * .08 * st.wind, 38];
        deep.style.color = st.cam < -12 ? 'rgba(160,220,220,.4)' : 'rgba(160,220,220,0)';
        if (st.cam < -32) { H.lose('sank', 'you sank all the way down', 'sea'); go('lost') }   // things that sink end up somewhere
        g?.draw({ CAM: st.cam, WIND: st.wind, L: st.L });
        if (s) {
          const t = H.ac.currentTime, under = st.cam < 0;
          s.lp.frequency.setTargetAtTime(under ? 160 : 500 + st.wind * 300, t, .3);
          s.swell.gain.setTargetAtTime((.18 + .12 * Math.sin(now * .4)) * (under ? .6 : 1) * (.5 + st.wind * .6), t, .3);
          s.low.gain.setTargetAtTime(under ? .12 * H.clamp(-st.cam / 20, 0, 1) : 0, t, .5);
          s.wind.gain.setTargetAtTime(under ? 0 : st.wind * .025, t, .4);
        }
      });
    },
    sound(ac, bus) {
      const swell = H.gain(.2, bus), lp = H.filter('lowpass', 500, .7, swell); H.noise(lp);
      const wind = H.gain(.02, bus); H.noise(H.filter('bandpass', 900, 2, wind));
      const low = H.gain(0, bus); H.osc('sine', 38, low); H.osc('sine', 57.2, H.gain(.5, low));
      s = { swell, lp, wind, low };
    }
  });
}
