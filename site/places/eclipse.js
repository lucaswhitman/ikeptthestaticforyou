// The eclipse: a black disc slides over the sun above a low plain. The light goes wrong before it goes out.
// Totality lasts as long as you keep looking at it. Look away and the day comes back, from the other side.
{
  let s = null;
  const HZ = -.17, RS = .05, SUNY = .2, FOC = .6, BY = HZ - .07;
  const FRAG = `
uniform float PH,F,TOT,STARS,DR,RM,BEND,SEC,FL,HG,HGX,TX,STIR,PSH;
uniform vec2 PT,PS;
const float HZ=${HZ},RS=${RS},FOC=${FOC},BY=${BY};
const vec2 SUN=vec2(0.,${SUNY});
const vec2 DIR=vec2(.94,.342);
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+7.1;a*=.5;}return v;}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// the corona: hair in water. q in sun radii from the sun's centre
float corona(vec2 q){
  float r=length(q);
  vec2 bd=normalize(PS-SUN+vec2(0.,-.0001));
  q-=bd*BEND*max(r-1.,0.)*.62*smoothstep(0.,2.2,r-1.);   // sometimes it leans toward whoever is looking
  r=length(q);vec2 u=q/r;
  float wob=(r-1.)*.3*(n3(vec3(u*1.4,T*.06+r*.2))-.5);
  u=mat2(cos(wob),-sin(wob),sin(wob),cos(wob))*u;
  float big=n3(vec3(u*2.1,3.+T*.012));
  float fine=n3(vec3(u*8.,r*.3-T*.035))*.55+n3(vec3(u*23.,r*.18+7.+T*.02))*.3+n3(vec3(u*61.,r*.1))*.15;
  float e=pow(abs(dot(u,vec2(.93,.37))),1.6);
  float n=mix(3.9,1.55,e*(.35+.65*big));
  float I=pow(r,-n)*(.3+2.6*fine*fine)*(.5+big)*1.25;
  I+=(1.-e)*pow(n3(vec3(u*34.,2.)),5.)*pow(r,-3.2)*1.6;   // the fine plumes at the poles
  I+=2.2*exp(-(r-1.)*5.)+.25/(r*r);
  return I*smoothstep(.985,1.02,r);
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float px=1.5/R.y;
  float L=pow(F,.42);
  float dark=(1.-L)*(1.-L);
  vec2 moon=SUN+DIR*PH*RS;
  float ds=length(p-SUN),dm=length(p-moon);
  float limb=1.+.006*(n2(vec2(atan(p.y-moon.y,p.x-moon.x)*30.,1.))-.5);
  float mm=smoothstep(RM*RS*limb+px,RM*RS*limb-px,dm);
  // ---------- sky
  float up=max(p.y-HZ,0.);
  vec3 day=mix(vec3(.66,.78,.9),vec3(.17,.4,.78),pow(min(up*1.7,1.),.6));
  day+=vec3(1.,.85,.6)*.2*exp(-up*7.);
  float lum=dot(day,vec3(.3,.5,.2));
  float sat=.2+.8*smoothstep(0.,.55,F);
  day=mix(vec3(lum)*vec3(.8,.88,.98),day,sat);   // the colour drains toward pewter
  vec3 nite=mix(vec3(.055,.07,.14),vec3(.012,.016,.04),pow(min(up*1.5,1.),.7));
  float gl=exp(-up*(9.+3.*n2(vec2(p.x*2.,3.))));
  float hgb=1.+HG*1.6*exp(-pow((p.x-HGX)*4.,2.));
  vec3 glow=(vec3(1.,.42,.12)*gl*gl+vec3(.9,.3,.28)*gl*.45+vec3(.3,.2,.4)*sqrt(gl)*.22)*hgb;   // sunset on every horizon at once
  float cl=smoothstep(.5,.75,fbm(vec2(p.x*2.2+3.,up*38.)))*exp(-up*14.);   // a far bank of cloud lying along it
  glow*=1.-.6*cl;
  vec3 sky=day*L+(nite+glow*.85)*dark;
  // stars and two planets, out in daytime
  vec2 sc=floor(p*150.),sf=fract(p*150.)-.5;float sh=h1(sc);
  float st=step(.985,sh)*smoothstep(.22,0.,length(sf-(h2(sc)-.5)*.6))*(.4+.6*fract(sh*91.))*(.75+.25*sin(T*3.+sh*90.));
  sky+=vec3(.85,.9,1.)*st*STARS*smoothstep(.02,.2,up);
  float pl=smoothstep(.16,0.,F);
  vec2 v1=SUN+vec2(-.23,-.1),v2=SUN+vec2(.17,.14);
  sky+=vec3(1.,.97,.9)*pl*(.000022/(dot(p-v1,p-v1)+.000012))+vec3(1.,.85,.7)*pl*STARS*(.000006/(dot(p-v2,p-v2)+.000008));
  // ---------- the sun, what is left of it
  float sun=smoothstep(RS+px,RS-px,ds)*(1.-mm);
  float bloom=pow(F,.55)*(exp(-ds*15.)*.3+.0017/(ds*ds+.006)+.12*exp(-ds*3.))*(1.-mm);
  sky*=1.-.16*mm*smoothstep(.0,.3,F);
  sky+=vec3(1.,.96,.88)*bloom;
  sky=mix(sky,vec3(1.3,1.25,1.15),sun*step(.0002,F));
  // corona, prominences
  float cv=max(TOT,DR*.35);
  if(cv>.001&&ds<.8){
    vec2 q=(p-SUN)/RS;float c=corona(q)*(1.-mm);
    sky+=vec3(.9,.94,1.)*c*cv*(.75+FL*.5)*smoothstep(.8,.5,ds);
    float a=atan(q.y,q.x),r=length(q);
    float pr=0.;
    pr+=exp(-pow((a-.6)*9.,2.))*smoothstep(1.13+FL*.06,1.0,r+.03*sin(a*40.+T));
    pr+=exp(-pow((a+2.1)*14.,2.))*smoothstep(1.1+FL*.06,1.0,r+.02*sin(a*60.-T*.7));
    pr+=exp(-pow((a-2.75)*20.,2.))*smoothstep(1.08+FL*.08,1.0,r);
    pr+=.35*smoothstep(1.035,1.,r);   // the chromosphere: a thin red thread all the way round
    sky+=vec3(1.,.2,.34)*pr*(1.-mm)*smoothstep(.99,1.01,r)*cv*(1.2+FL);
  }
  // Baily's beads and the diamond
  if(DR>.001){
    vec2 bp=SUN-DIR*sign(PH)*RS*.995;vec2 d=p-bp;float dd=dot(d,d);
    float g=.00011/(dd+.000012)+.5*exp(-abs(d.x)*90.)*exp(-abs(d.y)*900.)+.3*exp(-abs(d.y)*120.)*exp(-abs(d.x)*900.)+exp(-sqrt(dd)*16.)*.5;
    for(int i=0;i<4;i++){float fi=float(i)-1.5;vec2 n=vec2(-DIR.y,DIR.x);vec2 b2=SUN+normalize(-DIR*sign(PH)+n*fi*.11)*RS*.995;
      g+=(.000012/(dot(p-b2,p-b2)+.000004))*smoothstep(.45,1.,DR)*step(.3,h1(vec2(fi,floor(abs(PH)*160.))));}
    sky+=vec3(1.,.97,.92)*g*DR;
  }
  // something else, already there
  float sd=length(p-(SUN+vec2(.105,.052)));
  sky*=1.-SEC*smoothstep(RS*.46+px,RS*.46-px,sd);
  vec3 col=sky;
  // ---------- the plain
  float ridge=HZ+.006*fbm(vec2(p.x*5.,1.))+.004;
  if(p.y<ridge){
    float z=FOC/max(HZ-p.y,.0012);vec2 w=vec2(p.x*z/FOC,z);
    float fog=1.-exp(-z*.035);
    float df=exp(-z*.085);
    float n=fbm(w*.55+3.),tuft=mix(.5,fbm(w*3.7+n*3.),df),blade=mix(.5,n2(w*24.)*.6+n2(w*61.+9.)*.4,df*df);
    vec3 g=mix(vec3(.5,.43,.22),vec3(.3,.34,.15),smoothstep(.3,.7,n));
    g*=.55+.6*tuft+.75*(blade-.5);
    g=mix(g,vec3(.52,.5,.4),fog*.7);
    float gl2=dot(g,vec3(.3,.5,.2));g=mix(vec3(gl2)*vec3(.82,.9,.98),g,sat);
    // shadows: the tree's, thrown toward you, and yours
    float alt=.553,sa=.525;   // the sun's height, and its sine
    float z0=FOC/(HZ-BY);vec2 tb=vec2(TX*z0/FOC,z0);
    vec2 cc=vec2(w.x-tb.x,(w.y-(z0-5.9))*sa);
    float can=length(cc)-1.75-.55*(fbm(w*1.4)-.5)-.2*(n2(w*5.)-.5);
    float soft=.03+.5*F;
    float shd=smoothstep(soft,-soft*.3,can);
    float tr=max(abs(w.x-tb.x)-.09-.05*smoothstep(z0-1.,z0,w.y),max(z0-6.4-w.y,w.y-z0));
    shd=max(shd,smoothstep(soft*.3,0.,tr));
    // light through the leaves: every gap is a pinhole, every spot an image of the sun
    float dap=0.;
    if(can<.5){
      vec2 c=vec2(w.x,w.y*sa);
      for(int k=0;k<2;k++){
        float cs=k==0?.46:.27;vec2 g0=c/cs+float(k)*17.3,id=floor(g0);
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 cid=id+vec2(i,j),hh=h2(cid);float h=h1(cid+3.7);
          if(h<.3)continue;
          vec2 ctr=(cid+.5+(hh-.5)*.8)*cs-float(k)*17.3*cs;
          vec2 pc=vec2(PT.x,PT.y*sa)-ctr;float pd=length(pc);
          ctr+=vec2(sin(T*1.1+h*40.),cos(T*.9+h*31.))*.035*cs*3.;
          ctr-=pc/(pd+.05)*STIR*exp(-pd*.9)*.3*sin(T*9.+h*50.);
          float rr=cs*(.2+.24*h);vec2 qd=(c-ctr)/rr;
          float e=.07+.25*F;
          float im=smoothstep(1.+e,1.-e,length(qd))*(1.-smoothstep(RM+e,RM-e,length(qd+vec2(DIR.x,-DIR.y)*PH)));
          dap=max(dap,im*(.55+.45*h));
        }
      }
    }
    shd*=1.-dap*.95;
    // you
    vec2 me=w-PT;float t=-me.y,ax=abs(me.x);
    float body=max(abs(ax-.075)-.05,max(-t,t-.9));   // legs
    body=min(body,max(ax-mix(.13,.19,smoothstep(.8,1.4,t)),max(.8-t,t-1.46)));   // the coat
    body=min(body,max(abs(ax-.2)-.04,max(.85-t,t-1.42)));   // arms, a little away from the sides
    body=min(body,length(vec2(me.x,(t-1.66)*.62))-.11);   // the head, drawn long by the low sun
    float ms=.012+.14*F;
    shd=max(shd,smoothstep(ms,-ms,body)*PSH);
    // shadow bands, just before and just after
    float sb=smoothstep(.06,.004,F)*step(.00005,F);
    float bands=sin((w.x*.6+w.y*.33)*3.4+fbm(w*.4+T*.1)*6.-T*4.)*exp(-z*.06);
    float direct=(1.-shd*.82)*(1.+sb*.34*bands);
    vec3 lit=g*(.16+direct*.95)*L;
    lit+=g*vec3(1.,.85,.55)*.5*L*exp(-abs(p.x)*4.)*fog*(1.-shd);   // the grass lit from behind, toward the sun
    vec3 ng=g*vec3(.1,.115,.17)*(.6+.8*(1.-fog))+vec3(.9,.4,.2)*.3*pow(fog,3.)*hgb*(.6+.8*tuft)+g*vec3(.8,.85,1.)*.05*exp(-abs(p.x)*3.)*TOT;
    col=lit+ng*dark;
    col=mix(col,sky,smoothstep(ridge-.004,ridge,p.y)*.6);
  }
  // ---------- the tree, between you and it
  vec2 tp=p-vec2(TX,BY);
  if(abs(tp.x)<.2&&tp.y>-.01&&tp.y<.42){
    float lean=.012*sin(tp.y*9.)+.02*tp.y;
    float trunk=abs(tp.x-lean)-(.011-.02*tp.y)-.004*n2(vec2(tp.y*40.,2.));
    trunk=max(trunk,tp.y-.2);
    float b1=abs((tp.x-lean)-(tp.y-.13)*.7)-.004;b1=max(b1,max(.13-tp.y,tp.y-.24));
    float b2=abs((tp.x-lean)+(tp.y-.1)*.55)-.004;b2=max(b2,max(.1-tp.y,tp.y-.26));
    float d=1e3;
    d=min(d,length((tp-vec2(.005,.25))*vec2(1.,1.2))-.1);d=min(d,length(tp-vec2(-.075,.2))-.062);d=min(d,length(tp-vec2(.085,.21))-.066);d=min(d,length(tp-vec2(.03,.31))-.06);d=min(d,length(tp-vec2(-.05,.29))-.05);
    mat2 rt=mat2(.8,-.6,.6,.8);
    d+=.06*(fbm(rt*tp*17.+1.7)-.5)+.035*(fbm(tp*55.)-.5)+.02*(fbm(rt*tp*140.)-.5);
    float leaf=smoothstep(.003,-.003,d);
    float holes=smoothstep(.57,.66,fbm(rt*tp*60.+5.))*smoothstep(-.06,-.004,d)+smoothstep(.62,.7,fbm(tp*33.+9.))*smoothstep(-.1,-.02,d);
    leaf*=1.-clamp(holes,0.,1.);
    float m=max(leaf,max(smoothstep(px,-px,trunk),max(smoothstep(px,-px,b1),smoothstep(px,-px,b2))));
    vec3 tc=vec3(.05,.085,.035)*L*(.7+.6*n2(tp*120.))+vec3(.3,.42,.1)*L*smoothstep(-.025,.0,d)*.6*leaf;
    float tl=dot(tc,vec3(.3,.5,.2));tc=mix(vec3(tl),tc,sat);
    col=mix(col,tc+vec3(.004,.004,.008)*dark,m);
  }
  col*=1.-.28*dot(p,p);
  col+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.016;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.92)),1.);
}`;
  H.place('eclipse', { noStill: true,
    title: 'the eclipse', color: '#e8e2d0', wet: .45,
    enter() {
      s = null;
      const sh = H.shader(FRAG, { scale: .7 }); if (!sh) return;
      const ov = H.canvas2d(), x = ov.x;
      const asp = () => innerWidth / innerHeight, TX = () => Math.min(.115, asp() * .07);
      const toP = (cx, cy) => [(cx - innerWidth / 2) / innerHeight, .5 - cy / innerHeight], toS = (px, py) => [px * innerHeight + innerWidth / 2, (.5 - py) * innerHeight];
      // the sky's clockwork
      const st = { ph: 1.35, mode: 'in', hold: 0, away: 0, day: 0, rm: 1.045, bend: 0, sec: 0, tot: 0, stars: 0, fl: 0, hg: 0, hgx: 0, stir: 0, freeze: false };
      const roll = () => { const r = Math.random(); st.bend = st.sec = 0; st.rm = 1.045; if (r < .2) { st.rm = 1.17; st.bend = 1 } else if (r < .36) st.sec = 1 };
      roll();
      const frac = (d, rm) => {   // how much of the sun is still showing
        if (d >= 1 + rm) return 1; if (d <= rm - 1) return 0;
        const a = Math.acos(H.clamp((d * d + 1 - rm * rm) / (2 * d), -1, 1)), b = Math.acos(H.clamp((d * d + rm * rm - 1) / (2 * d * rm), -1, 1));
        return 1 - (a + rm * rm * b - .5 * Math.sqrt(Math.max(0, (-d + 1 + rm) * (d + 1 - rm) * (d - 1 + rm) * (d + 1 + rm)))) / Math.PI;
      };
      // birds: a few, wheeling; they go to roost in the tree when the light fails
      const birds = [...Array(H.touch ? 7 : 11)].map((_, i) => ({ x: Math.random() * innerWidth, y: innerHeight * (.15 + Math.random() * .3), vx: 40 - Math.random() * 80, vy: 0, ph: Math.random() * 6, in: false, seat: [(Math.random() - .5) * .14, .2 + Math.random() * .13], r: Math.random() }));
      let burst = 0, gone = false, hot = '', F = 1, L = 1, dogT = 0, lastF = 1;
      const hit = (cx, cy) => {
        const [px, py] = toP(cx, cy), tx = TX();
        if (st.tot > .7 && Math.hypot(px, py - SUNY) < RS * st.rm * 1.45) return 'disc';
        if (Math.abs(px - tx) < .13 && py > BY - .01 && py < BY + .39 && (py > BY + .15 || Math.abs(px - tx) < .03)) return 'tree';
        if (st.tot > .5 && Math.abs(py - HZ - .012) < .04) return 'glow';
        return null;
      };
      const bark = () => { if (!s) return; const n = 2 + (Math.random() * 3 | 0), f = 300 + Math.random() * 60; for (let i = 0; i < n; i++) { H.blip(f * (1 - i * .03), .13, .022, 'sawtooth', s.far, i * .32 + Math.random() * .05); H.thud(700, .1, .03, s.far, i * .32) } };
      H.on(stage, 'pointerdown', e => {
        if (gone) return; const h = hit(e.clientX, e.clientY);
        if (!h) { H.disarm(); return }
        if (h === 'disc') { if (H.arm('disc')) { gone = true; H.lose('eclipse', 'the sun, for as long as you kept looking', 'eclipse'); H.tone(41, .12, .3, 3); return H.after(700, () => H.go(H.fresh(['orbit', 'well', 'wheels']))) } st.fl = 1; H.tone(110, .05, .4, 4); H.tone(164.8, .03, .8, 4) }
        if (h === 'glow') { if (H.arm('glow')) { gone = true; return H.after(500, () => H.go(H.fresh(['wheat', 'lighthouse', 'sea']))) } st.hg = 1; st.hgx = toP(e.clientX, e.clientY)[0]; H.after(600, bark) }
        if (h === 'tree') { if (H.arm('tree')) { gone = true; H.hush(2500, .6, .08, .2, 2); return H.after(500, () => H.go(H.fresh(['garden', 'starlings']))) } burst = 5; H.hush(1800, .7, .09, .05, 1.4); for (let i = 0; i < 6; i++) H.thud(900 + Math.random() * 900, .04, .05, H.bus, i * .05 + Math.random() * .04) }
      });
      H.track(() => { stage.style.cursor = '' });
      H.loop((dt, now) => {
        // ---- where the moon is
        const edge = st.rm - 1, gaze = H.touch ? P.down : Math.hypot(...((q) => [q[0], q[1] - SUNY])(toP(P.x, P.y))) < .15;
        if (!st.freeze) {
          if (st.mode === 'in') { st.ph -= dt * (st.ph > .25 ? .046 : .03); if (st.ph <= edge * .5) { st.mode = 'tot'; st.hold = st.away = 0 } }
          else if (st.mode === 'tot') {
            st.hold += dt; st.away = gaze ? 0 : st.away + dt; st.ph += (0 - st.ph) * dt * .2;
            if (st.hold > (H.touch ? 10 : 8) && st.away > (H.touch ? 2.5 : 1.6)) st.mode = 'out';
          }
          else if (st.mode === 'out') { st.ph -= dt * (st.ph > -.3 ? .035 : .06); if (st.ph < -(2.05 + edge)) { st.mode = 'day'; st.day = 0 } }
          else { st.day += dt; if (st.day > 24) { st.mode = 'in'; st.ph = 2.05 + edge; roll() } }
        }
        const d = Math.abs(st.ph), total = d < edge;
        F = st.mode === 'day' ? 1 : frac(d, st.rm); L = Math.pow(F, .42);
        st.tot += ((total ? 1 : 0) - st.tot) * Math.min(1, dt * (total ? 1.1 : 3)); st.stars += ((total ? 1 : 0) - st.stars) * Math.min(1, dt * (total ? .45 : 2.5));
        const g = d - edge, dr = g > 0 && st.mode !== 'day' ? Math.min(1, g / .012) * Math.exp(-g * 11) : 0;
        st.fl = Math.max(0, st.fl - dt * .35); st.hg = Math.max(0, st.hg - dt * .22); st.stir += (Math.min(1, P.speed / 14) - st.stir) * Math.min(1, dt * 3);
        // your shadow: only when you stand on the ground, and only while there is a sun to throw it
        const [px, py] = toP(P.x, P.y), onG = py < HZ - .02, z = FOC / Math.max(HZ - py, .002);
        sh.draw({ PH: st.ph, F, TOT: st.tot, STARS: st.stars, DR: dr, RM: st.rm, BEND: st.bend * st.tot, SEC: st.sec * st.stars, FL: st.fl, HG: st.hg, HGX: st.hgx, TX: TX(), STIR: st.stir, PSH: onG ? 1 : 0, PS: [px, py], PT: onG ? [px * z / FOC, z] : [px, py] });
        // ---- birds
        const W = ov.w, Hh = ov.h, dp = ov.dpr; x.clearRect(0, 0, W, Hh);
        burst = Math.max(0, burst - dt);
        const roost = L < .5 && burst <= 0, [tsx, tsy] = toS(TX(), BY);
        for (const b of birds) {
          const [sx, sy] = [tsx + b.seat[0] * innerHeight, tsy - b.seat[1] * innerHeight];
          if (b.in) { if (!roost && (burst > 0 || Math.random() < dt * .25)) { b.in = false; b.x = sx; b.y = sy; b.vx = (Math.random() - .5) * 260; b.vy = -60 - Math.random() * 90 } else continue }
          let ax, ay;
          if (roost) { const dx = sx - b.x, dy = sy - b.y, dd = Math.hypot(dx, dy); if (dd < 9) { b.in = true; continue } ax = dx / dd * 150; ay = dy / dd * 150 }
          else { const hx = innerWidth * (.5 + .36 * Math.sin(now * .11 + b.ph)), hy = innerHeight * (.2 + .13 * Math.sin(now * .17 + b.ph * 2)); ax = (hx - b.x) * .35 + Math.sin(now * 1.3 + b.ph * 3) * 50; ay = (hy - b.y) * .35 + Math.cos(now * 1.7 + b.ph) * 30 }
          b.vx += ax * dt; b.vy += ay * dt; const sp = Math.hypot(b.vx, b.vy), mx = roost ? 170 : 95 + 40 * b.r + burst * 30; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp }
          b.x += b.vx * dt; b.y += b.vy * dt;
          const fl = Math.sin(now * (13 + b.r * 4) + b.ph), sz = (4.5 + b.r * 2.5) * dp, an = Math.atan2(b.vy, b.vx) * .35, dir = b.vx < 0 ? -1 : 1;
          x.save(); x.translate(b.x * dp, b.y * dp); x.rotate(an); x.strokeStyle = `rgba(${12 + L * 16 | 0},${12 + L * 14 | 0},${14 + L * 12 | 0},${.5 + .45 * L})`; x.lineWidth = 1.3 * dp; x.lineCap = 'round';
          x.beginPath(); x.moveTo(-sz, -fl * sz * .7); x.quadraticCurveTo(-sz * .4, -fl * sz * .15 - sz * .2, 0, 0); x.quadraticCurveTo(sz * .4, -fl * sz * .15 - sz * .2, sz, -fl * sz * .7); x.stroke();
          x.beginPath(); x.moveTo(0, 0); x.lineTo(dir * sz * .28, sz * .04); x.stroke(); x.restore();
        }
        if (!H.touch) { const c = hit(P.x, P.y) ? 'pointer' : ''; if (c !== hot) stage.style.cursor = hot = c }
        // ---- what it sounds like
        if (F < .1 && lastF >= .1) H.after(1500 + Math.random() * 3000, bark);
        lastF = F;
        if (s) {
          const t = H.ac.currentTime;
          s.wind.gain.setTargetAtTime(.006 + .05 * L * L, t, 1.5); s.wf.frequency.setTargetAtTime(300 + 500 * L, t, 2);
          s.ins.gain.setTargetAtTime(Math.pow(1 - L, 3) * .02, t, L < .3 ? 2.5 : .6);
          s.low.gain.setTargetAtTime(st.tot * (.075 + st.fl * .05), t, .8); s.ring.gain.setTargetAtTime(dr * .012, t, .15);
          s.day = L;
        }
      });
      this.dbg = st;
    },
    sound(ac, bus) {
      const wind = H.gain(.05, bus), wf = H.filter('bandpass', 700, .6, wind); H.noise(wf); H.lfo(.07, 180, wf.frequency); H.lfo(.11, .012, wind.gain);
      const grass = H.gain(.012, bus), gf = H.filter('highpass', 3500, .5, grass); H.noise(gf); H.lfo(.09, .008, grass.gain);
      // the insects that begin as if it were night
      const ins = H.gain(0, bus), a1 = H.gain(.5, ins), a2 = H.gain(.4, ins); H.osc('sine', 4350, a1); H.lfo(23, .5, a1.gain); H.osc('sine', 3890, a2); H.lfo(17.3, .4, a2.gain); H.osc('sine', 5120, H.gain(.12, ins));
      // the held tone
      const low = H.gain(0, bus); H.osc('sine', 55, low); H.osc('sine', 55.5, H.gain(.8, low)); H.osc('sine', 82.6, H.gain(.45, low)); H.osc('sine', 164.4, H.gain(.1, low));
      const ring = H.gain(0, bus); H.osc('sine', 3136, ring); H.osc('sine', 4698, H.gain(.5, ring));
      const far = H.filter('lowpass', 800, .8, H.gain(.9, bus));
      s = { wind, wf, ins, low, ring, far, day: 1 };
      // birds, while it is day; they stop before you notice they have
      H.sometimes(900, 4200, () => { if (s.day < .62) return; const f = 2400 + Math.random() * 1800, n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) H.blip(f * (1 + (i % 2) * .12 + Math.random() * .03), .07, .006 * s.day, 'sine', H.bus, i * .09) });
    }
  });
}
