// The fort: a blanket fort, from inside. Light comes through the fabric — the sun by day, a lamp by night.
// The flashlight follows you; drag to write with it, hold still to make a shadow puppet.
// Sometimes there is a puppet in the beam that isn't yours. Sometimes a hand on the outside of the sheet.
// Someone will call you for dinner (hold to make the evening pass). Out through the flap; up through the stars; the hand.
// The first touch only lifts the flap (house light pours in), brightens the stars, or presses back on the hand. The second goes.
{
  let s = null;
  const RO = [0, .5, -.35], TA = [0, .86, 2];
  const FRAG = `
uniform float FOC,DAY,PUP,PUPA,CALL,GH,SG;uniform vec3 FD,LO;uniform vec2 GHP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float hs(vec2 xz){float x=xz.x/1.25;return 1.34-.3*(1.-x*x)+.025*sin(xz.x*10.+xz.y*2.6)+.04*sin(xz.y*1.7+.5)*(1.-x*x);}
float zw(vec2 xy){return 2.3+.06*sin(xy.x*8.+xy.y*1.4)+.025*sin(xy.x*19.+xy.y*3.)+.05*xy.y*xy.y;}
float xs(vec2 zy){return 1.25+.07*sin(zy.x*9.+zy.y*1.5)+.025*sin(zy.x*21.)-.06*smoothstep(1.2,.2,zy.y);}
float flap(vec3 p){return max(abs(p.z-1.45)-.38*(1.-p.y/.8),p.y-.8);}   // the open tent-flap on the left
vec2 sheet(vec3 p){
  vec2 r=vec2((hs(p.xz)-p.y)*.7+.0,1.);
  r=U(r,vec2((zw(p.xy)-p.z)*.65,2.));
  float sd=(xs(p.zy)-abs(p.x))*.65;if(p.x<0.)sd=max(sd,-flap(p)*.8);
  r=U(r,vec2(sd,3.));
  return r;
}
vec2 furn(vec3 p){
  vec2 r=vec2(1e3,0.);
  vec3 q=vec3(abs(p.x)-1.12,p.y,p.z-2.14);float rr=.026+.012*sin(p.y*18.)*smoothstep(.2,.3,p.y)*smoothstep(1.1,1.,p.y);
  r=U(r,vec2(max(length(q.xz)-rr,p.y-1.3),5.));
  r=U(r,vec2(bx(q-vec3(0,1.31,-.02),vec3(.012,.05,.028))-.004,6.));
  r=U(r,vec2(bx(p-vec3(-.52,.1,1.55),vec3(.34,.06,.22))-.07,7.));
  r=U(r,vec2(bx(p-vec3(.55,.09,1.72),vec3(.3,.05,.2))-.07,8.));
  r=U(r,vec2(bx(p-vec3(.15,.012,.75),vec3(.22,.008,.16))-.003,9.));
  // the bear
  vec3 b=p-vec3(.78,0,1.25);
  r=U(r,vec2(length((b-vec3(0,.17,0))*vec3(1.,.85,1.))-.15,10.));
  r=U(r,vec2(length(b-vec3(0,.37,-.02))-.1,10.));
  r=U(r,vec2(length(vec3(abs(b.x)-.075,b.y-.45,b.z+.0))-.04,10.));
  r=U(r,vec2(length(b-vec3(0,.35,-.1))-.045,11.));
  r=U(r,vec2(length(vec3(abs(b.x)-.04,b.y-.4,b.z+.085))-.014,12.));
  r=U(r,vec2(length(b-vec3(0,.365,-.14))-.014,12.));
  r=U(r,vec2(length(vec3(abs(b.x)-.12,b.y-.08,b.z+.1))-.06,10.));
  return r;
}
vec2 map(vec3 p){return U(U(vec2(p.y,4.),sheet(p)),furn(p));}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// prints
vec3 quilt(vec2 q){vec2 c=floor(q*3.),f=fract(q*3.);float k=h(c);
  vec3 a=k<.25?vec3(.78,.47,.42):k<.5?vec3(.45,.54,.66):k<.75?vec3(.86,.75,.5):vec3(.58,.66,.52);   // washed many times
  float pat=k<.33?step(.5,fract((f.x+f.y)*6.)):k<.66?step(length(fract(f*5.)-.5),.2):step(.5,fract(f.y*7.));
  a=mix(a,a*.7+vec3(.5,.47,.42)*.3,pat*.45);
  a*=.9+.1*sin(q.x*420.)*sin(q.y*420.)+.06*(vn(q*40.)-.5);                                  // the weave
  float e=max(abs(f.x-.5),abs(f.y-.5));a*=.86+.14*smoothstep(.5,.3,e);                          // puffed between seams
  float stitch=step(.42,e)*step(e,.445)*step(.5,fract((f.x+f.y)*18.));a=mix(a,vec3(.92,.88,.8),stitch*.5);
  float seam=smoothstep(.475,.49,e);return mix(a,vec3(.32,.26,.22),seam*.55);}
vec3 starsheet(vec2 q){vec3 a=vec3(.28,.33,.62);vec2 c=floor(q*4.),f=fract(q*4.)-.5;float k=h(c);vec2 o=(vec2(h(c+3.),h(c+7.))-.5)*.4;
  vec2 d=f-o;float ang=atan(d.y,d.x),r=length(d);float st=r-.09*(.6+.4*cos(ang*5.+k*6.));
  if(k>.75){float mo=max(length(d)-.13,-(length(d-vec2(.06,.03))-.11));a=mix(a,vec3(.95,.85,.45)*(1.+SG*1.6),step(mo,0.));}
  else if(k>.2)a=mix(a,vec3(.95,.88,.5)*(1.+SG*1.6),step(st,0.));
  return a*(.9+.1*vn(q*30.));}
vec3 gingham(vec2 q){vec2 f=step(.5,fract(q*5.));return mix(vec3(.9,.85,.78),vec3(.75,.25,.25),(f.x+f.y)*.4);}
// the light on the far side of the fabric
vec3 outside(vec3 p){
  vec3 c;
  if(DAY>.5){vec2 w=p.xz*.9+vec2(.8,-.3);vec2 g=abs(fract(w*1.4)-.5);float win=smoothstep(-.4,.1,-abs(w.x-.2))*smoothstep(-.5,0.,-abs(w.y-.6))*smoothstep(.0,.06,min(g.x,g.y));
    c=vec3(1.,.86,.62)*(.55+1.6*win*step(1.,p.y+.4))+vec3(.5,.6,.8)*.25;}
  else{vec3 lp=vec3(-2.,1.5,2.7);float d=length(p-lp);c=vec3(1.,.62,.3)*2.4/(1.+d*d*.9)+vec3(.25,.35,.7)*.1*(.7+.3*sin(T*9.)*sin(T*3.7));}
  c*=1.+CALL*vec3(.3,.2,0.)*step(p.z,1.2);
  return c;
}
// a hand on the other side of the sheet
float hand(vec2 q){q-=GHP;float d=length(q*vec2(1.,.85))-.13;
  for(int i=0;i<4;i++){float a=-.5+float(i)*.32;vec2 f=q-vec2(sin(a),cos(a))*.15;vec2 dir=vec2(sin(a),cos(a));float t=clamp(dot(f,dir),0.,.13+.03*float(i==1||i==2));d=min(d,length(f-dir*t)-.032);}
  vec2 th=q-vec2(-.13,-.02);vec2 td=normalize(vec2(-1.,.6));d=min(d,length(th-td*clamp(dot(th,td),0.,.1))-.035);return d;}
// a shadow puppet, in the beam's own coordinates
float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
vec2 rot(vec2 p,float a){return mat2(cos(a),-sin(a),sin(a),cos(a))*p;}
float puppet(vec2 p){
  p=p*1.25-vec2(.0,-.02);
  if(PUP<1.5){float w=sin(T*6.)*.6;float d=el(p,vec2(.12,.045));d=min(d,el(p-vec2(.13,.03),vec2(.04,.035)));
    d=min(d,el(rot(p-vec2(-.03,.04),.9+w)-vec2(.0,.1),vec2(.035,.12)));d=min(d,el(rot(p-vec2(.02,.04),-.5-w)-vec2(.0,.1),vec2(.03,.11)));
    d=min(d,el(p-vec2(.19,.03),vec2(.05,.012)));return d;}
  if(PUP<2.5){float tw=sin(T*2.)*.15;float d=el(p,vec2(.13,.1));d=min(d,el(rot(p-vec2(-.03,.12),.25+tw)-vec2(0,.08),vec2(.03,.12)));d=min(d,el(rot(p-vec2(.04,.12),-.1-tw)-vec2(0,.08),vec2(.03,.11)));
    d=max(d,-(length(p-vec2(.06,.03))-.012));d=min(d,el(p-vec2(-.05,-.15),vec2(.07,.1)));return d;}
  float j=max(sin(T*3.),0.)*.4;float d=el(p,vec2(.13,.07));d=min(d,el(rot(p-vec2(.12,.02),.1)-vec2(.06,0),vec2(.09,.035)));
  d=max(d,-el(rot(p-vec2(.2,0.),-j),vec2(.08,.012)));d=min(d,el(rot(p-vec2(-.04,.07),.6)-vec2(0,.05),vec2(.035,.08)));d=max(d,-(length(p-vec2(.05,.035))-.012));d=min(d,el(p-vec2(-.08,-.13),vec2(.07,.1)));return d;}
float beam(vec3 p,out float sh){vec3 d=normalize(p-LO);float c=dot(d,FD);vec3 bxx=normalize(cross(FD,vec3(0,1,0))),byy=cross(bxx,FD);
  vec2 bp=vec2(dot(d,bxx),dot(d,byy))/max(c,.01);float r=length(bp);
  float sp=(1.-smoothstep(.2,.32,r))*(1.+.6*(1.-smoothstep(.0,.1,r))+.1*sin(r*80.));
  sh=PUPA>0.?mix(1.,.08,PUPA*smoothstep(.006,-.006,puppet(bp))):1.;return sp*step(0.,c);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')}),ta=vec3(${TA.join(',')});ro.y+=sin(T*.4)*.006;
  vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.02;vec2 hm;for(int i=0;i<110;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0007*t)break;t+=hm.x;if(t>9.)break;}
  vec3 p=ro+rd*t,n=nor(p),col;float m=hm.y;
  if(dot(n,rd)>0.)n=-n;
  vec3 oc=vec3(0);
  // the gap: the room outside, too bright to look at
  if(t>8.||p.x<-1.32){col=DAY>.5?vec3(1.1,.95,.75):vec3(.9,.55,.3)*.9;col*=1.+CALL*.6;col+=vec3(.2)*vn(uv*4.+T*.1);}
  else{
  vec3 alb,trans=vec3(0);float sss=0.;
  if(m==1.){alb=starsheet(p.xz*1.2);sss=1.;}
  else if(m==2.){alb=quilt(p.xy*1.1+vec2(.3,0));sss=.75;}
  else if(m==3.){alb=gingham(vec2(p.z,p.y)*1.3)*vec3(.95,.86,.8);sss=.32;}
  else if(m==4.){alb=quilt(p.xz*.9)*.8;float fz=vn(p.xz*60.);alb*=.85+.15*fz;}
  else if(m==5.){alb=vec3(.42,.26,.14)*(.8+.2*sin(p.y*60.+vn(p.xy*20.)*4.));}
  else if(m==6.){alb=vec3(.75,.62,.45);}
  else if(m==7.){alb=vec3(.88,.86,.82)*(.92+.08*sin(p.x*60.));}
  else if(m==8.){alb=vec3(.55,.7,.82)*(.9+.1*step(.5,fract(p.x*8.)));}
  else if(m==9.){alb=vec3(.85,.8,.68);if(abs(p.x-.15)<.008)alb*=.6;vec2 q=p.xz-vec2(.02,.75);if(length(q-vec2(0,.0))<.06)alb=vec3(.8,.5,.2);}
  else if(m==10.){alb=vec3(.5,.34,.2)*(.75+.25*vn(p.xy*80.));}
  else if(m==11.){alb=vec3(.72,.56,.4)*(.8+.2*vn(p.xy*90.));}
  else {alb=vec3(.015);}
  // through the fabric
  if(sss>0.){vec3 o=outside(p);float thin=.55+.45*vn(p.xz*7.+p.y*3.);
    if(m==2.){float hd=hand(vec2(p.x,p.y));o*=1.-.85*GH*smoothstep(.02,-.01,hd);}
    trans=o*mix(alb,alb*alb,.45)*sss*thin*2.5;
    trans*=.55+.45*smoothstep(-.6,.6,dot(n,normalize(vec3(-.3,1.,.2))));}
  // light inside: the glow of all that fabric, and the flashlight
  vec3 glow=(DAY>.5?vec3(1.,.78,.6)*.17:vec3(.75,.45,.3)*.08)*(1.+CALL*.3);   // everything in here is lit by fabric
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.06;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.2,0.,1.);
  float psh;float bm=beam(p,psh);vec3 ld=LO-p;float dl=length(ld);
  vec3 fl=vec3(1.,.86,.62)*bm*psh*max(dot(n,ld/dl),0.)*5.5/(1.+dl*dl*.45);
  col=alb*(glow*(.6+.4*n.y*.5+.2)*ao+fl)+trans;
  if(m==12.)col+=vec3(1.)*pow(max(dot(reflect(rd,n),normalize(LO-p)),0.),60.)*bm*2.;
  col+=alb*glow*.15*(1.-ao);
  col+=trans*.08;   // a little bloom where light comes through
  }
  // dust in the beam
  float vs=0.;for(int i=0;i<28;i++){float tt=(float(i)+h(gl_FragCoord.xy+T))/28.*min(t,3.5);vec3 q=ro+rd*tt;float sh;float b=beam(q,sh);vs+=b*sh*(.4+.6*vn(q.xy*14.+q.z*9.+T*.3));}
  col+=vec3(1.,.88,.65)*vs/28.*min(t,3.5)*.09;
  col=col/(1.+col*.4);col=pow(col,vec3(.9));col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.9);
  col*=vec3(1.04,.99,.92);
  col+=(h(gl_FragCoord.xy+fract(T*7.))-.5)*.035;
  col*=1.-.5*dot(uv,uv);
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  H.place('fort', {
    title: 'the fort', color: '#f0c890', wet: .25,
    enter() {
      s = null;
      const hr = new Date().getHours(), DAY = hr >= 7 && hr < 18 ? 1 : 0;
      const st = { gone: false, t: 0, call: 0, called: false, pup: 0, pupA: 0, still: 0, ghost: 0, ghostT: 14 + Math.random() * 12, gh: 0, ghT: 25 + Math.random() * 20, ghp: [0, .6], fd: null, lx: P.x, ly: P.y, wrote: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const g = H.shader(FRAG, { scale: .62 });
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.2 ? .95 * a / 1.2 : .95 };
      const ray = (px, py) => { const u = (px - innerWidth / 2) / innerHeight, v = -(py - innerHeight / 2) / innerHeight; return norm([0, 1, 2].map(i => u * uu[i] + v * vv[i] + foc() * ww[i])) };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      // writing with the flashlight: it stays on your eyes a while
      const cv = H.canvas2d(), x = cv.x; cv.c.style.mixBlendMode = 'screen'; cv.c.style.pointerEvents = 'none';
      let last = null;
      // what the hand is near: the flap on the left, a hand on the sheet, the stars on the ceiling if you are looking straight up at them
      const what = (px, py) => {
        const fl = proj([-1.2, .15, 1.45]), flT = proj([-1.2, .8, 1.45]);
        if (Math.abs(px - fl[0]) < innerWidth * .09 && py > flT[1] - 20 && py < fl[1] + innerHeight * .2 && px < innerWidth * .4) return 'flap';
        if (st.gh > .5 || st.open === 'hand') { const [hx, hy] = proj([st.ghp[0], st.ghp[1], 2.3]); if (Math.hypot(px - hx, py - hy) < innerHeight * .1) return 'hand' }
        return ray(px, py)[1] > .55 && st.pupA < .2 ? 'stars' : null;
      };
      let near = null, sg = 0; H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        const w = what(e.clientX, e.clientY);
        if (w && !st.pick && !H.arm(w)) {   // first touch: it answers, and stays like that a while
          st.open = w; const me = st.openN = (st.openN || 0) + 1; H.after(9000, () => { if (st.openN === me) st.open = null });
          if (w === 'hand') { st.gh = Math.max(st.gh, 5.5); H.thud(90, .5, .3); H.whisper('it pressed back', 3000) }   // it stays, and leans in
          else if (s) w === 'flap' ? (H.thud(500, .3, .08), H.blip(330, 2, .012)) : H.blip(2093, 2.5, .015);
          return;
        }
        if (w && !st.pick) { st.pick = w; if (w === 'hand') H.whisper('it was waiting for you to notice', 3000); if (s) H.blip(w === 'stars' ? 1568 : 392, 1.6, .02);
          return H.after(600, () => go(w === 'flap' ? (st.called ? 'kitchen' : H.fresh(['kitchen', 'attic', 'letters', 'drive', 'witness'])) : w === 'hand' ? H.fresh(['mirror', 'under', 'witness']) : H.fresh(['orbit', 'aurora', 'orrery', 'eclipse', 'wheels']))) }
        st.open = null; last = [e.clientX, e.clientY];
      });
      H.on(window, 'pointerup', () => { last = null });
      H.loop((dt, now) => {
        const k = P.down ? 6 : 1; st.t += dt * k;
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        // the flashlight lags behind your hand a little
        const target = ray(P.x, P.y); st.fd = st.fd ? norm(st.fd.map((v, i) => v + (target[i] - v) * Math.min(1, dt * 7))) : target;
        const mv = Math.hypot(P.x - st.lx, P.y - st.ly); st.lx = P.x; st.ly = P.y;
        // drag: write. hold still: a puppet. (the puppet you get is not always the one you made)
        st.still = P.down && mv < 1.5 ? st.still + dt : 0;
        if (st.still > .45 && st.pupA < .05) st.pup = st.pup % 3 + 1;
        st.ghostT -= dt; if (st.ghostT < 0 && !P.down) { st.ghost = 4 + Math.random() * 3; st.ghostT = 25 + Math.random() * 30; st.pup = 1 + (Math.random() * 3 | 0); if (s) H.blip(196, 3, .02, 'sine', H.bus) }
        st.ghost -= dt;
        const want = st.still > .45 || st.ghost > 0 ? 1 : 0; st.pupA += (want - st.pupA) * Math.min(1, dt * 4);
        if (st.still > 5 && st.pup === 1 && !st.gone) { H.whisper('it flew away', 2500); H.lose('puppet', 'a shadow bird that flew off', 'fort'); go(H.fresh(['garden', 'moths', 'orbit', 'dusk', 'bloom'])) }
        // a hand pressed to the outside of the sheet
        st.ghT -= dt; if (st.ghT < 0) { st.ghT = 40 + Math.random() * 40; st.gh = 7; st.ghp = [(Math.random() - .5) * 1.2, .45 + Math.random() * .4] }
        if (st.open === 'hand') st.gh = Math.max(st.gh, 3);   // it waits while you decide
        st.gh = Math.max(0, st.gh - dt); const gha = H.clamp(Math.min(st.gh, 7 - st.gh) / 1.5, 0, 1);
        if (gha > 0) st.ghp[0] += Math.sin(now * .7) * dt * .03;
        // dinner
        if (st.t > 45 && !st.called) { st.called = true; if (s) s.call(); H.whisper('dinner!', 4000); H.lose('dinner', 'they called you for dinner, and you stayed in the fort a little longer', 'fort') }
        st.call = st.called ? Math.min(1, st.call + dt * .5) : 0;
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${Math.min(1, dt * .35)})`; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'source-over';
        if (last && P.down && mv > 1.5) {
          x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,214,150,.55)'; x.lineWidth = 3 * d; x.lineCap = 'round'; x.shadowColor = 'rgba(255,190,120,.9)'; x.shadowBlur = 14 * d;
          x.beginPath(); x.moveTo(last[0] * d, last[1] * d); x.lineTo(P.x * d, P.y * d); x.stroke(); x.shadowBlur = 0; x.globalCompositeOperation = 'source-over';
          last = [P.x, P.y]; st.wrote += mv;
        }
        const nw = st.pick || (H.touch && !P.down ? null : what(P.x, P.y));
        if (nw !== near) { near = nw; stage.style.cursor = nw ? 'pointer' : ''; if (nw && s) H.blip(nw === 'stars' ? 2093 : nw === 'hand' ? 196 : 523, 1.2, .01) }
        sg += ((near === 'stars' ? (st.pick ? 2.5 : 1) : st.open === 'stars' ? 1.8 : 0) - sg) * Math.min(1, dt * 3);
        if (near === 'flap' && st.pick) st.call = Math.max(st.call, 1); else if (st.open === 'flap') st.call = Math.max(st.call, .85);   // the house light, flooding in through the flap
        const lo = [RO[0] + .12, RO[1] - .16, RO[2] + .05];
        g?.draw({ FOC: foc(), DAY, PUP: st.pup, PUPA: st.pupA, CALL: st.call, GH: gha, FD: st.fd, LO: lo, GHP: st.ghp, SG: sg });
      });
    },
    sound(ac, bus) {
      // the house, through blankets
      const muff = H.filter('lowpass', 520, .7, H.gain(1, bus));
      H.noise(H.filter('lowpass', 250, .7, H.gain(.03, bus)));
      const tv = H.gain(.0, muff); H.noise(H.filter('bandpass', 900, 3, tv));
      H.every(180, () => tv.gain.setTargetAtTime(Math.random() < .55 ? .02 + Math.random() * .03 : 0, ac.currentTime, .04));   // voices on a television, two rooms away
      H.clip('fort_room', .3, true);
      const call = () => {   // someone calls you, from the kitchen
        if (H.clip('fort_dinner', .5)) return;
        [[0, 330, 392, .35], [.42, 392, 294, .6]].forEach(([w, f0, f1, dur]) => {
          const t = ac.currentTime + w, o = ac.createOscillator(), g = ac.createGain(), f = H.filter('bandpass', 800, 2, muff);
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .05); g.gain.linearRampToValueAtTime(0, t + dur);
          o.connect(g).connect(f); o.start(t); o.stop(t + dur + .05);
        });
      };
      s = { call };
    }
  });
}
