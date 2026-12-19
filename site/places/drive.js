// The drive: the back seat, late at night. Rain on the windshield, each drop a small lens; sodium lights
// out of focus sweep over the headrests. The grown-ups talk quietly up front.
// Green signs go by — touch one to take that exit. Lie still (or hold) and you fall asleep; someone carries you inside.
{
  let s = null;
  const SIGNS = [['the sea', 'sea'], ['garden', 'garden'], ['the old house', 'attic'], ['nowhere', 'nowhere/exit'], ['the cathedral', 'cathedral'], ['the waiting room', 'waiting'], ['the well', 'well'], ['home', 'kitchen']];
  const TALK = ['are they asleep?', 'yeah. finally.', 'we\u2019ll be home soon.', 'do you remember when we used to drive all night?', 'don\u2019t wake them.'];
  const HZ = .06, SPEED = 22;
  // the glass: everything inside this shape is outside the car
  const glassW = y => .8 - (y + .17) * .38;
  const FRAG = `
uniform float SLEEP,AGE,WA,WON;
#define HZ ${HZ.toFixed(3)}
#define SP ${SPEED.toFixed(1)}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}
vec3 bok(vec2 uv,vec2 p,float r,vec3 c){float d=length(uv-p);return c*(smoothstep(r,r*.82,d)*(.55+.45*smoothstep(r*.5,r,d))+.18*r/(d+r*.6)*.15);}
vec3 scene(vec2 uv){
  float sky=clamp((uv.y-HZ)*1.6,0.,1.);
  vec3 col=mix(vec3(.1,.06,.055),vec3(.012,.014,.03),sqrt(sky))+vec3(.3,.13,.05)*exp(-abs(uv.y-HZ)*18.)*.8;
  if(uv.y>HZ){float cl=fbm(vec2(uv.x*2.5+T*.01,uv.y*7.)+fbm(uv*4.+T*.02));col+=vec3(.25,.12,.07)*pow(cl,1.8)*exp(-(uv.y-HZ)*2.2)*2.;}
  float t=T*SP;
  if(uv.y<HZ){
    float z=1.2/(HZ-uv.y),x=uv.x*z;
    float lit=smoothstep(3.+z*.12,0.,abs(x-.0))*exp(-z*.045);
    vec3 road=vec3(.018,.018,.022)*(.8+.4*h2(floor(vec2(x*8.,z*3.+t*3.))))+vec3(.5,.45,.35)*lit*.08;
    float aa=z*.004+.004;
    float c1=smoothstep(.1+aa,.1-aa,abs(x+1.8))*step(fract((z+t)/9.),.38);
    float c2=smoothstep(.08+aa,.08-aa,abs(x-1.8));
    road+=vec3(.8,.7,.35)*c1*(.08+lit*.9)+vec3(.7)*c2*(.06+lit*.8);
    float zz=mod(z+mod(t,30.),30.);road+=vec3(1.,.5,.15)*.22*exp(-pow(x-4.,2.)/10.-pow(min(zz,30.-zz),2.)/30.);
    col=mix(col,road,exp(-z*.012));
  } else {
    float cx=floor(uv.x*260.);if(uv.y<HZ+.025&&h2(vec2(cx,3.))>.93)col+=vec3(1.,.7,.4)*.35*smoothstep(.003,0.,abs(uv.y-HZ-.004-.01*h1(cx)));
  }
  for(int i=0;i<6;i++){float fi=float(i);float z=30.*fi+30.-mod(t,30.);
    vec2 p=vec2(5.5/z,HZ+3.6/z);float r=.008+.5/z;vec3 c=vec3(1.,.55,.18)*exp(-z*.008);
    col+=bok(uv,p,r,c)*2.;col+=c*.03*r/(length(uv-p)+.02);
    vec2 rp=vec2(p.x,HZ-(p.y-HZ)*.55);col+=c*.25*exp(-pow((uv.x-rp.x)/(r*1.2),2.))*exp(-abs(uv.y-rp.y)/(.25/z+.01))*step(uv.y,HZ);}
  float zc=34.+7.*sin(T*.13);
  for(int s=0;s<2;s++){float sx=(float(s)*2.-1.)*.75;vec2 p=vec2(sx/zc,HZ-.4/zc);col+=bok(uv,p,.006+.12/zc,vec3(1.,.08,.05))*1.4;
    col+=vec3(.6,.03,.02)*.25*exp(-pow((uv.x-p.x)/.006,2.))*exp(-abs(uv.y-(HZ-.9/zc))/.04)*step(uv.y,HZ);}
  float ph=mod(T,11.)/11.,zo=150.*(1.-ph)+2.5;
  for(int s=0;s<2;s++){float sx=-5.4+(float(s)*2.-1.)*.8;vec2 p=vec2(sx/zo,HZ-.5/zo);
    col+=bok(uv,p,.006+.25/zo,vec3(1.,.95,.85))*1.6+vec3(1.,.95,.85)*.012*(30./zo)/(length(uv-p)+.02);}
  return col;
}
vec3 drops(vec2 uv,float sc,float dens,out float m){
  vec2 c=uv*sc;vec2 id=floor(c),f=fract(c)-.5;
  float r=h2(id);vec2 o=(vec2(h2(id+3.1),h2(id+7.7))-.5)*.5;
  float sz=.12+.22*h2(id+1.3);
  float d=length((f-o)*vec2(1.,1.15));
  m=smoothstep(sz,sz*.72,d)*step(r,dens);
  vec2 ctr=(id+.5+o)/sc;
  return vec3(ctr,d/sz);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  float gw=.8-(uv.y+.17)*.38;
  bool glass=uv.y>-.17&&uv.y<.4&&abs(uv.x)<gw;
  vec3 col;
  float sweep=0.;{float t=T*SP;for(int i=0;i<2;i++){float z=30.*float(i)+30.-mod(t,30.);sweep+=exp(-pow((z-6.)/9.,2.));}}
  if(glass){
    col=scene(uv);
    float dens=clamp(AGE/5.,0.,1.);
    float m1,m2,m3;
    vec3 d1=drops(uv,11.,dens*.55,m1);
    vec3 d2=drops(uv+vec2(.37,.11),26.,dens*.7,m2);
    vec2 su=uv;float col3=floor(uv.x*7.);su.y+=T*(.05+.12*h1(col3))+h1(col3+5.);
    vec3 d3=drops(su,7.,dens*.25,m3);
    if(m1>.01){vec2 c=d1.xy;col=mix(col,scene(c-(uv-c)*3.5)*1.15+.01,m1);col*=1.-.55*smoothstep(.65,1.,d1.z)*m1;col+=vec3(1.,.7,.45)*.05*smoothstep(.7,.95,d1.z)*m1;col+=vec3(.9,.8,.7)*.25*smoothstep(.25,.0,length(uv-c+vec2(.012,-.014)))*m1*.4;}
    if(m2>.01){vec2 c=d2.xy-vec2(.37,.11);col=mix(col,scene(c-(uv-c)*4.)*1.1+.01,m2*.9);col*=1.-.5*smoothstep(.6,1.,d2.z)*m2;}
    if(m3>.01){col=mix(col,scene(uv+vec2(0.,.06))*1.2,m3*.8);col*=1.-.4*smoothstep(.6,1.,d3.z)*m3;}
    col+=vec3(.06,.04,.03)*.4;
    if(WON>0.){for(int k=0;k<2;k++){vec2 pv=vec2(float(k)*.55-.5,-.2);vec2 dir=vec2(cos(WA),sin(WA));vec2 q=uv-pv;float l=clamp(dot(q,dir),0.,.62);float dd=length(q-dir*l);col=mix(col,vec3(.004),smoothstep(.007,.004,dd));}}
  } else {
    vec3 base=vec3(.022,.02,.024)*(.9+.2*n2(uv*30.))+vec3(1.,.55,.2)*sweep*.08*(.6+.4*smoothstep(-.5,.5,uv.x));
    col=base;
    if(uv.y<-.17){col=mix(base,vec3(.006),smoothstep(-.17,-.3,uv.y));
      col+=vec3(.1,.6,.4)*.12*exp(-length((uv-vec2(-.33,-.21))*vec2(1.,3.))*9.);
      col+=vec3(.2,.9,.6)*.06*exp(-length((uv-vec2(0.,-.215))*vec2(1.,4.))*30.);}
    if(uv.y>.4)col=base*.7;
  }
  vec2 mp=uv-vec2(0.,.37);vec2 mq=abs(mp)-vec2(.11,.025);float md=length(max(mq,0.))+min(max(mq.x,mq.y),0.)-.012;
  if(md<0.){col=vec3(.01)+vec3(.5,.06,.03)*.12*exp(-pow(mp.x/.05,2.));}
  col=mix(col,vec3(0.),smoothstep(.004,0.,abs(md))*.8);
  // the grown-ups: the tops of two heads against the road, shoulders either side of the headrests. one drives. one leans on the glass, and turns a little when you are nearly asleep
  for(int k=0;k<2;k++){float fk=float(k);vec2 hp=vec2(fk*.7-.35,-.24);
    vec2 hc=hp+vec2(fk*.045+fk*SLEEP*-.03,.105-fk*.015)+vec2(sin(T*.31+fk*2.)*.005,sin(T*.47+fk)*.003);
    vec2 hq=(uv-hc)/vec2(.08-fk*.004,.1);hq.x+=hq.y*(fk*.22-.04);
    float hd=length(hq)-1.;
    hd=min(hd,length((uv-hc-vec2(-.03*fk-.0,-.01))/vec2(.088,.085))-1.-.0+fk*.0);   // hair
    if(k==1)hd=min(hd,length((uv-hc-vec2(-.078,-.02)*SLEEP)/vec2(.02,.03))-1.+ (1.-SLEEP)*2.);   // the edge of a face, turning
    float sh=length((uv-vec2(hp.x+fk*.02,-.37))/vec2(.25-fk*.02,.1))-1.;
    float bd=min(hd,sh);
    if(bd<.25){float rim=smoothstep(-.3,0.,bd),sd=smoothstep(-.6,.9,(uv.x-hc.x)/.08);
      vec3 sil=vec3(.012,.011,.014)*(.8+.4*n2(uv*vec2(260.,90.)))+vec3(1.,.55,.2)*sweep*(.03+.55*rim*sd*sd)+vec3(.5,.55,.7)*.05*rim*smoothstep(-.02,.06,uv.y-hc.y);
      col=mix(col,sil,smoothstep(.03,-.03,bd));}}
  for(int k=0;k<2;k++){vec2 hp=vec2(float(k)*.7-.35,-.24);vec2 q=uv-hp;q.x*=1.+q.y*.6;vec2 qq=abs(q)-vec2(.1,.045);float d=length(max(qq,0.))+min(max(qq.x,qq.y),0.)-.065;
    vec2 sq=abs(uv-hp-vec2(0.,-.38))-vec2(.2,.17);float seat=length(max(sq,0.))+min(max(sq.x,sq.y),0.)-.08;d=min(d,seat);
    float post=length(max(abs(abs(q.x)-.05)-.006,0.)+max(abs(q.y+.16)-.05,0.)*vec2(0.,1.));
    if(d<0.){float rim=smoothstep(-.045,0.,d);vec3 fab=vec3(.03,.028,.032)*(.8+.4*n2(uv*300.))*(1.+q.y*2.);
      float side=max(dot(normalize(q),normalize(vec2(.7,1.))),0.);col=fab+vec3(1.,.55,.2)*sweep*(.05+.8*rim*side*side)+vec3(.45,.5,.65)*.04*rim*smoothstep(.0,.15,q.y);}
    else if(post<.006)col=vec3(.02)+vec3(1.,.55,.2)*sweep*.05;}
  col*=1.-SLEEP*.55;
  float lid=SLEEP*.52;float top=.5-lid+.06*uv.x*uv.x,bot=-.5+lid-.06*uv.x*uv.x;
  col*=smoothstep(top,top-.05-.1*SLEEP,uv.y)*smoothstep(bot,bot+.05+.1*SLEEP,uv.y);
  col=col/(1.+col*.6);col=pow(col,vec3(.9));
  col+=(h2(gl_FragCoord.xy+fract(T*13.))-.5)*.025;
  col*=1.-.35*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('drive', {
    title: 'are we there yet', color: '#3a6a5a', wet: .3,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .75 });
      const cv = H.canvas2d(), x = cv.x;
      H.on(stage, 'pointerup', () => { if (H.touch) st.sleep = Math.max(0, st.sleep - .35) });   // a tap is a jolt: you wake a little
      const st = { sign: null, signT: 3, sleep: 0, talkT: 9, ti: 0, age: 2, wipe: -1, wipeT: 7, gone: false };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const proj = (wx, wy, wz) => [innerWidth / 2 + wx / wz * innerHeight, innerHeight / 2 - (HZ + (wy - 1.2) / wz) * innerHeight];
      const onSign = (px, py) => { const gs = st.sign; if (!gs || !gs.r) return false; const [x0, y0, x1, y1] = gs.r; return px > x0 - 10 && px < x1 + 10 && py > y0 - 10 && py < y1 + 10 };
      H.track(() => { stage.style.cursor = '' });
      const onRadio = (px, py) => Math.abs(px - innerWidth / 2) < 40 && Math.abs(py - innerHeight / 2 - .21 * innerHeight) < 18;
      const cap = H.el('div', 'inset:auto 0 6vh 0;text-align:center;font:italic 15px Georgia;color:#cfe8dc;opacity:0;transition:opacity 2s;pointer-events:none;text-shadow:0 0 10px #000');
      const say = t => { cap.textContent = t; cap.style.opacity = .7; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 4000) };
      H.track(() => clearTimeout(st.capT));
      H.on(stage, 'pointerdown', e => {
        if (onRadio(e.clientX, e.clientY)) {   // a toy: turn the dial. every station is playing the same song, a little wrong
          st.fm = H.pick(['88.8', '91.3', '66.6', '104.7', '0.0', '93.1', '101.9']); H.thud(3000, .5, .25);
          if (s) { const r = .8 + Math.random() * .5; s.r.forEach((o, i) => o.frequency.setTargetAtTime([261.6, 329.6, 392, 523.3][i] * r * (1 + (Math.random() - .5) * .03), H.ac.currentTime, .15)) }
          return say(H.pick(['\u2026and the low tonight\u2026', 'a song your mother hums', 'a man reading numbers', 'nothing, just breathing', 'someone asking for you by name']));
        }
        if (!onSign(e.clientX, e.clientY)) return H.disarm();
        const gs = st.sign;
        if (!H.arm('sign' + gs.exit)) { gs.blink = 1; return say(H.pick(['the blinker is on', 'is this our exit?', 'are we getting off here?', 'they slow down for you'])) }   // the first touch puts the blinker on; the second takes the exit
        gs.fl = .01; if (s) H.blip(660, 1.6, .04); go(gs.to);
      });
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        st.sleep = H.clamp(st.sleep + (P.down ? dt / 4 : P.speed < 3 ? dt / (H.touch ? 22 : 9) : -dt / 8), 0, 1);   // a phone lies still in your hand: drowsiness comes slower there
        if (st.sleep >= 1) { H.lose('carried', 'someone carried you inside', 'drive'); go(H.fresh(['kitchen', 'attic', 'stillness', 'fort', 'platform', 'foodcourt', 'payphone', 'wheat', 'dusk'])) }
        st.age += dt; st.wipeT -= dt;
        if (st.wipeT <= 0 && st.wipe < 0) { st.wipe = 0; st.wipeT = 6 + Math.random() * 5 }
        let wa = 0;
        if (st.wipe >= 0) { st.wipe += dt / 1.3; wa = .15 + Math.sin(Math.min(1, st.wipe) * Math.PI) * 2.1; if (st.wipe > .5 && st.age > .5) st.age = 0; if (st.wipe >= 1) { st.wipe = -1; if (s) H.thud(110, .15, .35) } }
        g?.draw({ SLEEP: st.sleep, AGE: st.age, WA: Math.PI - wa, WON: st.wipe >= 0 ? 1 : 0 });
        // the green sign, drawn on the glass layer so it passes behind the car's frame
        x.clearRect(0, 0, W, Hh);
        st.signT -= dt;
        if (st.signT <= 0 && !st.sign) { const [txt, to] = SIGNS[Math.random() * SIGNS.length | 0]; st.sign = { txt, to, z: 170, exit: 1 + (Math.random() * 30 | 0) }; st.signT = 9 + Math.random() * 6 }
        if (st.sign) {
          const gs = st.sign; gs.blink = gs.blink && H._arm?.k === 'sign' + gs.exit; gs.z -= SPEED * dt * (gs.fl ? .4 : gs.blink ? .3 : 1);
          if (gs.blink && s && (st.bt = (st.bt || 0) - dt) <= 0) { st.bt = .42; H.thud((st.bk = !st.bk) ? 2400 : 1800, .04, .25) }   // tick, tock   // the one you chose seems to slow for you
          const hov = !H.touch && onSign(P.x, P.y); if (hov && !gs.hov && s) H.blip(988, 1, .012); gs.hov = hov; gs.ha = H.clamp((gs.ha || 0) + (hov ? dt * 3 : -dt * 2), 0, 1); if (gs.fl) gs.fl = Math.min(1, gs.fl + dt * 3);
          stage.style.cursor = hov || !H.touch && onRadio(P.x, P.y) ? 'pointer' : '';
          if (gs.z < 6) { st.sign = null; stage.style.cursor = '' } else {
            const [cx, cy] = proj(7, 5.4, gs.z), sw = 3.4 / gs.z * innerHeight, sh = 1.3 / gs.z * innerHeight;
            gs.r = [cx - sw, cy - sh, cx + sw, cy + sh];
            x.save(); x.scale(d, d);
            x.beginPath();   // clip to the windshield
            const top = innerHeight / 2 - .4 * innerHeight, bot = innerHeight / 2 + .17 * innerHeight;
            const ex = y => glassW(-(y - innerHeight / 2) / innerHeight) * innerHeight;
            x.moveTo(innerWidth / 2 - ex(top), top); x.lineTo(innerWidth / 2 + ex(top), top); x.lineTo(innerWidth / 2 + ex(bot), bot); x.lineTo(innerWidth / 2 - ex(bot), bot); x.clip();
            const fog = Math.min(1, 40 / gs.z), lit = Math.max(Math.min(1, 25 / gs.z), gs.ha * .75, gs.fl || 0);   // near your hand it catches the headlights
            const glow = Math.max(gs.ha * .5, gs.fl || 0, gs.blink ? .55 + .35 * Math.sin(now * 15) : 0); if (glow) { const rr = sw * (1.6 + (gs.fl || 0)), bg = x.createRadialGradient(cx, cy, 0, cx, cy, rr); bg.addColorStop(0, `rgba(170,255,210,${.22 * glow})`); bg.addColorStop(1, 'rgba(120,255,190,0)'); x.fillStyle = bg; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill() }
            x.globalAlpha = fog * .92;
            const pb = proj(7, 0, gs.z)[1]; x.fillStyle = '#141414'; x.fillRect(cx + sw * .55, cy + sh, Math.max(1, sw * .04), pb - cy - sh); x.fillRect(cx - sw * .6, cy + sh, Math.max(1, sw * .04), pb - cy - sh);
            const gr = x.createLinearGradient(0, cy - sh, 0, cy + sh); gr.addColorStop(0, `rgb(${18 + lit * 20},${80 + lit * 50},${50 + lit * 30})`); gr.addColorStop(1, `rgb(${8 + lit * 10},${50 + lit * 30},${30 + lit * 20})`);
            x.fillStyle = gr; x.beginPath(); x.roundRect(cx - sw, cy - sh, sw * 2, sh * 2, sw * .06); x.fill();
            x.strokeStyle = `rgba(235,240,235,${.5 + lit * .5})`; x.lineWidth = Math.max(.6, sw * .025); x.beginPath(); x.roundRect(cx - sw * .94, cy - sh * .86, sw * 1.88, sh * 1.72, sw * .04); x.stroke();
            x.fillStyle = `rgba(240,245,240,${.6 + lit * .4})`; x.shadowColor = 'rgba(255,255,240,.5)'; x.shadowBlur = lit * 6;
            x.textAlign = 'center'; x.textBaseline = 'middle';
            let fs = sh * .8; x.font = `600 ${fs}px "Helvetica Neue",Helvetica,Arial,sans-serif`; const tw = x.measureText(gs.txt).width; if (tw > sw * 1.7) { fs *= sw * 1.7 / tw; x.font = `600 ${fs}px "Helvetica Neue",Helvetica,Arial,sans-serif` } x.fillText(gs.txt, cx, cy + sh * .18);
            x.font = `600 ${sh * .34}px "Helvetica Neue",Helvetica,Arial,sans-serif`; x.fillText('EXIT ' + gs.exit + '  \u2197', cx, cy - sh * .55);
            x.restore();
          }
        }
        if (!st.sign) stage.style.cursor = !H.touch && onRadio(P.x, P.y) ? 'pointer' : '';
        x.save(); x.scale(d, d); x.textAlign = 'center'; x.font = '11px "Courier New",monospace'; x.fillStyle = 'rgba(120,255,190,.75)'; x.shadowColor = '#3f9'; x.shadowBlur = 8;
        x.fillText(st.fm || '88.8', innerWidth / 2, innerHeight / 2 + .215 * innerHeight); x.restore();
        st.talkT -= dt; if (st.talkT <= 0 && s) { { const k = st.ti++ % TALK.length; H.voice('drive_' + k, TALK[k], k % 2 ? 1.2 : .8, .85, .4) } st.talkT = 12 + Math.random() * 10 }
      });
    },
    sound(ac, bus) {
      const eng = H.osc('sawtooth', 38, H.filter('lowpass', 120, 2, H.gain(.06, bus))); H.lfo(.07, 1.6, eng.frequency);   // the road rises and falls a little
      const road = H.gain(.08, bus); H.noise(H.filter('lowpass', 400, .7, road)); H.lfo(.05, .02, road.gain);
      H.noise(H.filter('highpass', 3000, .5, H.gain(.015, bus)));
      const radio = H.gain(.01, H.filter('lowpass', 900, .7, bus)); H.lfo(.043, .006, radio.gain);   // the station comes and goes with the hills
      const r = [261.6, 329.6, 392, 523.3].map((f, i) => H.osc('sine', f * (1 + i * .001), radio));
      H.clip('drive_rain', .35, true);
      // the joins in the road: front wheels, then yours
      H.sometimes(1700, 4200, () => { H.thud(95, .12, .5); H.thud(140, .05, .12); H.thud(90, .14, .6, H.bus, .13); H.thud(140, .05, .15, H.bus, .13) });
      // someone going the other way
      H.sometimes(11000, 32000, () => { const b = H.hush(700, 1.1, .09, 1.8, 2); if (b) { const t = ac.currentTime; b.frequency.setValueAtTime(700, t + 1.6); b.frequency.exponentialRampToValueAtTime(330, t + 2.6) } });
      s = { r };
    }
  });
}
