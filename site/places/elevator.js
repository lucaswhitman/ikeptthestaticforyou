// The elevator: an old car of walnut and brass, a mirror at its back, a needle over the doors. Press a floor and it takes you there, mostly.
// The longer you ride, the less the doors agree with the buttons. Somebody else's floor is already lit. The muzak goes slowly out of tune.
{
  let s = null;
  const W = .8, HT = 2.45, D = .7;
  // the floors: label, height on the dial, where the doors give onto
  const BTN = [['R', 14, ['orbit', 'aurora', 'snow', 'lighthouse']], ['\u221e', 30, ['orbit', 'nowhere/infinity', 'well']], ['13', 13, ['nowhere/thirteen']], ['', 7.5, ['under', 'nowhere/between']], ['11', 11, ['ballroom', 'hotel']], ['12', 12, ['attic', 'orrery']], ['9', 9, ['library', 'letters']], ['10', 10, ['hotel', 'rooms']], ['7', 7, ['waiting', 'cinema']], ['8', 8, ['dollhouse', 'payphone']], ['5', 5, ['laundromat', 'foodcourt']], ['6', 6, ['pool', 'aquarium']], ['3', 3, ['rooms', 'mirror']], ['4', 4, ['kitchen', 'fort']], ['1', 1, ['platform', 'drive']], ['2', 2, ['index', 'lost']], ['L', 0, ['', 'stillness']], ['B', -1, ['under', 'well']]];
  const NB = BTN.length, bpos = i => [.59 + (i & 1) * .085, 1.6 - (i >> 1) * .09, D - .004];
  const FRAG = `
uniform vec3 RO,TA,DC;uniform float FOC,OPEN,POS,SPD,NEED,HB,HA,GK,FX,FIG,OTH,LT,FLR;uniform float LIT[${NB}];
#define W ${W.toFixed(2)}
#define HT ${HT.toFixed(2)}
#define D ${D.toFixed(2)}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1)*.28+vn(p*4.3)*.17;}
// the inside of a box, from inside
float box(vec3 ro,vec3 rd,vec3 lo,vec3 hi,out vec3 n){vec3 tf=max((lo-ro)/rd,(hi-ro)/rd);float t=min(tf.x,min(tf.y,tf.z));n=t==tf.x?vec3(-sign(rd.x),0,0):t==tf.y?vec3(0,-sign(rd.y),0):vec3(0,0,-sign(rd.z));return t;}
float sph(vec3 ro,vec3 rd,vec3 c,float r){vec3 oc=ro-c;float b=dot(oc,rd),k=dot(oc,oc)-r*r,hh=b*b-k;return hh<0.?-1.:-b-sqrt(hh);}
float cap(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float ra){vec3 ba=pb-pa,oa=ro-pa;float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa);
  float a=baba-bard*bard,b=baba*rdoa-baoa*bard,c=baba*oaoa-baoa*baoa-ra*ra*baba,hh=b*b-a*c;
  if(hh>=0.){float t=(-b-sqrt(hh))/a;float y=baoa+t*bard;if(y>0.&&y<baba)return t;vec3 oc=(y<=0.)?oa:ro-pb;b=dot(rd,oc);c=dot(oc,oc)-ra*ra;hh=b*b-c;if(hh>0.)return -b-sqrt(hh);}return -1.;}
// a handrail: a brass tube along one axis
float rail(vec3 ro,vec3 rd,vec2 c,int ax,out vec3 n){vec2 o=(ax==0?ro.xy:ro.zy)-c,d=ax==0?rd.xy:rd.zy;float a=dot(d,d),b=dot(o,d),k=dot(o,o)-.0005,hh=b*b-a*k;if(hh<0.)return -1.;float t=(-b-sqrt(hh))/a;vec3 p=ro+rd*t;
  if((ax==0?abs(p.z):abs(p.x))>(ax==0?D:W)-.07)return -1.;vec2 q=((ax==0?p.xy:p.zy)-c)/.0224;n=ax==0?vec3(q,0.):vec3(0.,q.y,q.x);return t;}
float person(vec3 ro,vec3 rd,vec3 b,out vec3 n){float t=1e5,k;
  k=cap(ro,rd,b+vec3(0.,.3,0.),b+vec3(0.,1.22,0.),.19);if(k>0.&&k<t){t=k;vec3 p=ro+rd*t;n=normalize(vec3(p.x-b.x,0.,p.z-b.z));}
  k=cap(ro,rd,b+vec3(-.15,1.36,0.),b+vec3(.15,1.36,0.),.09);if(k>0.&&k<t){t=k;n=normalize(ro+rd*t-b-vec3(0.,1.36,0.));}
  k=sph(ro,rd,b+vec3(0.,1.6,0.),.105);if(k>0.&&k<t){t=k;n=normalize(ro+rd*t-b-vec3(0.,1.6,0.));}
  return t;}
vec3 brass(float k){return vec3(.9,.6,.26)*k;}
// light from the landing, slipping past the doors as the car moves through the shaft
float band(float y){float yy=y+POS*3.;return exp(-pow((mod(yy,3.)-1.6)*2.5,2.))*(.4+.6*smoothstep(.0,.3,SPD))+.04;}
// our own light, falling out through the doorway: a trapezoid on whatever is there
float spillc(vec3 p,vec3 n){vec3 l=vec3(0.,HT-.05,0.)-p;float d2=dot(l,l);l*=inversesqrt(d2);float s=(D-p.z)/(-l.z);vec3 q=p+(-l)*0.;vec3 w=p+l*((D-p.z)/l.z);float ap=smoothstep(.06,-.06,abs(w.x)-.45*OPEN)*smoothstep(2.1,2.,w.y);return ap*max(dot(n,l),0.)*3./(d2+.2);}
// what the doors open onto
vec3 glimpse(vec3 ro,vec3 rd){
  vec3 n,col=vec3(0);vec3 lc=vec3(1.,.82,.58)*LT;
  if(GK<.5){float t=box(ro,rd,vec3(-1.3,0.,D),vec3(1.3,2.7,D+16.),n);vec3 p=ro+rd*t;   // a hallway on that floor: lamps in pools, doors down both sides, the far end burning
    vec3 al=DC*(n.y>.5?.35*(.7+.3*vn(p.xz*vec2(2.,.5))):n.y<-.5?.25:.55+.15*fbm(p.zy*vec2(1.,3.)));
    if(abs(n.x)>.5){float dz=mod(p.z-D-1.2,3.)-1.5;if(abs(dz)<.45&&p.y<2.1){al=DC*.12+vec3(.02);if(abs(dz)>.4||p.y>2.05)al=DC*.7;if(length(vec2(dz+.32,p.y-1.))<.03)al=vec3(.6,.5,.3);}}
    if(n.z<-.5)al=DC*.8;
    vec3 L=vec3(0);for(int i=0;i<3;i++){float lz=D+1.5+3.*(floor((p.z-D)/3.)+float(i)-1.);vec3 lp=vec3(0.,2.62,lz),l=lp-p;float d2=dot(l,l);L+=(DC*.6+.4)*2.2*max(dot(n,l*inversesqrt(d2)),0.)/(d2+.3)*step(D,lz);
      if(n.y<-.5)L+=(DC+.5)*6.*smoothstep(.25,.1,length(p.xz-lp.xz));}
    col=al*(L+DC*.15);
    if(n.y>.5){vec3 r=reflect(rd,n);float rz=0.;for(int i=0;i<6;i++){float lz=D+1.5+3.*float(i);vec3 l=normalize(vec3(0.,2.62,lz)-p);rz+=pow(max(dot(r,l),0.),300.);}col+=(DC*.6+.4)*rz*.6*.5;}
    col=mix(col,DC*1.4+.1,smoothstep(4.,15.,t));col+=DC*1.6*exp(-length(vec2(p.x,p.y-1.2))*1.2)*smoothstep(D+14.,D+16.,p.z);}
  else if(GK<1.5){float t=(D+.14-ro.z)/rd.z;vec3 p=ro+rd*t;vec2 b=vec2(p.x/.21,p.y/.075);b.x+=floor(b.y)*.5;vec2 f=fract(b);float mort=step(.93,max(f.x,1.-f.x+.05))+step(.86,f.y);   // brick, where a floor should be
    vec3 al=mix(vec3(.3,.11,.07)*(.6+.6*h(floor(b))),vec3(.16,.15,.13),min(mort,1.))*(.7+.45*fbm(p.xy*9.));col=al*lc*spillc(p,vec3(0.,0.,-1.))*.35*(.6+.4*smoothstep(2.,.6,p.y))+al*.004;}
  else if(GK<2.5){float t=box(ro,rd,vec3(-3.,0.,D),vec3(3.,2.8,D+2.6),n);vec3 p=ro+rd*t;vec3 al=vec3(.36,.33,.28)*(.8+.2*fbm(p.xy*2.+p.z));   // a landing, and across it, this same elevator
    if(n.z<-.5&&abs(p.x)<.45&&p.y<2.02){al=brass(.4)*(.8+.2*h(vec2(floor(p.x*600.),1.)));if(abs(p.x)<.006)al*=.2;}
    if(n.z<-.5&&abs(p.x)<.5&&p.y<2.07&&abs(p.x)>.45)al=brass(.5);
    if(n.z<-.5&&length(p.xy-vec2(0.,2.2))<.16&&p.y>2.2)al=brass(.7);if(n.y>.5)al=vec3(.12,.03,.025)*(.7+.3*vn(p.xz*20.));
    col=al*(lc*spillc(p,n)+vec3(.012,.011,.01));col+=vec3(1.,.75,.4)*.5*smoothstep(.02,.0,abs(length(p.xy-vec2(0.,2.2))-.13))*step(2.2,p.y)*step(.5,-n.z);}
  else if(GK<3.5){col=vec3(.002,.002,.005)+vec3(.006,.004,.012)*fbm(rd.xy*3.);for(int l=0;l<2;l++){vec2 g=rd.xy/max(rd.z,.01)*(40.+float(l)*45.);vec2 id=floor(g);col+=vec3(.9,.9,1.)*step(.975,h(id+float(l)*7.))*smoothstep(.25,.0,length(fract(g)-.5))*(.5+.5*sin(T*2.+h(id)*30.));}   // nothing, and further
    if(rd.y<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;if(p.z<D+.1)col=vec3(.2,.16,.1)*lc*.3;}}
  else{float t=(D+.3-ro.z)/rd.z;vec3 p=ro+rd*t;vec3 al=vec3(.22,.22,.21)*(.5+.6*fbm(p.xy*vec2(3.,1.)+vec2(0.,POS*3.)));float yy=p.y+POS*3.;   // the shaft wall, between floors
    al*=1.-.6*step(abs(mod(yy,3.)-.2),.08);if(abs(p.x-.7)<.015||abs(p.x+.6)<.015)al=vec3(.05);col=al*lc*spillc(p,vec3(0.,0.,-1.))*.3;
    col+=vec3(1.,.8,.5)*.5*smoothstep(.1,.0,abs(mod(yy,3.)-2.4))*step(abs(p.x),.9)*smoothstep(.0,.6,p.y);}
  return col;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ww=normalize(TA-RO),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww),ro=RO,col=vec3(0),thr=vec3(1);
  vec3 LP=vec3(0.,HT-.05,0.);
  for(int b=0;b<5;b++){
    vec3 n;float t=box(ro,rd,vec3(-W,0.,-D),vec3(W,HT,D),n);int m=0;vec3 rn;
    float k=rail(ro,rd,vec2(-W+.055,.95),0,rn);if(k>0.&&k<t){t=k;n=rn;m=1;}
    k=rail(ro,rd,vec2(W-.055,.95),0,rn);if(k>0.&&k<t){t=k;n=rn;m=1;}
    k=rail(ro,rd,vec2(-D+.055,.95),1,rn);if(k>0.&&k<t){t=k;n=rn;m=1;}
    if(b>0&&FIG>.5){k=person(ro,rd,vec3(FX,0.,RO.z),rn);if(k<t){t=k;n=rn;m=2;}}
    if(b>1&&OTH>.5){k=person(ro,rd,vec3(-.5,0.,-.48),rn);if(k<t){t=k;n=rn;m=2;}}
    vec3 p=ro+rd*t,al=vec3(.1),em=vec3(0),rf=vec3(0);vec3 nn=n;float sp=0.;
    if(ro.z>D-.01&&b==0){col+=glimpse(ro,rd);break;}
    if(m==1){al=brass(.35);rf=brass(.5);sp=1.;}
    else if(m==2){al=vec3(.025,.024,.026);sp=.2;}
    else if(n.y>.5){vec2 c=p.xz*7.;vec2 f=abs(fract(c+vec2(.5*floor(c.y),0.))-.5);al=mix(vec3(.2,.035,.03),vec3(.3,.18,.07),step(.42,max(f.x,f.y))*.6)*(.65+.5*fbm(p.xz*30.))*(1.-.35*exp(-dot(p.xz-vec2(0.,.2),p.xz-vec2(0.,.2))*3.));}   // carpet, worn where people stand
    else if(n.y<-.5){al=vec3(.06,.04,.025);if(abs(p.x)<.45&&abs(p.z)<.42){vec2 g=fract(p.xz*16.);em=vec3(1.,.86,.62)*LT*1.5*(1.-.55*step(.86,max(g.x,g.y)))*(.85+.15*vn(p.xz*4.));}if(abs(abs(p.x)-.47)<.02&&abs(p.z)<.44||abs(abs(p.z)-.44)<.02&&abs(p.x)<.47)al=brass(.4);}
    else{vec2 w=abs(n.x)>.5?vec2(p.z,p.y):vec2(p.x,p.y);
      float pw=abs(n.x)>.5?.46:.53;float px=fract(w.x/pw+.5)-.5,py=w.y<1.?(w.y-.55)/.75:(w.y-1.75)/1.2;
      float ex=max(abs(px)-.4,abs(py)*1.05-.38),frame=step(0.,ex);   // raised panels in walnut frames, a dark groove and a lit bevel between
      float wq=frame>.5?w.y:w.x;float grain=fbm(vec2(w.x*5.,w.y*.4)+fbm(w*vec2(1.5,6.))*2.2);grain=smoothstep(.2,.8,grain)*.8+.2*(.5+.5*sin(wq*190.+grain*12.));
      al=mix(vec3(.04,.017,.009),vec3(.22,.1,.045),grain)*(frame>.5?.75:1.)*(1.-.75*smoothstep(.012,.0,abs(ex))+.6*smoothstep(.03,.012,abs(ex+.02))*step(ex,0.));sp=.35;
      if(w.y<.13)al=brass(.3)*(.8+.2*vn(w*40.));
      if(n.z>.5&&abs(p.x)<.68&&p.y>.98&&p.y<2.2){float fx=smoothstep(.55,.68,abs(p.x))+smoothstep(1.1,.98,p.y)+smoothstep(2.08,2.2,p.y);
        al=vec3(.02);rf=vec3(.8,.82,.78)*(1.-.5*fbm(p.xy*14.)*min(fx,1.));sp=1.;nn=normalize(n+vec3(vn(p.xy*3.)-.5,vn(p.xy*3.+4.)-.5,0.)*.006);}   // the mirror, foxed at the edges
      if(n.z<-.5){
        if(abs(p.x)<.45&&p.y<2.02){float e=.45*OPEN;
          if(abs(p.x)<e){col+=thr*glimpse(p,rd)*(1.+FLR*2.);break;}
          float sx=abs(p.x)-e;al=brass(.22);rf=brass(.5)*(.85+.15*h(vec2(floor(p.x*700.),2.)));sp=1.;nn=normalize(vec3(0.,0.,-1.)+vec3((h(vec2(floor(p.x*900.),floor(p.y*6.)))-.5)*.035,(vn(vec2(p.x*900.,p.y))-.5)*.004,0.));
          em+=vec3(1.,.82,.55)*band(p.y)*smoothstep(.006,.0,sx)*(OPEN>.001?1.:.8)*1.6;rf*=smoothstep(.0,.012,sx);}
        else if(abs(p.x)<.5&&p.y<2.07){al=brass(.22)*(.8+.2*vn(p.xy*vec2(4.,200.)));rf=brass(.45);sp=1.;}
        if(p.x>.53&&p.x<.73&&p.y>.8&&p.y<1.7){al=brass(.45)*(.85+.15*vn(p.xy*vec2(300.,3.)));rf=brass(.25);sp=1.;
          for(int i=0;i<${NB};i++){vec2 bp=vec2(.59+mod(float(i),2.)*.085,1.6-floor(float(i)/2.)*.09);float d=length(p.xy-bp);
            if(d<.033){float lit=LIT[i],hv=HA*step(abs(float(i)-HB),.1);rf=vec3(0.);
              if(d>.026){al=brass(.75);nn=normalize(vec3((p.xy-bp)/d*.5,-1.));rf=brass(.4);}
              else{al=mix(vec3(.75,.7,.58),vec3(.2,.08,.02),lit);em=vec3(1.,.55,.15)*(lit*2.2*(1.+.2*sin(T*3.))+hv*.35)*smoothstep(.026,.0,d*.7);nn=normalize(vec3((p.xy-bp)*4.,-1.));}}
            em+=vec3(1.,.5,.12)*LIT[i]*.25*exp(-max(d-.026,0.)*90.);}}
        vec2 dc=p.xy-vec2(0.,2.12);float dr=length(dc);
        if(p.y>2.1&&dr<.215){al=brass(.62)*(.9+.1*vn(vec2(atan(dc.y,dc.x)*60.,dr*40.)));rf=brass(.3);sp=1.;
          if(dr<.19){al=vec3(.78,.72,.58);rf=vec3(0.);float an=atan(dc.y,dc.x);for(int kk=0;kk<16;kk++){float a2=3.1416-float(kk)/15.*3.1416;al*=1.-.7*smoothstep(.006,.0,abs(an-a2)*dr)*step(.15,dr)*step(dr,.18);}
            vec2 nd=vec2(cos(NEED),sin(NEED));float along=dot(dc,nd),perp=abs(dc.x*nd.y-dc.y*nd.x);al=mix(al,vec3(.1,.05,.02),smoothstep(.006,.003,perp)*step(0.,along)*step(along,.165));
            al=mix(al,brass(.8),smoothstep(.022,.018,dr));}
          if(p.y<2.115)al=brass(.5);}
      }
      if(abs(n.x)>.5&&abs(p.y-.95)<.012&&abs(p.z)<D-.07){al=brass(.2);}
    }
    // light: the ceiling panel, a little of the landing when the doors are open, and the corners drinking it
    vec3 l=LP-p;float dl=dot(l,l);l*=inversesqrt(dl);
    vec3 L=vec3(1.,.8,.55)*LT*(max(dot(nn,l),0.)*1.5/(dl*1.3+.12)+.025);
    vec3 dp=vec3(0.,1.1,D)-p;float dd=dot(dp,dp);L+=DC*OPEN*.6*max(dot(nn,dp*inversesqrt(dd)),0.)/(dd+.4);
    float ao=1.;if(m==0){vec3 e=vec3(W-abs(p.x),min(p.y,HT-p.y),D-abs(p.z));ao=(abs(n.x)>.5?1.:smoothstep(0.,.35,e.x))*(abs(n.y)>.5?1.:smoothstep(0.,.45,e.y))*(abs(n.z)>.5?1.:smoothstep(0.,.35,e.z));ao=.35+.65*ao;}
    if(m==2){L=vec3(1.,.82,.6)*LT*max(dot(n,l),0.)*.15;}
    vec3 c=al*L*ao+em;
    vec3 hv=normalize(l-rd);c+=vec3(1.,.85,.6)*LT*pow(max(dot(nn,hv),0.),80.)*sp*.4/(dl*.5+.2)*(rf.r>.01?.15:1.);
    col+=thr*c;
    if(max(rf.r,max(rf.g,rf.b))<.01)break;
    thr*=rf*ao;ro=p+n*.002;rd=reflect(rd,nn);
    if(max(thr.r,max(thr.g,thr.b))<.02)break;
  }
  col*=1.+FLR*.3;
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  col=pow(col,vec3(.4545));
  col=mix(col,col*vec3(1.04,1.,.9),.6);
  col+=(h(uv*vec2(13.1,17.7)+fract(T*7.)*vec2(3.3,5.1))-.5)*.04;
  col*=1.-.45*dot(uv*vec2(.7,1.),uv*vec2(.7,1.));
  gl_FragColor=vec4(col,1.);
}`;
  const FLOORS = ['B', 'L', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', 'R'];
  const MUZ = [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [55, 59, 62, 65, 69]];
  H.place('elevator', {
    title: 'the elevator', color: '#b08040', wet: .25, out: 1100,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .6 }); if (!g) return;
      const ov = H.canvas2d(), ox = ov.x; ov.c.style.pointerEvents = 'none';
      const M = H.mem, rides = M.elevRides || 0, gl = g.gl, litLoc = gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'LIT');
      const cv = document.createElement('canvas').getContext('2d');
      const rgb = c => { cv.fillStyle = '#000'; cv.fillStyle = c || '#888'; const h = cv.fillStyle; return h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : [.5, .5, .5] };
      const colOf = path => { const n = path.split('/')[0]; return n === 'nowhere' || !(n in H.places) ? [.35, .05, .06] : rgb(H.places[n].color).map(v => v * v * 1.2 + .03) };
      const hr = new Date().getHours(), night = hr >= 23 || hr < 5;
      const lit = new Float32Array(NB);
      // someone else's floor is already lit
      const other = Math.random() < .75 ? H.pick([2, 3, 1, 0, 17, 2]) : -1; if (other >= 0) lit[other] = 1;
      const prev = (H.prevPath || '').split('/')[0];
      const st = { ph: 'open', open: 1, pos: Math.max(-1, Math.min(14, (H.hash(prev) % 16) - 1)), vel: 0, target: null, btn: -1, wait: 1.8, idle: 0, auto: 24 + Math.random() * 10, gk: 0, dc: colOf(prev in H.places ? prev : ''), dest: null, out: 0, fl: 0, fx: 0, fig: 1, oth: 0, lt: 1, need: 0, spin: 0, t0: performance.now() };
      const narrow = () => innerWidth / innerHeight < .9;
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l) };
      let sway = [0, 0], cam;
      const camera = () => {
        const nw = narrow(), look = H.clamp(st.open * 1.2, 0, 1), o = st.out * st.out;
        const ro = nw ? [.3 - look * .26, 1.55, -.42 - look * .2 + o * 1.6] : [.04 + sway[0] * .12, 1.58 + sway[1] * .05, -.6 + o * 1.6];
        const ta = nw ? [.6 - look * .6, 1.5 - look * .1, D + 1 + o * 2] : [.12 + sway[0] * .5 - look * .1, 1.42 + sway[1] * .3, D + 1 + o * 2];
        return [ro, ta, nw ? .62 : .74];
      };
      cam = camera();
      const proj = q => { const [ro, ta, F] = cam, w = nrm(sub(ta, ro)), u = nrm(cr([0, 1, 0], w)), v = cr(w, u), d = sub(q, ro), z = dot(d, w), f = F / z * innerHeight; return [innerWidth / 2 + dot(d, u) * f, innerHeight / 2 - dot(d, v) * f, z] };
      const near = (x, y) => { let best = -1, bd = 1e9; for (let i = 0; i < NB; i++) { const [bx, by, bz] = proj(bpos(i)), r = .045 / bz * cam[2] * innerHeight, d = Math.hypot(x - bx, y - by); if (d < Math.max(r, 22) && d < bd) { bd = d; best = i } } return best };   // the nearest button, generously: fingers are wide
      const inDoor = (x, y) => { if (st.ph !== 'open2' || st.open < .5) return false; const a = proj([-.45 * st.open, 2, D]), b = proj([.45 * st.open, .1, D]); return x > a[0] && x < b[0] && y > a[1] && y < b[1] };
      // pressing a floor
      const press = i => {
        if (st.ph === 'out') return; lit[i] = 1; s?.click(i); st.btn = i; st.target = BTN[i][1]; st.idle = 0;
        if (st.ph === 'open' || st.ph === 'open2' || st.ph === 'opening') st.ph = 'closing';
        else if (st.ph === 'idle') { st.ph = 'closing'; }
      };
      const resolve = () => {   // the doors decide where you are, not the buttons
        const b = st.btn >= 0 ? BTN[st.btn] : null, pool = b ? b[2] : ['hotel'];
        M.elevRides = (M.elevRides || 0) + 1; H.save();
        const wrong = Math.random() < Math.min(.6, .05 + (M.elevRides - 1) * .05), r = Math.random();
        let path = H.fresh(pool), gk = b && b[0] === '\u221e' ? 3 : b && b[0] === '' ? 4 : 0;
        if (wrong && gk === 0) { if (r < .4) path = H.fresh(Object.keys(H.places).filter(p => p !== 'elevator' && p !== 'nowhere')); else if (r < .7) { gk = 1; path = null } else { gk = 2; path = 'elevator/' + M.elevRides } }
        st.gk = gk; st.dest = path; st.dc = path ? colOf(path) : [.6, .45, .3];
        if (st.btn >= 0) lit[st.btn] = 0; if (st.btn === other) lit[other] = 0;
      };
      let pressAt = 0, px0 = 0, py0 = 0;
      H.on(stage, 'pointerdown', e => { pressAt = performance.now(); px0 = e.clientX; py0 = e.clientY; const i = near(e.clientX, e.clientY); if (i >= 0) { press(i); pressAt = 0 } });
      H.on(stage, 'pointerup', e => { if (pressAt && performance.now() - pressAt < 400 && inDoor(e.clientX, e.clientY)) { st.wait = 0; st.fl = .001 } pressAt = 0 });
      H.track(() => { stage.style.cursor = '' });
      const thing = H.motif.thing('elevator'), drop = thing && stage.appendChild(H.motif.sprite(thing));   // someone found it on the floor and left it on the handrail for whoever comes back. it was not here last time
      const hint = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:italic 12px Georgia;color:rgba(230,200,150,0);transition:color 2s;pointer-events:none');
      hint.textContent = ''; H.after(3500, () => hint.style.color = 'rgba(230,200,150,.3)'); H.after(10000, () => hint.style.color = 'rgba(230,200,150,0)');
      // sometimes, while you wait, a button lights by itself
      H.every(9000, () => { if (st.ph === 'idle' && Math.random() < .25) { const i = Math.random() * NB | 0; lit[i] = 1; s?.click(i, .3); if (st.target == null) { st.btn = i; st.target = BTN[i][1] } } });
      let hb = -1, ha = 0, lag = 0;
      H.loop((dt, now) => {
        const held = P.down && pressAt && performance.now() - pressAt > 350;
        const k = 1 + (held ? 3 : 0);
        if (!H.touch) { sway[0] += ((P.nx - .5) - sway[0]) * Math.min(1, dt * 2); sway[1] += ((.5 - P.ny) - sway[1]) * Math.min(1, dt * 2) }
        // the phases of a ride
        if (st.ph === 'open') { st.wait -= dt * k; if (st.wait < 0) st.ph = 'closing' }
        else if (st.ph === 'closing') { st.open = Math.max(0, st.open - dt / 2 * k); if (st.open === 0) { s?.thunk(); st.ph = st.target != null ? 'moving' : 'idle'; st.vel = 0 } }
        else if (st.ph === 'idle') { st.idle += dt * k; if (st.target != null) st.ph = 'moving'; else if (st.idle > st.auto) { const i = other >= 0 && lit[other] ? other : Math.random() * NB | 0; st.btn = i; lit[i] = 1; st.target = BTN[i][1]; st.ph = 'moving'; H.whisper('it\u2019s moving', 3000) } }
        else if (st.ph === 'moving') {
          const d = st.target - st.pos, dir = Math.sign(d), vmax = 1.3 * k, stop = st.vel * st.vel / 1.6;
          st.vel = Math.abs(d) < stop + .02 ? Math.max(.08, st.vel - dt * .8 * k) : Math.min(vmax, st.vel + dt * .6 * k);
          st.pos += dir * Math.min(Math.abs(d), st.vel * dt);
          if (Math.abs(st.target - st.pos) < .002) { st.pos = st.target; st.vel = 0; resolve(); st.ph = 'opening'; s?.ding(); st.target = null }
        }
        else if (st.ph === 'opening') { st.open = Math.min(1, st.open + dt / 1.7); if (st.open === 1) { st.ph = 'open2'; st.wait = 2.2 } }
        else if (st.ph === 'open2') { st.wait -= dt * k; if (st.wait < 0) { if (st.dest) { st.ph = 'out'; s?.step() } else { st.ph = 'closing'; st.btn = -1; st.auto = 3 + Math.random() * 4; st.idle = 0 } } }
        else if (st.ph === 'out') { st.out = Math.min(1, st.out + dt / 1.4); if (st.out >= 1 && !st.gone) { st.gone = 1; H.go(st.dest) } }
        if (st.fl) st.fl = Math.min(1, st.fl + dt * 2);
        // the needle; past R it does not stop
        const f = st.pos, tgtA = f > 14 ? -(f - 14) * .9 : Math.PI - (f + 1) / 15 * Math.PI; st.need += (tgtA - st.need) * Math.min(1, dt * 6);
        // you, in the brass and the glass: late by a moment, and not always there
        lag += ((sway[0] * .12 + .04) - lag) * Math.min(1, dt * .8);
        if (Math.random() < dt * .03) st.fig = st.fig ? (Math.random() < .5 ? 0 : 1) : 1;
        if (Math.random() < dt * .01 * Math.min(1, rides * .1)) { st.oth = 1; H.after(1500, () => { st.oth = 0 }) }
        st.lt = (night ? .7 : 1) * (Math.random() < (night ? .02 : .004) ? .4 : 1) * (1 - st.vel * .06);
        cam = camera();
        // hover: a button answers the hand
        const nh = st.ph === 'out' ? -1 : (H.touch && !P.down) ? -1 : near(P.x, P.y), door = !H.touch && inDoor(P.x, P.y);
        if (nh !== hb) { hb = nh; ha = 0; if (nh >= 0) s?.hover(nh) }
        ha = Math.min(1, ha + dt * 4); stage.style.cursor = nh >= 0 || door ? 'pointer' : '';
        if (drop) { const [fx, fy, fz] = proj([W - .075, .99, .56]), sz = .15 / Math.max(fz, .2) * cam[2] * innerHeight; drop.style.left = fx + 'px'; drop.style.top = fy + 'px'; drop.style.width = drop.style.height = sz + 'px'; drop.style.transform = 'translate(-50%,-50%) rotate(14deg)'; drop.style.filter = `brightness(${.62 * st.lt}) sepia(.4)`; drop.style.opacity = fz > .25 ? 1 - st.out : 0 }
        gl.uniform1fv(litLoc, lit);
        g.draw({ RO: cam[0], TA: cam[1], FOC: cam[2], DC: st.dc, OPEN: st.open, POS: st.pos, SPD: st.vel, NEED: st.need, HB: hb, HA: hb >= 0 ? ha : 0, GK: st.gk, FX: lag, FIG: st.fig, OTH: st.oth, LT: st.lt, FLR: st.fl + (door ? .15 : 0) });
        if (s) s.motor(st.vel, k, (performance.now() - st.t0) / 1000);
        // engraving and paper: the button numbers, the dial, the certificate nobody renewed
        const dd = ov.dpr; ox.clearRect(0, 0, ov.w, ov.h); ox.textAlign = 'center'; ox.textBaseline = 'middle';
        for (let i = 0; i < NB; i++) {
          const [x, y, z] = proj(bpos(i)); if (z < .2) continue; const fs = .022 / z * cam[2] * innerHeight;
          ox.font = `bold ${fs * dd}px Georgia`;
          if (lit[i]) { ox.fillStyle = 'rgba(255,190,110,.9)'; ox.shadowColor = 'rgba(255,140,40,.9)'; ox.shadowBlur = 10 * dd } else { ox.fillStyle = i === hb ? 'rgba(70,40,15,.9)' : 'rgba(45,30,15,.8)'; ox.shadowBlur = 0 }
          ox.fillText(BTN[i][0], x * dd, (y + fs * .05) * dd);
        }
        ox.shadowBlur = 0;
        FLOORS.forEach((t, j) => { const a = Math.PI - j / 15 * Math.PI, [x, y, z] = proj([Math.cos(a) * .122, 2.12 + Math.sin(a) * .122, D - .002]); if (z < .2) return; const fs = .019 / z * cam[2] * innerHeight; ox.font = `${fs * dd}px Georgia`; ox.fillStyle = 'rgba(40,26,14,.85)'; ox.fillText(t, x * dd, y * dd) });
        const plate = (A, B, C, wm, hm, f) => { if (A[2] < .2) return; ox.save(); ox.setTransform((B[0] - A[0]) * dd / (wm * 1000), (B[1] - A[1]) * dd / (wm * 1000), (C[0] - A[0]) * dd / (hm * 1000), (C[1] - A[1]) * dd / (hm * 1000), A[0] * dd, A[1] * dd); f(); ox.restore() };
        plate(proj([.535, 1.74, D - .002]), proj([.725, 1.74, D - .002]), proj([.535, 1.69, D - .002]), .19, .05, () => { ox.font = '13px Georgia'; ox.fillStyle = 'rgba(50,32,14,.8)'; ox.fillText('HOLLOW & SONS', 95, 16); ox.font = '11px Georgia'; ox.fillText('CAPACITY \u00b7 1 PERSON', 95, 34) });
        const lw = -W + .002, A = proj([lw, 1.72, .05]), B = proj([lw, 1.72, .4]), C = proj([lw, 1.45, .05]);
        if (!narrow()) plate(A, B, C, .35, .27, () => {
          ox.fillStyle = 'rgba(150,130,100,.1)'; ox.fillRect(0, 0, 350, 270); ox.strokeStyle = 'rgba(160,110,50,.25)'; ox.lineWidth = 8; ox.strokeRect(0, 0, 350, 270);
          ox.fillStyle = 'rgba(20,12,6,.5)'; ox.font = 'bold 22px Georgia'; ox.fillText('CERTIFICATE OF INSPECTION', 175, 40); ox.font = 'italic 19px Georgia';
          ox.fillText('this car is fit for one passenger', 175, 90); ox.fillText('inspected ' + new Date(M.first || Date.now()).toDateString().slice(4).toLowerCase(), 175, 130); ox.fillText('rides recorded: ' + (M.elevRides || 0), 175, 170); ox.fillText('next inspection: overdue', 175, 215);
        });
      });
    },
    sound(ac, bus) {   // a motor in the dark above, and music from a speaker nobody has replaced
      const mot = H.gain(0, bus); H.osc('sawtooth', 48, H.filter('lowpass', 160, 1, mot)); const wh = H.osc('sine', 220, H.gain(.15, mot));
      const rush = H.gain(0, bus); H.noise(H.filter('lowpass', 500, .5, rush));
      H.osc('sine', 60, H.gain(.006, bus));
      const spk = H.filter('bandpass', 1100, .6, H.gain(.9, bus)), mus = H.gain(1, spk);
      let ci = 0, det = 0, age = 0, wz = null;
      H.after(40000 + Math.random() * 30000, () => { wz = H.motif.waltz(mus, { vol: .45, wrong: 1, bl: .64 }) });   // the tape runs on to its next number: a waltz, and not quite the right notes
      H.every(2600, () => {   // muzak: a slow bossa that keeps slipping out of tune
        if (wz) return;
        const ch = MUZ[ci++ % MUZ.length], fz = m => 440 * Math.pow(2, (m - 69 + (Math.random() - .5) * det * 1.6) / 12);
        ch.forEach((m, j) => H.blip(fz(m), 2.4, .011, j % 2 ? 'triangle' : 'sine', mus, j * .02));
        H.blip(fz(ch[0] - 12), 1.2, .02, 'sine', mus); H.blip(fz(ch[2] - 12), 1, .014, 'sine', mus, 1.3);
        for (let b = 0; b < 3; b++) if (Math.random() < .6) H.blip(fz(H.pick(ch) + 12 + (Math.random() < .1 * det ? 1 : 0)), .6, .009, 'sine', mus, .65 * b + .3);
      });
      H.clip('elevator_room', .3, true);
      s = {
        motor: (v, k, tIn) => { const t = ac.currentTime; mot.gain.setTargetAtTime(v * .05, t, .2); wh.frequency.setTargetAtTime(160 + v * 140, t, .3); rush.gain.setTargetAtTime(v * .03 * Math.sqrt(k), t, .3); det = Math.min(1.2, ((H.mem.elevRides || 0) * .08 + tIn / 200)); age = tIn },
        click: (i, v = 1) => { H.thud(2600, .04, .12 * v); H.blip(660 + i * 12, .15, .01 * v, 'square') },
        hover: i => H.blip(1200 + i * 30, .3, .006),
        thunk: () => { H.thud(90, .5, .3); H.thud(400, .15, .06) },
        ding: () => { H.blip(1318.5, 2.4, .06); H.blip(2637, 1.2, .012); H.after(80, () => { H.thud(200, 1.6, .05) }) },
        step: () => H.thud(140, .3, .12),
      };
    }
  });
}
