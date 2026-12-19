// The kitchen: dusk, a pot on the stove, someone has just stepped out. The phone will ring.
// Raymarched: one warm pendant lamp, the window going from dusk to night. Hold to let the evening go by.
// The phone (answer it), the note on the fridge, the fridge, the window, the clock, the cup, the dark doorway.
{
  let s = null;
  const LINES = ['the chair is still warm', 'someone was just here', 'she always left this light on', 'it smells like dinner', 'you used to do your homework at this table'];
  const MSG = 'hi sweetheart. it\u2019s just me. i was thinking about you. call me back when you can, okay? i love you.';
  const RO = [.3, 1.5, -.45], TA = [.02, 1.22, 4];
  const FRAG = `
uniform float DUSK,RING,OPEN,HH,MM,WH,WM;uniform vec2 LAMP;uniform float FOC;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cyl(vec3 p,vec2 c,float y,float r,float hh){vec2 d=abs(vec2(length(p.xz-c)-r*.5,p.y-y))-vec2(r*.5,hh);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cylS(vec3 p,vec2 c,float y,float r,float hh){vec2 d=abs(vec2(length(p.xz-c),p.y-y))-vec2(r,hh);return min(max(d.x,d.y),0.)+length(max(d,0.));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 furn(vec3 p){
  vec2 r=vec2(bx(p-vec3(-.9,.45,3.7),vec3(2.1,.45,.3)),4.);
  r=U(r,vec2(bx(p-vec3(-.9,.92,3.67),vec3(2.12,.022,.34))-.004,5.));
  r=U(r,vec2(bx(p-vec3(-2.2,1.97,3.82),vec3(.78,.38,.18)),4.));
  r=U(r,vec2(bx(p-vec3(1.8,.93,3.62),vec3(.4,.92,.35))-.04,6.));
  r=U(r,vec2(bx(p-vec3(1.48,1.25,3.22),vec3(.012,.2,.018))-.008,7.));
  r=U(r,vec2(cylS(p,vec2(-1.8,3.62),1.03,.17,.09),8.));
  r=U(r,vec2(cylS(p,vec2(.45,3.48),.995,.045,.055),9.));
  r=U(r,vec2(cylS(p,vec2(.68,3.51),.995,.045,.055),9.));   // a second cup, set out, clean
  r=U(r,vec2(bx(p-vec3(-2.65,1.3,3.97),vec3(.08,.14,.04))-.012,10.));
  r=U(r,vec2(bx(p-vec3(-2.65+RING*.006*sin(T*90.),1.33,3.9),vec3(.032,.12,.028))-.016,10.));
  r=U(r,vec2(bx(p-vec3(-.2,.74,1.5),vec3(.55,.022,.4))-.006,12.));
  r=U(r,vec2(bx(vec3(abs(p.x+.2)-.48,p.y-.37,abs(p.z-1.5)-.33),vec3(.022,.37,.022)),12.));
  r=U(r,vec2(bx(p-vec3(.62,.45,1.05),vec3(.2,.022,.19))-.006,12.));
  r=U(r,vec2(bx(p-vec3(.62,.78,.87),vec3(.19,.26,.018))-.006,12.));
  r=U(r,vec2(bx(vec3(abs(p.x-.62)-.17,p.y-.22,abs(p.z-1.05)-.16),vec3(.017,.22,.017)),12.));
  return r;
}
vec2 lamp(vec3 p){
  float sh=max(length(p-vec3(-.2,2.12,1.5))-.24,1.98-p.y);sh=max(sh,-(length(p-vec3(-.2,2.1,1.5))-.225));
  vec2 r=vec2(sh,11.);
  r=U(r,vec2(length(p.xz-vec2(-.2,1.5))-.006+max(2.3-p.y,0.),7.));
  r=U(r,vec2(length(p-vec3(-.2,2.02,1.5))-.06,13.));
  return r;
}
vec2 map(vec3 p){
  float bw=max(4.-p.z,min(min(p.x-2.32,2.88-p.x),min(2.1-p.y,6.-p.z)));
  vec2 r=vec2(p.y,1.);r=U(r,vec2(2.7-p.y,2.));r=U(r,vec2(bw,3.));r=U(r,vec2(3.+p.x,3.));r=U(r,vec2(3.-p.x,3.));r=U(r,vec2(p.z+2.,3.));
  return U(U(r,furn(p)),lamp(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 view(vec2 w){
  float night=smoothstep(.75,1.,DUSK);
  vec3 sky=mix(mix(vec3(.95,.55,.3),vec3(.16,.12,.25),DUSK),vec3(.01,.015,.04),night);
  vec3 top=mix(mix(vec3(.35,.4,.62),vec3(.05,.06,.16),DUSK),vec3(.0,.005,.02),night);
  vec3 c=mix(sky,top,smoothstep(.0,.9,w.y));
  if(night>0.){vec2 g=floor(w*vec2(90.,60.));float st=step(.985,h2(g));c+=vec3(.9,.9,1.)*st*night*(.5+.5*sin(T*2.+g.x));}
  float hx=floor(w.x*7.),fx=fract(w.x*7.);float hh=.18+.22*h2(vec2(hx,2.));float roof=hh+.12*(1.-abs(fx-.5)*2.)*step(.5,h2(vec2(hx,5.)));
  float tree=.42+.12*n2(vec2(w.x*18.,1.))+.05*n2(vec2(w.x*60.,3.));
  if(w.x<.3&&w.y<tree*smoothstep(.0,.08,.3-w.x)+.0)c=vec3(.01,.012,.015);
  if(w.y<roof){c=vec3(.012,.01,.012);vec2 wg=vec2(fract(w.x*7.*3.),fract(w.y*14.));vec2 wid=vec2(floor(w.x*21.),floor(w.y*14.));
    if(w.y<hh-.03&&abs(wg.x-.5)<.22&&abs(wg.y-.5)<.25&&h2(wid)<smoothstep(.15,.7,DUSK)*.55)c=vec3(1.,.72,.38)*(.7+.3*h2(wid+1.));}
  return c;
}
float lightI(){return 1.;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')}),ta=vec3(${TA.join(',')});vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.01;vec2 hm;for(int i=0;i<110;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0006*t)break;t+=hm.x;if(t>14.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.6),emit=vec3(0);float m=hm.y,spec=.1,gloss=16.;
  if(m==1.){vec2 c=floor(p.xz/.3);float ch=mod(c.x+c.y,2.);alb=mix(vec3(.78,.73,.62),vec3(.5,.16,.13),ch)*(.88+.12*n2(p.xz*9.));spec=.35;gloss=40.;}
  else if(m==2.){alb=vec3(.72,.69,.62);}
  else if(m==3.){alb=vec3(.8,.72,.56)*(.93+.07*step(.5,fract(p.x*7.+p.z*7.)));
    vec2 fl=fract(vec2(p.x+p.z,p.y)*vec2(5.,5.))-.5;alb=mix(alb,vec3(.7,.45,.35),.25*smoothstep(.06,.03,length(fl)));
    if(p.z>3.95&&p.y>.94&&p.y<1.5&&p.x<1.2&&!(p.x>-1.1&&p.x<.6&&p.y>1.1)){vec2 g=abs(fract(vec2(p.x,p.y)*12.5)-.5);alb=vec3(.86,.86,.82)*(1.-.35*step(.44,max(g.x,g.y)));spec=.5;gloss=60.;}
    if(p.z>3.95&&p.x>-1.1&&p.x<.6&&p.y>1.1&&p.y<2.){vec2 w=vec2((p.x+1.1)/1.7,(p.y-1.1)/.9);
      float fr=step(min(min(w.x,1.-w.x)*1.7,min(w.y,1.-w.y)*.9),.035)+step(abs(w.x-.5)*1.7,.016)+step(abs(w.y-.55)*.9,.016);
      if(fr>0.)alb=vec3(.85,.82,.74);else{alb=vec3(0.);emit=view(w)*1.25;}}
    if(p.z>3.95){vec2 cc=vec2(p.x-1.,p.y-2.2);float cr=length(cc);
      if(cr<.17){alb=vec3(.92,.9,.84);float ha=HH/12.*6.2832,ma=MM/60.*6.2832;vec2 hd=vec2(sin(ha),cos(ha)),md=vec2(sin(ma),cos(ma));
        float dh=length(cc-hd*clamp(dot(cc,hd),0.,.08)),dm=length(cc-md*clamp(dot(cc,md),0.,.13));
        float tk=step(.85,fract(atan(cc.x,cc.y)/6.2832*12.+.075/.15*0.))*step(.13,cr);
        if(dh<.009||dm<.006||cr>.155||tk*step(cr,.15)>0.)alb=vec3(.1,.08,.07);spec=.6;}}
    if(abs(p.z-4.)<.03&&p.x>2.24&&p.x<2.96&&p.y<2.18&&!(p.x>2.32&&p.x<2.88&&p.y<2.1)){alb=vec3(.82,.78,.68);spec=.3;}
    if(p.z>4.05){alb=vec3(.05,.045,.04);emit=vec3(.22,.15,.08)*smoothstep(.0,2.1,p.y)*smoothstep(6.,4.3,p.z);}}
  else if(m==4.){alb=vec3(.34,.21,.12)*(.85+.15*n2(vec2(p.x*40.,p.y*3.)));float gx=abs(fract((p.x+3.)/.52)-.5);if(gx>.47)alb*=.5;if(p.z<3.42&&abs(p.y-.83)<.01)alb*=.5;}
  else if(m==5.){alb=vec3(.55,.7,.62)*(.9+.1*h2(floor(p.xz*300.)));spec=.4;gloss=50.;}
  else if(m==6.){alb=vec3(.86,.83,.75)*(OPEN>0.?1.:1.);spec=.6;gloss=70.;
    if(p.z<3.29&&p.x>1.58&&p.x<1.8&&p.y>1.28&&p.y<1.46){alb=vec3(.96,.88,.42);spec=.05;vec2 q=vec2(p.x-1.69,p.y-1.37);if(abs(q.y-.02)<.004&&abs(q.x)<.07||abs(q.y+.02)<.004&&abs(q.x)<.05)alb*=.5;}
    if(p.z<3.29&&abs(p.y-1.62)<.018&&abs(fract((p.x-1.52)/.1)-.5)<.18&&p.x>1.52&&p.x<1.85)alb=vec3(.8,.15,.1);
    if(abs(p.y-1.2)<.006)alb*=.6;
    if(OPEN>0.&&p.z<3.29)emit=vec3(.5,.7,.9)*OPEN*.6;}
  else if(m==7.){alb=vec3(.5);spec=1.;gloss=90.;}
  else if(m==8.){alb=vec3(.07,.12,.25)*(.9+.2*h2(floor(p.xy*200.)));spec=.7;gloss=60.;}
  else if(m==9.){alb=vec3(.85,.8,.68);spec=.5;if(p.y>1.045&&length(p.xz-vec2(.45,3.48))<.04)alb=vec3(.25,.13,.06);}
  else if(m==10.){alb=vec3(.76,.68,.5);spec=.4;gloss=40.;}
  else if(m==11.){alb=vec3(.9,.86,.74);emit=vec3(1.,.82,.55)*(.35+.65*smoothstep(2.05,1.98,p.y));}
  else if(m==12.){alb=vec3(.42,.27,.15)*(.85+.15*n2(vec2(p.x*30.+p.z*30.,p.y*4.)));spec=.3;gloss=30.;}
  else if(m==13.){emit=vec3(4.,3.,2.);}
  vec3 L=vec3(0);
  vec3 lp=vec3(-.2,2.0,1.5);vec3 l=lp-p;float dl=length(l);l/=dl;
  float sh=1.,st=.02;for(int j=0;j<40;j++){float d=furn(p+n*.02+l*st).x;sh=min(sh,7.*d/st);st+=clamp(d,.01,.12);if(st>dl-.1||sh<.01)break;}
  sh=smoothstep(0.,1.,clamp(sh,0.,1.));
  sh*=.12+.88*smoothstep(-.05,.35,l.y);
  vec3 lc=vec3(1.,.72,.42)*2.6;
  float dif=max(dot(n,l),0.);vec3 hv=normalize(l-rd);
  L+=lc*(dif*sh/(1.+dl*dl*.5));
  vec3 spc=lc*pow(max(dot(n,hv),0.),gloss)*spec*sh/(1.+dl*dl*.35);
  vec3 wc=mix(vec3(.55,.42,.4),vec3(.12,.14,.3),DUSK)*(1.-.75*smoothstep(.75,1.,DUSK));
  vec3 wp=vec3(-.25,1.55,3.9);vec3 wl=wp-p;float wd=length(wl);L+=wc*max(dot(n,wl/wd),0.)*max(dot(-wl/wd,vec3(0,0,-1)),0.)*1.6/(1.+wd*wd*.4);
  if(OPEN>0.){vec3 fp=vec3(1.8,1.,3.1);vec3 fl=fp-p;float fd=length(fl);L+=vec3(.5,.7,.9)*OPEN*max(dot(n,fl/fd),0.)/(1.+fd*fd);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.06;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.2,0.,1.);
  vec3 col=alb*(L+vec3(.085,.065,.05))*ao+spc+emit;
  col+=vec3(1.,.75,.45)*.035/(length(uv-LAMP)+.04);
  col=col/(1.+col*.45);col=pow(col,vec3(.92));
  col*=vec3(1.04,1.,.92);
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.03;
  col*=1.-.4*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('kitchen', {
    title: 'home', color: '#ffbe78', wet: .35,
    enter() {
      s = null;
      const st = { min: 18 * 60 + 40, ring: 12, ringing: 0, call: false, sips: 0, open: 0, gone: false, line: null, lineT: 6, dial: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const g = H.shader(FRAG, { scale: .7 });
      const cv = H.canvas2d(), x = cv.x;
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.3 ? 1.25 * a / 1.3 : 1.25 };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      // a thing just out of frame still answers at the edge of it (narrow screens lose the phone and the doorway)
      const box = (a, b, pad = 6) => { const [x0, y0] = proj(a), [x1, y1] = proj(b); let l = Math.min(x0, x1) - pad, r = Math.max(x0, x1) + pad; if (r < 28) [l, r] = [-8, 28]; if (l > innerWidth - 28) [l, r] = [innerWidth - 28, innerWidth + 8]; return [l, Math.min(y0, y1) - pad, r, Math.max(y0, y1) + pad] };
      const inBox = (px, py, a, b, pad) => { const [l, t, r, bt] = box(a, b, pad); return px > l && px < r && py > t && py < bt };
      const ORDER = ['phone', 'note', 'cup', 'pot', 'clock', 'fridge', 'win', 'door'], hit = (px, py) => ORDER.find(k => inBox(px, py, ...HOT[k]));
      const HOT = { phone: [[-2.76, 1.48, 3.9], [-2.54, 1.12, 3.9]], note: [[1.58, 1.47, 3.24], [1.81, 1.27, 3.24]], fridge: [[1.4, 1.85, 3.26], [2.2, 0, 3.26]], win: [[-1.1, 2, 4], [.6, 1.1, 4]], clock: [[.83, 2.37, 4], [1.17, 2.03, 4]], cup: [[.38, 1.07, 3.48], [.52, .93, 3.48]], pot: [[-1.99, 1.2, 3.62], [-1.61, .94, 3.62]], door: [[2.32, 2.1, 4], [2.88, 0, 4]] };
      const note = H.el('div', 'position:absolute;inset:auto;padding:14px 18px;background:#f4e48c;color:#4a3a1a;font:italic 15px/1.6 Georgia;box-shadow:0 8px 24px rgba(0,0,0,.5);transform:rotate(-3deg);opacity:0;transition:opacity .4s;pointer-events:none');
      const ph = H.phrase(), esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
      note.innerHTML = ph && Math.random() < .45   // she found your letter
        ? `\u201c${esc(ph)}\u201d<br>i found this.<br>i\u2019m not angry. \u2014 m`
        : 'dinner\u2019s in the oven.<br>don\u2019t wait up.<br>love you \u2014 m';
      const thought = H.el('div', 'position:absolute;inset:auto 0 7vh 0;text-align:center;font:italic 15px Georgia;color:rgba(255,225,190,0);transition:color 2s;pointer-events:none;text-shadow:0 0 10px #000');
      H.track(() => { stage.style.cursor = '' });
      let hv = null, hva = 0, fl = null;   // what the hand is near, how warm it has grown; the flare when you take it
      const say = t => { H.whisper(t, 2500); thought.textContent = t; thought.style.color = 'rgba(255,225,190,.55)'; H.after(3500, () => { thought.style.color = 'rgba(255,225,190,0)' }) };
      // first touch plays, the second goes through: the thing you touched stays awake a while, waiting for you
      const held = () => H._arm && performance.now() - H._arm.t < 9000 ? H._arm.k : null;
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX, py = e.clientY, night = st.min > 21 * 60 + 15, k = hit(px, py);
        if (!k) return H.disarm();
        if (k === 'pot') {   // a toy: the lid rattles, the steam comes up all at once
          [0, .07, .15, .26].forEach(w => H.after(w * 1000, () => H.thud(2600 + Math.random() * 900, .06, .12)));
          const [px0, py0] = proj([-1.8, 1.13, 3.62]); for (let i = 0; i < 16; i++) steam.push({ x: px0 + (Math.random() - .5) * 40, y: py0 - Math.random() * 20, a: .3, r: 8 + Math.random() * 10, v: 40 + Math.random() * 40 });
          return say(H.pick(['don\u2019t let it boil over', 'she\u2019ll be back for it', 'it has been simmering for years', 'whatever it is, it is almost ready']));
        }
        if (k === 'phone') {
          if (st.ringing > 0 && !st.call) { fl = { k, t: 0 }; st.call = true; st.ringing = 0; H.thud(400, .2, .5); H.voice('kitchen_voicemail', MSG, 1.15, .82, .75); H.lose('message', 'a voicemail: \u201ccall me back when you can\u201d', 'kitchen') }
          else if (!st.call && !H.arm('phone')) { st.ring1 = 1.3; H.after(1900, () => H.thud(520, 1.3, .14)); H.after(3400, () => H.thud(380, 1.7, .11)); H.after(1800, () => say('it rang once. someone on the line is breathing')) }   // it rings once, and someone is there
          else if (!st.call) { fl = { k, t: 0 }; st.dial = 3; H.thud(400, .2, .5) }
          return;
        }
        if (k === 'clock' || k === 'fridge' || k === 'win' || k === 'door') {
          if (!H.arm(k)) {
            if (k === 'clock') { st.min += 41 + Math.random() * 30; [0, .12, .24].forEach(w => H.after(w * 1000, () => H.thud(3200, .03, .2))); return say('it is later than you thought') }
            if (k === 'fridge') { H.thud(90, .6, .3); return say(H.pick(['it is so cold in there', 'there is nothing in it but light', 'it hums like someone is inside'])) }
            if (k === 'win') { st.fogW = H.pick(['hi', 'home', 'm', 'come back', night ? 'look up' : 'the sea']); return say(night ? 'your breath fogs the glass. the stars come out' : 'your breath fogs the glass. the sea is that way') }
            H.thud(140, .9, .25); return say(H.pick(['is that you?', 'the hall goes further than it used to', 'someone is on the stairs', 'the hall light is on']));
          }
          fl = { k, t: 0 };
        }
        if (k === 'note') { if (H.touch && !(st.noteT > 0)) { st.noteT = 5; return } fl = { k, t: 0 }; return go('letters') }   // a finger reads it first, then takes it
        if (k === 'cup') { st.sips++; say(['it\u2019s still warm', 'just how you like it', 'you finish it'][Math.min(2, st.sips - 1)]); if (st.sips >= 3) H.after(1500, () => go('drive')); return }
        if (k === 'clock') return go('waiting');
        if (k === 'fridge') { st.fridge = 1; return H.after(1100, () => go('snow')) }
        if (k === 'win') return go(night ? 'orbit' : 'sea');
        if (k === 'door') return go(H.fresh(['attic', 'attic', 'fort', 'stairwell', 'hotel', 'dollhouse', 'raincheck', 'dusk', 'stranger']));
      });
      H.track(() => window.speechSynthesis?.cancel());
      const steam = [];
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr, fast = P.down ? 30 : 1;
        st.min += dt * fast / 4;
        const dusk = H.clamp((st.min - 18 * 60 - 40) / 170, 0, 1);
        st.ring -= dt * fast;
        if (st.ring <= 0 && !st.call) { st.ringing = 9; st.ring = 70 }
        if (st.ringing > 0) { st.ringing -= dt; if (st.ringing <= 0 && !st.call) H.lose('missed', 'a call you didn\u2019t answer', 'kitchen') }
        if (st.dial > 0) { st.dial -= dt; if (st.dial <= 0) go('nowhere/the-number-you-dialed') }
        st.open = H.clamp(st.open + (st.fridge ? dt * 1.5 : ((held() === 'fridge' ? .6 : 0) - st.open) * Math.min(1, dt * 3)), 0, 1);   // ajar while you decide
        if (st.ring1 > 0) st.ring1 -= dt;
        const [lx, ly] = proj([-.2, 1.98, 1.5]);
        g?.draw({ DUSK: dusk, RING: st.ringing > 0 && (st.ringing % 3) > 1.2 || st.ring1 > 0 ? 1 : 0, OPEN: st.open, HH: (st.min / 60) % 12, MM: st.min % 60, WH: H.motif.clock.h12, WM: H.motif.clock.m, LAMP: [(lx - innerWidth / 2) / innerHeight, -(ly - innerHeight / 2) / innerHeight], FOC: foc() });
        // steam from the pot and the cup
        const pot = proj([-1.8, 1.13, 3.62]), cup = proj([.45, 1.06, 3.48]);
        if (Math.random() < .6) steam.push({ x: pot[0] + (Math.random() - .5) * 18, y: pot[1], a: .16, r: 5, v: 26 });
        if (Math.random() < .2) steam.push({ x: cup[0] + (Math.random() - .5) * 4, y: cup[1], a: .12, r: 2, v: 14 });
        x.clearRect(0, 0, W, Hh); x.save(); x.scale(d, d);
        for (let i = steam.length - 1; i >= 0; i--) {
          const p = steam[i]; p.y -= p.v * dt; p.x += Math.sin(now * 1.7 + p.y * .03) * 10 * dt; p.r += 7 * dt; p.a -= dt * .055;
          if (p.a <= 0) { steam.splice(i, 1); continue }
          const gr = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(255,240,225,${p.a})`); gr.addColorStop(1, 'rgba(255,240,225,0)');
          x.fillStyle = gr; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
        }
        // the thing under your hand warms, like a lamp turned toward it; the one you take flares
        const k = H.touch ? null : hit(P.x, P.y);
        if (k && k !== hv) { hv = k; if (s) H.blip(k === 'phone' ? 1046 : 520 + ORDER.indexOf(k) * 66, 1.1, .012) }
        stage.style.cursor = k ? 'pointer' : ''; hva = k ? Math.min(1, hva + dt * 2.5) : Math.max(0, hva - dt * 2); if (!hva) hv = null;
        const glowAt = (key, a, grow) => { const [l, t, r, b] = box(...HOT[key]), cx = H.clamp((l + r) / 2, 0, innerWidth), cy = (t + b) / 2, rr = Math.min(Math.max(r - l, b - t), 160) * (.9 + grow) + 24;
          const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(255,222,175,${.26 * a})`); gr.addColorStop(.4, `rgba(255,190,120,${.1 * a})`); gr.addColorStop(1, 'rgba(255,170,100,0)'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill() };
        if (hv) glowAt(hv, hva * (.85 + .15 * Math.sin(now * 3)), 0);
        const hk = held(); if (HOT[hk] && !st.gone) glowAt(hk, .75 + .3 * Math.sin(now * 4), .2);   // what you touched stays lit, waiting
        if (hk === 'win' && st.fogW) {   // breath on the window, and something written in it from the other side
          const [l, t, r, b] = box(...HOT.win, 0); x.fillStyle = 'rgba(225,230,240,.16)'; x.fillRect(l, t, r - l, b - t);
          x.save(); x.translate((l + r) / 2, (t + b) / 2); x.scale(-1, 1); x.font = `italic ${(b - t) * .28 | 0}px Georgia`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(10,12,20,.4)'; x.fillText(st.fogW, 0, 0); x.restore();
        }
        if (fl) { fl.t += dt; glowAt(fl.k, 2.6 * Math.max(0, 1 - fl.t / 1.2), fl.t * 1.6); if (fl.t > 1.2) fl = null }
        x.restore();
        const n0 = proj([1.58, 1.47, 3.24]);
        if (st.noteT > 0) st.noteT -= dt;
        const hov = inBox(P.x, P.y, ...HOT.note) && !H.touch || st.noteT > 0;
        note.style.opacity = hov ? 1 : 0; note.style.left = (n0[0] - 190) + 'px'; note.style.top = (n0[1] - 30) + 'px';
        st.lineT -= dt;
        if (st.lineT <= 0) { thought.textContent = H.pick(LINES); thought.style.color = 'rgba(255,225,190,.55)'; H.after(6000, () => { thought.style.color = 'rgba(255,225,190,0)' }); st.lineT = 25 + Math.random() * 20 }
        if (s) {
          const t = H.ac.currentTime;
          s.ring.gain.setTargetAtTime((st.ringing > 0 && (st.ringing % 3) > 1.2 || st.ring1 > 0) && Math.sin(now * 125) > 0 ? .06 : 0, t, .004);
          s.dial.gain.setTargetAtTime(st.dial > 0 ? .05 : 0, t, .01);
          if ((st.tick = (st.tick || 0) - dt * fast) <= 0) { st.tick = 1; H.thud(3200, .03, .15) }
        }
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 250, .7, H.gain(.04, bus)));
      H.osc('sine', 55, H.gain(.015, bus)); H.osc('sine', 110.3, H.gain(.006, bus));
      H.noise(H.filter('bandpass', 1400, 2, H.gain(.006, bus)));
      const radio = H.gain(.012, H.filter('lowpass', 700, .5, bus));   // music from another room
      const prog = [[220, 277.2, 329.6], [196, 246.9, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
      const vs = prog[0].map(f => H.osc('triangle', f, radio)); let k = 0;
      H.every(3200, () => { k = (k + 1) % prog.length; vs.forEach((o, i) => o.frequency.setTargetAtTime(prog[k][i], H.ac.currentTime, .3)) });
      const ring = H.gain(0, bus); H.osc('sine', 1046, ring); H.osc('sine', 1318, ring);
      const dial = H.gain(0, bus); H.osc('sine', 350, dial); H.osc('sine', 440, dial);
      H.clip('kitchen_room', .3, true);
      s = { ring, dial };
    }
  });
}
