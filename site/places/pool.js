// The pool: an indoor pool at night, closed. Water light ripples on tile. Nobody is here; the lights hum.
// Touch the water to make ripples. Hold to sink. The deep end has a drain; the lifeguard chair is empty.
{
  let s = null;
  const FRAG = `
uniform vec3 DROP;uniform float SINK;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float caust(vec2 p,float t){float c=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 q=p*(3.+fi*1.7)+vec2(t*.3*(1.+fi*.3),-t*.2);c+=abs(sin(q.x+sin(q.y*1.3+t))*sin(q.y+sin(q.x*1.1-t*.7)));}return pow(1.-c/3.,6.)*3.;}
void main(){
  vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/R.y;
  float rip=0.;if(DROP.z>0.){float d=length(p-DROP.xy);rip=sin(d*60.-DROP.z*12.)*exp(-d*6.)*exp(-DROP.z*.8);}
  vec3 col;
  float wl=.38-SINK*.9;
  if(uv.y>wl){
    vec2 tp=p*vec2(1.,1.)+vec2(0.,SINK);vec2 g=fract(tp*14.);float grout=step(.94,max(g.x,g.y));
    col=mix(vec3(.82,.86,.84),vec3(.55,.6,.6),grout)*.55;
    col+=vec3(.25,.55,.6)*caust(p*1.4+rip*.05,T)*.35*smoothstep(wl+.5,wl,uv.y);
    if(abs(p.y-(.33-SINK))<.008&&abs(p.x)<.5)col=vec3(.1,.25,.5);
  }else{
    vec2 q=p+vec2(rip*.03);vec2 g=fract((q+vec2(0.,SINK*.5))*vec2(10.,18.));float grout=step(.93,max(g.x,g.y));
    col=mix(vec3(.25,.6,.72),vec3(.15,.4,.5),grout);
    col+=vec3(.6,.9,1.)*caust(q*2.+rip*.08,T)*.28;
    col*=1.-SINK*.6;
    col=mix(col,vec3(.02,.08,.12),clamp(SINK*.8+(wl-uv.y)*.4,0.,1.));
    if(abs(p.x)<.012&&abs(uv.y-(wl-.3))<.03)col*=.2;
  }
  col*=.75+.25*sin(T*120.)*.02+.25;
  col*=1.-.5*length(p);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('pool', {
    title: 'pool closed', color: '#6ac8d8', wet: 1.4,
    enter() {
      s = null;
      const st = { drop: [0, 0, -1], sink: 0, gone: false };
      const g = H.shader(FRAG, { scale: .7 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sign = H.el('div', 'position:absolute;inset:6vh auto auto 50%;transform:translateX(-50%);font:bold 13px Helvetica,Arial;letter-spacing:.3em;color:rgba(30,40,40,.55);pointer-events:none');
      sign.textContent = 'POOL CLOSED \u00b7 NO LIFEGUARD ON DUTY';
      const chair = H.el('div', 'position:absolute;inset:auto;right:9vw;top:22vh;width:7vh;height:22vh;border:3px solid rgba(240,240,235,.5);border-top-width:9px;border-bottom:0;cursor:default');
      chair.onclick = () => go('witness');
      H.on(stage, 'pointerdown', e => {
        if (e.target === chair) return;
        const p = [(e.clientX - innerWidth / 2) / innerHeight, -(e.clientY - innerHeight / 2) / innerHeight];
        const wl = (.38 - st.sink * .9 - .5);
        if (p[1] < wl) { st.drop = [p[0], p[1], 0]; if (s) H.blip(500 + Math.random() * 300, .3, .04) }
        if (st.sink > .2 && Math.abs(p[0]) < .05 && Math.abs(p[1] - (wl - .3)) < .06) go('well');   // the drain
      });
      H.on(window, 'wheel', e => { st.sink = H.clamp(st.sink + e.deltaY * .0006, 0, 1) }, { passive: true });
      H.loop(dt => {
        if (st.drop[2] >= 0) st.drop[2] += dt;
        st.sink = H.clamp(st.sink + (P.down ? dt * .12 : -dt * .015), 0, 1);
        if (st.sink >= 1) { H.lose('pool', 'the bottom of a pool, at night', 'pool'); go(H.fresh(['sea', 'under', 'stillness', 'orbit'])) }
        g?.draw({ DROP: st.drop, SINK: st.sink });
        if (s) { s.lp.frequency.setTargetAtTime(3000 - st.sink * 2700, H.ac.currentTime, .1) }
      });
    },
    sound(ac, bus) {
      const lp = H.filter('lowpass', 3000, .7, bus);
      H.osc('sawtooth', 120, H.filter('bandpass', 240, 8, H.gain(.015, lp)));
      H.noise(H.filter('bandpass', 700, .8, H.gain(.02, lp)));
      H.every(1700, () => { if (Math.random() < .5) H.blip(900 + Math.random() * 900, .08, .015, 'sine', lp) });   // drips
      H.clip('pool_room', .3, true);
      s = { lp };
    }
  });
}
