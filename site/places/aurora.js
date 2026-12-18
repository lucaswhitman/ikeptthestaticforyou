// The aurora: curtains of light over a frozen lake. Move and you bow them like strings; they ring.
// Hold still and the light begins to spell. The lake reflects a sky that is not quite this one.
// Touch a word once and it rings and holds; touch the cabin window once and its lamp lays a path across the ice. Again, and you go.
{
  let s = null;
  const RO = [0, 4, 0], TA = [0, 7.5, 40];
  // spruces on the near shores: [x, z, height]
  const TREES = [[-13, 20, 7.5], [-15.5, 27, 9.5], [-12.5, 33, 6], [-18, 40, 8], [-14, 46, 5.5], [14, 18, 8.5], [16.5, 25, 10.5], [13.5, 31, 6.5], [19, 36, 8], [15, 44, 6]];
  const F = v => v.toFixed(2);
  const treeCode = TREES.map(([x, z, h], i) => `tr(ro,rd,vec3(${F(x)},0.,${F(z)}),${F(h)},${F(i * 1.7)},tt,tc);`).join('\n  ');
  const SCENE = (name, refl) => `vec3 ${name}(vec3 ro,vec3 rd,float t,float ex){
  float tt=1e4;vec3 tc=vec3(0.);float win=0.;
  ${treeCode}
  shore(ro,rd,tt,tc,win);
  float tg=rd.y<0.?-ro.y/rd.y:1e4;
  if(tt<tg){return mix(tc,vec3(.03,.06,.09),1.-exp(-tt*.004));}
  if(tg>9e3)return sky(rd,t,ex);
  vec3 p=ro+tg*rd;
  vec2 lq=(p.xz-vec2(0.,32.))/vec2(12.,17.);float lk=length(lq)+(n2(p.xz*.15)-.5)*.25;
  float fog=1.-exp(-tg*.012);
  vec3 glow=vec3(.03,.12,.085)*(.8+.4*sin(t*.07));
  ${refl ? '' : `if(lk<1.){
    // ice: a mirror that keeps its own time
    vec2 cr=p.xz*.7;float crack=smoothstep(.03,.0,abs(n2(cr)-.5))*.6+smoothstep(.02,.0,abs(n2(cr*2.3+5.)-.5))*.35;
    vec3 n=normalize(vec3((n2(p.xz*3.)-.5)*.012,1.,(n2(p.xz*3.+7.)-.5)*.012));
    vec3 rr=reflect(rd,n);
    float fr=.2+.75*pow(1.-max(dot(-rd,n),0.),4.);
    vec3 rc=sceneR(p+n*.01,rr,t*-.8+MAD,ex*-1.);
    float dust=smoothstep(.6,.85,fbm(p.xz*.35))*.55+smoothstep(.96,1.,lk);
    vec3 ice=vec3(.02,.04,.06)+rc*fr*1.4+vec3(.5,.6,.7)*crack*.04;
    vec3 snow=vec3(.55,.64,.8)*.2+glow*.7;
    return mix(mix(ice,snow,dust),vec3(.03,.06,.09),fog);
  }`}
  // snow: wind-carved, lit green from above, a few crystals catching it
  float sast=fbm(vec2(p.x*.6+p.z*.2,p.z*1.5));
  vec3 col=vec3(.55,.64,.8)*(.16+.09*sast)+glow*(.55+.5*sast);
  col+=vec3(.7,1.,.85)*step(.997,h2(floor(p.xz*55.)))*(.5+.5*sin(t*3.+h2(floor(p.xz*55.))*50.))*(1.-fog);
  return mix(col,vec3(.03,.06,.09),fog);
}
`;
  const FRAG = `
uniform float EX,EXX,FOC,MAD,TS;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.07;a*=.5;}return s;}
// the curtain's footprint: z as a function of x, folding slowly; the bow (EX) sends ripples along it
float cz(float x,float fi,float t,float ex){
  return 34.+fi*17.+8.*sin(x*.04+t*.05+fi*2.1)+4.5*sin(x*.13-t*.08+fi*4.)+2.2*sin(x*.31+t*.11+fi)+3.*(n2(vec2(x*.09+t*.03,fi*7.))-.5)*2.
    +ex*2.6*sin((x-EXX)*.5-t*5.)*exp(-abs(x-EXX)*.05);
}
vec3 aurora(vec3 ro,vec3 rd,float t,float ex){
  vec3 c=vec3(0.);
  if(rd.y<.0)return c;
  for(int i=0;i<3;i++){float fi=float(i);
    float tz=(cz(ro.x,fi,t,ex)-ro.z)/rd.z;
    for(int k=0;k<4;k++){float x=ro.x+tz*rd.x;tz=(cz(x,fi,t,ex)-ro.z)/rd.z;}
    if(tz<0.)continue;
    vec3 p=ro+tz*rd;
    float dz=(cz(p.x+.5,fi,t,ex)-cz(p.x-.5,fi,t,ex));vec3 n=normalize(vec3(-dz,0.,1.));
    float edge=pow(1./max(abs(dot(rd,n)),.1),1.6);                // seen edge-on, a fold burns brighter
    float base=9.+7.*n2(vec2(p.x*.035,fi*3.+t*.02));
    float y=p.y-base;
    float prof=smoothstep(-.25,.3,y)*(exp(-max(y,0.)*.7)*4.+exp(-max(y,0.)*.06)*.28)+exp(-abs(y)*.25)*.3;   // a bright hem, long faint rays
    float rays=.15+.85*pow(n2(vec2(p.x*1.3+fi*9.,t*.35+fi)),2.);
    rays*=.55+.45*n2(vec2(p.x*7.,t*1.3));
    float env=.15+.85*smoothstep(.25,.75,n2(vec2(p.x*.022+fi*5.,t*.015+fi)));   // whole stretches go dark
    rays*=env;
    float hc=clamp(y/26.,0.,1.);
    vec3 col=mix(vec3(.08,1.,.42),vec3(.15,.85,.65),smoothstep(.05,.3,hc));
    col=mix(col,vec3(.55,.18,.85),smoothstep(.3,.85,hc));
    col+=vec3(1.,.25,.55)*exp(-abs(y+.2)*2.2)*.55;                 // the magenta hem
    c+=col*prof*rays*edge*(.15-fi*.03)*(1.+ex*.6);
  }
  return c;
}
vec3 sky(vec3 rd,float t,float ex){
  float e=max(rd.y,0.);
  vec3 col=mix(vec3(.025,.04,.075),vec3(.004,.006,.018),pow(e,.4));
  vec3 sp=floor(rd*420.);float st=h2(sp.xy+sp.z*17.);
  col+=vec3(.9,.95,1.)*1.6*step(.9965,st)*(.5+.5*sin(t*(1.+st*9.)+st*90.))*smoothstep(0.,.12,e);
  col+=vec3(.05,.06,.09)*pow(fbm(rd.xy/max(rd.z,.2)*3.+vec2(0.,1.)),3.)*smoothstep(0.,.3,e);
  vec3 a=aurora(vec3(${F(RO[0])},${F(RO[1])},${F(RO[2])}),rd,t,ex);
  col+=a;
  col+=vec3(.02,.09,.07)*exp(-e*12.)*(.7+.3*sin(t*.07));            // the horizon remembers the light
  return col;
}
// a spruce as a silhouette on a camera-facing plane: tiers of branches, snow on their tops
void tr(vec3 ro,vec3 rd,vec3 q,float h,float sd,inout float tt,inout vec3 tc){
  vec3 fw=normalize(vec3(q.x-ro.x,0.,q.z-ro.z));
  float t=dot(q-ro,fw)/dot(rd,fw);if(t<0.||t>tt)return;
  vec3 p=ro+t*rd;float y=p.y/h;if(y<0.||y>1.)return;
  vec3 sd2=vec3(fw.z,0.,-fw.x);float x=abs(dot(p-q,sd2))/h;
  float tier=fract(y*(9.+h1(sd)*4.)+sd*.3+(n2(vec2(p.y*2.,sd))-.5)*.6);
  float w=pow(1.-y,1.15)*.17*(.35+.65*pow(1.-tier,1.5))*(.8+.4*n2(vec2(y*14.,sd*3.)))+(n2(vec2(dot(p-q,sd2)*9.,p.y*9.+sd))-.5)*.025;
  if(y<.06)w=max(w,.018);if(y>.93)w=max(w,.008*(1.-y)/.07);
  if(x>w)return;
  tt=t;
  float rim=smoothstep(w-.03,w,x);
  float snow=step(.72,1.-tier)*smoothstep(.55,.9,n2(vec2(x*60.,y*45.+sd)))*smoothstep(.1,.5,y);
  tc=vec3(.006,.009,.013)+vec3(.05,.25,.16)*rim*.25+vec3(.3,.36,.42)*snow*.12;
}
// the far shore: a comb of small spruces, and one cabin with a light on
void shore(vec3 ro,vec3 rd,inout float tt,inout vec3 tc,inout float win){
  float t=(62.-ro.z)/rd.z;if(t<0.||t>tt)return;
  vec3 p=ro+t*rd;
  float cell=floor(p.x/1.7),fx=fract(p.x/1.7)-.5;
  float hh=2.2+3.2*h1(cell*7.3)+1.5*n2(vec2(p.x*.05,3.));
  float y=p.y/hh;float tier=fract(y*6.+h1(cell));
  float w=pow(1.-y,1.1)*.42*(.45+.55*(1.-tier));
  bool tree=y>0.&&y<1.&&abs(fx)*1.7/hh*2.<w*1.7;
  float low=p.y<.6+.4*n2(vec2(p.x*.4,1.))?1.:0.;
  // the cabin
  float cx=p.x+7.;bool cab=abs(cx)<2.&&p.y>0.&&p.y<2.2+(2.-abs(cx))*.55;
  if(cab){tt=t;tc=vec3(.012,.012,.016);
    float wn=step(abs(cx+.7),.35)*step(abs(p.y-1.2),.33);win=wn;tc=mix(tc,vec3(1.,.62,.25)*2.2,wn);
    if(p.y>2.15+(2.-abs(cx))*.55-.12)tc+=vec3(.1,.12,.14);return;}
  if(tree||low>0.){tt=t;tc=vec3(.006,.01,.014)+vec3(.04,.16,.1)*.08;}
}
${SCENE('sceneR',true)}
${SCENE('scene',false)}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${F(RO[0])},${F(RO[1])},${F(RO[2])}),ta=vec3(${F(TA[0])},${F(TA[1])},${F(TA[2])});
  vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=T*TS;
  vec3 col=scene(ro,rd,t,EX);
  col=1.-exp(-col*1.6);
  col=pow(col,vec3(.92));
  col*=1.-.3*dot(uv,uv);
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;
  const WORDS = [['the snow', 'snow'], ['the dark between stars', 'orbit'], ['the sea', 'sea'], ['stillness', 'stillness'], ['the moths', 'moths'], ['the cathedral', 'cathedral'], ['the well', 'well']];
  H.place('aurora', {
    title: 'the aurora', color: '#6dffb0', wet: .85,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .6 });
      const cv = H.canvas2d(), x = cv.x, off = document.createElement('canvas'), ox = off.getContext('2d'), comb = document.createElement('canvas'); comb.height = 1;
      cv.c.style.mixBlendMode = 'screen';
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.2 ? .95 * a / 1.2 : .95 };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = nrm(sub(TA, RO)), uu = nrm(crs([0, 1, 0], ww)), vv = crs(ww, uu);
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      const st = { ex: 0, exx: 0, still: 0, spell: 0, word: null, gone: false, mad: Math.random() * 100, tone: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const ph = H.phrase();
      const pickWord = () => {
        if (ph && Math.random() < .2) return { t: ph.toLowerCase(), to: 'letters', y: .2 + Math.random() * .1 };
        const [t, to] = H.pick(WORDS); return { t, to: H.fresh([to, to, H.pick(WORDS)[1]]), y: .16 + Math.random() * .14 };
      };
      // the cabin window on the far shore, and the ice itself
      const win = () => proj([-7.7, 1.2, 62]);
      // what the hand is near: the lit window across the ice, or a word the sky has finished enough of to be read
      const what = (px, py) => { const [wx, wy] = win(); if (Math.hypot(px - wx, py - wy) < (H.touch ? 26 : 16)) return 'win';
        const w = st.word; if (w && st.spell > .55) { const fs = Math.min(innerWidth / (w.t.length * .62), 64); if (Math.abs(py - w.y * innerHeight) < fs * .7 && Math.abs(px - innerWidth / 2) < w.t.length * fs * .3) return 'word' } return null };
      let near = null, hv = 0; H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.pick) return; const t = what(e.clientX, e.clientY);
        if (t && !H.arm(t === 'word' ? st.word.t : t)) {   // first touch: it answers, and holds
          st.open = t; const me = st.openN = (st.openN || 0) + 1; H.after(9000, () => { if (st.openN === me) st.open = null });
          if (s) t === 'word' ? [0, 12, 19].forEach((n, k) => H.blip(220 * Math.pow(2, n / 12), 4, .012, 'sine', H.bus, k * .3)) : H.blip(392, 2.5, .015);
          return;
        }
        st.open = null;
        if (t) { st.pick = t; const w = st.word; if (t === 'word') { H.lose('read', `the sky spelled \u201c${w.t}\u201d`, 'aurora'); if (s) [0, 7, 12].forEach((n, k) => H.blip(440 * Math.pow(2, n / 12), 3, .015, 'sine', H.bus, k * .08)) } else H.thud(500, .3, .1);
          return H.after(800, () => go(t === 'word' ? w.to : 'kitchen')) }   // it flares before it lets you through
        const [, ly] = proj([0, 0, 18]), [, ly2] = proj([0, 0, 46]);
        if (e.clientY < ly && e.clientY > ly2 && Math.abs(e.clientX - innerWidth / 2) < innerWidth * .18 && st.still > 6) go('under');   // fall through the ice, but only if you were quiet
      });
      H.loop(dt => {
        const sp = Math.min(P.speed, 60);
        st.ex = Math.min(2.2, st.ex * Math.pow(.25, dt) + sp * dt * .09);
        st.exx += ((P.nx - .5) * innerWidth / innerHeight * 50 / foc() - st.exx) * Math.min(1, dt * 3);
        if (sp < .6 && !(P.down && sp > 2)) st.still += dt; else st.still = Math.max(0, st.still - dt * 4);
        if (st.still > 3.5 || (P.down && st.still > .5)) {
          if (!st.word) { st.word = pickWord(); st.spell = 0 }
          st.spell = Math.min(1.25, st.spell + dt * (P.down ? .6 : .11));   // hold to make it hurry
        } else if (st.word) { st.spell -= dt * (st.spell > .55 ? .2 : .9); if (st.spell <= 0) st.word = null }   // a finished word lingers long enough to be reached
        g?.draw({ EX: st.ex, EXX: st.exx, FOC: foc(), MAD: st.mad, TS: 1 + st.ex * .4 });
        // the words: made of the same light, vertical rays, a green body and a rose hem
        const W = cv.w, Hh = cv.h, d = cv.dpr; x.clearRect(0, 0, W, Hh);
        const nw = st.pick || (H.touch && !P.down ? null : what(P.x, P.y));
        if (nw !== near) { near = nw; hv = 0; stage.style.cursor = nw ? 'pointer' : ''; if (nw && s) H.blip(nw === 'win' ? 784 : 1760, 1.5, .01) }
        hv = Math.min(st.pick ? 4 : 1, hv + dt * (st.pick ? 5 : 2));
        if (near === 'word' || (st.open === 'word' && st.word)) st.spell = Math.max(st.spell, .9);   // a word you are touching does not fade
        const [wx, wy] = win(), fl = .8 + .2 * Math.sin(performance.now() / 900), wh = near === 'win' ? hv : st.open === 'win' ? 1.2 : 0, wr = (26 + 22 * wh) * d;   // someone in the cabin turns up the lamp
        const gw = x.createRadialGradient(wx * d, wy * d, 0, wx * d, wy * d, wr); gw.addColorStop(0, `rgba(255,180,90,${Math.min(1, .35 * fl + .35 * wh)})`); gw.addColorStop(1, 'rgba(255,140,60,0)');
        x.fillStyle = gw; x.fillRect(wx * d - wr, wy * d - wr, wr * 2, wr * 2);
        if (st.open === 'win') {   // a path of lamplight laid across the ice, all the way to your feet
          const pg = x.createLinearGradient(0, wy * d, 0, Hh); pg.addColorStop(0, `rgba(255,170,80,${.4 * fl})`); pg.addColorStop(1, 'rgba(255,140,60,0)');
          x.save(); x.filter = `blur(${9 * d}px)`; x.fillStyle = pg; x.beginPath(); x.moveTo(wx * d - 2 * d, wy * d + 6 * d); x.lineTo(wx * d + 2 * d, wy * d + 6 * d); x.lineTo(wx * d + 40 * d, Hh); x.lineTo(wx * d - 30 * d, Hh); x.fill(); x.restore();
        }
        if (st.word) {
          const w = st.word, fs = Math.min(innerWidth / (w.t.length * .62), 64) * d, n = w.t.length;
          off.width = W; off.height = fs * 3;
          ox.font = `italic ${fs}px Georgia`; ox.textAlign = 'center'; ox.textBaseline = 'middle';
          const shown = Math.min(n, Math.floor(st.spell * n * 1.1));
          const tw = ox.measureText(w.t).width, x0 = W / 2 - tw / 2;
          for (let k = 0; k < n; k++) {
            const a = H.clamp(st.spell * n * 1.1 - k, 0, 1); if (a <= 0) break;
            const lx = x0 + ox.measureText(w.t.slice(0, k)).width + ox.measureText(w.t[k]).width / 2;
            const gr = ox.createLinearGradient(0, fs * .6, 0, fs * 2.3); gr.addColorStop(0, `rgba(170,90,255,${a * .7})`); gr.addColorStop(.55, `rgba(170,255,210,${a})`); gr.addColorStop(1, `rgba(255,80,150,${a * .9})`);
            ox.fillStyle = gr; ox.fillText(w.t[k], lx, fs * 1.5 + Math.sin(performance.now() / 700 + k) * 2 * d);
          }
          // comb it into rays
          if (comb.width !== W) comb.width = W;
          const cx2 = comb.getContext('2d'); cx2.clearRect(0, 0, W, 1);
          for (let i = 0; i < W; i += d) { cx2.fillStyle = `rgba(0,0,0,${.3 + .7 * Math.pow(.5 + .5 * Math.sin(i * .09 / d + performance.now() / 500 + Math.sin(i * .011 / d) * 4), 2)})`; cx2.fillRect(i, 0, d, 1) }
          ox.globalCompositeOperation = 'destination-in'; ox.drawImage(comb, 0, 0, W, off.height); ox.globalCompositeOperation = 'source-over';
          const yy = w.y * Hh - fs * 1.5;
          const A0 = Math.min(1, st.spell); x.save(); x.globalCompositeOperation = 'lighter';
          x.filter = `blur(${14 * d}px)`; x.globalAlpha = A0; x.drawImage(off, 0, yy); x.filter = `blur(${5 * d}px)`; x.drawImage(off, 0, yy);
          x.filter = `blur(${2 * d}px)`; for (let k = 1; k < 7; k++) { x.globalAlpha = A0 * .3 * (1 - k / 7); x.drawImage(off, 0, yy - k * fs * .22, W, off.height) }   // light rising off the letters
          x.filter = 'none'; x.globalAlpha = A0; x.drawImage(off, 0, yy);
          if (near === 'word') { x.filter = `blur(${8 * d}px)`; x.globalAlpha = Math.min(1, .5 * hv); x.drawImage(off, 0, yy); x.filter = 'none'; x.globalAlpha = Math.min(1, .25 * hv); x.drawImage(off, 0, yy) }   // touched, it burns brighter
          x.restore();
          if (shown && st.tone < shown) { st.tone = shown; if (s) H.blip(440 * Math.pow(2, [0, 3, 5, 7, 10, 12, 15][shown % 7] / 12), 3, .012, 'sine') }
        } else st.tone = 0;
        // the bow: sound follows the light
        if (s) {
          const tn = H.ac.currentTime, k = [0, 2, 5, 7, 9, 12, 14][Math.floor(P.nx * 7) % 7];
          s.g.gain.setTargetAtTime(Math.min(.05, st.ex * .028), tn, .15);
          s.o1.frequency.setTargetAtTime(110 * Math.pow(2, k / 12), tn, .25); s.o2.frequency.setTargetAtTime(165 * Math.pow(2, k / 12) * 1.003, tn, .25);
          s.f.frequency.setTargetAtTime(500 + st.ex * 700, tn, .2);
        }
      });
    },
    sound(ac, bus) {
      H.clip('aurora_room', .5, true);
      H.noise(H.filter('lowpass', 420, .4, H.gain(.02, bus)));
      H.osc('sine', 55, H.gain(.012, bus)); H.osc('sine', 82.4, H.gain(.006, bus));
      const g = H.gain(0, bus), f = H.filter('lowpass', 600, 2.5, g);
      const o1 = H.osc('sawtooth', 110, f), o2 = H.osc('sawtooth', 165, f);
      s = { g, f, o1, o2 };
    }
  });
}
