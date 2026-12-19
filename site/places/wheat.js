// The wheat: a field at the low end of the day, the wind coming over it in waves you can watch arrive.
// Your hand is the wind. Hold and you walk in, the stalks parting. Someone else is walking here too; you only see where.
// The scarecrow is closer every time you look back.
{
  let s = null;
  const K = .42, HZU = .5;   // the wheat-tops are K below the eye; the horizon sits halfway
  const FRAG = `
uniform float NI,SX,SY,Z0,PATH,PH,FL;
uniform vec4 PF0,PF1,PF2,PF3,PF4,PF5;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
const float HZ=${HZU.toFixed(2)},K=${K.toFixed(2)};
float ar;vec2 sp;
float pathX(float z){return .6*sin(z*.07+.5)+.25*sin(z*.21)-.3;}
// a breath of your hand, spreading as a ring through the stalks
float puff(vec4 p,vec2 w){float a=T-p.z;if(a>8.||p.w<=0.)return 0.;float f=length(w-p.xy)-a*3.;return p.w*exp(-a*.55)*sin(f*4.)*exp(-f*f*.9);}
// the wind: a slow swell, and gusts that come at you across the field in bands
float wind(vec2 w){
  float b=.5*sin(w.x*.9-w.y*.55+T*1.3+1.5*sin(w.y*.08+T*.1));
  float g=pow(.5+.5*sin((w.x*.35+w.y*.6)*.9+T*.9+1.2*sin(w.x*.21+w.y*.13)),8.)*(.6+.4*sin(w.x*.13+w.y*.07+T*.05))*1.3;
  float tip=PATH>0.?exp(-length(w-vec2(pathX(PATH),PATH))*1.4)*sin(T*17.)*.7:0.;
  return b*.5+g+tip+puff(PF0,w)+puff(PF1,w)+puff(PF2,w)+puff(PF3,w)+puff(PF4,w)+puff(PF5,w);
}
// trees along the far edge: where the copses stand, and how tall
float copse(float x){return smoothstep(.4,.56,n2(vec2(x*2.2+3.,3.)));}
float treeTop(float x){return HZ+.003+.004*n2(vec2(x*40.,1.))+copse(x)*(.014+.03*fbm(vec2(x*9.,1.))+.012*n2(vec2(x*60.,2.)));}
vec3 skyc(vec2 q){
  float e=max(q.y-HZ,0.)/(1.-HZ),d=length((q-sp)*vec2(1.,1.15));
  vec3 g=mix(vec3(1.,.74,.42),vec3(.93,.68,.5),smoothstep(0.,.16,e));
  g=mix(g,vec3(.62,.6,.66),smoothstep(.12,.55,e));g=mix(g,vec3(.36,.46,.64),smoothstep(.45,1.,e));
  g+=vec3(1.,.6,.28)*exp(-d*3.2)*.42+vec3(1.,.9,.7)*exp(-d*13.)*.5+vec3(1.,.97,.88)*smoothstep(.03,.024,d);
  vec3 n=mix(vec3(.24,.27,.4),vec3(.03,.05,.12),pow(e,.5));n+=vec3(.5,.3,.3)*exp(-e*14.)*.12;
  vec2 sg=q*vec2(120.);vec2 id=floor(sg);float r=h2(id);
  n+=vec3(.85,.9,1.)*step(.985,r)*smoothstep(.18,0.,length(fract(sg)-.5))*(.6+.4*sin(T*(1.+r*3.)+r*50.))*smoothstep(.05,.4,e);
  return mix(g,n,NI);
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;ar=R.x/R.y;vec2 q=vec2((uv.x-.5)*ar,uv.y);
  sp=vec2(SX*ar*.5,HZ+SY);
  vec3 col,hzc=skyc(vec2(q.x,HZ+.01));
  if(uv.y>=HZ){
    col=skyc(q);
    float cl=fbm(vec2(q.x*1.1+T*.006,q.y*6.)),m=smoothstep(.55,.85,cl)*smoothstep(HZ+.05,.8,q.y);
    col=mix(col,mix(mix(vec3(1.,.85,.66),col*1.08,.4),vec3(.18,.22,.32),NI),m*.5);
    // the copses, blued by the distance and burning at the edges where the sun is behind them
    float tt=treeTop(q.x);
    if(uv.y<tt){
      float dep=(tt-uv.y)/max(tt-HZ,.001);
      vec3 tc=mix(mix(vec3(.22,.2,.24),hzc,.42),mix(vec3(.06,.08,.13),hzc,.4),NI);
      tc*=.85+.3*n2(q*vec2(300.,140.));
      tc+=vec3(1.,.65,.3)*exp(-length((q-sp)*vec2(1.,1.3))*9.)*(1.-dep*.6)*(1.-NI)*.9;
      col=mix(col,tc,smoothstep(tt,tt-.002,uv.y));
    }
  } else {
    float dy=max(HZ-uv.y,.0015),z=K/dy;vec2 w=vec2(q.x*z,z+Z0);
    float wd=wind(w),lod=smoothstep(30.,2.5,z);
    vec2 tw=vec2(w.x+wd*.05,w.y);
    float st=n2(vec2(tw.x*22.,tw.y*16.)),hd=n2(vec2(tw.x*9.,tw.y*34.)),cl=fbm(vec2(w.x*.3,w.y*.15));
    float tex=mix(.5,st*.55+hd*.45,lod);
    float far=smoothstep(.2,.0,dy);
    vec3 nr=mix(vec3(.42,.25,.09),vec3(.66,.44,.17),cl);
    vec3 fc=mix(nr,vec3(1.,.76,.4),far);
    fc*=.78+.44*tex;fc*=mix(.5,1.,smoothstep(.8,3.5,z));fc*=1.-smoothstep(4.,.9,z)*.35*n2(vec2(tw.x*70.,tw.y*3.));
    fc*=.92+wd*.42*(.4+tex*1.2);fc=mix(fc,vec3(1.,.86,.6),smoothstep(.6,1.3,wd)*.22*(1.-far)*tex);                                     // a bent stalk shows its pale side: that is the wave you see
    fc+=vec3(1.,.66,.3)*exp(-abs(q.x-sp.x)*2.6)*smoothstep(.35,0.,dy)*.45*(1.+wd*.3);   // light through the heads
    // the long shadows of the copses, laid out toward you
    fc*=.86+.28*n2(vec2(q.x*170.+wd*.6,uv.y*22.))*smoothstep(.0,.04,dy)*smoothstep(.45,.1,dy);   // painted strokes, upright, like stalks
    float xh=sp.x+(q.x-sp.x)*(sp.y-HZ)/(sp.y-HZ+dy);
    float sh=copse(xh)*smoothstep(.22,.01,dy)*smoothstep(.0,.004,dy);
    fc=mix(fc,fc*vec3(.45,.42,.55),sh*.7);
    vec3 nc=vec3(.13,.16,.24)*(.65+.7*tex)*(1.+wd*.4)+vec3(.2,.2,.3)*far*.6;
    col=mix(fc,nc,NI);
    // the path: stalks pressed flat by someone you never see
    if(PATH>0.){float px=abs(w.x-pathX(w.y)),pm=smoothstep(.15,.08,px)*step(w.y,PATH)*smoothstep(.0,.3,PATH-w.y);
      vec3 tr=mix(vec3(.34,.22,.1),vec3(.09,.1,.15),NI)*(.75+.5*n2(vec2(w.x*30.,w.y*6.)));
      float edge=smoothstep(.06,.0,abs(px-.12))*step(w.y,PATH)*lod;
      col=mix(col,tr*(1.+PH*.6),pm*.85);col+=mix(vec3(.5,.35,.15),vec3(.15,.18,.25),NI)*edge*.25*(1.+PH*2.);}
    col=mix(col,hzc,smoothstep(.05,.0,dy)*.55);
  }
  col+=vec3(1.,.8,.55)*exp(-length((q-sp)*vec2(.6,1.5))*2.)*.18*(1.-NI);   // the warm haze
  col+=vec3(1.,.9,.7)*FL*.35;
  col=pow(col,vec3(1.12,1.1,1.14));
  col*=1.-.3*pow(length(uv-.5)*1.2,2.);
  col+=(h2(gl_FragCoord.xy+fract(T*3.)*91.)-.5)*.022;
  gl_FragColor=vec4(col,1.);
}`;
  // the same wind as the shader, for the near stalks (must match)
  const pathX = z => .6 * Math.sin(z * .07 + .5) + .25 * Math.sin(z * .21) - .3;
  H.place('wheat', {
    title: 'the wheat', color: '#e8c070', wet: .45,
    fav() { H.favicon(f => { const g = f.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#f6d89a'); g.addColorStop(.5, '#ffe9b0'); g.addColorStop(.52, '#c8902e'); g.addColorStop(1, '#6a4416'); f.fillStyle = g; f.fillRect(0, 0, 32, 32); f.fillStyle = '#2a1a0a'; f.fillRect(21, 9, 1, 8); f.fillRect(18, 11, 7, 1); f.beginPath(); f.arc(21.5, 8.5, 1.6, 0, 7); f.fill() }) },
    enter() {
      s = null;
      const M = H.mem, now0 = new Date(), hr = now0.getHours() + now0.getMinutes() / 60;
      const NI = hr >= 21 || hr < 5 ? 1 : hr > 20 ? hr - 20 : hr < 6 && hr >= 5 ? 6 - hr : 0;   // blue hour, then night with fireflies
      const SX = hr >= 5 && hr < 13 ? -.62 : .58, SY = hr > 9 && hr < 17 ? .12 : .065;           // the sun where it really is: east in the morning, low always
      const bg = H.shader(FRAG, { scale: .55 });
      const cv = H.canvas2d(), x = cv.x;
      let W = innerWidth, Hh = innerHeight; H.on(window, 'resize', () => { W = innerWidth; Hh = innerHeight });
      const HZp = () => Hh * (1 - HZU);
      const proj = (wx, z, h = 0) => [W / 2 + wx / z * Hh, HZp() + (K - h) * Hh / z];
      const unproj = (sx, sy) => { const dy = (sy - HZp()) / Hh; if (dy <= .004) return null; const z = K / dy; return [(sx - W / 2) / Hh * z, z] };
      let t = 0, Z0 = 0, walk = 0, flare = 0, gone = false;
      const PF = [...Array(6)].map(() => [0, 0, -99, 0]); let pfi = 0, pfT = 0;
      const puff = (p, wx, wz) => { const a = t - p[2]; if (a > 8 || p[3] <= 0) return 0; const f = Math.hypot(wx - p[0], wz - p[1]) - a * 3; return p[3] * Math.exp(-a * .55) * Math.sin(f * 4) * Math.exp(-f * f * .9) };
      let PATH = 0, pathAt = (M.seen.wheat || 0) > 1 ? 12 : 26;
      const wind = (wx, wz) => { let v = .25 * Math.sin(wx * .9 - wz * .55 + t * 1.3 + 1.5 * Math.sin(wz * .08 + t * .1)) + Math.pow(.5 + .5 * Math.sin((wx * .35 + wz * .6) * .9 + t * .9 + 1.2 * Math.sin(wx * .21 + wz * .13)), 8) * (.6 + .4 * Math.sin(wx * .13 + wz * .07 + t * .05)) * 1.3; if (PATH > 0) v += Math.exp(-Math.hypot(wx - pathX(PATH), wz - PATH) * 1.4) * Math.sin(t * 17) * .7; for (const p of PF) v += puff(p, wx, wz); return v };
      // the near stalks, drawn one by one; everything further is the shader's
      const NS = H.touch ? 220 : 380, stalks = [];
      const seed = (z0, z1, z = z0 + Math.random() * (z1 - z0)) => ({ wx: (Math.random() - .5) * innerWidth / innerHeight * z * 1.15, z, h: (Math.random() - .5) * .14, ph: Math.random() * 6, part: 0 });
      for (let i = 0; i < NS; i++) stalks.push(seed(.5, 3));
      const motes = [...Array(H.touch ? 60 : 110)].map(() => ({ x: Math.random(), y: Math.random(), v: .3 + Math.random(), ph: Math.random() * 6, r: .5 + Math.random() * 1.4 }));
      const flies = NI > .3 ? [...Array(H.touch ? 30 : 45)].map(() => ({ x: Math.random(), y: .52 + Math.random() * .44, ph: Math.random() * 6, f: .3 + Math.random() * .5 })) : [];
      // the scarecrow: it remembers how close it got last time
      const side = SX > 0 ? 1 : -1, sc = { wx: side * (H.touch ? .45 : .6), wz: Math.min(14, (M.wheatCrow ?? 12) + 2), away: 0, look: 0, lean: 0 };
      const step = () => { const nz = Math.max(Z0 + 2.4, sc.wz - 1.7); if (nz < sc.wz - .1) { sc.wz = nz; sc.lean = 1; if (s) { H.thud(260, .5, .08); H.blip(70, .9, .02, 'triangle') } } };
      H.on(document, 'visibilitychange', () => { if (!document.hidden) step() });
      H.track(() => { M.wheatCrow = Math.max(3, sc.wz - Z0); H.save() });
      // the farmhouse and the figure at the trees: places in screen terms, being so far away
      const house = () => { const hs = Hh * .05 * (1 + Math.min(Z0, 40) * .006); return { x: W * (SX > 0 ? (W < 600 ? .16 : .2) : (W < 600 ? .84 : .8)), y: HZp() + hs * .12, s: hs } };
      const fig = () => ({ x: W * (SX > 0 ? .42 : .58), y: HZp() + 1, s: Hh * .02 });
      let hot = null, warm = null, hov = { house: 0, fig: 0, path: 0 }; const open = { house: 0, fig: 0 };
      const target = (px, py) => {
        const h = house(); if (Math.abs(px - h.x) < h.s * 1.3 && py > h.y - h.s * 1.4 && py < h.y + h.s * .3) return 'house';
        const f = fig(); if (Math.hypot(px - f.x, py - f.y + f.s) < 26) return 'fig';
        if (PATH > 0) { const u = unproj(px, py); if (u && u[1] < 28 && u[1] + Z0 < PATH && Math.abs(u[0] - pathX(u[1] + Z0)) < .2 + u[1] * .01) return 'path' }
        return null;
      };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        const tg = target(e.clientX, e.clientY); if (gone) return;
        if (!tg) { H.disarm(); open.house = open.fig = 0; return }
        if (tg !== 'path' && !H.arm(tg)) {   // the first time, they only answer: a light goes on in the house, or the one at the trees lifts its hand
          open.house = open.fig = 0; open[tg] = 9;
          if (tg === 'house') { H.thud(1800, .05, .04); H.blip(392, 2.5, .015) } else { H.blip(41, 3, .05, 'triangle'); H.whisper('it saw you', 2500) }
          return;
        }
        gone = tg; flare = 1; hov[tg] = 2;
        if (tg === 'house') { H.blip(523, 2, .03); H.blip(659, 2, .02, 'sine', H.bus, .15); H.after(1100, () => H.go(H.fresh(['kitchen', 'attic', 'dollhouse', 'dusk']))) }
        if (tg === 'fig') { H.blip(55, 3, .06, 'triangle'); H.lose('wheat', 'someone standing at the edge of the trees'); H.after(1400, () => H.go(H.fresh(['nowhere/treeline', 'under', 'lost', 'stairwell', 'well']))) }
        if (tg === 'path') { H.thud(2600, .2, .1); H.after(250, () => H.thud(2400, .2, .08)); H.lose('wheat', 'a path through the wheat you did not make'); H.after(1200, () => H.go(H.fresh(['fort', 'garden', 'drive', 'lost', 'human', 'lighthouse', 'eclipse']))) }
      });
      let lastStep = 0;
      H.loop((dt, now) => {
        t += dt; const d = cv.dpr, hz = HZp();
        // your hand is the wind
        pfT -= dt; if (P.speed > 3 && pfT < 0) { pfT = .09; const u = unproj(P.x, Math.max(P.y, hz + Hh * .012)); if (u) { PF[pfi] = [u[0], u[1] + Z0, t, Math.min(1.2, P.speed / 25)]; pfi = (pfi + 1) % 6 } }
        hot = gone ? null : target(P.x, P.y);
        walk += ((P.down && !hot && !gone ? 1 : 0) - walk) * Math.min(1, dt * 1.6);
        Z0 += walk * 1.1 * dt;
        if (t + Z0 * 4 > pathAt && !PATH) { PATH = Z0 + .5; if (s) H.whisper('someone is walking', 3500) }
        if (PATH) PATH += dt * (PATH - Z0 < 6 ? 1.2 : 2.2);
        // looking away, and back
        const [csx] = proj(sc.wx, Math.max(.5, sc.wz - Z0)), onIt = (P.x < W / 2) === (csx < W / 2);
        if (!onIt) sc.away += dt; else { if (sc.away > 2.5) step(); sc.away = 0 }
        if (walk > .5 && t - lastStep > 6) { lastStep = t; step() }
        sc.wz = Math.max(sc.wz, Z0 + 2.4); sc.lean = Math.max(0, sc.lean - dt * 1.5);
        for (const k in open) open[k] = Math.max(0, open[k] - dt);
        for (const k in hov) hov[k] += ((gone === k ? 2 : hot === k || open[k] > 0 ? 1 : 0) - hov[k]) * Math.min(1, dt * 4);
        if (hot !== warm) { if (hot && s) H.blip(hot === 'fig' ? 82 : hot === 'house' ? 784 : 1175, 1.4, hot === 'fig' ? .03 : .012, hot === 'fig' ? 'triangle' : 'sine'); warm = hot }
        if (!H.touch) stage.style.cursor = hot ? 'pointer' : '';
        flare = Math.max(0, flare - dt * .7);
        const pf = {}; PF.forEach((p, i) => { pf['PF' + i] = [p[0], p[1], p[2], p[3]] });
        bg?.draw({ NI, SX, SY, Z0, PATH, PH: hov.path, FL: flare, ...pf });
        x.clearRect(0, 0, cv.w, cv.h);
        const sunX = W / 2 + SX * W * .5, ink = NI ? [14, 18, 30] : [58, 40, 30], inkS = `rgb(${ink})`;
        // the farmhouse: a window lit, as if someone is still up
        { const h = house(), hs = h.s, X = h.x * d, Y = h.y * d, u = hs * d, hz2 = hz * d;
          const wl = (NI ? .95 : .7) + hov.house * .5 + .06 * Math.sin(t * 2.3) * Math.sin(t * 5.1);
          const gr = x.createRadialGradient(X - u * .3, Y - u * .38, 0, X - u * .3, Y - u * .38, u * (1.2 + hov.house * .8)); gr.addColorStop(0, `rgba(255,170,80,${.3 * wl})`); gr.addColorStop(.45, `rgba(255,170,80,${.09 * wl})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = gr; const gR = u * (1.2 + hov.house * .8); x.beginPath(); x.arc(X - u * .3, Y - u * .38, gR, 0, 7); x.fill();   // the whole round glow, never cut square
          x.fillStyle = NI ? 'rgb(16,19,30)' : 'rgb(92,66,66)';
          x.beginPath(); x.moveTo(X - u * .9, Y); x.lineTo(X - u * .9, Y - u * .55); x.lineTo(X - u * .25, Y - u); x.lineTo(X + u * .4, Y - u * .55); x.lineTo(X + u * .4, Y); x.fill();
          x.fillRect(X - u * .6, Y - u * 1.05, u * .1, u * .3);
          x.beginPath(); x.moveTo(X + u * .4, Y); x.lineTo(X + u * .4, Y - u * .38); x.lineTo(X + u * 1.25, Y - u * .38); x.lineTo(X + u * 1.25, Y); x.fill();   // the low barn
          x.beginPath(); x.moveTo(X + u * 1.4, Y); x.lineTo(X + u * 1.4, Y - u * .85); x.arc(X + u * 1.55, Y - u * .85, u * .15, Math.PI, 0); x.lineTo(X + u * 1.7, Y); x.fill();   // the silo
          x.fillStyle = `rgba(255,${150 + hov.house * 60 | 0},${50 + hov.house * 80 | 0},${Math.min(1, wl + .2)})`; x.fillRect(X - u * .45, Y - u * .5, u * .2, u * .2); x.fillStyle = open.house > 0 ? `rgba(255,${200 + Math.random() * 20 | 0},140,${Math.min(1, (9 - open.house) * 3)})` : `rgba(160,110,80,${.3 + hov.house * .5})`; x.fillRect(X - u * .05, Y - u * .5, u * .2, u * .2);
          if (open.house > 0) { const k = (t * .33) % 1; x.save(); x.beginPath(); x.rect(X - u * .45, Y - u * .5, u * .6, u * .2); x.clip(); x.fillStyle = 'rgba(30,14,10,.9)'; const sx = X - u * (.55 - k * .8); x.fillRect(sx - u * .035, Y - u * .42, u * .07, u * .14); x.beginPath(); x.arc(sx, Y - u * .45, u * .03, 0, 7); x.fill(); x.restore() }   // someone crosses the lit room, and crosses back
        }
        // something at the edge of the trees. it was there before you came.
        { const f = fig(), X = f.x * d, Y = f.y * d, u = f.s * d, a = .55 + hov.fig * .4;
          x.fillStyle = NI ? `rgba(4,6,12,${a})` : `rgba(40,26,30,${a * .8})`;
          x.beginPath(); x.arc(X, Y - u * 1.85, u * .16, 0, 7); x.moveTo(X - u * .2, Y); x.lineTo(X - u * .22, Y - u * 1.5); x.quadraticCurveTo(X, Y - u * 1.75, X + u * .22, Y - u * 1.5); x.lineTo(X + u * .2, Y); x.fill();
          if (open.fig > 0) { const a = Math.min(1, (9 - open.fig) / 1.5); x.strokeStyle = x.fillStyle; x.lineWidth = Math.max(1, u * .09); x.lineCap = 'round'; x.beginPath(); x.moveTo(X + u * .18, Y - u * 1.42); x.lineTo(X + u * (.25 + .1 * a), Y - u * (.9 + 1.25 * a)); x.stroke() }   // one arm, lifted, very slowly
          if (hov.fig > .05) { x.fillStyle = `rgba(255,240,220,${hov.fig * .6})`; x.fillRect(X - u * .08, Y - u * 1.9, u * .04, u * .035); x.fillRect(X + u * .04, Y - u * 1.9, u * .04, u * .035) }   // it was facing you
        }
        // the power line, walking off to the house
        x.lineCap = 'round';
        const poles = []; for (let k = 9; k >= 0; k--) { const z = k * 7 + 2.6 - (Z0 % 7); if (z > .6) poles.push(z) }
        const pw = (z) => { const [px, py] = proj(SX > 0 ? 1.7 : -1.7, z, 2.3); return [px, py] };
        for (let i = 0; i < poles.length; i++) {
          const z = poles[i], [bx, by] = proj(SX > 0 ? 1.7 : -1.7, z), [tx, ty] = pw(z), u = Hh / z * d;
          x.strokeStyle = NI ? 'rgba(10,12,20,.95)' : `rgba(${ink},.95)`; x.lineWidth = Math.max(1, .06 * u);
          x.beginPath(); x.moveTo(bx * d, (by + .03 * Hh / z) * d); x.lineTo(tx * d, ty * d); x.moveTo((tx - .45 * Hh / z) * d, (ty + .12 * Hh / z) * d); x.lineTo((tx + .45 * Hh / z) * d, (ty + .12 * Hh / z) * d); x.stroke();
          if (i) { const z2 = poles[i - 1], [tx2, ty2] = pw(z2); x.lineWidth = Math.max(.6, .012 * u); x.strokeStyle = NI ? 'rgba(10,12,20,.7)' : `rgba(${ink},.55)`;
            for (const o of [-.4, 0, .4]) { const a = tx + o * Hh / z, b = ty + .12 * Hh / z, c2 = tx2 + o * Hh / z2, e2 = ty2 + .12 * Hh / z2; x.beginPath(); x.moveTo(a * d, b * d); x.quadraticCurveTo((a + c2) / 2 * d, ((b + e2) / 2 + .35 * Hh / ((z + z2) / 2)) * d, c2 * d, e2 * d); x.stroke() } }
        }
        // the scarecrow and its long shadow, laid toward you
        { const z = Math.max(.6, sc.wz - Z0), [bx, by] = proj(sc.wx, z), u = Hh / z * d, X = bx * d, Y = by * d;
          const L = Math.min(9, (z - .6) * .7), dirx = -SX * .1;
          const sh = [[sc.wx - .14, z], [sc.wx + .14, z], [sc.wx + dirx * L + .5, z - L], [sc.wx + dirx * L - .5, z - L]].map(([a, b]) => proj(a, b));
          const shg = x.createLinearGradient(0, Y, 0, sh[2][1] * d); shg.addColorStop(0, NI ? 'rgba(0,4,16,.12)' : 'rgba(70,32,12,.5)'); shg.addColorStop(1, 'rgba(70,32,12,0)');
          x.fillStyle = shg; x.beginPath(); sh.forEach(([a, b], i) => i ? x.lineTo(a * d, b * d) : x.moveTo(a * d, b * d)); x.fill();
          const lean = sc.lean * .08 + Math.sin(t * .7) * .01, look = H.clamp((P.x * d - X) / (u * 2), -1, 1) * (z < 5 ? .5 : 0);
          x.save(); x.translate(X, Y); x.rotate(lean); x.fillStyle = NI ? 'rgb(8,10,18)' : `rgb(${ink.map(v => v * .7 | 0)})`;
          x.fillRect(-u * .022, -u * 1.15, u * .044, u * 1.4);                                        // the post
          const rag = (pts) => { x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(a * u, b * u) : x.moveTo(a * u, b * u)); x.fill() };
          rag([[-.52, -.86], [-.2, -.95], [.2, -.95], [.53, -.88], [.54, -.84], [.47, -.8], [.5, -.72], [.43, -.76], [.4, -.7], [.36, -.8], [.24, -.82], [.26, -.5], [.2, -.36], [.16, -.44], [.11, -.3], [.06, -.4], [-.02, -.33], [-.08, -.42], [-.14, -.31], [-.19, -.45], [-.25, -.5], [-.23, -.82], [-.36, -.8], [-.4, -.69], [-.44, -.77], [-.5, -.7], [-.48, -.8], [-.55, -.82]]);   // the coat, arms out, rags at the wrists
          x.beginPath(); x.ellipse(look * u * .03, -u * 1.05, u * .1, u * .12, look * .25 + .12, 0, 7); x.fill();      // the sack head, tilted
          rag([[-.24 + look * .03, -1.13], [-.1, -1.17], [-.08, -1.3], [.02, -1.34], [.1, -1.28], [.11, -1.17], [.25 + look * .03, -1.12], [.2, -1.1], [-.2, -1.1]]);   // the hat, gone soft
          if (!NI) { x.strokeStyle = 'rgba(255,196,110,.6)'; x.lineWidth = Math.max(.7, u * .007); x.beginPath(); x.moveTo(-u * .52, -u * .86); x.lineTo(-u * .2, -u * .95); x.lineTo(u * .2, -u * .95); x.lineTo(u * .53, -u * .88); x.moveTo(-u * .08, -u * 1.3); x.lineTo(u * .02, -u * 1.34); x.lineTo(u * .1, -u * 1.28); x.stroke() }   // the sun along its shoulders
          x.restore();
        }
        // the near stalks: bowed by the wind, parted by you
        stalks.sort((a, b) => b.z - a.z);
        for (const st of stalks) {
          st.z -= walk * 1.1 * dt;
          if (st.z < .45) Object.assign(st, seed(2.6, 3));
          const want = walk > .1 && Math.abs(st.wx) < .55 && st.z < 1.3 ? Math.sign(st.wx || 1) * (.55 - Math.abs(st.wx)) * walk * (1.3 - st.z) * 1.6 : 0;
          st.part += (want - st.part) * Math.min(1, dt * 3);
          if (PATH > st.z + Z0) { const px = pathX(st.z + Z0), o = st.wx - px; if (Math.abs(o) < .17) st.wx = px + Math.sign(o || 1) * (.17 + Math.random() * .05) }   // nothing grows where it walked
          const wv = wind(st.wx, st.z + Z0), lean = wv * .06 + Math.sin(t * 2.2 + st.ph) * .008 + st.part;
          const [hx, hy] = proj(st.wx + lean, st.z, st.h), [bx, by] = proj(st.wx, st.z, -1), u = Hh / st.z * d;
          const fg = st.z < .8 ? .6 : st.z > 2 ? 1 - (st.z - 2) * .5 : 1, li = NI ? 0 : Math.max(0, 1 - Math.abs(hx - sunX) / (W * .6));
          x.strokeStyle = NI ? `rgba(16,20,32,${fg})` : `rgba(${84 + li * 70 | 0},${56 + li * 40 | 0},${24 + li * 10 | 0},${fg})`; x.lineWidth = Math.max(.7, u * .0035);
          x.beginPath(); x.moveTo(bx * d, by * d); x.quadraticCurveTo(bx * d, (hy + (by - hy) * .4) * d, hx * d, (hy + 6 * Hh / st.z * .002) * d); x.stroke();
          const ang = Math.atan2((hx - bx), (by - hy)) * 2.2, X = hx * d, Y = hy * d;
          x.save(); x.translate(X, Y); x.rotate(ang);
          // an ear: grains stacked in pairs, dark against the light, its whiskers lit through
          x.fillStyle = NI ? `rgba(26,32,48,${fg})` : `rgba(${92 + li * 80 | 0},${58 + li * 50 | 0},${24 + li * 16 | 0},${fg})`; x.beginPath();
          for (let k = 0; k < 6; k++) { const yy = -u * (.008 + k * .0085), r = u * (.0048 - k * .0003); x.ellipse(-r * .8, yy, r, r * 1.7, -.35, 0, 7); x.ellipse(r * .8, yy - u * .004, r, r * 1.7, .35, 0, 7) }
          x.fill();
          x.strokeStyle = NI ? `rgba(70,82,110,${fg * .22})` : `rgba(255,${200 + li * 40 | 0},${130 + li * 60 | 0},${(.12 + li * .55) * fg})`; x.lineWidth = Math.max(.5, u * .0012); x.beginPath();
          for (let k = 0; k < 6; k++) { const yy = -u * (.01 + k * .0085), sp = .5 + k * .1; x.moveTo(-u * .004, yy); x.lineTo(-u * .02 * sp, yy - u * .05); x.moveTo(u * .004, yy); x.lineTo(u * .02 * sp, yy - u * .05) }
          x.stroke();
          x.restore();
        }
        // dust and seed in the light; at night, the fireflies come up out of it
        x.globalCompositeOperation = 'lighter';
        for (const m of motes) {
          m.x += (.004 + Math.sin(t * .3 + m.ph) * .004 + walk * .0) * dt; m.y -= (.004 * m.v + Math.cos(t * .5 + m.ph) * .003) * dt;
          if (m.x > 1.02) m.x = -.02; if (m.y < -.02) m.y = 1.02;
          const mx = m.x * W, my = m.y * Hh, sl = Math.exp(-Math.abs(mx - sunX) / (W * .3)), a = (NI ? .05 : .12 + .5 * sl) * (.5 + .5 * Math.sin(t * 2 + m.ph * 3));
          x.fillStyle = NI ? `rgba(160,170,210,${a})` : `rgba(255,220,150,${a})`; x.beginPath(); x.arc(mx * d, my * d, m.r * d, 0, 7); x.fill();
        }
        for (const f of flies) {
          f.x += Math.sin(t * f.f + f.ph) * .01 * dt; f.y += Math.cos(t * f.f * 1.3 + f.ph * 2) * .008 * dt;
          const b = Math.pow(Math.max(0, Math.sin(t * (.6 + f.f) + f.ph * 7)), 6) * NI, X = f.x * W * d, Y = f.y * Hh * d;
          if (b < .02) continue; const g = x.createRadialGradient(X, Y, 0, X, Y, 16 * d); g.addColorStop(0, `rgba(235,255,150,${b})`); g.addColorStop(.1, `rgba(190,240,90,${b * .5})`); g.addColorStop(1, 'rgba(120,200,40,0)');
          x.fillStyle = g; x.fillRect(X - 16 * d, Y - 16 * d, 32 * d, 32 * d);
        }
        x.globalCompositeOperation = 'source-over';
        if (s) {
          const tm = H.ac.currentTime, wc = H.clamp(wind(0, Z0 + 3) * .5 + .4, 0, 1.5);
          s.wind.gain.setTargetAtTime(.03 + wc * .05 + Math.min(1, P.speed / 30) * .05, tm, .3);
          s.bp.frequency.setTargetAtTime(500 + wc * 500, tm, .4);
          s.rustle.gain.setTargetAtTime(walk * .08 + Math.min(1, P.speed / 40) * .03, tm, .1);
          s.bugs.gain.setTargetAtTime(NI ? 0 : .006 + .004 * Math.sin(t * .2), tm, .5);
          if (NI && Math.random() < dt * .7) for (let k = 0; k < 3; k++) H.blip(4100, .04, .004, 'sine', H.bus, k * .06);
          if (PATH) { const dz = PATH - Z0; if (Math.random() < dt * 1.8 && dz < 30) H.thud(1800 + Math.random() * 1500, .12, .06 / Math.max(1, dz * .5)) }   // its footsteps, going away
          if (walk > .3 && Math.random() < dt * 2.2 * walk) H.thud(2200 + Math.random() * 1500, .15, .03);
        }
      });
    },
    sound(ac, bus) {
      H.clip('wheat_room', .5, true);
      const wind = H.gain(.04, bus), bp = H.filter('bandpass', 700, .5, wind); H.noise(H.filter('lowpass', 2000, .5, bp));
      const rustle = H.gain(0, bus); H.noise(H.filter('highpass', 2500, .7, rustle));
      const bugs = H.gain(0, bus), am = H.gain(0, bugs.gain); H.osc('sine', 5200, bugs); H.osc('sine', 38, am); am.gain.value = .006;   // cicadas, far off in the heat
      H.osc('sine', 60, H.gain(.006, bus)); H.osc('sine', 120, H.gain(.003, bus));   // the line hums
      H.osc('sine', 130.8, H.gain(.008, bus)); H.osc('sine', 196, H.gain(.005, bus));
      s = { wind, bp, rustle, bugs };
    }
  });
}
