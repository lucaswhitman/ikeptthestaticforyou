// The pool: an indoor pool at night, closed. Only the underwater lights are on; their caustics crawl on the ceiling.
// Raymarched, with reflection and refraction through rippled water. Touch the water to make ripples. Hold to sink.
// The deep end has a drain; the lifeguard chair is empty.
{
  let s = null;
  const WL = -.15;   // water level
  const FRAG = `
uniform vec3 DROP;uniform float SINK,FOC;uniform vec3 RO,TA;
#define WL ${WL.toFixed(2)}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float floorY(float z){return -1.25-1.7*smoothstep(11.,19.,z);}
float caust(vec2 p){float c=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 q=p*(1.6+fi*.9)+vec2(T*.35*(1.+fi*.3),-T*.27);c+=abs(sin(q.x+sin(q.y*1.3+T*.7))*sin(q.y+sin(q.x*1.1-T*.5)));}return pow(1.-c/3.,5.)*3.5;}
float wave(vec2 p){float w=.012*sin(p.x*1.1+T*.9)+.01*sin(p.y*1.7-T*1.1+p.x*.4)+.006*sin((p.x+p.y)*3.1+T*1.7);
  if(DROP.z>=0.){float d=length(p-DROP.xy);w+=.05*sin(d*9.-DROP.z*7.)*exp(-d*.7)*exp(-DROP.z*.45)*smoothstep(DROP.z*1.1+.4,DROP.z*1.1-.4,d);}
  return w;}
vec2 map(vec3 p){
  float fb=max(max(abs(p.x)-4.,abs(p.z-12.5)-12.5),floorY(p.z)-p.y);
  vec2 r=vec2(max(p.y,-fb),1.);
  r=U(r,vec2(min(min(9.-abs(p.x),7.5-p.y),min(31.-p.z,p.z+5.)),2.));
  r=U(r,vec2(min(cap(p,vec3(3.45,-1.,1.2),vec3(3.45,.75,1.2),.035),cap(p,vec3(3.45,-1.,1.9),vec3(3.45,.75,1.9),.035)),3.));
  r=U(r,vec2(min(cap(p,vec3(3.45,.75,1.2),vec3(4.2,.75,1.2),.035),cap(p,vec3(3.45,.75,1.9),vec3(4.2,.75,1.9),.035)),3.));
  vec3 c=p-vec3(5.6,0.,10.);
  r=U(r,vec2(bx(vec3(abs(c.x)-.42,c.y-1.,abs(c.z)-.35),vec3(.04,1.,.04)),4.));
  r=U(r,vec2(bx(c-vec3(0.,2.,0.),vec3(.5,.05,.42)),4.));
  r=U(r,vec2(bx(c-vec3(.42,2.5,0.),vec3(.04,.5,.42)),4.));
  r=U(r,vec2(bx(vec3(c.x+.42,c.y-.7*floor(clamp(c.y/.7,1.,2.)+.5)*0.,c.z),vec3(.03,1.,.3))+1e3,4.));
  for(int k=1;k<3;k++){r=U(r,vec2(bx(c-vec3(-.5,float(k)*.7,0.),vec3(.03,.025,.38)),4.));}
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float march(vec3 ro,vec3 rd,int N,out vec2 hm){float t=.01;hm=vec2(0);for(int i=0;i<120;i++){if(i>=N)break;hm=map(ro+rd*t);if(abs(hm.x)<.001*t)break;t+=hm.x;if(t>60.)break;}return t;}
bool inPool(vec2 xz){return abs(xz.x)<4.&&xz.y>0.&&xz.y<25.;}
vec3 uwLight(vec3 p,vec3 n){vec3 L=vec3(0);for(int k=0;k<5;k++){float z=3.+float(k)*5.;for(int s=0;s<2;s++){vec3 lp=vec3((float(s)*2.-1.)*3.9,-.75,z);vec3 l=lp-p;float d=length(l);L+=vec3(.75,.95,1.)*max(dot(n,l/d),0.)*1.4/(1.+d*d*.18);}}return L;}
vec3 glow(vec3 o,vec3 d,float len){vec3 g=vec3(0);for(int k=0;k<5;k++){float z=3.+float(k)*5.;for(int s=0;s<2;s++){vec3 lp=vec3((float(s)*2.-1.)*3.95,-.75,z);float tt=clamp(dot(lp-o,d),0.,len);float dd=length(o+d*tt-lp);g+=vec3(.55,.9,1.)*(.012/(dd*dd+.02)+.05*exp(-dd*1.2));}}return g;}
vec3 shade(vec3 p,vec3 rd,vec2 hm,bool under){
  vec3 n=nor(p),alb=vec3(.8),emit=vec3(0);float m=hm.y;
  if(m==1.){bool basin=p.y<-.02&&inPool(p.xz+n.xz*.01)||p.y<-.05;
    vec2 tc=p.y<-.02&&abs(n.y)<.5?(abs(n.x)>.5?p.zy:p.xy):p.xz;vec2 g=abs(fract(tc*4.)-.5);float gr=step(.45,max(g.x,g.y));
    if(basin){alb=mix(vec3(.55,.8,.85),vec3(.35,.55,.62),gr);if(n.y>.5&&abs(abs(mod(p.x+3.,2.)-1.)-1.)<.12&&p.z>1.5&&p.z<23.5||n.y>.5&&abs(mod(p.x+3.,2.)-1.)<.12&&(abs(p.z-1.)<.12||abs(p.z-24.)<.12)&&abs(p.x)<3.5)alb=vec3(.05,.12,.3);
      if(p.y<-.4&&abs(n.y)<.5){vec2 lq=vec2(abs(n.x)>.5?p.z:p.x,p.y+.75);lq.x=mod(lq.x-3.,5.)-2.5;float ld=length(lq);if(ld<.22)emit=vec3(.85,1.,1.)*4.*smoothstep(.22,.12,ld);}
      if(n.y>.5&&p.z>20.&&length(p.xz-vec2(0.,22.))<.35){float gg=step(.5,fract((p.x+p.z)*16.));alb=mix(vec3(.02),vec3(.25),gg*.5);}}
    else{alb=mix(vec3(.82,.84,.8),vec3(.55,.58,.55),gr*.8)*(.9+.1*n2(p.xz*3.));if(abs(n.y)<.5)alb*=.9;
      float edge=max(abs(p.x)-4.,abs(p.z-12.5)-12.5);if(n.y>.5&&edge>0.&&edge<.35)alb=vec3(.82,.78,.7);}}
  else if(m==2.){vec2 tc=abs(n.x)>.5?p.zy:abs(n.z)>.5?p.xy:p.xz;vec2 g=abs(fract(tc*vec2(2.,4.))-.5);alb=mix(vec3(.75,.78,.76),vec3(.5,.52,.5),step(.46,max(g.x,g.y)));
    if(p.y>7.4){vec2 cg=abs(fract(p.xz*.5)-.5);alb=vec3(.4,.42,.42)*(1.-.4*step(.47,max(cg.x,cg.y)));}
    if(abs(n.x)>.5&&p.y>3.6&&p.y<6.2&&abs(mod(p.z,5.)-2.5)<1.8){vec2 wq=vec2(mod(p.z,5.)-2.5,p.y-4.9);alb=vec3(.0);float mul=step(abs(wq.x),.03)+step(abs(wq.y),.03);
      emit=mul>0.?vec3(0.):mix(vec3(.02,.04,.1),vec3(.06,.09,.2),(p.y-3.6)/2.6)+vec3(.9,.9,1.)*step(.996,h2(floor(vec2(p.z,p.y)*40.)));}
    if(p.z>30.9&&abs(p.x)<.45&&abs(p.y-3.2)<.14){alb=vec3(0.);emit=vec3(1.,.08,.04)*2.5;}
    if(p.z>30.9&&abs(p.x)<.75&&p.y<2.4){alb=vec3(.25,.27,.28);}}
  else if(m==3.){alb=vec3(.75);}
  else if(m==4.){alb=vec3(.9,.9,.86);}
  vec3 L=vec3(.025,.03,.035);
  if(p.y<WL)L+=uwLight(p,n)+vec3(.3,.6,.7)*caust(p.xz*.9)*.35*max(n.y,0.)*exp(-(WL-p.y)*.3);
  else{float pd=max(max(abs(p.x)-4.,abs(p.z-12.5)-12.5),0.);float up=max(-n.y,0.)+.35*max(1.-abs(n.y),0.);
    L+=vec3(.25,.55,.65)*(.3+caust(p.xz*.45+vec2(p.y*.1))*.8*step(5.,p.y))*up*exp(-pd*.35)*(1.+.5*step(7.,p.y));
    L+=vec3(.2,.45,.55)*.25*exp(-pd*.5);
    if(m==1.)L+=vec3(.15,.32,.38)*.4*exp(-pd*1.5);}
  vec3 col=alb*L+emit;
  return col;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=RO;vec3 ww=normalize(TA-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  vec2 hm;float t=march(ro,rd,110,hm);
  bool under=ro.y<WL&&inPool(ro.xz);
  float tw=(WL-ro.y)/rd.y;vec3 wp=ro+rd*tw;
  vec3 col;
  if(tw>0.&&tw<t&&inPool(wp.xz)){
    float e=.03;float hc=wave(wp.xz);vec3 n=normalize(vec3(-(wave(wp.xz+vec2(e,0.))-hc)/e,1.,-(wave(wp.xz+vec2(0.,e))-hc)/e));
    if(under)n=-n;
    float fr=under?0.:.03+.97*pow(1.-max(dot(-rd,n),0.),5.);
    vec3 rf=refract(rd,n,under?1.33:1./1.33);
    vec3 below;
    if(dot(rf,rf)<.01){rf=reflect(rd,n);fr=1.;}
    {vec2 h2m;vec3 o=wp+rf*.02;float t2=march(o,rf,70,h2m);vec3 q=o+rf*t2;below=shade(q,rf,h2m,!under);
      if(!under){below*=exp(-t2*vec3(.35,.09,.06));below+=glow(o,rf,t2)*1.1;}else below=mix(below*.6,vec3(.02,.05,.07),.3);}
    vec3 rr=reflect(rd,n);vec2 h3m;vec3 o2=wp+rr*.02;float t3=march(o2,rr,55,h3m);vec3 above=under?vec3(.04,.13,.16)+vec3(.25,.6,.65)*caust(wp.xz*1.1+n.xz*4.)*.35+glow(wp-vec3(0.,.4,0.),vec3(0.,-1.,0.),3.)*.15:shade(o2+rr*t3,rr,h3m,false);
    col=under?mix(below,above,smoothstep(.75,.6,abs(dot(rd,n)))):mix(below,above,fr);
    if(!under)col+=vec3(.7,.95,1.)*.06*caust(wp.xz*1.3)*0.;
    if(under)col=mix(col,vec3(.03,.1,.13),1.-exp(-tw*.15));
  } else {
    vec3 p=ro+rd*t;col=shade(p,rd,hm,under);
    if(under){col*=exp(-t*vec3(.32,.08,.05));col+=vec3(.04,.12,.15)*(1.-exp(-t*.25));col+=glow(ro,rd,min(t,tw>0.?tw:t))*.5;}
  }
  col=col/(1.+col*.4);col=pow(col,vec3(.9));
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.03;
  col*=1.-.38*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('pool', {
    title: 'pool closed', color: '#6ac8d8', wet: 1.4,
    enter() {
      s = null;
      const st = H.dbg = { drop: [0, 0, -1], sink: 0, gone: false };
      const g = H.shader(FRAG, { scale: .6 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.3 ? 1.1 * a / 1.3 : 1.1 };
      const cam = () => { const k = st.sink; return { ro: [-.8 + k * .6, 1.7 - k * 2.9, -1.6 + k * 2.5], ta: [.4, -.2 - k * 2.2, 16] } };
      const basis = c => { const ww = norm(sub(c.ta, c.ro)), uu = norm(cross([0, 1, 0], ww)); return { ww, uu, vv: cross(ww, uu) } };
      const proj = (q, c = cam()) => { const b = basis(c), d = sub(q, c.ro), z = dot(d, b.ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, b.uu) * f, innerHeight / 2 - dot(d, b.vv) * f] };
      const ray = (px, py) => { const c = cam(), b = basis(c), u = (px - innerWidth / 2) / innerHeight, v = -(py - innerHeight / 2) / innerHeight, f = foc(); return { ro: c.ro, rd: norm([0, 1, 2].map(i => b.uu[i] * u + b.vv[i] * v + b.ww[i] * f)) } };
      const sign = H.el('div', 'position:absolute;inset:5vh auto auto 50%;transform:translateX(-50%);font:600 11px Helvetica,Arial;letter-spacing:.35em;color:rgba(200,230,235,.35);pointer-events:none;white-space:nowrap');
      sign.textContent = 'POOL CLOSED \u00b7 NO LIFEGUARD ON DUTY';
      const cv = H.canvas2d(), x = cv.x;
      // the empty chair and (once you are under) the drain: both answer a hand that comes near
      const hit = (px, py) => {
        const c0 = proj([5.6, 2.9, 10]), c1 = proj([5.6, 0, 10]);
        if (Math.abs(px - H.clamp(c0[0], 14, innerWidth - 14)) < 40 && py > c0[1] - 10 && py < c1[1]) return 'chair';
        if (st.sink > .3) { const dr = proj([0, -2.95, 22]); if (Math.hypot(px - dr[0], py - dr[1]) < 40) return 'drain' }
        return null;
      };
      const where = k => k === 'chair' ? (([a, b], [, c]) => [H.clamp(a, 0, innerWidth), (b + c) / 2, (c - b) * .7])(proj([5.6, 2.9, 10]), proj([5.6, 0, 10])) : [...proj([0, -2.95, 22]), 60];
      let hv = null, hva = 0, fl = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX, py = e.clientY, k = hit(px, py);
        if (k && !H.arm(k)) {   // the first touch only wakes it: a whistle from the empty chair, or the drain swallowing
          if (k === 'chair') { if (s) [0, .09, .18, .27, .5].forEach((w, j) => H.blip(2800 + j % 2 * 300, .08, .03, 'square', s.lp, w)); sign.textContent = 'LIFEGUARD ON DUTY'; H.after(9000, () => { sign.textContent = 'POOL CLOSED \u00b7 NO LIFEGUARD ON DUTY' }); return say(H.pick(['no running', 'someone is watching you swim', 'the chair is still wet'])) }
          H.thud(70, 1.6, .6); if (s) [0, .3, .5, .9, 1.2].forEach((w, j) => H.blip(300 + j * 90, .12, .03, 'sine', s.lp, w)); return say(H.pick(['it swallows', 'it is pulling, gently', 'something down there is breathing out']));
        }
        if (k) { fl = { k, t: 0 }; if (s) H.blip(k === 'chair' ? 1318 : 196, 2, .04); return go(k === 'chair' ? 'witness' : 'well') }
        H.disarm();
        const { ro, rd } = ray(px, py);
        if (rd[1] < 0 && ro[1] > WL) { const t = (WL - ro[1]) / rd[1], hx = ro[0] + rd[0] * t, hz = ro[2] + rd[2] * t; if (Math.abs(hx) < 4 && hz > 0 && hz < 25) { st.drop = [hx, hz, 0]; if (s) H.blip(420 + Math.random() * 300, .35, .05) } }
      });
      const cap = H.el('div', 'inset:auto 0 8vh 0;text-align:center;font:italic 15px Georgia;color:#bfe6ee;opacity:0;transition:opacity 2s;pointer-events:none;text-shadow:0 0 10px #000');
      const say = t => { cap.textContent = t; cap.style.opacity = .7; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 4000) };
      H.track(() => clearTimeout(st.capT));
      H.on(window, 'wheel', e => { st.sink = H.clamp(st.sink + e.deltaY * .0005, 0, 1) }, { passive: true });
      H.loop(dt => {
        if (st.drop[2] >= 0) st.drop[2] += dt;
        st.sink = H.clamp(st.sink + (P.down ? dt * .12 : -dt * .015), 0, 1);
        if (st.sink >= 1) { H.lose('pool', 'the bottom of a pool, at night', 'pool'); go(H.fresh(['sea', 'under', 'stillness', 'orbit', 'fever', 'radio', 'aurora', 'laundromat', 'aquarium', 'lighthouse', 'trench'])) }
        const c = cam();
        g?.draw({ DROP: st.drop, SINK: st.sink, FOC: foc(), RO: c.ro, TA: c.ta });
        const k = H.touch ? null : hit(P.x, P.y);
        if (k && k !== hv) { hv = k; if (s) H.blip(k === 'chair' ? 1318 : 196, 1.2, .012, 'sine', s.lp) }
        stage.style.cursor = k ? 'pointer' : ''; hva = k ? Math.min(1, hva + dt * 2.5) : Math.max(0, hva - dt * 2); if (!hva) hv = null;
        x.clearRect(0, 0, cv.w, cv.h); x.save(); x.scale(cv.dpr, cv.dpr);
        const bloom = (key, a, grow) => { const [cx, cy, r] = where(key), rr = r * (1 + grow), gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(200,245,255,${.3 * a})`); gr.addColorStop(.4, `rgba(120,215,235,${.08 * a})`); gr.addColorStop(1, 'rgba(90,200,230,0)'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill() };
        if (hv) bloom(hv, hva * (.8 + .2 * Math.sin(performance.now() / 300)), 0);   // a light comes on under the water, or on the chair's white paint
        const hk = H._arm && performance.now() - H._arm.t < 9000 && !st.gone ? H._arm.k : null; if ((hk === 'chair' || hk === 'drain') && hit(...where(hk)) === hk) bloom(hk, 1 + .3 * Math.sin(performance.now() / 200), .25);   // what you touched stays lit, waiting
        if (fl) { fl.t += dt; bloom(fl.k, 2.6 * Math.max(0, 1 - fl.t / 1.2), fl.t * 1.2); if (fl.t > 1.2) fl = null }
        x.restore();
        sign.style.opacity = 1 - st.sink * 2;
        if (s) { s.lp.frequency.setTargetAtTime(c.ro[1] < WL ? 500 : 3000 - st.sink * 1500, H.ac.currentTime, .1) }
      });
    },
    sound(ac, bus) {
      const lp = H.filter('lowpass', 3000, .7, bus);
      H.osc('sawtooth', 120, H.filter('bandpass', 240, 8, H.gain(.015, lp)));
      H.noise(H.filter('bandpass', 700, .8, H.gain(.02, lp)));
      H.every(1700, () => { if (Math.random() < .5) H.blip(900 + Math.random() * 900, .08, .015, 'sine', lp) });   // drips
      H.clip('pool_room', .3, true);
      // the water against the gutters: two slow rhythms that never line up
      const wg = H.gain(.03, lp), wf = H.filter('bandpass', 520, 1, wg); H.noise(wf); H.lfo(.23, .02, wg.gain); H.lfo(.17, .01, wg.gain); H.lfo(.05, 120, wf.frequency);
      // the pump, under the floor
      const pg = H.gain(.02, lp); H.osc('sine', 58, pg); H.osc('sine', 58.4, pg); H.lfo(.03, .008, pg.gain);
      // the gutter swallows
      H.sometimes(8000, 24000, () => { for (let i = 0, n = 3 + Math.random() * 4; i < n; i++) H.blip(520 - i * 45 + Math.random() * 30, .1, .012, 'sine', lp, i * .13 + Math.random() * .04) });
      // a door in the changing rooms, and whoever let it go
      H.sometimes(25000, 70000, () => { H.thud(150, .5, .5, lp); H.thud(900, .08, .06, lp, .02); for (let i = 1; i < 5; i++) H.thud(700 + Math.random() * 200, .05, .05 / i, lp, 1.2 + i * .6) });
      s = { lp };
    }
  });
}
