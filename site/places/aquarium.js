// The aquarium: a closed aquarium at night. One great tank, jellyfish breathing light in the dark water.
// Their pulse slowly falls into step with you. One comes to the glass and stays; it is holding something.
// The glass remembers the room behind you: a bench, an exit sign, a handprint, you. Usually you.
{
  let s = null;
  const N = 8;
  const FRAG = `
uniform vec4 J[${N}],K[${N}];uniform float LIT,DP,FL,SYNC;uniform vec3 RF;uniform vec2 HP,ES;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
// one jelly: a breathing bell, a clover of gonads, a beaded margin, trailing threads and frilled oral arms
vec3 jelly(vec2 uv,vec4 j,vec4 k,float cand,inout float occ){
  vec2 q=uv-j.xy;float sz=j.z;
  if(abs(q.x)>sz*2.8||q.y>sz*1.7||q.y<-sz*5.6)return vec3(0.);
  float c=cos(k.y),s=sin(k.y);q=mat2(c,-s,s,c)*q/sz;
  float f=fract(j.w/6.2832),con=f<.16?smoothstep(0.,.16,f):1.-smoothstep(.16,1.,f);
  float rx=1.-.22*con,ry=.7+.16*con,bl=1.6/(R.y*sz)+k.z*.1;
  float e=length(vec2(q.x/rx,(q.y+.06)/ry)),xx=min(q.x*q.x/(rx*rx),1.);
  float yu=-.1+(.2+.26*con)*(1.-xx);
  float sd=max((e-1.)*.75,(yu-q.y)*.8);
  float a=smoothstep(bl,-bl,sd);
  float rim=exp(-abs(sd)*(9.-k.z*5.))*.85+exp(-max(-sd,0.)*4.)*.2*a;
  float ang=atan(q.x,q.y+.15),rib=pow(.5+.5*cos(ang*16.),3.)*a*smoothstep(.2,-.3,sd);
  vec2 g=q-vec2(0.,.26);float ga=atan(g.y,g.x),gr=length(g);
  float gon=exp(-pow((gr-.15)/(.045+bl),2.))*pow(.5+.5*cos(ga*4.+.8),2.)*a;
  float marg=exp(-pow((q.y-yu)/(.035+bl),2.))*step(xx,.999)*(.55+.45*sin(q.x*38.+j.w));
  vec3 cj=mix(vec3(.3,.85,1.),vec3(.72,.5,1.),k.w),warm=mix(cj,vec3(1.,.55,.62),.55);
  vec3 em=cj*(rim*1.1+rib*.22+a*.1+a*.25*exp(-e*2.5))+mix(cj,vec3(1.,.7,.85),.6)*gon*.7+vec3(.85,.97,1.)*marg*.35;
  float th=0.,arm=0.,w=.007+bl*.45;
  for(int t=0;t<9;t++){float ft=float(t)/8.,x0=(ft*2.-1.)*rx*.9,y0=-.1+(.2+.26*con)*(1.-x0*x0/(rx*rx));
    float hh=h2(vec2(ft*7.,k.w*3.+ft)),sv=y0-q.y,L=1.4+3.4*hh;
    if(sv>0.&&sv<L){float xt=x0*(1.-.3*sv/L)+sin(sv*(1.1+hh)-T*(.7+hh*.6)+ft*5.+k.w*9.)*.09*sv+sin(sv*3.7-T*1.6+ft*11.)*.025*sv+sin(T*.2+ft*3.)*.05*sv*sv/L;
      float d=q.x-xt;th+=(exp(-d*d/(w*w))*.8+exp(-d*d/(w*w*20.))*.12)*pow(1.-sv/L,1.6)*(.4+.6*hh);}}
  for(int t=0;t<4;t++){float ft=float(t),x0=(ft-1.5)*.09,sv=.08-q.y,L=1.9+.3*sin(ft*2.1);
    if(sv>0.&&sv<L){float xt=x0*(1.+sv*.5)+sin(sv*2.2-T*.8+ft*1.7)*.13*sv;
      float wa=(.1*(1.-sv/L)+.03)*(.65+.35*sin(sv*17.+T*1.6+ft*3.))+bl*.5,v=abs(q.x-xt)/wa;
      arm+=smoothstep(1.,.55,v)*(.25+.9*pow(v,3.))*pow(1.-sv/L,.7);}}
  em+=cj*th*.5+warm*arm*.6;
  if(cand>0.){vec2 g2=q-vec2(0.,.2);float r2=dot(g2,g2),fl=.85+.15*sin(T*13.)*sin(T*7.3);
    em=mix(em,em*vec3(1.4,1.,.7),exp(-sqrt(r2)*2.5)*cand);em+=vec3(1.,.62,.28)*(exp(-r2*90.)*2.2+exp(-r2*7.)*.35)*cand*fl;}
  float lum=(1.+k.x*1.6)*mix(1.,.32,k.z)*(1.+FL*.5)*(1.+SYNC*con*.6);
  occ=max(occ,(a*.55+arm*.25)*(1.-k.z*.6));
  return mix(em,em.zyx*vec3(.3,.6,1.),k.z*.35)*lum;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;float ar=R.x/R.y;
  float y=uv.y+.5;
  // the water: almost black at the bottom, a cold lamp somewhere far above
  vec3 col=mix(vec3(.002,.006,.016),vec3(.012,.05,.09),pow(clamp(y,0.,1.),1.5));
  col+=vec3(.0,.02,.04)*exp(-pow(uv.x/(ar*.45),2.))*y;
  float rx=uv.x+uv.y*.28+DP*.0;
  float ray=n2(vec2(rx*6.,T*.12))*n2(vec2(rx*15.+3.,T*.21+1.));
  col+=vec3(.05,.17,.24)*pow(ray,2.2)*smoothstep(-.45,.55,uv.y)*2.2;col+=vec3(.02,.06,.09)*exp(-pow(uv.x/(ar*.3),2.))*smoothstep(-.6,.5,uv.y)*.5;
  vec2 cq=vec2(uv.x*5.,uv.y*12.);float ca=pow(abs(sin(cq.x+sin(cq.y+T*.6)*1.4)*sin(cq.y*.7+sin(cq.x*1.3-T*.4))),6.);
  col+=vec3(.15,.35,.4)*ca*smoothstep(.2,.5,uv.y)*.35;
  col*=LIT*(1.-DP*.6);
  // marine snow, drifting down; rushing up when you follow something down
  for(int l=0;l<3;l++){float fl=float(l),sc=16.+fl*13.;vec2 gg=uv*sc+vec2(sin(T*.05+fl*2.)*.7,T*(.08+fl*.04)-DP*sc*.9);vec2 id=floor(gg);float r=h2(id+fl*17.);
    if(r>.8){vec2 o=vec2(h2(id+3.1),h2(id+7.7))-.5;float d=length(fract(gg)-.5-o*.7);col+=vec3(.45,.62,.7)*smoothstep(.07+fl*.03,0.,d)*(.12+.25*(r-.8)*5.)*(.25+.75*LIT)*(1.-fl*.25);}}
  // the tank has a floor: pale sand going back to where the far wall comes down, the lamp's net of light crawling on it
  {float fy=(-.43-uv.y)/-.1+1.,fz=1./max(fy,.04);   // fy: 0 at the far edge of the sand, 1 at the glass
    float sand=smoothstep(-.33,-.345,uv.y);vec2 sp=vec2(uv.x*(.5+fy)*9.,fz*2.2);
    vec3 sc=vec3(.02,.05,.065)*(.55+.5*n2(sp*vec2(6.,3.)))*(.35+.65*fy);
    sc+=vec3(.06,.16,.2)*pow(abs(sin(sp.x*1.3+sin(sp.y*2.+T*.5)*1.3)*sin(sp.y*1.7+sin(sp.x-T*.35))),5.)*.5*fy;
    sc*=.5+.5*smoothstep(.0,.35,abs(sin(sp.x*.37+1.)*.5+.5-n2(sp*.3)));
    col=mix(col,sc*LIT*(1.-DP),sand*(1.-DP));
    col+=vec3(.03,.08,.1)*exp(-pow((uv.y+.332)/.004,2.))*.5*LIT*(1.-DP);}   // the seam where the back wall meets it
  // and a surface, far up: the underside of the water, a bright unsteady line
  col+=vec3(.12,.3,.36)*exp(-pow((uv.y-.455-.004*sin(uv.x*9.+T*.7)-.003*sin(uv.x*23.-T*1.1))/.004,2.))*(.25+.5*n2(vec2(uv.x*14.+T*.4,3.)))*LIT*(1.-DP);
  col*=1.-.75*smoothstep(.458,.47,uv.y)*(1.-DP);
  float occ=0.;vec3 jl=vec3(0.);
  for(int i=0;i<${N};i++)jl+=jelly(uv,J[i],K[i],i==0?1.:0.,occ);
  col=col*(1.-occ)+jl;
  // the glass: what the dark gallery behind you gives back
  vec3 rf=vec3(0.);
  vec2 ed=uv-ES;rf+=vec3(.15,1.,.4)*(exp(-dot(ed*vec2(.7,1.6),ed*vec2(.7,1.6))*60.)*.11+exp(-length(ed)*4.)*.025);
  float bench=exp(-pow((uv.y+.26+uv.x*.02)/.006,2.))*smoothstep(-.55,-.45,uv.x)*smoothstep(.25,.15,uv.x);
  bench+=exp(-pow((uv.y+.3+uv.x*.02)/.012,2.))*smoothstep(-.53,-.47,uv.x)*smoothstep(.23,.17,uv.x)*.4;
  bench+=(exp(-pow((uv.x+.5)/.006,2.))+exp(-pow((uv.x-.2)/.006,2.)))*step(uv.y,-.27)*step(-.42,uv.y)*.5;
  rf+=vec3(.25,.45,.6)*bench*.07;
  // the glass itself: a seam where two panes meet, with silicone gone a little green, and the long faint sheen of the gallery's far wall
  float sm=abs(uv.x+ar*.31);rf+=vec3(.2,.45,.42)*(exp(-pow(sm/.0016,2.))*.09+exp(-pow((sm-.006)/.004,2.))*.02);
  rf+=vec3(.3,.5,.6)*.011*smoothstep(.16,.0,abs(uv.x-uv.y*.35-ar*.18))*smoothstep(-.4,.3,uv.y);
  vec2 hp=uv-RF.xy;float head=length(hp*vec2(1.,.82))-.085,sh=length((hp-vec2(0.,-.29))*vec2(.55,1.))-.15;float body=min(head,sh-.0);
  float you=smoothstep(.01,-.02,body)*RF.z,ye=exp(-abs(body)*70.)*RF.z;
  rf*=1.-you*.85;rf+=vec3(.2,.4,.55)*(you*.028+ye*.07)*(.3+.7*LIT);
  vec2 hq=uv-HP;float hand=cap(hq,vec2(0.,-.03),vec2(0.,.0),.035);
  hand=min(hand,cap(hq,vec2(-.045,.035),vec2(-.06,.1),.012));hand=min(hand,cap(hq,vec2(-.015,.045),vec2(-.02,.125),.012));
  hand=min(hand,cap(hq,vec2(.015,.045),vec2(.02,.12),.012));hand=min(hand,cap(hq,vec2(.04,.035),vec2(.05,.095),.011));hand=min(hand,cap(hq,vec2(-.05,-.02),vec2(-.09,.02),.013));
  float hm=smoothstep(.02,-.01,hand)*(.75+.25*sin(length(hq)*380.+n2(hq*40.)*6.))*n2(hq*35.+3.)*smoothstep(-.09,.0,hq.y+hq.x*.3);
  rf+=vec3(.5,.7,.8)*hm*.035*(.25+LIT+length(jl)*2.);
  col+=rf;
  // the sill at the bottom, a bright lip where the acrylic ends
  float sill=smoothstep(-.43,-.445,uv.y);col=mix(col,vec3(.004,.006,.01)+vec3(.05,.12,.16)*exp((uv.y+.445)*70.)*LIT,sill);
  col+=vec3(.2,.45,.55)*exp(-pow((uv.y+.44)/.0025,2.))*(.08+.15*LIT)*(.7+.3*n2(vec2(uv.x*30.,T*.3)));
  // grade: lift the blacks toward ink, roll the highlights
  col=col/(1.+col*.6);col=pow(col,vec3(.92,.9,.86));col+=vec3(.002,.004,.009);
  col*=1.-.42*dot(uv*vec2(.8,1.),uv*vec2(.8,1.));
  col+=(h2(fract(uv*7.13)*91.+fract(T*3.7))-.5)*.014;
  gl_FragColor=vec4(col,1.);
}`;
  const KEEP = ['you came back', 'still here', 'i kept it warm', 'it is all right', 'i held this for you', 'don\u2019t go yet', 'we were waiting', 'breathe'];
  H.place('aquarium', {
    title: 'the aquarium', color: '#4fd6ff', wet: 1.1, out: 1400,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .5 }), M = H.mem, hr = new Date().getHours(), night = hr >= 22 || hr < 5;
      M.aquarium = (M.aquarium || 0) + 1;
      const R = Math.random, J = new Float32Array(N * 4), K = new Float32Array(N * 4);
      // the jellies: depth decides size, blur and how far their light carries
      const mk = (i, z = R(), y = R() * 1.2 - .6) => ({ i, x: (R() - .5) * innerWidth / innerHeight * .9, y, z, base: .085 + R() * .05, ph: R() * 6.3, om: 1.7 + R() * .9, tilt: (R() - .5) * .5, tt: 0, glow: 0, hue: H.clamp((night ? .45 : .1) + (R() - .5) * .7, 0, 1), sx: R() * 9 });
      const js = [...Array(N)].map((_, i) => mk(i));
      const C = js[0]; Object.assign(C, { x: .25, y: -.15, z: 1, hue: .2, base: .16 });   // the one that comes to the glass
      const arrive = Math.max(12, 45 - M.aquarium * 5) + R() * 15;
      const word = H.el('div', 'inset:auto;left:0;top:0;transform:translate(-50%,-50%);font:italic 12px Georgia;letter-spacing:.06em;color:rgba(255,214,160,.9);text-shadow:0 0 8px rgba(255,170,90,.8);filter:blur(.4px);pointer-events:none;white-space:nowrap;opacity:0');
      word.textContent = H.phrase() || H.pick(KEEP);
      // the exit sign is behind you; you only ever see it backwards
      const sign = H.el('div', 'inset:auto;right:9%;top:7%;padding:6px 12px;font:600 15px Helvetica,Arial,sans-serif;letter-spacing:.25em;color:rgba(120,255,160,.22);text-shadow:0 0 10px rgba(80,255,140,.55);transform:scaleX(-1);filter:blur(.5px);cursor:pointer;transition:color .6s,text-shadow .6s');
      sign.textContent = 'EXIT';
      const ES = [0, 0], placeES = () => { const r = sign.getBoundingClientRect(); ES[0] = (r.left + r.width / 2 - innerWidth / 2) / innerHeight; ES[1] = (innerHeight / 2 - r.top - r.height / 2) / innerHeight };
      placeES(); H.on(window, 'resize', placeES);
      const HP = [(R() - .5) * innerWidth / innerHeight * .6, -.05 + R() * .2];
      const st = { lit: 1, out: (night ? 100 : 150) + R() * 90, t: 0, dp: 0, dive: null, gone: false, fl: 0, G: 0, sync: 0, signF: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      // your reflection: where you were a moment ago. usually a short moment.
      const hist = []; let lag = .12, gone = 0, rx = 0, madT = 20 + R() * 25;
      sign.onpointerenter = () => { sign.style.color = 'rgba(150,255,180,.55)'; sign.style.textShadow = '0 0 18px rgba(80,255,140,.9)'; H.blip(1568, 1.2, .012) };
      sign.onpointerleave = () => { if (!st.signF && !(st.signT > 0)) { sign.style.color = 'rgba(120,255,160,.22)'; sign.style.textShadow = '0 0 10px rgba(80,255,140,.55)' } };
      sign.onpointerdown = e => { e.stopPropagation(); if (st.dive || st.signF) return;
        if (!H.arm('sign')) { st.signT = 9; sign.style.color = 'rgba(170,255,195,.8)'; sign.style.textShadow = '0 0 22px rgba(80,255,140,1)'; H.blip(1568, 1.6, .02); H.blip(60, 1.2, .04, 'square'); H.whisper('it is behind you', 2500); return }   // first: the sign hums on, behind you, and the glass shows the way out
        st.signF = 1; sign.style.color = 'rgba(210,255,220,1)'; sign.style.textShadow = '0 0 30px #5f9,0 0 60px #3f8'; H.blip(784, 2, .04); H.after(1100, () => go(H.fresh(['hotel', 'stairwell', 'waiting', 'platform', 'foodcourt']))) };
      const toPx = j => [innerWidth / 2 + j.x * innerHeight, innerHeight / 2 - j.y * innerHeight];
      const at = (ex, ey) => { let b = null, bd = 1e9; for (const j of js) { const [px, py] = toPx(j), r = j.sz * innerHeight * 1.25 + (H.touch ? 14 : 0), d = Math.hypot(ex - px, ey - py + j.sz * innerHeight * .1); if (d < r && j.z < .85 && d / r < bd) { bd = d / r; b = j } } return b };
      let hov = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.dive || st.gone) return;
        const j = at(e.clientX, e.clientY); if (!j) { H.disarm(); return }
        if (!H.arm('j' + j.i)) { js.forEach(o => { o.look = 0 }); j.look = 9; j.lx = (e.clientX - innerWidth / 2) / innerHeight; j.ly = (innerHeight / 2 - e.clientY) / innerHeight + j.sz * .3; H.blip(659, 2.4, .03); H.blip(988, 2, .012, 'sine', H.bus, .3); return }   // first touch: it turns and comes to the glass to look at you
        st.dive = j; j.glow = 3; H.blip(392, 3, .04); H.blip(587.3, 3, .02, 'sine', H.bus, .2);
        H.lose('jelly', j === C ? 'a light someone was holding underwater' : 'a jellyfish you followed down', 'aquarium');
        H.after(j === C ? 1600 : 3400, () => go(j === C ? H.fresh(['letters', 'jisei', 'kitchen']) : H.fresh(['well', 'under', 'sea', 'pool', 'orbit', 'trench', 'trench'])));
      });
      H.loop((dt, now) => {
        const asp = innerWidth / innerHeight, hold = P.down && !st.dive; st.t += dt * (hold ? 3 : 1);   // holding hurries the night along
        // the shared breath: your movement sets the tempo, holding makes it one
        const om = 1.4 + Math.min(P.speed, 40) / 40 * 2.2; st.G += om * dt;
        st.sync = hold ? Math.min(1, st.sync + dt * 1.5) : Math.max(Math.min(.55, st.t / 200), st.sync - dt * .3);
        // the tank light: one day it simply goes out
        if (st.t > st.out) { const k = st.t - st.out; st.lit = k < 3.5 ? (R() < .3 ? R() * .4 : .9) : Math.max(0, st.lit - dt * 2); if (k > 3.5 && !st.dark) { st.dark = 1; if (s) { s.hum.gain.setTargetAtTime(0, H.ac.currentTime, .05); H.thud(180, .4, .15) } } if (k > 13 && !st.gone) { H.lose('dark', 'an aquarium after the lights went out', 'aquarium'); go(H.fresh(['stillness', 'under', 'nowhere/after-hours', 'well'])) } }
        if (st.dive) { st.dp += dt * Math.min(1, st.dp + .3) * .6; st.lit = Math.max(.12, st.lit - dt * .3) }
        if (st.signT > 0 && (st.signT -= dt) <= 0 && !st.signF) { sign.style.color = 'rgba(120,255,160,.22)'; sign.style.textShadow = '0 0 10px rgba(80,255,140,.55)' }
        st.fl = st.dark ? Math.min(1, st.fl + dt * .4) : 0;
        if (!st.dive && !H.touch) { const h = at(P.x, P.y); if (h !== hov) { if (h) H.blip(1046 + R() * 40, 1.6, .012); hov = h } stage.style.cursor = h ? 'pointer' : '' }
        if (H.touch && !st.dive) hov = P.down ? at(P.x, P.y) : null;
        // the one at the glass comes in from the far dark and settles in front of you
        if (st.t > arrive) { C.z = Math.max(0, C.z - dt * .045); C.base = .16 }
        js.forEach((j, i) => {
          j.sz = j.base * (1.15 - j.z * .75);
          const f = (j.ph / 6.2832) % 1, con = f < .16 ? f / .16 : 1 - (f - .16) / .84;
          j.ph += j.om * dt * (hold ? 1.6 : 1) + Math.sin(st.G - j.ph) * st.sync * 2.5 * dt;
          const [px, py] = toPx(j), dx = P.x - px, dy = py - P.y, near = H.clamp(1 - Math.hypot(dx, dy) / (j.sz * innerHeight * 3 + 90), 0, 1);
          j.tt = j === st.dive ? 0 : near > 0 && j.z < .9 ? -H.clamp(dx / (j.sz * innerHeight * 2 + 60), -1, 1) * .4 * near : Math.sin(now * .1 + j.sx) * .25;
          j.tilt += (j.tt - j.tilt) * Math.min(1, dt * 1.5);
          j.glow += ((j === st.dive ? 3 : j.look > 0 ? 1.6 + .4 * Math.sin(now * 4) : j === hov ? 1 : near * .35) - j.glow) * Math.min(1, dt * 3);
          if (j === st.dive) { j.x += (0 - j.x) * dt * .8; j.y += (.08 - j.y) * dt * .8; j.z = Math.max(0, j.z - dt * .3) }
          else if (j.look > 0) { j.look -= dt; j.z = Math.max(0, j.z - dt * .35); j.x += (j.lx - j.x) * dt * .9; j.y += (j.ly - j.y) * dt * .9; j.tilt += (Math.sin(now * .7) * .15 - j.tilt) * dt * 2 }   // pressed close to the glass, looking back
          else if (j === C && st.t > arrive) { j.x += ((P.nx - .5) * asp * .25 + .12 - j.x) * dt * .15; j.y += (-.06 + Math.sin(now * .3) * .015 - j.y) * dt * .3 }
          else {
            const up = (con * .05 * (1 - st.sync * .3) - .022) * (1.2 - j.z * .6);
            j.x += (-Math.sin(j.tilt) * up + Math.sin(now * .07 + j.sx) * .006 + near * Math.sign(dx) * .006) * dt; j.y += Math.cos(j.tilt) * up * dt + st.dp * dt * .9;
            if (Math.abs(j.x) > asp * .5) j.x -= Math.sign(j.x) * dt * .03;
            if (j.y > .5 + j.sz * 1.8 || j.y < -.5 - j.sz * 6) Object.assign(j, mk(i, R(), j.y > 0 ? -.5 - j.sz * 1.7 : .5 + j.sz * 1.5));
          }
          J.set([j.x, j.y, j.sz, j.ph], i * 4); K.set([j.glow, j.tilt, j.z, j.hue], i * 4);
        });
        // the word inside resolves only when the jelly is close and you are near it
        const [cx, cy] = toPx(C), cn = H.clamp(1 - C.z * 1.5, 0, 1) * (.25 + .75 * H.clamp(1 - Math.hypot(P.x - cx, P.y - cy) / 260, 0, 1));
        word.style.left = cx + 'px'; word.style.top = (cy - C.sz * innerHeight * .15) + 'px'; word.style.fontSize = (6 + C.sz * innerHeight * .09) + 'px';
        word.style.opacity = (cn * .9).toFixed(3); word.style.transform = `translate(-50%,-50%) rotate(${(-C.tilt * 57).toFixed(1)}deg)`;
        // the reflection: a short lag, sometimes a long one, sometimes nobody
        hist.push([now, P.nx]); while (hist.length > 2 && hist[1][0] < now - lag) hist.shift();
        madT -= dt; if (madT < 0) { madT = 25 + R() * 40; const r = R(); if (r < .45) { lag = 1.6 + R() * 1.5; H.after(6000, () => { lag = .12 }) } else { gone = 4 + R() * 4; H.whisper('where did you go', 2500) } }
        gone = Math.max(0, gone - dt); rx += ((hist[0][1] - .5) * asp - rx) * Math.min(1, dt * 6);
        const pres = gone > 0 ? 0 : st.dark ? .3 : 1;
        if (g) { const gl = g.gl, pr = gl.getParameter(gl.CURRENT_PROGRAM); gl.uniform4fv(gl.getUniformLocation(pr, 'J'), J); gl.uniform4fv(gl.getUniformLocation(pr, 'K'), K) }   // arrays go in by hand
        g?.draw({ LIT: st.lit, DP: st.dp, FL: st.fl, SYNC: st.sync, RF: [rx, -.16, pres], HP, ES });
        if (s) {
          const t = H.ac.currentTime, pulse = (st.G / 6.2832) % 1;
          s.pad.gain.setTargetAtTime((1 + st.sync) * (1 - st.dp * .5), t, .5);
          s.pump.gain.setTargetAtTime(st.dark ? 0 : .05, t, .3);
          if (pulse < s.last && st.sync > .4) H.blip(55, 1.4, .04 * st.sync, 'sine');   // when they breathe together you can hear it
          s.last = pulse;
        }
      });
    },
    sound(ac, bus) {
      H.clip('aquarium_room', .5, true);
      const hum = H.gain(.01, bus); H.osc('sine', 60, hum); H.osc('sine', 120, H.gain(.5, hum)); H.osc('sine', 180, H.gain(.15, hum));   // the building's mains, after hours
      const pump = H.gain(.05, bus); H.noise(H.filter('lowpass', 240, .7, pump));   // water moving through pipes
      const pad = H.gain(0, bus); [110, 164.8, 220.5, 329.6].forEach((f, i) => { const o = H.osc('sine', f, H.gain(.008 / (1 + i * .5), pad)); H.osc('sine', .05 + i * .03, H.gain(f * .003, o.frequency)) });
      const bubbles = () => {   // a short climb of small bubbles somewhere in the filtration
        if (!H.bus) return; const n = 2 + Math.random() * 5 | 0;
        for (let i = 0; i < n; i++) { const t = ac.currentTime + i * (.06 + Math.random() * .12), o = ac.createOscillator(), gg = ac.createGain(), f = 500 + Math.random() * 700;
          o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .05); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.012, t + .005); gg.gain.exponentialRampToValueAtTime(.0001, t + .07);
          o.connect(gg).connect(bus); o.start(t); o.stop(t + .1) }
      };
      H.every(3500, () => { if (Math.random() < .5) bubbles() });
      s = { hum, pump, pad, last: 0 };
    }
  });
}
