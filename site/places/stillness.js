// The stillness: only opens if you stop moving for long enough.
// A room at four in the afternoon, in a house you grew up in, seen from the height you were then.
// Nothing here is a list. Hold still and more of it arrives: the sun crosses the floor, a clock becomes audible,
// what you have lost surfaces as handwriting in the dust, the light reaches the chair, and then someone is standing at the glass.
// Moving at all stirs the dust and it begins to go. Keep moving and it ends. A press held without moving deepens it.
{
  let s = null;
  const FRAG = `
uniform float AGE,GO,SOME,BR;uniform vec2 SW;
const float ZW=5.5,HC=2.9,XL=2.6,XR=2.6,WX=-.5,WY=1.52,CZ=3.4;
float CX,KA,KB;vec3 L,SUN,BALL;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
// the folds of a sheer curtain, breathing: looser and slower toward the hem
float cf(vec2 q){float low=2.6-q.y;return .5+.5*sin(q.x*(25.+2.5*BR*low)+1.1*sin(q.y*1.2+T*.3)*low*.5*(.4+.6*BR)+4.*vn(vec2(q.x*2.7,1.)));}
float lf(vec2 q){return smoothstep(.3,.62,vn(q*2.4+vec2(T*.05,T*.021))*.65+vn(q*5.3-vec2(T*.04,T*.03))*.35);}   // leaves, outside
// the window, seen from a point on the back wall: glass, a cross of glazing bars
float win(vec2 q,float s){vec2 d=abs(q-vec2(WX,WY))-vec2(.6,.83);float m=smoothstep(s,-s,max(d.x,d.y));
  float f=min(1.,.045/(.03+s));return m*(1.-f*(1.-smoothstep(.012,.03+s,abs(q.x-WX))*smoothstep(.012,.03+s,abs(q.y-WY))));}
// and, once you have been still long enough, someone standing at the glass. you cannot tell which way they are facing
float who(vec2 q,float s){if(SOME<=0.)return 1.;vec2 c=vec2(WX+.24+.008*sin(T*.45),0.);float d=min(length(q-c-vec2(0,1.84))-.115,(length((q-c-vec2(0,1.12))/vec2(.25,.58))-1.)*.25);
  return mix(1.,.2+.8*smoothstep(-.02-s,.05+s,d),SOME);}
// sunlight arriving at p: through the glass, through the curtain, through leaves outside
float sun(vec3 p){float d=(ZW-p.z)/L.z;vec2 q=p.xy+L.xy*d;float hem=smoothstep(.3,.42,q.y);
  return win(q,.015+.022*d)*who(q,.02*d)*mix(1.,.62+.38*cf(q),hem)*(.72+.28*lf(q));}
float bxi(vec3 ro,vec3 rd,vec3 c,vec3 b,out vec3 n){vec3 m=1./rd,k=abs(m)*b,o=m*(ro-c),t1=-o-k,t2=-o+k;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z);
  if(tn>tf||tf<0.)return 1e5;n=-sign(rd)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return tn;}
// a kitchen chair, turned toward the window
float chair(vec3 ro,vec3 rd,out vec3 n){vec3 c=vec3(CX,0,CZ),m;float t=1e5,d;
  d=bxi(ro,rd,c+vec3(0,.45,0),vec3(.21,.018,.2),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(-.18,.215,.17),vec3(.02,.215,.02),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(-.18,.215,-.17),vec3(.02,.215,.02),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(.19,.5,.17),vec3(.02,.5,.02),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(.19,.5,-.17),vec3(.02,.5,.02),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(.19,.92,0),vec3(.014,.065,.19),m);if(d<t){t=d;n=m;}
  d=bxi(ro,rd,c+vec3(.19,.68,0),vec3(.011,.035,.17),m);if(d<t){t=d;n=m;}
  return t;}
// what stands between p and the sun, inside the room
float shade(vec3 p){vec3 n;float s=chair(p+L*.01,L,n)<1e4?0.:1.;
  vec3 v=BALL-p;float bb=dot(v,L);if(bb>0.)s*=smoothstep(.075,.1,length(v-L*bb));
  return s;}
vec3 paper(float u,float y,float ghost){
  float st=abs(fract(u*2.4)-.5);vec3 c=mix(vec3(.66,.64,.5),vec3(.56,.6,.5),smoothstep(.2,.24,st));
  vec2 d=vec2(fract(u*2.4+.5)-.5,fract(y*1.7)-.5);float fl=length(d*vec2(1.,.75));c=mix(c,vec3(.7,.52,.42),smoothstep(.17,.1,fl)*smoothstep(.03,.08,fl)*.5);
  c=mix(c,c*vec3(1.16,1.1,.98)+.02,ghost);                                   // where a picture hung, the paper never faded
  c*=.9+.16*fbm(vec2(u*5.,y*5.));
  if(y>2.4)c=vec3(.66,.63,.56);
  c*=1.-.3*smoothstep(.022,.0,abs(y-2.4));
  if(y<.16)c=vec3(.6,.57,.5)*(1.-.35*smoothstep(.02,.0,abs(y-.125)))*(.9+.1*vn(vec2(u*40.,y*8.)));
  return c;}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y,F=1.+.8*clamp(1.-asp,0.,1.);
  float hw=.5*asp*F;CX=min(1.3,hw*CZ*.62);
  float k=clamp(AGE/150.,0.,1.);k=k*(1.6-.6*k);
  float dusk=smoothstep(190.,330.,AGE);
  KA=mix(.1,(CX-(WX+.6))/(ZW-CZ)*1.18,k);KB=mix(1.05,.36,k);
  vec3 Lu=vec3(-KA,KB,1.);L=normalize(Lu);
  SUN=mix(vec3(1.5,1.24,.86),vec3(1.7,.86,.36),k)*(1.-.88*dusk);
  vec3 amb=mix(mix(vec3(.46,.43,.39),vec3(.4,.31,.31),k),vec3(.1,.12,.22),dusk);
  vec3 ro=vec3(0,1,0),rd=normalize(vec3((uv.x-.5)*asp*F,(uv.y-.58)*F,1.)+1e-5);
  float t=1e5,m=0.;vec3 n=vec3(0,1,0);
  if(rd.y<0.){t=-1./rd.y;m=1.;}else{t=(HC-1.)/rd.y;m=2.;n=vec3(0,-1,0);}
  float d=ZW/rd.z;if(d<t){t=d;m=3.;n=vec3(0,0,-1);}
  d=rd.x<0.?-XL/rd.x:XR/rd.x;if(d<t){t=d;m=4.;n=vec3(-sign(rd.x),0,0);}
  vec3 cn;d=chair(ro,rd,cn);if(d<t){t=d;m=5.;n=cn;}
  BALL=vec3(WX+.62,.09,4.15);{vec3 oc=ro-BALL;float b=dot(oc,rd),cc=dot(oc,oc)-.0081,hh=b*b-cc;if(hh>0.){d=-b-sqrt(hh);if(d>0.&&d<t){t=d;m=6.;n=normalize(ro+rd*d-BALL);}}}   // a ball, left where it stopped rolling
  {vec3 lc=vec3(.15,2.2,3.7),oc=(ro-lc)*vec3(1.,1.25,1.),rr=rd*vec3(1.,1.25,1.);float a=dot(rr,rr),b=dot(oc,rr),hh=b*b-a*(dot(oc,oc)-.05);if(hh>0.){d=(-b-sqrt(hh))/a;if(d>0.&&d<t){t=d;m=7.;n=normalize((ro+rd*d-lc)*vec3(1.,1.5,1.));}}
   vec3 cm;d=bxi(ro,rd,vec3(.15,2.65,3.7),vec3(.005,.27,.005),cm);if(d<t){t=d;m=8.;n=cm;}}   // the paper shade nobody has switched on yet
  vec3 p=ro+rd*t,alb=vec3(.5),emit=vec3(0);float direct=1.;
  vec3 wc=vec3(WX,WY,ZW);
  if(m==1.){
    float bw=.15,bi=floor(p.x/bw),fx=fract(p.x/bw),zj=p.z*.42+h(vec2(bi,3.))*9.,bj=floor(zj);
    alb=mix(vec3(.34,.2,.11),vec3(.47,.3,.16),h(vec2(bi,bj)))*(.78+.34*vn(vec2(p.x*70.,p.z*2.5+bi)))*(.9+.14*fbm(p.xz*3.));
    alb*=smoothstep(0.,.035,fx)*smoothstep(1.,.965,fx)*.25+.75;alb*=1.-.3*smoothstep(.012,.0,abs(fract(zj)-.5)*2.4*.42);
    vec3 rr=reflect(rd,vec3(0,1,0));vec2 q=p.xy+rr.xy*(ZW-p.z)/rr.z;                       // the varnish remembers the window
    float fr=.03+.6*pow(1.-abs(rd.y),4.);
    emit+=SUN*.55*fr*win(q,.1+.05*(ZW-p.z))*(.6+.4*vn(vec2(p.x*70.,p.z*2.)))*smoothstep(.2,.5,q.y);
    emit+=amb*.6*fr;
  }else if(m==2.){alb=vec3(.62,.6,.54)*(.94+.08*fbm(p.xz*2.));alb*=1.-.25*smoothstep(.1,.0,ZW-p.z);}
  else if(m==3.){
    vec2 q=p.xy;float gh=0.;
    {vec2 g=abs(q-vec2(WX+1.45,1.72))-vec2(.27,.34);gh=smoothstep(.012,-.012,max(g.x,g.y));}
    alb=paper(q.x,q.y,gh);
    alb=mix(alb,vec3(.1,.08,.06),smoothstep(.016,.008,length(q-vec2(WX+1.45,2.13))));     // the nail is still there
    vec2 fd=abs(q-vec2(WX,WY))-vec2(.6,.83);float fo=max(fd.x,fd.y);
    if(fo<.09){alb=vec3(.7,.68,.62);direct=0.;                                               // the painted frame, against the light
      if(fo<0.){float bar=min(abs(q.x-WX),abs(q.y-WY));
        vec3 sky=mix(vec3(.5,.62,.4),mix(vec3(1.5,1.4,1.15),vec3(1.6,1.05,.6),k),smoothstep(.9,1.7,q.y+.25*fbm(vec2(q.x*5.+T*.03,2.))))*(1.-.8*dusk)+vec3(.05,.08,.2)*dusk;
        alb=vec3(0);emit=mix(vec3(.12,.1,.08),sky*1.5,smoothstep(.012,.03,bar));}
      else alb*=.85+.15*smoothstep(.0,.09,fo);}
    else if(q.y<WY-.83&&q.y>WY-.97&&abs(q.x-WX)<.76){alb=vec3(.68,.66,.6)*(.8+.3*smoothstep(WY-.97,WY-.83,q.y));}   // the sill
    // the curtain, in front of all of it
    float sway=.03*BR*(2.6-q.y),cw=.92+sway,hem=.34+.03*sin(q.x*8.+T*.25)*(.5+.5*BR)+.012*sin(q.x*42.);
    float ca=smoothstep(cw,cw-.03,abs(q.x-WX))*smoothstep(hem,hem+.025,q.y)*step(q.y,2.6);
    if(ca>0.){float f=cf(q),gl=win(q,.07);
      vec3 cl=vec3(.95,.92,.84)*(.62+.38*f);vec3 thru=mix(SUN*1.05,vec3(.35,.4,.6),dusk)*(.62+.5*f)*(.8+.2*lf(q))*who(q,.03);
      alb=mix(alb,cl,ca*.93);emit=mix(emit*(1.-ca*.8),thru,gl*ca*.95)+ca*SUN*(.1+.1*f)*exp(-5.*max(fo,0.))*(1.-gl);direct=mix(direct,.25,ca);}
    if(q.y>2.6&&q.y<2.635&&abs(q.x-WX)<1.02){alb=vec3(.2,.13,.08);emit*=0.;}                 // the rod
  }else if(m==4.){alb=paper(p.z,p.y,0.);
    if(p.x<0.){vec2 g=abs(p.zy-vec2(4.3,1.08))-vec2(.46,1.08);float o=max(g.x,g.y);        // a door on the left wall, shut
      if(o<.07){alb=vec3(.62,.6,.54)*(.75+.25*smoothstep(0.,.07,o));if(o<0.){vec2 pq=abs(vec2(abs(p.z-4.3)-.0,abs(p.y-1.08)-.5))-vec2(.3,.36);alb=vec3(.6,.58,.52)*(.85+.15*smoothstep(-.02,.02,max(pq.x,pq.y)));
        alb=mix(alb,vec3(.5,.36,.14),smoothstep(.035,.025,length(p.zy-vec2(3.94,1.02))));}}}
  }else if(m==6.){alb=mix(vec3(.62,.16,.1),vec3(.75,.7,.6),smoothstep(.02,.0,abs(n.y-.25+.2*n.x)-.07));}
  else if(m==7.){alb=vec3(.8,.76,.66)*(.82+.18*sin(atan(n.z,n.x)*16.));}else if(m==8.){alb=vec3(.12,.1,.08);}
  else{alb=vec3(.4,.25,.13)*(.75+.4*vn(vec2(p.y*50.+p.z*9.,p.x*40.)));}
  // light
  vec3 tw=wc-p;float dw=length(tw);
  vec3 c=alb*amb*(.5+.6*exp(-.22*dw));
  c+=alb*vec3(.5,.47,.42)*(1.-.8*dusk)*max(dot(n,tw/dw),0.)/(1.+.12*dw*dw)*1.5;                 // skylight from the window
  float sn=max(dot(n,L),0.);
  float lit=(m==3.||sn<=0.)?0.:sun(p)*shade(p);
  c+=alb*SUN*sn*lit*direct*1.7;
  vec3 pc=wc-Lu*(WY/KB);pc.y=0.;vec3 tb=pc-p;float db=length(tb);                              // the patch on the floor lights the room from below
  c+=alb*SUN*vec3(.5,.3,.16)*(.25+.75*max(dot(n,tb/max(db,.01)),0.))/(1.+.5*db*db)*.9*step(.5,m)*(m==1.?.35:1.);
  if(m==1.||m==5.)c*=.72+.28*smoothstep(0.,.5,m==1.?length(vec2(p.x-CX,p.z-CZ)*vec2(1.,1.1))+.1*sn*lit:1.);   // the chair's own dimness on the boards
  c*=1.-.3*smoothstep(.5,.0,min(min(p.y,HC-p.y)+.3,min(ZW-p.z,min(p.x+XL,XR-p.x))+.12));        // corners gather shade
  c+=emit;
  // the air: dust held in the beam
  float dth=h(gl_FragCoord.xy+fract(T)*17.),acc=0.;
  for(int i=0;i<10;i++){float tt=(float(i)+dth)/10.*min(t,6.);vec3 q=ro+rd*tt;acc+=sun(q)*(.5+vn(q.xy*2.2+q.z+vec2(T*.02,-T*.015)+SW*.3));}
  float ph=1.+3.*pow(max(dot(rd,L),0.),5.);
  c+=SUN*acc/10.*min(t,6.)*.07*ph;
  {vec2 w=(uv-vec2(.5+WX/ZW/(asp*F),.58+(WY-1.)/ZW/F))*vec2(asp,1.)*F;float r2=dot(w,w);c+=SUN*(1.-.7*dusk)*(.2*exp(-r2*28.)+.07*exp(-r2*4.));}   // the glass is too bright to look at: it spills
  for(int i=0;i<5;i++){float fi=float(i),tt=1.25+fi*.72;if(tt>t)break;vec3 q=ro+rd*tt;
    vec2 g=q.xy*(9.+fi)+fi*17.3+vec2(sin(T*.06+fi)*.4,-T*.022*(1.+fi*.3))+SW*(1.+.5*fi);vec2 id=floor(g),f=fract(g)-.5;
    float hh=h(id);vec2 o=(vec2(h(id+3.1),h(id+7.7))-.5)*.7+.06*vec2(sin(T*.5*hh+hh*40.),cos(T*.4*hh+hh*20.));
    c+=SUN*step(.55,hh)*smoothstep(.07,.0,length(f-o))*sun(q)*(.5+.5*sin(T*(.6+hh)+hh*50.))*1.1*ph;}
  // moving undoes it
  float lum=dot(c,vec3(.3,.5,.2));
  c=mix(c,vec3(lum)*vec3(.8,.78,.82),GO*.8)*(1.-.7*GO*GO);
  c*=smoothstep(0.,9.,AGE*(.55+1.6*lum));
  c=1.-exp(-c*1.35);
  vec2 v=uv-.5;c*=1.-.5*dot(v,v);
  c+=(h(gl_FragCoord.xy+fract(T*7.)*91.)-.5)*.03;
  gl_FragColor=vec4(c,1.);
}`;
  const CHORDS = [[110, 164.8, 196, 246.9, 261.6], [87.3, 130.8, 164.8, 220, 261.6], [98, 146.8, 196, 246.9, 293.7], [82.4, 123.5, 146.8, 196, 246.9]];
  const HAND = '"Bradley Hand","Segoe Script","Snell Roundhand","Apple Chancery",cursive';
  const ss = (a, b, x) => { x = H.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
  H.place('stillness', {
    title: '.', color: '#5a2a3a', noStill: true, out: 400, wet: .9,
    enter() {
      s = null;
      const m = H.mem, g = H.shader(FRAG, { scale: .7 }), t0 = performance.now();
      // what the dust says: laid on the floor, one thing at a time
      const txt = H.el('div', `inset:auto;left:50%;bottom:4%;width:min(84vw,600px);transform:translateX(-50%) perspective(520px) rotateX(46deg);transform-origin:50% 100%;text-align:center;font:clamp(20px,calc(11px + 2.4vmin),34px)/1.25 ${HAND};color:rgba(255,236,200,.72);text-shadow:0 0 7px rgba(255,214,150,.35);opacity:0;transition:opacity 5s;pointer-events:none;overflow-wrap:break-word`);
      const st = this.st = { age: 0, go: 0, sw: [0, 0], late: false, broken: false };
      const wake = () => {
        if (st.broken) return; st.broken = true;
        H.lose('broke', 'you moved, and the stillness ended', 'stillness');
        H.go(st.late ? H.fresh(['cathedral', 'orbit', 'pool', 'attic', 'index', 'oracle', 'fever', 'jisei', 'aurora', 'platform']) : H.prevPath || '');   // stay long enough and waking leads somewhere else
      };
      // any movement stirs the dust. a little, and it only begins to go; more, and it is over
      const stir = (amt, dx = 0, dy = 0) => {
        if (st.broken || performance.now() - t0 < 7000) return;   // you arrive with your hand still moving. it lets that settle
        if (!st.go && s) s.stir();
        st.go += amt; st.sw[0] += dx; st.sw[1] += dy; st.moved = performance.now();
        if (st.go >= 1) wake();
      };
      let ax = P.x, ay = P.y;
      H.on(window, 'pointermove', e => { const dx = e.clientX - ax, dy = e.clientY - ay, d = Math.hypot(dx, dy); if (d > 12) { ax = e.clientX; ay = e.clientY; stir(Math.min(d / 900, .22), dx / 200, -dy / 200)   /* no single sweep of the hand ends it: leaving has to be meant */ } });
      let downAt = 0; H.on(window, 'pointerdown', e => { downAt = performance.now(); ax = e.clientX; ay = e.clientY });
      H.on(window, 'pointerup', () => { if (H.touch && performance.now() - downAt < 350) stir(.55, Math.random() - .5, .6) });   // on glass, a quick tap is the smallest movement there is. a press held without moving is allowed: it deepens the stillness
      H.on(window, 'keydown', () => stir(.4, Math.random() - .5, .4)); H.on(window, 'wheel', e => stir(.25, 0, Math.sign(e.deltaY) * .4));
      const lost = m.lost.filter(i => i.k !== 'broke').slice(-7).reverse();
      const LINES = [[45, 'thank you for staying'], [150, 'you can go now']];
      [24, 64, 82, 100, 118, 134, 170].forEach((a, i) => { if (lost[i]) LINES.push([a, lost[i].t.toLowerCase()]) });
      const ph = H.phrase(); if (ph) LINES.push([186, ph.toLowerCase()]);
      LINES.sort((a, b) => a[0] - b[0]);
      let said = 0, hideAt = 1e9, some = 0;
      m.stillness = (m.stillness || 0) + 1;
      H.loop((dt, now) => {
        if (st.go > 0) { st.age = Math.max(10, st.age - dt * st.go * 22); if (performance.now() - st.moved > 700) st.go = Math.max(0, st.go - dt * .16) }   // it comes back, if you let it, but not all at once
        else st.age += dt * (P.down ? 3 : 1);
        const age = st.age;
        while (said < LINES.length && age >= LINES[said][0]) { const l = LINES[said++]; if (l[0] === 150) st.late = true; txt.textContent = l[1]; hideAt = age + 12 }
        txt.style.opacity = age < hideAt && hideAt < 1e9 && st.go < .02 ? 1 : 0;
        txt.style.filter = `blur(${(.3 + st.go * 9).toFixed(1)}px)`; txt.style.transitionDuration = st.go > .02 ? '.5s' : '5s';
        some += ((age > 124 ? 1 : 0) - some) * Math.min(1, dt * .12);   // whoever it is arrives slowly
        const br = Math.sin(now * .62) * .6 + Math.sin(now * .23 + 1) * .4;   // the curtain's breath
        if (s) s.upd(age, st.go, br, now);
        g?.draw({ AGE: age, GO: Math.min(1, st.go), SOME: some, BR: br, SW: st.sw });
      });
    },
    sound(ac, bus) {
      // the chord the old stillness was made of, kept, far under everything: it blooms the longer you stay
      const pad = H.gain(.2, H.filter('lowpass', 700, .5, bus));
      const vs = CHORDS[0].map((f, i) => { const g = H.gain(0, pad); g.gain.setTargetAtTime(.05, ac.currentTime + i * 1.5, 3); return H.osc(i % 2 ? 'triangle' : 'sine', f, g) });
      let k = 0;
      H.every(13000, () => { k = (k + 1) % CHORDS.length; vs.forEach((o, i) => o.frequency.setTargetAtTime(CHORDS[k][i], H.ac.currentTime + i * .6, 2.5)) });
      // the room: air in a closed house, and the afternoon outside the glass
      H.noise(H.filter('lowpass', 160, .3, H.gain(.05, bus)));
      const air = H.gain(0, bus), airF = H.filter('bandpass', 520, .4, air); H.noise(airF);                 // the curtain
      const br2 = H.gain(0, bus), br2F = H.filter('bandpass', 700, 1.6, br2); H.noise(br2F);                // someone else, breathing
      const clock = H.gain(0, bus), far = H.gain(.5, H.filter('lowpass', 1100, .4, bus));
      let tock = 0, age = 0, go = 0;
      H.every(1000, () => { tock ^= 1; H.thud(tock ? 2900 : 2300, .035, .5, clock); H.thud(tock ? 700 : 560, .05, .25, clock) });
      // a wood pigeon, three gardens away
      const coo = () => { const b = 438 + Math.random() * 14; [[0, .3, 1], [.42, .62, 1.07], [1.15, .3, 1], [1.62, .26, .98], [1.95, .34, .97]].forEach(([w, d, r]) => { H.blip(b * r, d, .045, 'sine', far, w); H.blip(b * r * .985, d * .9, .02, 'sine', far, w + .03) }) };
      H.every(19000, () => { if (age > 12 && go < .05 && Math.random() < .65) { coo(); if (Math.random() < .5) H.after(3200, coo) } });
      // the boards ticking as the sun warms them; a fly at the glass
      H.every(7000, () => { if (go > .05) return; const r = Math.random(); if (r < .35) H.thud(280 + Math.random() * 500, .05, .05); else if (r < .45 && age > 30) [0, .25, .42].forEach(w => H.blip(182 + Math.random() * 16, .16, .01, 'sawtooth', far, w)) });
      // an aeroplane, very high, going somewhere else
      const plane = () => { const t = ac.currentTime, g = H.gain(0, H.filter('lowpass', 240, .7, far)), o = H.osc('sawtooth', 88, g), o2 = H.osc('sawtooth', 131, g); g.gain.setTargetAtTime(.05, t, 6); g.gain.setTargetAtTime(0, t + 16, 7); o.frequency.linearRampToValueAtTime(72, t + 40); o2.frequency.linearRampToValueAtTime(108, t + 40); o.stop(t + 45); o2.stop(t + 45) };
      H.every(64000, () => { if (Math.random() < .7 && go < .05) plane() }); H.after(38000, plane);
      s = {
        stir() { H.thud(900, .5, .05); H.thud(3000, .7, .03); vs.forEach(o => o.detune.setTargetAtTime(-60, ac.currentTime, .4)) },
        upd(a, g, br, now) {
          age = a; go = g; const t = ac.currentTime, still = g < .02 ? 1 : 0;
          pad.gain.setTargetAtTime((.2 + .8 * ss(20, 130, a)) * (1 - .7 * Math.min(1, g)), t, .5);
          if (still) vs.forEach(o => o.detune.setTargetAtTime(0, t, 3));
          clock.gain.setTargetAtTime(still * .2 * ss(12, 40, a), t, still ? 2 : .05);          // the clock is only there once you have stopped listening for it. move, and it stops
          air.gain.setTargetAtTime(.012 + .03 * Math.pow(.5 + .5 * br, 2), t, .3); airF.frequency.setTargetAtTime(420 + 260 * br, t, .5);
          const c = (now % 4.7) / 4.7, inh = c < .4 ? Math.sin(c / .4 * Math.PI) : 0, exh = c > .45 ? Math.sin((c - .45) / .55 * Math.PI) : 0;
          br2.gain.setTargetAtTime(still * ss(96, 130, a) * (.022 * inh + .03 * exh), t, .12); br2F.frequency.setTargetAtTime(inh > 0 ? 950 : 560, t, .2);
        }
      };
    }
  });
}
