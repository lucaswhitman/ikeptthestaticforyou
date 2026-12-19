// The yard: called in for dinner. You are at the far end by the fence, small, in grass that is going blue. The porch light has just come on.
// Someone calls a name from the door: not quite yours. You can walk toward the house for as long as you like. It stays where it is; the sky does not.
// The fireflies can be caught. The swing remembers being pushed. If you look behind you, the fence is much farther away than you left it.
{
  let s = null, env = null;
  const HZU = .47, K = .16, GXQ = .1;   // the horizon (from the bottom), the height of a child's eye, where the gap in the fence is
  const FRAG = `
uniform float DK,ZS,BK,PAN,FD,KL,PL,WET,GAP,ST,FA,SWY,FLR;
uniform vec3 HP;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
const float HZ=${HZU.toFixed(2)},K=${K.toFixed(2)},GX=${GXQ.toFixed(2)};
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float stars(vec2 q){vec2 g=q*70.+vec2(q.y*9.,0.),id=floor(g);float r=hs(id);vec2 o=vec2(hs(id+3.7),hs(id+7.3))*.64+.18;
  return step(.9,r)*smoothstep(.17,0.,length(fract(g)-o))*(.55+.45*sin(T*(1.+r*4.)+r*60.))*(.25+.75*pow(hs(id+11.1),2.));}
// how the sky goes out: from the top down, the band of colour last
float dim(float e){float f=clamp(DK*1.35-.35*exp(-e*5.)*(1.-DK),0.,1.);return pow(1.-f,2.4);}
// the west, just after: the last band of colour behind the house
vec3 skyF(vec2 q){
  float e=clamp((q.y-HZ)/(1.-HZ),0.,1.),sx=exp(-pow((q.x+.2)*.85,2.));
  vec3 c=mix(vec3(1.,.5,.2),vec3(.96,.5,.36),smoothstep(0.,.06,e));
  c=mix(c,vec3(.74,.5,.5),smoothstep(.03,.16,e));
  c=mix(c,vec3(.4,.47,.56),smoothstep(.1,.34,e));
  c=mix(c,vec3(.14,.22,.42),smoothstep(.26,.66,e));
  c=mix(c,vec3(.04,.07,.21),smoothstep(.55,1.,e));
  c=mix(c,mix(vec3(.3,.34,.48),c,.45),(1.-sx)*smoothstep(.3,0.,e));   // the colour gathers where the sun went down
  return c*dim(e);
}
// the east, behind you: the earth's own shadow coming up, and a moon nobody mentioned
vec3 skyB(vec2 q){
  float e=clamp((q.y-HZ)/(1.-HZ),0.,1.);
  vec3 c=mix(vec3(.17,.2,.33),vec3(.46,.37,.5),smoothstep(0.,.07,e));
  c=mix(c,vec3(.2,.26,.43),smoothstep(.06,.3,e));
  c=mix(c,vec3(.045,.07,.2),smoothstep(.25,1.,e));
  return c*dim(e*.5+.3);
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float ar=R.x/R.y;vec2 q=vec2((uv.x-.5)*ar-PAN,uv.y);
  float amb=pow(1.-DK,1.6),e=(uv.y-HZ)/(1.-HZ);
  vec3 col,hzc=BK<.5?skyF(vec2(q.x,HZ+.012)):skyB(vec2(q.x,HZ+.02));
  if(uv.y>=HZ){
    if(BK<.5){
      col=skyF(q);
      float cl=fbm(vec2(q.x*1.2+T*.004,q.y*10.)),m=smoothstep(.5,.8,cl)*smoothstep(HZ+.02,HZ+.16,q.y)*smoothstep(1.02,.62,uv.y);
      vec3 cc=mix(vec3(1.,.5,.36),vec3(.2,.21,.34),smoothstep(.04,.3,e));     // lit from underneath, then not
      col=mix(col,cc*dim(e),m*.6);
      col+=vec3(.8,.87,1.)*stars(q)*ST*smoothstep(.02,.12,e);
      // the neighbours: roofs, a chimney, trees, one window
      float c0=q.x/.4+11.3,i=floor(c0),f=(fract(c0)-.5)*.4,r=h2(vec2(i,3.)),w=.1+.065*r,h=.026+.04*h2(vec2(i,5.)),a=abs(f);
      float wm=smoothstep(w+.0015,w-.0015,a);
      float top=wm*(h+(r>.45?max(w-a,0.)*.42:min(max(w-a,0.)*.7,.02)));
      top=max(top,smoothstep(.0085,.006,abs(f-w*.45))*step(.3,r)*(h+w*.32));
      float tr=(.012+.085*fbm(vec2(q.x*11.,2.)))*smoothstep(.36,.6,n2(vec2(q.x*2.6+7.,9.)))+.007*n2(vec2(q.x*46.,1.))+.004*n2(vec2(q.x*140.,4.));
      top=max(max(top,tr),.009+.003*n2(vec2(q.x*30.,6.)));
      float sil=smoothstep(.0018,-.0018,uv.y-HZ-top);
      vec3 sc=mix(vec3(.02,.026,.05),hzc*.32,.22*smoothstep(.05,0.,uv.y-HZ))*(.25+.75*amb);
      vec2 wd=abs(vec2(f-.05*(r-.5),uv.y-HZ-h*.55))-vec2(.008,.007);
      sc+=mix(vec3(1.,.62,.3),vec3(.5,.66,1.),step(.8,h2(vec2(i,13.))))*smoothstep(.002,-.002,max(wd.x,wd.y))*step(.5,h2(vec2(i,9.)))*(.2+.8*amb)*.8;
      col=mix(col,sc,sil);
    } else {
      col=skyB(q);
      col+=vec3(.8,.87,1.)*stars(q+3.)*max(ST,.12*smoothstep(.3,.9,e))*smoothstep(.04,.2,e);
      vec2 mp=vec2(min(GX+.22,ar*.5-.1),HZ+.115);float md=length(q-mp),mk=.4+.6*amb;     // the moon, coming up full and too large
      vec3 mc=vec3(1.,.88,.74)*(.8+.2*n2(q*60.))*(.92-.2*smoothstep(.3,.7,fbm(q*38.+5.)));
      col=mix(col,mc*mk,smoothstep(.04,.0375,md)*(.75+.25*smoothstep(HZ,HZ+.16,q.y)));
      col+=vec3(1.,.85,.7)*exp(-md*14.)*.16*mk;
      float tr=.004+(.01+.03*fbm(vec2(q.x*7.,3.)))*smoothstep(.2,.7,n2(vec2(q.x*2.+4.,2.)))+.003*n2(vec2(q.x*90.,1.));
      col=mix(col,mix(vec3(.03,.04,.075),hzc,.35)*(.25+.75*amb),smoothstep(.0015,-.0015,uv.y-HZ-tr));
      // the fence, and the gap in it
      float gd=abs(q.x-GX),gw=FD*.9,pw=FD*.42,pk=fract(q.x/pw);
      float ft=FD*(1.-.12*smoothstep(.3,.5,abs(pk-.5))*smoothstep(.008,.02,FD)+.22*smoothstep(gw+FD*.3,gw+FD*.08,gd));
      float fn=smoothstep(.0014,-.0014,uv.y-HZ-ft)*smoothstep(gw-.0015,gw+.0015,gd);
      vec3 fc=(vec3(.075,.085,.11)*(.25+.75*amb)+vec3(.5,.36,.2)*PL*.17)*(.82+.3*h2(vec2(floor(q.x/pw),1.)));
      col=mix(col,fc,fn);
      col+=vec3(1.,.82,.52)*GAP*exp(-pow(gd/(gw*1.6),2.))*exp(-abs(uv.y-HZ-FD*.4)/(FD*1.3))*.9;
    }
  } else {
    float dy=max(HZ-uv.y,.0012),z=K/dy;vec2 w=vec2(q.x*z,z+ZS);
    float lod=smoothstep(12.,1.,z);
    float bl=n2(vec2(w.x*26.,w.y*9.)),st=n2(vec2(q.x*250.+bl*3.,uv.y*64.+bl*2.)),pat=fbm(w*vec2(.7,.45));
    float tex=mix(.5,bl*.45+st*.55,lod);
    vec3 g=mix(vec3(.022,.058,.07),vec3(.04,.09,.075),pat)*(.55+.9*tex);
    g+=vec3(.05,.085,.13)*st*st*lod*.6;                                        // the tips hold what is left of the sky
    g=mix(g,mix(vec3(.06,.095,.13),hzc,.12),smoothstep(.07,0.,dy)*.55);
    g*=mix(.55,1.,smoothstep(0.,HZ*.8,uv.y));
    col=g*amb;
    vec3 alb=vec3(.4,.5,.26)*(.5+.8*tex);
    vec2 sg=vec2(w.x*150.,w.y*60.);float sr=hs(floor(sg));
    float sp=step(.95,sr)*smoothstep(.45,.1,length(fract(sg)-.5))*smoothstep(9.,2.,z)*smoothstep(.25,.6,z)*(.4+.6*sin(T*2.+sr*90.));
    if(BK<.5){
      float sv=HP.y-uv.y,sn=sv/HP.z,on=smoothstep(-.04,.1,sn);
      float gk=(q.x-(HP.x+.37*HP.z))/(.3*HP.z+sv*1.1),gp=(q.x-(HP.x-.3*HP.z))/(.3*HP.z+sv*1.5);
      vec3 L=vec3(1.,.6,.24)*exp(-gk*gk)*exp(-sn*1.05)*KL*.6+vec3(1.,.74,.42)*exp(-gp*gp)*exp(-sn*.8)*PL*.5;
      L*=on;
      col+=alb*L+L*sp*WET*1.6;
    } else {
      // the light from the house, on your back: it lays you out along the grass
      float lb=PL*.2*exp(-z*.07);
      float sx=q.x*z-SWY*smoothstep(0.,3.,z),L0=2.3,bw=mix(.1,.07,smoothstep(.3,L0,z));
      float sh=smoothstep(bw,bw-.04,abs(sx))*smoothstep(L0,L0-.25,z);
      sh=max(sh,smoothstep(.12,.07,length(vec2(sx,(z-L0-.12)*.45))));
      col+=vec3(.36,.46,.3)*(.5+.8*tex)*vec3(1.,.76,.46)*lb*(1.-.92*sh)+vec3(1.,.8,.5)*lb*sp*WET*(1.-sh);
      col+=vec3(.1,.13,.2)*tex*exp(-z*.02)*.25*(.4+.6*amb)*smoothstep(.2,0.,dy);   // moonlight, far out
      col+=vec3(1.,.8,.5)*GAP*exp(-pow((q.x-GX)*z*.9,2.))*smoothstep(.1,0.,dy)*.12*tex;
    }
    col+=vec3(.12,.16,.22)*sp*WET*amb*.5;
  }
  col+=vec3(1.,.85,.6)*FLR*.5;
  col=pow(max(col,0.),vec3(1.06,1.04,1.));
  col*=1.-.34*pow(length((uv-.5)*vec2(1.1,1.)),2.2);
  col+=(h2(gl_FragCoord.xy+fract(T*3.)*91.)-.5)*.018*(.3+.7*amb);
  gl_FragColor=vec4(col*FA,1.);
}`;
  // a note that slides: door springs, swing chains
  const glide = (f0, f1, dur, vol, type = 'sawtooth', bf = 1200, when = 0) => {
    if (!H.ac || !H.bus) return; const t = H.ac.currentTime + when, o = H.ac.createOscillator(), g = H.ac.createGain(), b = H.filter('bandpass', bf, 5);
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(b).connect(g).connect(H.bus); o.start(t); o.stop(t + dur + .05);
  };
  // the call: two notes, falling, the way a name is thrown across a yard. far away. patient.
  const call = () => {
    if (!H.ac || !s) return; const ac = H.ac, t = ac.currentTime + .05, o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), f1 = H.filter('bandpass', 820, 2.5), f2 = H.filter('bandpass', 1280, 3);
    const A = 466.2, B = 392, far = env && env.back ? .7 : 1;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(A * .93, t); o.frequency.linearRampToValueAtTime(A, t + .1); o.frequency.setValueAtTime(A, t + .44); o.frequency.linearRampToValueAtTime(B, t + .53); o.frequency.setValueAtTime(B, t + 1.25); o.frequency.linearRampToValueAtTime(B * .965, t + 1.7);
    v.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(5, t + 1); v.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075 * far, t + .09); g.gain.linearRampToValueAtTime(.04 * far, t + .44); g.gain.linearRampToValueAtTime(.07 * far, t + .58); g.gain.setTargetAtTime(0, t + 1.05, .2);
    o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(s.far);
    o.start(t); v.start(t); o.stop(t + 2.4); v.stop(t + 2.4);
  };
  const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  H.place('dusk', {
    title: 'the yard', color: '#e8a858', wet: .5,
    fav() { H.favicon(f => { const g = f.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#0a1230'); g.addColorStop(.5, '#3a4a6a'); g.addColorStop(.6, '#c8704a'); g.addColorStop(.64, '#0a1418'); g.addColorStop(1, '#06100e'); f.fillStyle = g; f.fillRect(0, 0, 32, 32); f.fillStyle = '#ffd890'; f.beginPath(); f.arc(16, 17, 2.4, 0, 7); f.fill() }) },
    enter(args) {
      s = null;
      const now0 = new Date(), hr = now0.getHours() + now0.getMinutes() / 60;
      const late = hr >= 23 || hr < 5, base = late ? .5 : hr >= 21 ? .25 : 0;   // late: the kitchen is dark. the porch light is still on.
      const bg = H.shader(FRAG, { scale: .7 }), cv = H.canvas2d(), x = cv.x, R = Math.random, TAU = Math.PI * 2;
      let W = innerWidth, Hh = innerHeight; H.on(window, 'resize', () => { W = innerWidth; Hh = innerHeight });
      const hzp = () => Hh * (1 - HZU);
      const proj = (wx, z, h = 0) => [W / 2 + wx / z * Hh, hzp() + (K - h) * Hh / z];
      // where the house stands, whatever you do
      const geo = () => { const u = Math.min(Hh * .2, W * .36), narrow = W < Hh * .8; return { u, narrow, X: W / 2 + (narrow ? .14 * u : .1 * u), Y: hzp() + .035 * Hh, sx: narrow ? -1.0 : -1.72, sy: .27, bx: narrow ? .62 : 1.62, by: narrow ? .95 : .62 } };
      let t = 0, Z0 = Math.max(0, +(args && args[0]) || 0), ZS = 0, walk = 0, push = 0, back = 0, turn = null, pan = 0, fade = 1, gone = false, flare = 0;
      let callT = 7, callA = 0, doorOpen = 0, gapOpen = 0, flick = 0, stillT = 0, figRate = 1, look = 0, tk = R() * 100, backAcc = 0, keyWalk = false, dn = null, calls = 0;
      const sw = { a: .05, v: 0 }, bike = { a: 0, v: 0 };
      let held = null, heldT = 0;
      env = { late, back: 0 };
      const NF = H.touch ? 30 : 46, NB = H.touch ? 520 : 900;
      const newFly = z => ({ wx: (R() - .5) * z * Math.max(1.1, W / Hh) * 1.1, h: .03 + R() * R() * .42, z, ph: R() * TAU, f: .3 + R() * .5, sx: -99, sy: -99, b: 0, ride: 0 });
      const flies = [...Array(NF)].map(() => newFly(.8 + R() * R() * 12));
      const asp = () => Math.max(.6, W / Hh);
      // at rest the grass is as thick near as far; walking keeps it so (new blades come in at the far edge, gathered toward the middle, since only those ever reach you)
      const seedB = (z0, z1, init) => { const e = 1.625, z = init ? Math.pow(Math.pow(z0, e) + R() * (Math.pow(z1, e) - Math.pow(z0, e)), 1 / e) : z0 + R() * (z1 - z0); return { wx: init ? (R() - .5) * asp() * z * 1.15 : (R() < .5 ? -1 : 1) * Math.pow(R(), 1.6) * asp() * z * .6, z, h: .05 + R() * R() * .15, ph: R() * TAU, bend: 0, c: R(), w: .6 + R() * .8 } };
      const blades = [...Array(NB)].map(() => seedB(.3, 2.6, true));
      const moths = [...Array(4)].map(() => ({ ph: R() * TAU, f: 2 + R() * 3, r: .04 + R() * .08 }));

      const startTurn = dir => { if (turn || gone) return; turn = { k: 0, dir, p0: pan, done: false }; backAcc = 0; if (s) H.hush(700, .6, .025, .3, .8) };
      const nearFly = (px, py) => { let best = null, bd = H.touch ? 44 : 30; for (const f of flies) { if (f === held || (f.b < .06 && !f.ride) || (f.z > 5 && !f.ride)) continue; const dd = Math.hypot(f.sx - px, f.sy - py); if (dd < bd) { bd = dd; best = f } } return best };
      const target = (px, py) => {
        if (turn || gone) return null;
        const G = geo(), hz = hzp();
        if (back && Math.abs(px - (W / 2 + GXQ * Hh)) < 26 && Math.abs(py - hz) < 30) return 'gap';
        const fl = nearFly(px, py); if (fl) return fl;
        if (back) return null;
        const lx = (px - G.X) / G.u, ly = (py - G.Y) / G.u;
        if (lx > -.6 && lx < -.06 && ly > -.86 && ly < .1) return 'door';
        if (Math.abs(lx - G.sx - .12) < .5 && ly > G.sy - .9 && ly < G.sy + .06) return 'swing';
        if (Math.abs(lx - G.bx) < .42 && ly > G.by - .42 && ly < G.by + .1) return 'bike';
        return null;
      };
      const leave = (k, ms, list) => { gone = k; flare = 1; H.after(ms, () => H.go(H.fresh(list))) };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (gone || turn) return;
        const tg = target(e.clientX, e.clientY); dn = { x: e.clientX, y: e.clientY, t: performance.now(), tg, drag: false, dx: 0 };
        if (!tg) { H.disarm(); return }
        if (typeof tg === 'object') { held = tg; heldT = 0; tg.ride = 0; if (s) { H.blip(1568, .5, .012); H.thud(900, .06, .02) } return }
        if (tg === 'swing') { sw.v += (e.clientX < geo().X + (geo().sx + .12) * geo().u ? 1 : -1) * 1.5; if (s) glide(620, 700, .25, .012, 'triangle', 900); return }
        if (tg === 'bike') { bike.v = Math.min(14, bike.v + 7); return }
        if (tg === 'door') {
          if (!H.arm('door')) { doorOpen = 9; callA = Math.max(callA, 5); if (s) { glide(230, 410, .5, .014); H.blip(660, 2.5, .008) } return }   // the screen door comes open a hand's width. someone is standing in it.
          doorOpen = 9; if (s) { glide(260, 520, .6, .016); H.blip(523, 2.5, .02); H.blip(659, 2.5, .014, 'sine', H.bus, .2) } leave('door', 1200, ['kitchen', 'attic', 'fort', 'stranger']);
        }
        if (tg === 'gap') {
          if (!H.arm('gap')) { gapOpen = 9; if (s) { H.hush(520, .8, .04, .6, 2.5); H.blip(196, 3, .012) } return }   // something on the other side has a light
          gapOpen = 9; if (s) { H.hush(420, .7, .06, .4, 2); H.thud(300, .3, .05) } H.lose('dusk', 'the gap in the fence, which was never that far'); leave('gap', 1200, ['wheat', 'garden', 'starlings', 'drive']);
        }
      });
      H.on(window, 'pointermove', e => {
        if (!dn || dn.tg || turn) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y;
        if (!dn.drag && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) dn.drag = true;
        if (dn.drag) { dn.dx = dx; pan = dx * .55 }
      });
      const up = () => {
        if (!dn) return; const o = dn; dn = null;
        if (held) { if (!gone) { held.ride = 24; if (s) H.blip(1175, .8, .008) } held = null }
        if (o.drag && Math.abs(o.dx) > Math.max(70, W * .16)) startTurn(Math.sign(o.dx));
      };
      H.on(window, 'pointerup', up); H.on(window, 'pointercancel', up);
      H.on(window, 'wheel', e => {
        if (gone) return;
        if (e.deltaY > 0) { push = Math.min(2.2, push + e.deltaY * .006); backAcc = 0 }
        else { backAcc -= e.deltaY; if (backAcc > 220) startTurn(-1) }   // scrolling back is looking back
      }, { passive: true });
      H.on(window, 'keydown', e => { if (e.key === 'ArrowUp') keyWalk = true; else if (!e.repeat && (e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) startTurn(e.key === 'ArrowRight' ? -1 : 1) });
      H.on(window, 'keyup', e => { if (e.key === 'ArrowUp') keyWalk = false });

      const glow = (cx, cy, r, c, a) => { if (a <= .003 || r <= 0) return; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.22, `rgba(${c},${a * .34})`); g.addColorStop(.55, `rgba(${c},${a * .08})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() };
      // grass standing against the foot of a thing, so it stands in the yard and not on it
      const tuft = (cx, cy, w, n, hh, seed, wl, warm) => {
        x.beginPath();
        for (let i = 0; i < n; i++) { const r1 = H.hash(seed + 'a' + i) / 4294967296, r2 = H.hash(seed + 'b' + i) / 4294967296, bx = cx + (r1 - .5) * w, h = hh * (.45 + r2), ln = (r2 - .5) * h * .7 + Math.sin(t * .9 + i) * h * .05, bw = Math.max(1, hh * .09); x.moveTo(bx - bw, cy + 1); x.quadraticCurveTo(bx - bw * .4 + ln * .3, cy - h * .5, bx + ln, cy - h); x.quadraticCurveTo(bx + bw * .4 + ln * .3, cy - h * .5, bx + bw, cy + 1) }
        x.fillStyle = rgb(11 * wl + 60 * warm, 26 * wl + 44 * warm, 28 * wl + 12 * warm); x.fill();
      };

      H.loop(dt => {
        t += dt; const G = geo(), { u, X, Y } = G, hz = hzp(), d = cv.dpr;
        // turning round
        if (turn) {
          turn.k += dt / 1.15; const k = turn.k, ez = v => v * v * (3 - 2 * v);
          if (k < .5) { pan = turn.p0 + turn.dir * ez(k * 2) * W * .8; fade = 1 - ez(k * 2) }
          else { if (!turn.done) { turn.done = true; back = 1 - back; env.back = back; H.disarm(); doorOpen = Math.min(doorOpen, .01); gapOpen = 0 } const v = Math.min(1, (k - .5) * 2); pan = -turn.dir * (1 - ez(v)) * W * .8; fade = ez(v) }
          if (k >= 1) { turn = null; pan = 0; fade = 1 }
        } else if (!dn || !dn.drag) pan *= Math.max(0, 1 - dt * 8);
        const hot = target(P.x, P.y);
        const holding = dn && !dn.tg && !dn.drag && performance.now() - dn.t > 160;
        push = Math.max(0, push - dt * 1.3);
        const want = gone || turn ? 0 : Math.max(holding || keyWalk ? 1 : 0, Math.min(1, push));
        const was = walk; walk += (want - walk) * Math.min(1, dt * 1.8);
        if (was > .4 && walk <= .4 && want === 0 && flick <= 0) { flick = .55; if (s) H.thud(5200, .03, .012) }   // you stopped. the light noticed.
        ZS += walk * dt; if (!back) Z0 += walk * dt;
        const DK = base + (1 - base) * (1 - Math.exp(-Z0 / 18)), amb = Math.pow(1 - DK, 1.6), wl = .16 + .84 * amb, WET = H.clamp(Z0 / 12, 0, 1);
        flick = Math.max(0, flick - dt);
        const PLv = (flick > .05 && Math.sin(flick * 55) > -.2 ? .16 : 1) * (.97 + .03 * Math.sin(t * 13) * Math.sin(t * 7.3)) * (1 + (hot === 'door' ? .12 : 0));
        const KLv = late ? 0 : .96 + .04 * Math.sin(t * 3.1);
        // standing still is being looked at
        if (walk < .05 && P.speed < .8 && !dn) stillT += dt; else stillT = 0;
        const watched = stillT > 2.6; figRate += ((watched ? 0 : 1) - figRate) * Math.min(1, dt * (watched ? 1.6 : .5)); look += ((watched ? 1 : 0) - look) * Math.min(1, dt * .7); tk += dt * figRate;
        // the call
        callT -= dt; callA = Math.max(0, callA - dt); doorOpen = Math.max(0, doorOpen - dt); gapOpen = Math.max(0, gapOpen - dt);
        if (callT < 0 && !gone) {
          callT = 22 + R() * 20; calls++; callA = 6.5; sw.v += .22; call(); if (calls % 3 === 0) H.whisper('…', 2500);
          if (back && gapOpen <= 0) H.after(650, () => { if (back) startTurn(1) });   // close enough that you turn
        }
        if (doorOpen > 0 && doorOpen - dt <= 0 && s && !gone) { H.thud(700, .1, .05); H.thud(650, .08, .03, H.bus, .16); H.thud(650, .06, .015, H.bus, .27) }   // it claps shut on its spring, twice and a half
        // a firefly in your hands
        if (held) { heldT += dt; if (!dn) { held = null } else if (heldT > 4.4 && !gone) { H.lose('dusk', 'a firefly, held too long'); if (s) { H.blip(784, 3, .02); H.blip(1175, 3, .012, 'sine', H.bus, .2) } leave('fly', 1500, ['moths', 'witness']) } }
        flare = gone ? Math.min(1.6, flare + dt * .5) : Math.max(0, flare - dt);
        if (!H.touch) stage.style.cursor = hot ? 'pointer' : '';
        // swing and wheel
        sw.v += (-3.4 * Math.sin(sw.a) - .22 * sw.v + .03 * Math.sin(t * .43)) * dt; const pa = sw.a; sw.a += sw.v * dt;
        if (s && pa * sw.a < 0 && Math.abs(sw.v) > .35 && !back) glide(sw.v > 0 ? 540 : 610, sw.v > 0 ? 600 : 520, .16, Math.min(.012, Math.abs(sw.v) * .006), 'triangle', 800);
        const ba = bike.a; bike.v *= Math.exp(-dt * .45); bike.a += bike.v * dt; if (s && !back && bike.v > .4 && Math.floor(ba / .7) !== Math.floor(bike.a / .7)) H.thud(3600, .025, .012);

        bg?.draw({ DK, ZS, BK: back, PAN: pan / Hh, FD: Math.max(.008, .03 / (1 + Z0 * .05)), KL: KLv, PL: PLv, WET, GAP: Math.max(Math.min(1, gapOpen), hot === 'gap' ? .45 : .1) + (gone === 'gap' ? flare : 0), ST: H.clamp((DK - .78) / .18, 0, 1), FA: fade, SWY: Math.sin(t * 5.2) * .035 * walk, FLR: gone === 'door' ? flare * .8 : 0, HP: [(X - W / 2) / Hh, 1 - Y / Hh, u / Hh] });
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.w, cv.h); x.setTransform(d, 0, 0, d, pan * d, 0); x.globalAlpha = fade;
        x.lineCap = 'round'; x.lineJoin = 'round';
        const lx = X - .17 * u, ly = Y - .6 * u;   // the porch light
        let drawSwing = null, drawBike = null;
        if (!back) {
          const poly = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X + a * u, Y + b * u) : x.moveTo(X + a * u, Y + b * u)); x.closePath() };
          const rect = (a, b, w, h) => x.fillRect(X + a * u, Y + b * u, w * u, h * u);
          const line = (a, b, c, e) => { x.moveTo(X + a * u, Y + b * u); x.lineTo(X + c * u, Y + e * u) };
          // the aerial, the chimney
          x.strokeStyle = rgb(13 * wl, 15 * wl, 25 * wl); x.lineWidth = Math.max(1, u * .011); x.beginPath(); line(-.34, -1.3, -.34, -1.96); line(-.47, -1.9, -.21, -1.9); line(-.44, -1.82, -.24, -1.82); line(-.41, -1.74, -.27, -1.74); x.stroke();
          x.fillStyle = rgb(19 * wl, 21 * wl, 33 * wl); rect(.36, -1.56, .15, .4); rect(.34, -1.59, .19, .04);
          // the back of the house
          x.fillStyle = rgb(27 * wl, 31 * wl, 48 * wl); poly([[-.8, .02], [-.8, -1], [0, -1.56], [.8, -1], [.8, .02]]); x.fill();
          x.save(); x.clip();
          { const g = x.createRadialGradient(lx, ly, 0, lx, ly, u * 1.05); g.addColorStop(0, `rgba(255,190,112,${.55 * PLv})`); g.addColorStop(.22, `rgba(255,160,90,${.17 * PLv})`); g.addColorStop(1, 'rgba(255,150,80,0)'); x.fillStyle = g; x.fillRect(X - u, Y - u * 1.7, u * 2, u * 1.8);
            const g2 = x.createRadialGradient(X + .37 * u, Y - .55 * u, 0, X + .37 * u, Y - .55 * u, u * .6); g2.addColorStop(0, `rgba(255,170,90,${.3 * KLv})`); g2.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g2; x.fillRect(X - u, Y - u * 1.7, u * 2, u * 1.8) }
          x.strokeStyle = 'rgba(4,5,10,.3)'; x.lineWidth = Math.max(.6, u * .006); x.beginPath(); for (let yy = -.045; yy > -1.52; yy -= .058) line(-.8, yy, .8, yy); x.stroke();   // clapboard
          { const g = x.createLinearGradient(0, Y - .16 * u, 0, Y + .02 * u); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,2,4,.5)'); x.fillStyle = g; x.fillRect(X - u, Y - .16 * u, u * 2, u * .2) }
          x.restore();
          x.strokeStyle = rgb(15 * wl, 17 * wl, 27 * wl); x.lineWidth = u * .05; x.lineJoin = 'miter'; x.lineCap = 'butt'; x.beginPath(); x.moveTo(X - .9 * u, Y - .95 * u); x.lineTo(X, Y - 1.6 * u); x.lineTo(X + .9 * u, Y - .95 * u); x.stroke();
          x.strokeStyle = `rgba(130,140,180,${.4 * amb})`; x.lineWidth = Math.max(.7, u * .007); x.beginPath(); x.moveTo(X - .9 * u, Y - .978 * u); x.lineTo(X, Y - 1.63 * u); x.lineTo(X + .9 * u, Y - .978 * u); x.stroke();
          x.lineCap = 'round'; x.lineJoin = 'round';
          x.strokeStyle = rgb(18 * wl, 20 * wl, 31 * wl); x.lineWidth = Math.max(1, u * .016); x.beginPath(); line(.74, -.98, .74, -.04); x.stroke();   // the downpipe
          // the attic window: nobody is up there
          x.fillStyle = rgb(50 * wl, 54 * wl, 74 * wl); rect(-.115, -1.3, .23, .27);
          { const g = x.createLinearGradient(0, Y - 1.28 * u, 0, Y - 1.05 * u); g.addColorStop(0, rgb(10 + 50 * amb, 14 + 62 * amb, 26 + 90 * amb)); g.addColorStop(1, rgb(8 + 110 * amb, 9 + 62 * amb, 14 + 50 * amb)); x.fillStyle = g; rect(-.09, -1.275, .18, .22) }
          x.strokeStyle = rgb(50 * wl, 54 * wl, 74 * wl); x.lineWidth = Math.max(1, u * .012); x.beginPath(); line(0, -1.275, 0, -1.055); line(-.09, -1.165, .09, -1.165); x.stroke();
          // the kitchen window
          const wx0 = .1, wy0 = -.76, ww = .54, wh = .4, fr = rgb(46 * wl + 50 * KLv + 30 * PLv, 42 * wl + 28 * KLv + 20 * PLv, 48 * wl + 8 * KLv + 6 * PLv);
          x.fillStyle = fr; rect(wx0 - .03, wy0 - .03, ww + .06, wh + .06); rect(wx0 - .05, wy0 + wh + .02, ww + .1, .035);
          if (KLv > 0) { const g = x.createLinearGradient(0, Y + wy0 * u, 0, Y + (wy0 + wh) * u); g.addColorStop(0, 'rgb(255,216,146)'); g.addColorStop(1, 'rgb(236,146,66)'); x.fillStyle = g } else x.fillStyle = 'rgb(8,10,17)';
          rect(wx0, wy0, ww, wh);
          x.save(); x.beginPath(); x.rect(X + wx0 * u, Y + wy0 * u, ww * u, wh * u); x.clip();
          if (KLv > 0) {
            glow(X + (wx0 + ww * .62) * u, Y + (wy0 + .01) * u, u * .3, '255,250,225', .85);
            x.fillStyle = 'rgba(150,80,36,.5)'; rect(wx0, wy0, ww * .27, wh * .36); x.fillStyle = 'rgba(120,60,26,.35)'; rect(wx0 + ww * .28, wy0 + wh * .2, .012, wh * .16);
            x.shadowColor = 'rgba(70,30,12,.9)'; x.shadowBlur = u * .03 * d;
            const fig = (fx, sc, al, hy) => { const cx = X + (wx0 + ww * fx) * u, cy = Y + (wy0 + wh * hy) * u, r = u * .046 * sc, bot = Y + (wy0 + wh) * u + 4; x.fillStyle = `rgba(64,27,12,${al})`; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.moveTo(cx - r * 2.3, bot); x.lineTo(cx - r * 2.3, cy + r * 2.4); x.quadraticCurveTo(cx - r * 2.2, cy + r * 1.25, cx - r * .55, cy + r * 1.05); x.lineTo(cx + r * .55, cy + r * 1.05); x.quadraticCurveTo(cx + r * 2.2, cy + r * 1.25, cx + r * 2.3, cy + r * 2.4); x.lineTo(cx + r * 2.3, bot); x.fill() };
            fig(.5 - .4 * Math.sin(tk * .13 + 4), .8, .38, .4);                                   // someone further in
            const ax = .5 + .4 * Math.sin(tk * .21 + 1) + .07 * Math.sin(tk * .9);
            fig(ax + (.4 - ax) * look, 1 + .25 * look, .78 + .1 * look, .34 - .02 * look);       // someone at the counter. when you stand still, they come to the glass.
            fig(((tk * .05 + .3) % 1) * 1.7 - .35, .62, .7, .7 + .015 * Math.sin(tk * 5));      // and someone small, who is already inside
            x.shadowBlur = 0;
            x.fillStyle = 'rgba(255,238,196,.55)'; rect(wx0, wy0, ww, wh * .13);
            x.fillStyle = 'rgba(255,228,176,.4)'; rect(wx0, wy0 + wh * .6, ww, wh * .4);
            x.strokeStyle = 'rgba(190,116,56,.28)'; x.lineWidth = Math.max(.6, u * .006); x.beginPath(); for (let i = 1; i < 14; i++) line(wx0 + ww * i / 14, wy0 + wh * .61, wx0 + ww * i / 14, wy0 + wh); x.stroke();
          } else { const g = x.createLinearGradient(X + wx0 * u, Y + wy0 * u, X + (wx0 + ww) * u, Y + (wy0 + wh) * u); g.addColorStop(0, `rgba(70,90,140,${.3 * amb + .04})`); g.addColorStop(.5, 'rgba(40,50,80,.04)'); g.addColorStop(1, `rgba(255,180,110,${.07 * PLv})`); x.fillStyle = g; rect(wx0, wy0, ww, wh) }
          x.restore();
          x.strokeStyle = fr; x.lineWidth = Math.max(1, u * .018); x.beginPath(); line(wx0 + ww / 2, wy0, wx0 + ww / 2, wy0 + wh); line(wx0, wy0 + wh * .59, wx0 + ww, wy0 + wh * .59); x.stroke();
          // the porch: a slab, a step, a little roof, the door
          const pl = .35 * wl + .65 * PLv;
          x.fillStyle = rgb(14 * wl, 16 * wl, 25 * wl); poly([[-.66, -.8], [-.1, -.8], [-.06, -.75], [-.7, -.75]]); x.fill();
          const dx0 = -.51, dw = .26, dy0 = -.72, dh = .64, op = Math.min(1, doorOpen * 2, gone === 'door' ? 1 : 9) * (doorOpen > 0 || gone === 'door' ? 1 : 0), o2 = op * op * (3 - 2 * op);
          x.fillStyle = rgb(40 + 70 * pl, 36 + 52 * pl, 36 + 30 * pl); rect(dx0 - .035, dy0 - .035, dw + .07, dh + .035);
          { const g = x.createLinearGradient(0, Y + dy0 * u, 0, Y + (dy0 + dh) * u), hl = late ? .32 : 1; g.addColorStop(0, rgb(168 * hl, 104 * hl, 52 * hl)); g.addColorStop(1, rgb(96 * hl, 54 * hl, 28 * hl)); x.fillStyle = g; rect(dx0, dy0, dw, dh) }
          x.save(); x.beginPath(); x.rect(X + dx0 * u, Y + dy0 * u, dw * u, dh * u); x.clip();
          const ca = Math.min(1, callA * 1.2, (6.5 - callA) * .9 + .2) * (callA > 0 ? 1 : 0);
          if (ca > 0) { const cx = X + (dx0 + dw * .52) * u, cy = Y + (dy0 + dh * .2) * u, r = u * .052; x.shadowColor = 'rgba(30,14,8,.9)'; x.shadowBlur = u * .025 * d; x.fillStyle = `rgba(30,14,8,${.88 * ca})`; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.moveTo(cx - r * 2.2, Y); x.lineTo(cx - r * 2.2, cy + r * 2.5); x.quadraticCurveTo(cx - r * 2.1, cy + r * 1.3, cx - r * .55, cy + r * 1.05); x.lineTo(cx + r * .55, cy + r * 1.05); x.quadraticCurveTo(cx + r * 2.1, cy + r * 1.3, cx + r * 2.2, cy + r * 2.5); x.lineTo(cx + r * 2.2, Y); x.fill(); x.shadowBlur = 0 }
          const mw = dw * (1 - .42 * o2);   // the screen door, on its spring
          x.fillStyle = 'rgba(16,17,24,.5)'; rect(dx0, dy0, mw, dh);
          x.strokeStyle = rgb(30 + 64 * pl, 28 + 50 * pl, 30 + 34 * pl); x.lineWidth = Math.max(1.2, u * .024); x.strokeRect(X + (dx0 + .012) * u, Y + (dy0 + .012) * u, (mw - .024) * u, (dh - .024) * u); x.beginPath(); line(dx0, dy0 + dh * .56, dx0 + mw, dy0 + dh * .56); x.stroke();
          x.restore();
          x.fillStyle = rgb(30 + 96 * pl, 28 + 80 * pl, 30 + 56 * pl); rect(-.66, -.08, .56, .05); x.fillStyle = rgb(20 + 60 * pl, 18 + 48 * pl, 22 + 34 * pl); rect(-.66, -.03, .56, .05);
          x.fillStyle = rgb(26 + 80 * pl, 24 + 66 * pl, 26 + 46 * pl); rect(-.6, .02, .44, .035); x.fillStyle = rgb(14 + 44 * pl, 13 + 36 * pl, 16 + 26 * pl); rect(-.6, .055, .44, .03);
          x.fillStyle = rgb(20 * wl, 20 * wl, 26 * wl); rect(-.185, -.66, .03, .035);
          // the hose, left out
          x.strokeStyle = rgb(12 * wl + 20 * KLv, 30 * wl + 22 * KLv, 22 * wl + 6 * KLv); x.lineWidth = Math.max(1.3, u * .017); x.beginPath(); x.moveTo(X + .68 * u, Y - .13 * u); x.lineTo(X + .68 * u, Y - .01 * u); x.bezierCurveTo(X + .66 * u, Y + .1 * u, X + .42 * u, Y + .05 * u, X + .52 * u, Y + .15 * u); x.bezierCurveTo(X + .6 * u, Y + .23 * u, X + .8 * u, Y + .13 * u, X + .92 * u, Y + .2 * u); x.stroke();
          x.beginPath(); x.ellipse(X + .98 * u, Y + .215 * u, .13 * u, .032 * u, 0, 0, 7); x.ellipse(X + .97 * u, Y + .2 * u, .1 * u, .026 * u, .1, 0, 7); x.stroke();
          tuft(X, Y + .025 * u, u * 1.66, G.narrow ? 46 : 60, u * .07, 'w', wl, .1 * PLv); tuft(X - .38 * u, Y + .09 * u, u * .62, 16, u * .06, 'p', wl, .5 * PLv); tuft(X + .37 * u, Y + .035 * u, u * .6, 14, u * .075, 'k', wl, .45 * KLv);
          tuft(X + .75 * u, Y + .22 * u, u * .7, 16, u * .07, 'h', wl, .12 * KLv);
          // the light itself, and the air it is in
          x.globalCompositeOperation = 'lighter';
          const fl = gone === 'door' ? flare : 0;
          glow(lx, ly, u * (1.7 + fl * 5), '255,186,116', (.36 + fl * .4) * PLv); glow(lx, ly, u * .46, '255,212,150', .55 * PLv); glow(lx, ly, u * .085, '255,246,220', PLv);
          glow(X + .37 * u, Y - .56 * u, u * 1.05, '255,166,84', .2 * KLv);
          for (const m of moths) { const a = t * m.f + m.ph, rr = u * m.r * (1 + .4 * Math.sin(t * 1.3 + m.ph)); x.fillStyle = `rgba(255,236,200,${.55 * PLv})`; x.beginPath(); x.arc(lx + Math.cos(a) * rr + Math.sin(a * 2.7) * u * .012, ly + Math.sin(a * 1.3) * rr * .8, Math.max(.8, u * .008), 0, 7); x.fill() }
          x.globalCompositeOperation = 'source-over';
          // the swing
          drawSwing = () => { const v = .8 * u, bx = X + G.sx * u, by = Y + G.sy * u, ax = bx, ay = by - v, fx = bx + .3 * v, fy = ay + .035 * v, fby = by - .07 * v, px = bx + .15 * v, py = ay + .02 * v, L = .62 * v, sa = Math.sin(sw.a), ca2 = Math.cos(sw.a), cx = px + sa * L, cy = py + ca2 * L;
            const frame = () => { x.beginPath(); x.moveTo(fx - .26 * v, fby); x.lineTo(fx, fy); x.lineTo(fx + .26 * v, fby); x.moveTo(ax, ay); x.lineTo(fx, fy); x.moveTo(bx - .32 * v, by); x.lineTo(ax, ay); x.lineTo(bx + .32 * v, by); x.moveTo(bx - .17 * v, by - .47 * v); x.lineTo(bx + .17 * v, by - .47 * v) };
            x.strokeStyle = rgb(11 * wl, 13 * wl, 21 * wl); x.lineWidth = Math.max(1.5, v * .032); frame(); x.stroke();
            x.save(); x.translate(v * .009, 0); x.strokeStyle = `rgba(255,186,120,${.13 * PLv})`; x.lineWidth = Math.max(.6, v * .008); frame(); x.stroke(); x.restore();
            x.strokeStyle = rgb(16 * wl + 26 * PLv, 18 * wl + 20 * PLv, 26 * wl + 10 * PLv); x.lineWidth = Math.max(.7, v * .009); x.beginPath(); x.moveTo(px - .045 * v, py); x.lineTo(cx - ca2 * .075 * v, cy + sa * .075 * v); x.moveTo(px + .045 * v, py); x.lineTo(cx + ca2 * .075 * v, cy - sa * .075 * v); x.stroke();
            x.strokeStyle = rgb(14 * wl + 60 * PLv, 15 * wl + 44 * PLv, 22 * wl + 22 * PLv); x.lineWidth = Math.max(2, v * .034); x.beginPath(); x.moveTo(cx - ca2 * .1 * v, cy + sa * .1 * v); x.lineTo(cx + ca2 * .1 * v, cy - sa * .1 * v); x.stroke();
            tuft(bx, by + 2, v * .8, 12, u * .08, 's', wl, .06 * PLv); tuft(fx, fby + 2, v * .6, 8, u * .06, 't', wl, .06 * PLv) };
          // the bike, where it was dropped
          drawBike = () => { const b = (G.narrow ? .62 : .56) * u, ox = X + G.bx * u, oy = Y + G.by * u, pt = (a, c) => [ox + a * b, oy + c * b];
            x.strokeStyle = rgb(8 + 26 * wl, 9 + 31 * wl, 12 + 44 * wl); x.lineWidth = Math.max(1.5, b * .04);
            x.beginPath(); x.ellipse(...pt(-.4, -.05), .3 * b, .075 * b, -.04, 0, 7); x.stroke();
            const [wx1, wy1] = pt(.4, -.27), rx = .2 * b, ry = .27 * b, rot = .3;
            x.beginPath(); x.ellipse(wx1, wy1, rx, ry, rot, 0, 7); x.stroke();
            x.lineWidth = Math.max(.6, b * .008); x.strokeStyle = rgb(20 * wl + 50 * KLv, 22 * wl + 40 * KLv, 30 * wl + 20 * KLv); x.beginPath();
            for (let k = 0; k < 9; k++) { const a = bike.a + k * TAU / 9, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; x.moveTo(wx1, wy1); x.lineTo(wx1 + ex * Math.cos(rot) - ey * Math.sin(rot), wy1 + ex * Math.sin(rot) + ey * Math.cos(rot)) }
            x.stroke();
            x.strokeStyle = rgb(12 * wl, 14 * wl, 22 * wl); x.lineWidth = Math.max(1.5, b * .045); x.beginPath();
            const seg = (a, c, e, f) => { x.moveTo(...pt(a, c)); x.lineTo(...pt(e, f)) };
            seg(-.4, -.07, -.02, -.17); seg(-.02, -.17, .32, -.2); seg(-.4, -.07, -.1, -.3); seg(-.1, -.3, .3, -.3); seg(-.02, -.17, -.12, -.33); seg(.4, -.27, .28, -.36); seg(.28, -.36, .24, -.6); seg(.12, -.63, .36, -.58); seg(-.02, -.17, .06, -.06);
            x.stroke(); x.lineWidth = Math.max(2, b * .07); x.beginPath(); seg(-.18, -.345, -.06, -.33); seg(.03, -.05, .1, -.06); x.stroke();
            x.strokeStyle = `rgba(255,180,110,${.55 * Math.max(KLv, PLv * .6)})`; x.lineWidth = Math.max(.6, b * .012); x.beginPath(); x.ellipse(wx1, wy1, rx, ry, rot, 2.6, 4.6); seg(.115, -.645, .355, -.595); x.stroke();
            tuft(ox, oy + 2, b * 1.5, 22, u * .1, 'b', wl, .1 * KLv) };
        }
        // fireflies: where they are
        const aspect = Math.max(1.1, W / Hh);
        for (const f of flies) {
          if (f === held) { f.sx += (P.x - f.sx) * Math.min(1, dt * 14); f.sy += (P.y - f.sy) * Math.min(1, dt * 14); f.b = .55 + .45 * Math.sin(t * 5 + f.ph); continue }
          if (f.ride > 0) {   // one stays on you for a while
            f.ride -= dt; const tx = P.x + 15 + 5 * Math.sin(t * .7 + f.ph), ty = P.y - 13 + 4 * Math.cos(t * .9); f.sx += (tx - f.sx) * Math.min(1, dt * 3); f.sy += (ty - f.sy) * Math.min(1, dt * 3); f.b = .5 + .5 * Math.pow(.5 + .5 * Math.sin(t * 2.2 + f.ph), 2);
            if (f.ride <= 0) { f.z = 1.1; f.wx = (f.sx - W / 2) / Hh * f.z; f.h = H.clamp(K - (f.sy - hz) / Hh * f.z, .04, .5) }
            continue;
          }
          f.b = Math.pow(Math.max(0, Math.sin(t * (.45 + f.f) + f.ph * 7)), 5);
          f.wx += Math.sin(t * f.f + f.ph) * .05 * dt * Math.sqrt(f.z); f.h = H.clamp(f.h + (Math.cos(t * f.f * 1.3 + f.ph * 2) * .025 + f.b * .03 - .008) * dt, .02, .55);
          f.z -= walk * dt; if (walk > .1 && f.z < 2.6) f.wx += Math.sign(f.wx || 1) * (2.6 - f.z) * .22 * walk * dt;   // they part around you
          if (f.z < .5 || Math.abs(f.wx) > f.z * aspect * .8) Object.assign(f, newFly(f.z < .5 ? 9 + R() * 4 : f.z), { b: 0 });
          const p = proj(f.wx, f.z, f.h); f.sx = p[0]; f.sy = p[1];
        }
        const drawFly = f => { if (f.b < .02) return; const nz = f === held || f.ride > 0 ? 1 : f.z, r = 5 + 26 / Math.max(nz, .7), g = x.createRadialGradient(f.sx, f.sy, 0, f.sx, f.sy, r); g.addColorStop(0, `rgba(240,255,170,${f.b})`); g.addColorStop(.09, `rgba(200,245,100,${f.b * .6})`); g.addColorStop(.4, `rgba(150,220,60,${f.b * .1})`); g.addColorStop(1, 'rgba(120,200,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(f.sx, f.sy, r, 0, 7); x.fill() };
        x.globalCompositeOperation = 'lighter'; for (const f of flies) if (f.z >= 2.6 && f !== held && !(f.ride > 0)) drawFly(f); x.globalCompositeOperation = 'source-over';
        // the long grass, blade by blade; your hand goes through it
        blades.sort((a, b) => b.z - a.z);
        const brushR = Math.max(60, Hh * .11), wxL = (lx - W / 2), kx = X + .37 * u;
        const things = back ? [] : [[K * Hh / (Y + G.sy * u - hz), drawSwing], [K * Hh / (Y + G.by * u - hz), drawBike]].sort((a, b) => b[0] - a[0]); let ti = 0;   // the swing and the bike stand in the grass, not on it
        for (const b of blades) {
          while (ti < things.length && b.z < things[ti][0]) things[ti++][1]();
          b.z -= walk * dt; if (b.z < .26 || (walk > .02 && Math.abs(b.wx) > b.z * asp() * .62 + .06)) Object.assign(b, seedB(2.5, 2.62));
          const [bx, by] = proj(b.wx, b.z), [tx0, ty] = proj(b.wx, b.z, b.h), hgt = by - ty;
          const pd = Math.hypot(tx0 - P.x, (ty + hgt * .3) - P.y), near = pd < brushR ? (1 - pd / brushR) : 0;
          const part = walk > .05 && Math.abs(b.wx) < .5 && b.z < 1.4 ? Math.sign(b.wx || 1) * (.5 - Math.abs(b.wx)) * walk * (1.4 - b.z) * .6 : 0;
          const wantB = near * Math.sign(tx0 - P.x || 1) * (.35 + Math.min(1, P.speed / 14) * .5) + part;
          b.bend += (wantB - b.bend) * Math.min(1, dt * (wantB ? 7 : 2.2));
          const lean = (Math.sin(t * .8 + b.ph + b.wx * 2) * .06 + Math.sin(t * 2.1 + b.ph * 3) * .02 + (b.c - .5) * .5 + b.bend * 1.5) * hgt, tx = tx0 + lean, bw = Math.max(.6, .0034 * b.w * Hh / b.z), drp = Math.min(.35, Math.abs(lean / hgt) * .5) * hgt, typ = ty + drp;
          const f = H.clamp((b.z - .3) / 2.3, 0, 1), sh = (.4 + .6 * f) * wl * (.8 + .4 * b.c);
          let li;
          if (back) li = Math.abs(b.wx) < .08 && b.z < 2.3 ? .01 : .13 * PLv * Math.exp(-b.z * .07);
          else { const sn = Math.max(0, (by - Y) / u), a1 = (tx - lx) / (u * (.5 + sn * .5)), a2 = (tx - kx) / (u * (.5 + sn * .4)); li = (Math.exp(-a1 * a1) * PLv * .5 + Math.exp(-a2 * a2) * KLv * .45) * Math.exp(-sn * 1.5) }
          x.fillStyle = rgb((9 + 15 * f) * sh + 120 * li, (22 + 28 * f) * sh + 96 * li, (27 + 30 * f) * sh + 30 * li);
          x.beginPath(); x.moveTo(bx - bw, by); x.quadraticCurveTo(bx - bw * .7 + lean * .12, by - hgt * .75, tx, typ); x.quadraticCurveTo(bx + bw * .7 + lean * .12, by - hgt * .75, bx + bw, by); x.fill();
          if (b.c > .9 && b.z > .9) { x.beginPath(); for (let k = 0; k < 5; k++) x.ellipse(tx + (k & 1 ? 1 : -1) * bw * .7, typ + k * bw * 1.8, bw * .8, bw * 1.7, (k & 1 ? .4 : -.4), 0, 7); x.fill() }   // some have gone to seed
          if (WET > .05 && b.c > .72) { const k = .5 + .3 * b.w - .4, gx = bx + lean * k * k, gy = by - (by - typ) * k, a = WET * (.12 * amb + li * 1.6) * (.6 + .4 * Math.sin(t * 2 + b.ph * 5)); x.fillStyle = `rgba(225,235,255,${Math.min(.9, a)})`; x.beginPath(); x.arc(gx, gy, Math.max(.7, bw * .45), 0, 7); x.fill() }   // dew
        }
        while (ti < things.length) things[ti++][1]();
        x.globalCompositeOperation = 'lighter'; for (const f of flies) if (f.z < 2.6 && f !== held && !(f.ride > 0)) drawFly(f);
        for (const f of flies) if (f.ride > 0) drawFly(f);
        x.globalCompositeOperation = 'source-over';
        // your hands, closed round one
        if (held) {
          const r = H.touch ? 30 : 34, hx = held.sx, hy = held.sy, b = held.b, sw2 = Math.min(1, heldT / 4.4), lit = (.35 + .65 * b) * (.6 + sw2);
          x.save(); x.translate(hx, hy);
          const skin = (cx, cy, rr) => { const g = x.createRadialGradient(0, -r * .1, 0, cx, cy, rr * 1.7); g.addColorStop(0, rgb(40 * wl + 200 * lit, 32 * wl + 170 * lit, 34 * wl + 60 * lit)); g.addColorStop(.5, rgb(30 * wl + 70 * lit, 24 * wl + 56 * lit, 28 * wl + 16 * lit)); g.addColorStop(1, rgb(22 * wl + 16 * lit, 18 * wl + 12 * lit, 22 * wl)); return g };
          for (const sd of [-1, 1]) {   // forearms, going down out of the light
            const g = x.createLinearGradient(sd * r * .7, r * .4, sd * r * 1.9, r * 3.4); g.addColorStop(0, rgb(28 * wl + 60 * lit, 23 * wl + 48 * lit, 26 * wl + 14 * lit)); g.addColorStop(1, 'rgba(10,10,14,0)');
            x.strokeStyle = g; x.lineWidth = r * .78; x.lineCap = 'butt'; x.beginPath(); x.moveTo(sd * r * .62, r * .3); x.lineTo(sd * r * 1.9, r * 3.4); x.stroke();
          }
          x.lineCap = 'round';
          for (const sd of [-1, 1]) { x.fillStyle = skin(sd * r * .5, 0, r * .78); x.beginPath(); x.ellipse(sd * r * .5, r * .05, r * .74, r * .7, sd * .25, 0, 7); x.fill() }
          x.strokeStyle = `rgba(8,6,8,${.5})`; x.lineWidth = Math.max(1, r * .035);
          for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const yy = r * (-.22 + k * .26); x.beginPath(); x.moveTo(sd * r * 1.2, yy + r * .08); x.quadraticCurveTo(sd * r * .85, yy - r * .04, sd * r * .5, yy + r * .02); x.stroke() }
          x.globalCompositeOperation = 'lighter'; glow(0, -r * .1, r * (2.4 + sw2 * 6), '215,250,120', (.4 + sw2 * .5) * b); x.globalCompositeOperation = 'source-over';
          x.fillStyle = `rgba(244,255,180,${Math.min(1, .5 + lit)})`; x.beginPath(); x.ellipse(0, -r * .12, r * (.07 + sw2 * .08), r * .34, 0, 0, 7); x.fill();   // what gets out between your thumbs
          for (const sd of [-1, 1]) { x.fillStyle = skin(sd * r * .22, -r * .2, r * .5); x.beginPath(); x.ellipse(sd * r * (.25 + sw2 * .06), -r * .22, r * .19, r * .56, -sd * .3, 0, 7); x.fill() }
          x.restore();
        }
        if (flare > 0 && gone === 'fly') { x.globalCompositeOperation = 'lighter'; glow(P.x, P.y, Math.hypot(W, Hh) * Math.min(1.4, flare), '220,250,140', Math.min(1, flare * .7)); x.globalCompositeOperation = 'source-over' }
        x.globalAlpha = 1;
        if (s) {
          const tm = H.ac.currentTime;
          s.cr.gain.setTargetAtTime(.02 * (1 - DK * .93) * (back ? .8 : 1), tm, .6);
          s.rustle.gain.setTargetAtTime(walk * .05 + (P.y > hz ? Math.min(1, P.speed / 30) * .035 : 0), tm, .12);
          s.farG.gain.setTargetAtTime(back ? .45 : 1, tm, .5);
          if (walk > .3 && R() < dt * 2.3 * walk) { H.thud(420 + R() * 500, .13, .035); if (WET > .25) H.thud(3000 + R() * 1800, .05, .014 * WET) }
        }
      });
    },
    sound(ac, bus) {
      const cr = H.gain(0, bus), R = Math.random;
      for (const [f, rate, gate, v] of [[4350, 31, 1.9, .5], [4720, 27, 2.3, .3], [3900, 37, .7, .2], [5300, 44, 1.1, .12]]) {   // crickets: each one its own pitch, its own patience
        const b = H.gain(.5, H.gain(v, cr)), a = H.gain(.5, b); H.osc('sine', f, a); H.osc('sine', rate, H.gain(.5, a.gain)); H.osc('sine', gate, H.gain(.5, b.gain));
      }
      H.noise(H.filter('lowpass', 300, .4, H.gain(.035, bus)));                                // the air, and the road two streets over
      H.osc('sine', 98, H.gain(.006, bus)); H.osc('sine', 146.8, H.gain(.004, bus));
      const rustle = H.gain(0, bus); H.noise(H.filter('highpass', 2600, .7, rustle));
      const far = H.gain(1, bus), lp = H.filter('lowpass', 1900, .5, far);                     // everything from the house comes through a wall and a lawn
      s = { cr, rustle, far: lp, farG: far };
      H.sometimes(2600, 9000, () => { if (env && env.late) return; const n = 1 + (R() * 4 | 0); for (let k = 0; k < n; k++) H.blip(2300 + R() * 2500, .07 + R() * .08, .006, 'sine', lp, k * .12 + R() * .06) });   // cutlery
      H.sometimes(7000, 17000, () => { if (env && env.late) return; H.hush(330 + R() * 220, 4, .03, .3, 1.2, lp); if (R() < .5) H.hush(420 + R() * 200, 4, .022, .25, .9, lp, .5) });   // voices, with no words in them
      H.sometimes(30000, 70000, () => H.tone(196 + R() * 30, .004, 3, 6, 'triangle', lp));   // a car, a dog, a plane: something far
    }
  });
}
