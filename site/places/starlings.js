// The starlings: a murmuration over the reedbed at the end of the day. Thousands of small dark minds making one large one.
// It leans away from you as from a falcon; press and you are the falcon. Keep still and it remembers a word.
// Stay long enough and the light goes, and they pour down into the reeds to sleep.
{
  let s = null;
  const FRAG = `
uniform float NI,DK,SUN,FL;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
const float HZ=.3;
float ar;
// the sky at a height: dusk by default, moonlight when the real night has come, and both darkening the longer you watch
vec3 sky(vec2 q){
  float e=clamp((q.y-HZ)/(1.-HZ),0.,1.);
  vec3 d=mix(vec3(1.,.7,.47),vec3(.97,.56,.5),smoothstep(0.,.1,e));
  d=mix(d,vec3(.7,.48,.62),smoothstep(.06,.36,e));
  d=mix(d,vec3(.3,.26,.5),smoothstep(.3,.9,e));
  d=mix(d,vec3(.13,.13,.3),smoothstep(.85,1.,e)*.6);
  vec2 sp=vec2(SUN*ar*.42,HZ-.05);float g=length((q-sp)*vec2(.5,1.7));
  d+=vec3(1.,.5,.22)*exp(-g*4.)*.5+vec3(1.,.82,.55)*exp(-g*16.)*.45;
  d=mix(d,mix(vec3(.3,.22,.38),vec3(.08,.08,.2),e)+vec3(.6,.25,.15)*exp(-g*3.)*.6,DK*.8);
  vec3 n=mix(vec3(.21,.26,.4),vec3(.03,.045,.1),pow(e,.45));
  vec2 mp=vec2(-.22*ar,.8);float md=length(q-mp);
  n+=vec3(.75,.8,.9)*(exp(-md*7.)*.18+exp(-md*26.)*.3)+vec3(.95,.95,.88)*smoothstep(.034,.03,md)*(.85+.15*n2(q*90.));
  vec3 c=mix(d,n,NI);
  vec2 sg=q*vec2(110.,110.);vec2 id=floor(sg);float r=h2(id);
  c+=vec3(.85,.88,1.)*step(.982,r)*smoothstep(.2,.0,length(fract(sg)-.5-(vec2(h2(id+3.),h2(id+5.))-.5)*.5))*(.6+.4*sin(T*(1.+r*4.)+r*60.))*smoothstep(.25,.8,e)*max(NI,DK*.7);
  return c;
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;ar=R.x/R.y;vec2 q=vec2((uv.x-.5)*ar,uv.y);
  vec3 col;
  if(uv.y>=HZ){
    col=sky(q);
    // long strata of cloud, lit from under by a sun that has already gone
    float cl=fbm(vec2(q.x*1.3+T*.004,q.y*7.5)),cl2=fbm(vec2(q.x*1.3+T*.004,(q.y-.012)*7.5));
    float m=smoothstep(.5,.78,cl)*smoothstep(HZ+.015,HZ+.12,q.y)*smoothstep(.95,.45,q.y);
    vec3 cd=mix(vec3(1.,.62,.48),vec3(.42,.3,.48),smoothstep(HZ,.72,q.y));cd=mix(cd,vec3(.25,.18,.3),DK*.7);
    vec3 cn=vec3(.16,.19,.28)+vec3(.35,.38,.45)*smoothstep(0.,.08,cl-cl2);
    vec3 cc=mix(cd*(.75+1.1*smoothstep(-.02,.08,cl2-cl)),cn,NI);
    col=mix(col,cc,m*.8);
    // the far bank: a thin line of land and hedges, blued by distance
    float lt=HZ+.004+.006*fbm(vec2(q.x*4.,1.))+.012*pow(fbm(vec2(q.x*22.,4.)),2.5)*smoothstep(.4,.6,n2(vec2(q.x*3.,9.)));
    col=mix(col,mix(mix(vec3(.3,.22,.32),vec3(.16,.12,.2),DK),vec3(.05,.06,.1),NI),smoothstep(lt+.0015,lt-.0015,uv.y)*.92);
  } else {
    // the estuary: sky laid flat and broken by water, channels of wet mud running into it
    float dy=HZ-uv.y,zz=.03/(dy+.004),wx=q.x*zz;
    float rp=(n2(vec2(wx*6.+T*.15,zz*3.-T*.4))-.5)*.02*(.2+dy*6.);
    vec3 rf=sky(vec2(q.x+rp*.3,HZ+dy*1.15+rp));
    col=rf*mix(vec3(.82,.74,.8),vec3(.7,.75,.9),NI);
    vec2 sp=vec2(mix(SUN*ar*.42,-.22*ar,NI),0.);
    col+=mix(vec3(1.,.7,.45),vec3(.8,.85,1.),NI)*pow(n2(vec2(wx*14.,zz*22.-T*.7)),7.)*exp(-abs(q.x-sp.x)*(4.+zz*.2))*(1.2-DK*.6)*smoothstep(0.,.02,dy);
    float mud=smoothstep(.5,.56,fbm(vec2(wx*.9+4.,zz*.35)))*smoothstep(0.,.015,dy);
    vec3 mc=mix(vec3(.2,.13,.16),vec3(.04,.045,.07),NI)*(.8+.4*n2(vec2(wx*8.,zz*4.)));mc+=rf*.12;
    col=mix(col,mc*(1.-DK*.5),mud);
    col=mix(col,rf*.9,smoothstep(.006,0.,dy)*.5);
  }
  // the reedbed: four ranks, the far ones paler. it grows in clumps with water between; every stalk has its own height and its own lean,
  // some carry a plume that droops downwind, and the wind goes through all of it in slow waves
  if(uv.y<.25){vec3 sh=sky(vec2(q.x,HZ+.06));
  for(int l=0;l<4;l++){float fl=float(l);
    float base=.152-fl*.03+.014*(n2(vec2(q.x*2.5+fl*7.,fl))*.7+n2(vec2(q.x*9.,fl+5.))*.3),hm=.04+fl*.04;
    float clump=smoothstep(.3,.68,n2(vec2(q.x*(3.2-fl*.5)+fl*5.3,fl+2.))*.65+n2(vec2(q.x*11.+fl*2.,fl))*.35);
    float gust=sin(T*.7+q.x*2.2-fl*.6)*.5+sin(T*1.9+q.x*7.+fl*2.)*.2+(n2(vec2(q.x*1.4-T*.3,fl))-.5)*1.6;
    float lean=gust*.011+(n2(vec2(q.x*4.5+fl*9.,3.))-.5)*.034*(l==3?-1.:1.);   // the nearest rank leans across the others
    float hr=max(uv.y-base,0.)/hm,xs=q.x-lean*hr*hr*(1.+fl*.5);
    float x=xs*(170.-fl*36.)+fl*31.,id=floor(x),r=h2(vec2(id,7.+fl)),r2=h2(vec2(id,3.+fl)),fx=fract(x)-.5;
    float tip=base+hm*(.14+.86*clump)*(.35+.65*pow(r,.6));
    if(r2<.34*(1.-clump)+.04+(l==3?.3:0.))tip=base-1.;                      // gaps: where the water gets in
    float up=clamp((uv.y-base)/max(tip-base,.001),0.,1.),wd=.15*(1.-.5*up);
    float stalk=smoothstep(wd,wd*.3,abs(fx))*step(uv.y,tip);
    float pl=hm*(.2+.2*r2),ty=(tip-uv.y)/pl,sd=lean<0.?-1.:1.;
    float wp=.06+.3*sin(3.1416*clamp(ty*.85+.12,0.,1.));
    float plume=smoothstep(wp,wp*.35,abs(fx+sd*.26*ty*(1.6-ty)))*step(-.14,ty)*step(ty,1.)*step(.38,r)*step(base,tip);
    float body=smoothstep(base+.005,base-.022,uv.y+(n2(vec2(q.x*70.,fl*3.))-.5)*.012)*(.55+.45*clump)+smoothstep(base-.02,base-.05,uv.y);
    float msk=clamp(max(max(stalk,body),plume*.9),0.,1.);
    vec3 rc=mix(mix(vec3(.3,.19,.24),vec3(.05,.03,.045),fl*.33),mix(vec3(.07,.08,.125),vec3(.01,.012,.022),fl*.33),NI)*(1.-DK*.45);
    rc+=sh*plume*(.3-fl*.085)*(1.-DK*.5);
    rc*=.82+.36*n2(vec2(id*.37,uv.y*30.+fl*5.));
    col=mix(col,rc,msk);
  }}
  col+=vec3(1.,.8,.6)*FL*.25*(1.-NI);
  col=pow(col,vec3(.95,.97,1.02));
  col*=1.-.28*pow(length(uv-.5)*1.25,2.);
  col+=(h2(gl_FragCoord.xy+fract(T*3.)*91.)-.5)*.025;
  gl_FragColor=vec4(col,1.);
}`;
  const WORDS = ['well', 'sea', 'snow', 'moths', 'orbit', 'garden', 'attic', 'mirror', 'under', 'library', 'aurora', 'wheat', 'pool', 'lighthouse', 'radio', 'lost', 'fever', 'kitchen', 'hotel', 'sigil', 'cinema'];
  H.place('starlings', {
    title: 'the starlings', color: '#c9a0a8', wet: .55,
    fav() { H.favicon(f => { const g = f.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#5a4878'); g.addColorStop(1, '#f0a880'); f.fillStyle = g; f.fillRect(0, 0, 32, 32); f.fillStyle = '#1a1018'; for (let i = 0; i < 70; i++) { const a = i / 70 * 6.28, r = 5 + 4 * Math.sin(a * 3); f.fillRect(16 + Math.cos(a) * r * 1.4, 14 + Math.sin(a) * r * .7, 1, 1) } }) },
    enter() {
      s = null;
      const hr = new Date().getHours() + new Date().getMinutes() / 60;
      const NI = hr >= 21.5 || hr < 4.5 ? 1 : hr > 20.5 ? hr - 20.5 : hr < 5.5 && hr >= 4.5 ? 5.5 - hr : 0;   // the real night, if it has come
      const SUN = hr < 13 && hr >= 4.5 ? -.75 : .75;   // morning flocks rise in the east
      const bg = H.shader(FRAG, { scale: .5 });
      const cv = H.canvas2d(), x = cv.x;
      const N = H.touch ? 1600 : 3200;
      const X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), Z = new Float32Array(N), PH = new Float32Array(N), PN = new Float32Array(N);
      const TX = new Float32Array(N), TY = new Float32Array(N), SX = new Float32Array(N), SY = new Float32Array(N), SD = new Float32Array(N), ST = new Uint8Array(N);
      let W = innerWidth, Hh = innerHeight, S = Math.min(W, Hh) / 800 + .25;
      for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 160 * S; X[i] = W * .5 + Math.cos(a) * r * 1.8; Y[i] = Hh * .36 + Math.sin(a) * r * .6; VX[i] = 120 * S; VY[i] = (Math.random() - .5) * 20; Z[i] = Math.random(); PH[i] = Math.random() * 6.28 }
      // the grid: each bird only listens to the few around it, and the listening ripples outward
      const C = 26, CAP = H.touch ? 90 : 150; let gw, gh, cn, csx, csy, cvx, cvy, cpn, bn, bsx, bsy, bvx, bvy, bpn;
      const fit = () => { W = innerWidth; Hh = innerHeight; S = Math.min(W, Hh) / 800 + .25; gw = Math.ceil(W / C) + 2; gh = Math.ceil(Hh / C) + 2; const n = gw * gh, F = () => new Float32Array(n); cn = F(); csx = F(); csy = F(); cvx = F(); cvy = F(); cpn = F(); bn = F(); bsx = F(); bsy = F(); bvx = F(); bvy = F(); bpn = F() };
      fit(); H.on(window, 'resize', fit);
      const cell = (px, py) => H.clamp((py / C | 0) + 1, 0, gh - 1) * gw + H.clamp((px / C | 0) + 1, 0, gw - 1);
      let t = 0, still = 0, cool = 4, dusk = 0, settle = -1, quiet = 0, gone = false, flare = 0, falcon = 0;
      let word = null;   // {txt, to, w, age, cx, cy, tw, fs}
      let wave = null, waveT = 3;
      // a word the flock half-remembers: a place it has been, or something you once wrote
      const spell = () => {
        const ph = H.phrase(); let txt, to;
        if (ph && ph.length <= 16 && Math.random() < .35) { txt = ph.toLowerCase().replace(/[.!?]+$/, ''); to = 'letters' } else { to = H.fresh(WORDS); txt = to }
        const c = document.createElement('canvas'), cx = c.getContext('2d'); c.width = W; c.height = Hh;
        const fs = Math.min(W * 1.5 / Math.max(3, txt.length), Hh * .26, 200);
        cx.font = `bold ${fs | 0}px Georgia`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const cy0 = Hh * .38; cx.fillText(txt, W / 2, cy0);
        const tw = Math.min(W * .95, cx.measureText(txt).width), d = cx.getImageData(0, 0, W, Hh).data, pts = [];
        for (let yy = 0; yy < Hh; yy += 2) for (let xx = 0; xx < W; xx += 2) if (d[(yy * W + xx) * 4 + 3] > 120) pts.push(xx, yy);
        if (!pts.length) return;
        const np = pts.length / 2;
        for (let i = 0; i < N; i++) { const k = (Math.random() * np | 0) * 2; TX[i] = pts[k] + (Math.random() - .5) * 2; TY[i] = pts[k + 1] + (Math.random() - .5) * 2 }
        word = { txt, to, w: 0, age: 0, cx: W / 2, cy: cy0, tw, fs };
        if (s) [0, 4, 7, 11].forEach((n, k) => H.blip(196 * Math.pow(2, n / 12), 4, .012, 'sine', H.bus, k * .25));
      };
      const legible = () => word && word.w > .7 && word.age < 6.2;
      const onWord = (px, py) => legible() && Math.abs(px - word.cx) < word.tw / 2 + 20 && Math.abs(py - word.cy) < word.fs * .6;
      // one bird is going somewhere else, with the last of the light on it
      let stray = null, strayT = 14 + Math.random() * 14;
      const onStray = (px, py) => stray && !stray.go && Math.hypot(px - stray.x, py - stray.y) < 44;
      let warm = null; H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (gone) return;
        if (onWord(e.clientX, e.clientY)) { gone = true; flare = 1; word.age = 99; H.blip(392, 2.5, .04); H.blip(587, 2.5, .03, 'sine', H.bus, .08); H.thud(900, 1.2, .15); H.lose('starlings', `a word the starlings made: ${word.txt}`); return H.after(900, () => H.go(word.to)) }
        if (onStray(e.clientX, e.clientY) && !H.arm('stray')) { stray.wait = 9; H.blip(2900, .4, .03); H.blip(3500, .3, .02, 'sine', H.bus, .15); H.whisper('it waits for you', 2500); return }   // first touch: it stops in the air and circles, waiting
        if (onStray(e.clientX, e.clientY)) { gone = true; stray.go = 1; flare = .6; H.blip(2600, .5, .03); H.blip(3300, .4, .02, 'sine', H.bus, .12); return H.after(1300, () => H.go(H.fresh(['aurora', 'orbit', 'sea', 'platform', 'lighthouse', 'drive', 'eclipse', 'dusk']))) }
        falcon = 1; if (s) { H.thud(700, 1.1, .18); H.thud(1800, .7, .08) }
      });
      // what the sky is doing near you, for the sound
      let nearN = 0, agit = 0;
      H.loop((dt, now) => {
        t += dt; const d = cv.dpr;
        // the ritual: hold still and they spell
        still = P.speed < .6 && !P.down ? still + dt : 0; cool -= dt;
        if (!word && still > 6.5 && cool < 0 && settle < 0 && !gone) spell();
        if (word) { word.age += dt; word.w = word.age < 1.8 ? Math.min(1, word.w + dt * .7) : word.age < 6.2 ? Math.min(1, word.w + dt) : Math.max(0, word.w - dt * .5); if (word.age > 6.2 && word.w <= 0) { word = null; cool = 16; still = 0 } }
        dusk = Math.min(1, dusk + dt / 170 * (P.down ? 5 : 1));   // hunting hurries the dark
        if (dusk >= 1 && settle < 0 && !word) { settle = 0; const ord = [...Array(N).keys()].sort((a, b) => Y[b] - Y[a]); ord.forEach((i, k) => { SD[i] = k / N * 16 + Math.random() * 2; SX[i] = W * (.08 + Math.random() * .84); SY[i] = Hh * (1 - .15 - Math.random() * .07) }); H.whisper('they are going down', 4000) }
        if (settle >= 0) settle += dt;
        flare = Math.max(0, flare - dt * .8); falcon = P.down ? 1 : Math.max(0, falcon - dt * 2);
        // the shape of the whole: two drifting centres that pull apart and fold back into one
        const mrg = .5 + .5 * Math.sin(t * .045), A0x = W * (.5 + .28 * Math.sin(t * .11) * (W > Hh ? 1 : .6)), A0y = Hh * (.36 + .1 * Math.sin(t * .17 + 1));
        const A1x = H.clamp(A0x + (W * .32 * Math.cos(t * .07)) * (1 - mrg), W * .1, W * .9), A1y = A0y + Hh * .12 * Math.sin(t * .13) * (1 - mrg);
        const sw = Math.sin(t * .23) * .6;
        // a turn begins somewhere and rolls through them like a shiver
        waveT -= dt; if (waveT < 0 && !wave) { const k = Math.random() * N | 0; wave = { x: X[k], y: Y[k], r: 0, a: (Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .4) }; waveT = 4 + Math.random() * 6 }
        if (wave) { wave.r += dt * 520 * S; if (wave.r > Math.max(W, Hh)) wave = null }
        cn.fill(0); csx.fill(0); csy.fill(0); cvx.fill(0); cvy.fill(0); cpn.fill(0);
        for (let i = 0; i < N; i++) { if (ST[i] === 2) continue; const c = cell(X[i], Y[i]); cn[c]++; csx[c] += X[i]; csy[c] += Y[i]; cvx[c] += VX[i]; cvy[c] += VY[i]; cpn[c] += PN[i] }
        for (let gy = 1; gy < gh - 1; gy++) for (let gx = 1; gx < gw - 1; gx++) { const c = gy * gw + gx; let a = 0, b = 0, e = 0, f = 0, g = 0, h = 0; for (let oy = -gw; oy <= gw; oy += gw) for (let ox = -1; ox <= 1; ox++) { const k = c + oy + ox; a += cn[k]; b += csx[k]; e += csy[k]; f += cvx[k]; g += cvy[k]; h += cpn[k] } bn[c] = a; bsx[c] = b; bsy[c] = e; bvx[c] = f; bvy[c] = g; bpn[c] = h }
        const vt = 135 * S, fr = (P.down ? 230 : 140) * S * (H.touch && !P.down ? 0 : 1), ww = word ? word.w : 0, hz = Hh * .7;
        let nn = 0, ag = 0;
        for (let i = 0; i < N; i++) {
          if (ST[i] === 2) continue;
          let px = X[i], py = Y[i], vx = VX[i], vy = VY[i], ax = 0, ay = 0;
          const c = cell(px, py), n = bn[c];
          if (n > 1) {
            const iv = 1 / n, cx = bsx[c] * iv, cy = bsy[c] * iv;
            ax += (bvx[c] * iv - vx) * 2.6; ay += (bvy[c] * iv - vy) * 2.6;
            ax += (cx - px) * 1.4; ay += (cy - py) * 1.4;
            if (n > CAP) { const k = (n - CAP) / CAP * 6; ax += (px - cx) * k; ay += (py - cy) * k }
            const own = cn[c]; if (own > CAP / 4) { const k = (own - CAP / 4) * 6; ax += Math.cos(PH[i] * 7) * k; ay += Math.sin(PH[i] * 7) * k }   // too many in one place: each slips off its own way
            PN[i] = Math.max(PN[i] * Math.pow(.25, dt), bpn[c] * iv * .93);
          } else PN[i] *= Math.pow(.25, dt);
          const g = i & 1 ? 1 : 0, tx = g ? A1x : A0x, ty = g ? A1y : A0y, dx = tx - px, dy = ty - py, dd = Math.hypot(dx, dy) + 1;
          const G = 70 * S * (1 + dd / (140 * S));
          ax += dx / dd * G - dy / dd * G * .45 * sw; ay += dy / dd * G + dx / dd * G * .45 * sw;
          if (py > hz - 40) ay -= (py - hz + 40) * 3; if (py < 30) ay += (30 - py) * 3; if (px < 20) ax += (20 - px) * 3; if (px > W - 20) ax -= (px - W + 20) * 3;
          if (wave && Math.abs(Math.hypot(px - wave.x, py - wave.y) - wave.r) < 22 * S) { const ca = Math.cos(wave.a * dt * 6), sa = Math.sin(wave.a * dt * 6); const nx = vx * ca - vy * sa; vy = vx * sa + vy * ca; vx = nx; PN[i] = Math.max(PN[i], .7) }
          // the falcon: you
          const fx = px - P.x, fy = py - P.y, fd = Math.hypot(fx, fy) + 1, fR = fr * (1 + falcon * .6);
          if (fd < fR && !gone) { const k = (1 - fd / fR) * (600 + falcon * 1800) * S * (1 - ww); ax += fx / fd * k; ay += fy / fd * k; PN[i] = Math.max(PN[i], (1 - fd / fR) * (.5 + falcon * .5)) }
          if (fd < 170) nn++;
          if (ww > 0 && settle < 0) { const k = ww * ww; ax = ax * (1 - k) + k * ((TX[i] - px) * 7 - vx * 4.2 + Math.sin(t * 3 + PH[i]) * 30); ay = ay * (1 - k) + k * ((TY[i] - py) * 7 - vy * 4.2 + Math.cos(t * 2.6 + PH[i]) * 30) }
          if (settle > SD[i]) {   // pouring down into the reeds
            ST[i] = 1; ax = (SX[i] - px) * 2.2 - vx * 2.4; ay = (SY[i] - py) * 2.2 - vy * 2.4 + 30 * Math.sin(px * .02 + t);
            if (Math.abs(SX[i] - px) + Math.abs(SY[i] - py) < 5) { ST[i] = 2; quiet++ }
          }
          vx += ax * dt; vy += ay * dt;
          if (ww < .3 && !ST[i]) { const sp = Math.hypot(vx, vy) + .01, k = H.clamp(sp, vt * (.7 + PN[i] * .5), vt * (1.35 + PN[i] + falcon)) / sp; vx *= k; vy *= k }
          X[i] = px + vx * dt; Y[i] = py + vy * dt; VX[i] = vx; VY[i] = vy; ag += Math.abs(ax);
        }
        nearN += (nn - nearN) * Math.min(1, dt * 4); agit += (ag / N - agit) * Math.min(1, dt * 2);
        if (settle >= 0 && quiet > N * .97 && !gone) { gone = true; H.lose('starlings', 'a murmuration that went to sleep while you watched'); H.after(3500, () => H.go(H.fresh(['stillness', 'snow', 'pool', 'under', 'well', 'sea']))) }
        // the stray
        strayT -= dt; if (!stray && strayT < 0 && settle < 0) { const l = Math.random() < .5; stray = { x: l ? -20 : W + 20, y: Hh * (.12 + Math.random() * .3), vx: (l ? 1 : -1) * 48 * S, ph: Math.random() * 6, go: 0, glow: 0 } }
        if (stray) {
          const hv = onStray(P.x, P.y) && !H.touch;
          stray.wait = Math.max(0, (stray.wait || 0) - dt); const wt = stray.wait > 0 && !stray.go;
          stray.glow += ((hv || stray.go || wt ? 1 : .25) - stray.glow) * Math.min(1, dt * 3);
          if (stray.go) { stray.vx *= 1 + dt * 1.5; stray.y -= 40 * dt }
          stray.x += stray.vx * dt * (wt ? 0 : hv ? .25 : 1) + (wt ? Math.cos(t * 2.4) * 30 * dt : 0); stray.y += Math.sin(t * 1.3 + stray.ph) * 12 * dt + (wt ? Math.sin(t * 2.4) * 14 * dt : 0);
          if (stray.x < -40 || stray.x > W + 40) { if (!stray.go) { stray = null; strayT = 25 + Math.random() * 30 } }
        }
        const hot = onWord(P.x, P.y) ? 'word' : onStray(P.x, P.y) ? 'stray' : null;
        if (hot !== warm) { if (hot && s) H.blip(hot === 'word' ? 523 : 2900, hot === 'word' ? 1.6 : .3, .012); warm = hot }
        if (!H.touch) stage.style.cursor = hot ? 'pointer' : '';
        // draw: the sky, then the birds as one dark breath
        bg?.draw({ NI, DK: dusk * .85 + H.clamp(settle / 20, 0, 1) * .15, SUN, FL: flare });
        x.clearRect(0, 0, cv.w, cv.h);
        const lum = NI ? '6,7,16' : '22,14,24', far = NI ? '10,12,24' : '64,44,66', hzy = Hh * .7, rTop = Hh * .86;
        const flap = t * 19;
        for (let pass = 0; pass < 3; pass++) {
          x.beginPath();
          for (let i = 0; i < N; i++) {
            if (ST[i] === 2) continue;
            const z = Z[i]; if (pass === 0 ? z > .45 : pass === 1 ? z <= .45 : false) continue;
            let by = Y[i]; if (pass === 2) { by = 2 * hzy - by; if (by > rTop || by < hzy) continue }
            const pn = PN[i], sz = (.75 + z * 1.15) * (1 + pn * .7) * d * (S * .5 + .55), f = Math.abs(Math.sin(flap + PH[i]));
            const w = sz * (1.1 + f * 1.4), h = sz * (.5 + (1 - f) * .45 + pn * .3);
            if (sz < 1.5 * d) { x.rect(X[i] * d - w / 2, by * d - h / 2, w, h); continue }   // far off, a bird is a mark
            // near, it is two wings and a body: the tips go up past the back and down under the belly, and it banks into its turn
            const bx = X[i] * d, yy = by * d, up = Math.sin(flap + PH[i]) * (pass === 2 ? -1 : 1), hw = sz * (1.9 - Math.abs(up) * .55), k = up * sz * 1.25, b = sz * .42;
            const bank = H.clamp(VY[i] / (Math.abs(VX[i]) + 20), -.6, .6) * hw * (VX[i] < 0 ? -1 : 1) * (pass === 2 ? -1 : 1), hd = VX[i] < 0 ? -1 : 1;
            x.moveTo(bx - hw, yy - k - bank); x.lineTo(bx - hw * .45, yy - k * .62 - b - bank * .4); x.lineTo(bx, yy - b); x.lineTo(bx + hw * .45, yy - k * .62 - b + bank * .4); x.lineTo(bx + hw, yy - k + bank);
            x.lineTo(bx + hw * .4, yy - k * .3 + b * .5); x.lineTo(bx, yy + b); x.lineTo(bx - hw * .4, yy - k * .3 + b * .5); x.closePath();   // straight edges: at this size a curve is only cost
            x.rect(bx - sz * (hd > 0 ? .55 : 1.05), yy - b * .8, sz * 1.6, b * 1.6);   // head and tail, along the way it is going
          }
          x.fillStyle = pass === 1 ? `rgba(${lum},.78)` : pass === 0 ? `rgba(${far},.55)` : `rgba(${lum},.14)`; x.fill();
        }
        if (legible() && warm === 'word') { const X = word.cx * d, Y = word.cy * d, g = x.createRadialGradient(X, Y, 0, X, Y, word.tw * .6 * d); g.addColorStop(0, `rgba(255,${NI ? 230 : 205},${NI ? 240 : 160},${.12 + .04 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(255,200,160,0)'); x.save(); x.translate(X, Y); x.scale(1, word.fs / word.tw * 1.4); x.translate(-X, -Y); x.fillStyle = g; x.beginPath(); x.arc(X, Y, word.tw * .6 * d, 0, 7); x.fill(); x.restore() }   // the sky warms behind a word you could take
        if (settle >= 0) {   // the ones already down, tiny on the reed tips
          x.fillStyle = `rgba(${lum},.8)`; x.beginPath(); for (let i = 0; i < N; i++) if (ST[i] === 2) x.rect(SX[i] * d, SY[i] * d, 1.2 * d, 1.2 * d); x.fill();
        }
        if (stray) {
          const f = Math.abs(Math.sin(t * 12 + stray.ph)), sx = stray.x * d, sy = stray.y * d, sz = 2.2 * d;
          x.fillStyle = `rgba(${lum},.95)`; x.beginPath(); x.moveTo(sx - sz * 2.4, sy - f * sz * 1.6); x.lineTo(sx, sy + sz * .4); x.lineTo(sx + sz * 2.4, sy - f * sz * 1.6); x.lineTo(sx, sy - sz * .3); x.fill();
          const gr = x.createRadialGradient(sx, sy, 0, sx, sy, 22 * d * (.5 + stray.glow)); gr.addColorStop(0, `rgba(255,${NI ? 235 : 200},${NI ? 230 : 140},${.55 * stray.glow})`); gr.addColorStop(1, 'rgba(255,190,120,0)');
          x.fillStyle = gr; x.beginPath(); x.arc(sx, sy, 22 * d * (.5 + stray.glow), 0, 7); x.fill();
        }
        if (s) {
          const tm = H.ac.currentTime, dn = Math.min(1, nearN / (N * .12));
          s.rush.gain.setTargetAtTime(.02 + dn * .2 + falcon * .12, tm, .15);
          s.bp.frequency.setTargetAtTime(700 + dn * 900 + falcon * 900 + agit * .4, tm, .2);
          s.low.gain.setTargetAtTime((.02 + dn * .05) * (settle >= 0 ? 1 - quiet / N : 1), tm, .4);
          if (Math.random() < dt * (settle >= 0 ? 6 : 2.5) * (1 - quiet / N)) s.call();
        }
      });
    },
    sound(ac, bus) {
      H.clip('starlings_room', .5, true);
      const rush = H.gain(0, bus), bp = H.filter('bandpass', 900, .7, H.filter('lowpass', 4200, .5, rush)); H.noise(bp);
      const low = H.gain(.02, bus); H.noise(H.filter('lowpass', 220, .6, low));
      H.noise(H.filter('bandpass', 380, .5, H.gain(.012, bus)));   // wind in the reeds
      H.osc('sine', 110, H.gain(.006, bus)); H.osc('sine', 164.8, H.gain(.004, bus));
      // distant calls: whistles and clicks, starlings talking over each other
      const call = () => {
        const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f0 = 1800 + Math.random() * 2400, pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
        o.type = Math.random() < .3 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (Math.random() < .5 ? 1.5 : .62), t + .05 + Math.random() * .12);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.004 + Math.random() * .004, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
        if (pan) { pan.pan.value = Math.random() * 2 - 1; o.connect(g).connect(pan).connect(bus) } else o.connect(g).connect(bus);
        o.start(t); o.stop(t + .25);
      };
      s = { rush, bp, low, call };
    }
  });
}
