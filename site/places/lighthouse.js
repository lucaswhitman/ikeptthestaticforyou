// The lighthouse: you are on the rocks below it, at night. The great beam turns over a black sea in mist.
// Things are only there while the light is on them, and they do not keep still in the dark.
// Each sweep, someone standing on the water is a little closer. Drag to push the light round; hold to hurry it.
{
  let s = null;
  const LMP = [0, 34, 0], RO = [-70, 14, -65], SHORE = 900, W = .1, TB = Math.atan2(-RO[0], -RO[2]), BC = Math.atan2(RO[0], RO[2]);
  const FRAG = `
uniform float B,FOG,MOON,PITCH,YAW,FF,FAR,FLASH;uniform vec2 HV,LS;uniform vec3 RO;
#define LMP vec3(${LMP.map(v => v.toFixed(1))})
#define SHORE ${SHORE.toFixed(1)}
#define MD normalize(vec3(.3,.24,1.))
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
float ang(vec3 v){return mod(atan(v.x,v.z)-B+3.14159,6.28318)-3.14159;}
// the wide fan that falls on the water and the things on it
float beam(vec3 q){vec3 v=q-LMP;float hd=length(v.xz),d=ang(v),w=${W.toFixed(2)}+1.3/max(hd,.6);return exp(-d*d/(w*w))*exp(-pow((atan(v.y,hd)+.03)/.32,2.));}
float hill(float az){return smoothstep(.0,.1,az)*smoothstep(.55,.42,az)*(20.+16.*n2(vec2(az*24.,0.))+9.*n2(vec2(az*7.,3.)));}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.04,.058,.075),vec3(.006,.01,.022),pow(y,.4));
  float mm=max(dot(d,MD),0.);vec2 cp=d.xz/(d.y+.08)*1.1;float cl=fbm(cp*.8+vec2(T*.006,0.));
  c+=vec3(.045,.06,.08)*smoothstep(.3,.85,cl)*(.35+MOON*pow(mm,5.)*3.)*smoothstep(0.,.12,y)+vec3(.16,.17,.18)*MOON*pow(mm,8.)*smoothstep(.55,.72,cl)*smoothstep(.85,.62,cl);
  c+=vec3(.14,.15,.17)*pow(mm,30.)*MOON*(1.-smoothstep(.45,.8,cl)*.6);
  c+=vec3(.95,.93,.85)*smoothstep(.99955,.9997,mm)*MOON*(1.-smoothstep(.5,.8,cl)*.9);
  vec2 sp=d.xy/max(d.z,.2)*170.;c+=step(.996,h2(floor(sp)))*(1.-smoothstep(.25,.6,cl))*.45*smoothstep(.04,.3,y);
  return c;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 rd=normalize(vec3(uv,FF));
  float cp=cos(PITCH),sp=sin(PITCH);rd=vec3(rd.x,rd.y*cp+rd.z*sp,-rd.y*sp+rd.z*cp);
  float cy=cos(YAW),sy=sin(YAW);rd=vec3(rd.x*cy+rd.z*sy,rd.y,-rd.x*sy+rd.z*cy);
  vec3 ro=RO,col;float t=4000.;
  float az=atan(rd.x,rd.z),hh=hill(az),top=(hh-ro.y)/SHORE,base=-ro.y/SHORE;
  float hov=smoothstep(.22,0.,length(uv-HV));
  vec3 mist=vec3(.03,.044,.058)*(1.+.6*exp(-abs(rd.y)*25.))+vec3(.05,.055,.06)*MOON*pow(max(dot(rd,MD),0.),5.);
  if(hh>1.&&rd.y<top&&rd.y>base){t=SHORE/max(length(rd.xz),.1);vec3 p=ro+rd*t;
    col=vec3(.006,.008,.011)+vec3(.012,.015,.02)*n2(vec2(az*300.,rd.y*2000.))+vec3(.6,.58,.5)*beam(p+vec3(0,15.,0))*.1;
  }else if(rd.y<0.){
    t=-ro.y/rd.y;vec3 p=ro+rd*t;float fd=exp(-t*.006);
    vec2 g=vec2(0.);
    for(int i=0;i<6;i++){float fi=float(i),f=.07*pow(1.55,fi),a=.5/pow(1.7,fi);vec2 dr=vec2(sin(fi*1.9+.4),cos(fi*1.9+.4));g+=dr*f*a*cos(dot(dr,p.xz)*f+T*sqrt(f*9.8)*.8+fi);}
    g+=(vec2(n2(p.xz*.9+T*.3),n2(p.xz*.9-T*.3+4.))-.5)*.3*exp(-t*.02);
    vec3 n=normalize(vec3(-g.x*fd,1.,-g.y*fd));
    vec3 rf=reflect(rd,n);rf.y=abs(rf.y);
    float fr=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);
    col=vec3(.002,.005,.009)+sky(rf)*fr;
    col+=vec3(.75,.78,.8)*MOON*pow(max(dot(rf,MD),0.),700.)*(1.+.5*fd)*smoothstep(.2,.7,n2(p.xz*.04+T*.05));
    float bl=beam(p);vec3 l=normalize(LMP-p),hv=normalize(l-rd);
    col+=vec3(1.,.93,.78)*bl*(.06*max(dot(n,l),0.)+pow(max(dot(n,hv),0.),90.)*(3.+12.*fd)+.02)*(1.+hov*1.8);
  }else col=sky(rd);
  // the beam itself in the mist; it blazes when it swings across you
  vec3 bd=normalize(vec3(sin(B),.012,cos(B)));float cs=-dot(rd,bd),g=.55,ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5);
  // where the view ray passes closest to the beam's axis: the light it gathers there, through mist
  vec3 w0=ro-LMP;float bb=dot(rd,bd),dd=dot(rd,w0),ee=dot(bd,w0),den=max(1.-bb*bb,1e-4),tc=(bb*ee-dd)/den,sc=(ee-bb*dd)/den;
  float tcc=clamp(tc,0.,t);vec3 pc=ro+rd*tcc-LMP;sc=dot(pc,bd);float dist=length(pc-sc*bd),rr=.026*max(sc,0.)+1.2,pl=min(rr*1.77/sqrt(den),rr*14.);
  float part=clamp(.5+(t-tc)/pl,0.,1.);   // where the water cuts the ray short, only the near part of the beam reaches you
  float acc=exp(-dist*dist/(rr*rr))*pl*part*smoothstep(0.,6.,sc)*exp(-sc*.0012)*(.45+.55*fbm(uv*vec2(2.5,4.)+vec2(T*.04,T*.01)));
  acc+=exp(-dist*dist/(rr*rr*9.))*rr*.6*part*smoothstep(0.,6.,sc)*exp(-sc*.0018)*.35;
  col=mix(col,mist,1.-exp(-t*.0011*FOG));
  col+=vec3(1.,.93,.78)*acc*(ph+.25)*.03*FOG*(1.-hov*.3);
  float a=max(dot(rd,normalize(LMP-ro)),0.);vec2 ld=uv-LS;
  col+=vec3(1.,.9,.72)*(pow(a,9000.)*3.+pow(a,600.)*.4+pow(a,60.)*.08)*(.6+FLASH*5.);
  col+=vec3(1.,.92,.78)*FLASH*(exp(-abs(ld.y)*260.)*exp(-abs(ld.x)*3.)*.7+.05);
  // far out, another light, very faint, when the horn answers
  vec2 fl=vec2(az-.95,rd.y+.002);col+=vec3(1.,.8,.6)*FAR*(exp(-dot(fl,fl)*2e6)*1.5+exp(-dot(fl,fl)*5e4)*.12);
  col=col/(1.+col*.65);col=pow(col,vec3(.95,.9,.86))*vec3(.95,1.,1.06);
  col*=1.-.38*dot(uv,uv);
  col+=(h2(fract(uv*6.7)*97.+fract(T*3.1))-.5)*.016;
  gl_FragColor=vec4(col,1.);
}`;
  const FOAM = ['come back', 'i can see you', 'closer', 'we are still out here', 'keep the light on', 'nobody', 'wait for me', 'home'];
  const DEST = { boat: () => H.fresh(['sea', 'drive', 'trench', 'eclipse']), house: () => 'kitchen', figure: () => 'mirror', foam: () => 'letters' };
  const FT = [-28, -30];   // where the figure is walking to: the water at the foot of the rocks
  // the real moon, roughly: its phase decides how much it lights the clouds
  const moon = () => { const ph = ((Date.now() - 947182440000) / 864e5 % 29.53) / 29.53; return .3 + .7 * (1 - Math.cos(ph * 6.2832)) / 2 };
  const wrap = a => ((a % 6.2832) + 9.4248) % 6.2832 - 3.1416;
  H.place('lighthouse', {
    title: 'the lighthouse', color: '#f0f4ff', wet: .9, out: 1300,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .5 }), cv = H.canvas2d(), x = cv.x, M = H.mem, R = Math.random, hr = new Date().getHours();
      const st = { B: BC + 2.2, om: 6.2832 / 30, gone: false, far: 0, held: 0, horn: 12 + R() * 10, yaw: 0, flash: 0 };
      const fog = hr >= 3 && hr < 8 ? 1.5 : 1;   // the hours before dawn are the thickest
      // things on the water, placed by where they sit from where you stand
      const at = (cb, cd) => [RO[0] + Math.sin(cb) * cd, RO[2] + Math.cos(cb) * cd];
      const ob = (k, cb, cd, o = {}) => { const [wx, wz] = at(cb, cd); return { k, wx, wz, vis: 0, seen: false, hov: 0, fl: 0, ans: 0, ...o } };
      const rockShape = () => { const k = R() * 9; return [...Array(25)].map((_, i) => [i / 24 - .5, i === 0 || i === 24 ? 0 : Math.max(.1, Math.pow(Math.sin(i / 24 * Math.PI), .7) * (.75 + .25 * Math.sin(i * .45 + k) * Math.sin(i * .21 + k * 2)) + Math.sin(i * 2.3 + k) * Math.sin(i * .9) * .08)]) };
      const fig = M.lhFig && M.lhFig.length === 2 ? { wx: M.lhFig[0], wz: M.lhFig[1] } : null;
      const obs = [ob('rock', .32, 120, { sh: rockShape(), w: 14, h: 5 }), ob('rock', .62, 190, { sh: rockShape(), w: 11, h: 4 }), ob('rock', .2, 330, { sh: rockShape(), w: 24, h: 8 }),
        ob('buoy', .5, 240), ob('boat', .25 + R() * .4, 260 + R() * 160, { dir: R() < .5 ? 1 : -1, lamp: R() < .5 }), ob('house', .3, SHORE - 10, { win: 1, y: 20 }),
        Object.assign(ob('figure', .4 + R() * .3, 480), fig || {}), ob('foam', .3 + R() * .35, 115 + R() * 50, { text: H.phrase() || H.pick(FOAM) })];
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      // what the dark does to each thing while the light is turned away
      const change = o => {
        if (o.k === 'boat') { [o.wx, o.wz] = at(.2 + R() * .55, 200 + R() * 260); o.lamp = R() < .5; o.dir = R() < .5 ? 1 : -1; o.gone = R() < .15 }
        if (o.k === 'figure') {
          if (Math.hypot(o.wx - FT[0], o.wz - FT[1]) < 12) { [o.wx, o.wz] = at(.25 + R() * .45, 520 + R() * 120); H.whisper('someone is on the stairs', 4000) }
          else { const k = .2 + R() * .06; o.wx += (FT[0] - o.wx) * k + (R() - .5) * 6; o.wz += (FT[1] - o.wz) * k }
          M.lhFig = [o.wx, o.wz]; H.save();
        }
        if (o.k === 'foam') { o.text = R() < .4 && H.phrase() || H.pick(FOAM); [o.wx, o.wz] = at(.25 + R() * .45, 105 + R() * 70) }
        if (o.k === 'house') o.win = H.pick([0, 1, 1, 2]);   // 2: someone in the window
        if (o.k === 'rock') o.gone = R() < .08;
      };
      // the camera, matched to the shader so things sit exactly where the light finds them
      const cam = () => { const a = innerWidth / innerHeight, ff = 1.3 * Math.min(1, a / 1.25), hf = Math.atan(.5 * a / ff); return { ff, pitch: .1, yaw: TB - hf * .5 + st.yaw } };
      const proj = (wx, wy, wz) => {
        const c = cam(), v = [wx - RO[0], wy - RO[1], wz - RO[2]], cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
        const x0 = v[0] * cy - v[2] * sy, z1 = v[0] * sy + v[2] * cy, y0 = v[1] * cp - z1 * sp, z0 = v[1] * sp + z1 * cp;
        if (z0 < 1) return null; const k = c.ff * innerHeight / z0;
        return { x: innerWidth / 2 + x0 * k, y: innerHeight / 2 - y0 * k, s: k, z: z0 };
      };
      const lightOn = (wx, wz, h = 0) => { const d = Math.hypot(wx, wz), dd = wrap(Math.atan2(wx, wz) - st.B), w = W + 1.3 / d, el = Math.atan2(h - LMP[1], d); return Math.exp(-dd * dd / (w * w)) * Math.exp(-Math.pow((el + .03) / .32, 2)) };
      const inBox = (o, ex, ey, m) => o.box && ex > o.box[0] - m && ex < o.box[2] + m && ey > o.box[1] - m && ey < o.box[3] + m;
      const hit = (ex, ey) => obs.find(o => DEST[o.k] && o.vis > .22 && !o.gone && inBox(o, ex, ey, 14));
      let drag = null, hovO = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.gone) return;
        const o = hit(e.clientX, e.clientY);
        if (o && !H.arm(o.k)) {   // the first time, the light stays on it, and it answers
          st.hold = o; st.holdT = 9; o.ans = 1; H.blip(392, 2.5, .025);
          if (o.k === 'house') o.win = 2;
          if (o.k === 'boat') { o.lamp = true; H.blip(1046, 1.5, .012, 'sine', H.bus, .4) }
          if (o.k === 'foam') o.text = H.phrase() || H.pick(FOAM);
          if (o.k === 'figure') H.whisper('it lifts its head', 2500);
          return;
        }
        if (!o && st.hold) { st.hold = null; H.disarm() }
        if (o) { o.fl = .01; st.lock = 1; H.blip(392, 3, .05); H.blip(587.3, 3, .03, 'sine', H.bus, .12); H.lose('lighthouse', `a ${o.k === 'foam' ? 'line written in foam' : o.k} the light found`, 'lighthouse'); return H.after(1100, () => go(DEST[o.k]())) }
        const n = obs.find(o => (o.k === 'buoy' || o.k === 'rock') && o.vis > .2 && inBox(o, e.clientX, e.clientY, 10));
        if (n) { n.hov = 2; n.k === 'buoy' ? (H.blip(523.3, 5, .05), H.blip(1244, 3.5, .02)) : H.thud(140, 1.6, .25) }   // the buoy's bell; the rocks take a wave
        drag = { x: e.clientX, t: 0, moved: 0 };
      });
      H.on(window, 'pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); st.B += dx / innerWidth * 2.4 });
      const up = () => { drag = null }; H.on(window, 'pointerup', up); H.on(window, 'pointercancel', up);
      H.on(window, 'keydown', e => { if (e.key === 'ArrowLeft') st.B -= .2; if (e.key === 'ArrowRight') st.B += .2 });
      const HEAD = [[-34, 0, 10], [-22, 3, 6], [-13, 6, 3], [-6, 10, 1], [6, 10, -1], [13, 8, -4], [22, 6, -10], [30, 4, -18], [40, 2, -30]].flatMap((q, i, a) => i ? [...Array(4)].map((_, k) => { const f = (k + 1) / 4, pq = a[i - 1]; return [pq[0] + (q[0] - pq[0]) * f, Math.max(0, pq[1] + (q[1] - pq[1]) * f + (k < 3 ? (R() - .3) * 2.2 : 0)), pq[2] + (q[2] - pq[2]) * f] }) : [q]);
      // the tower's body and the rocks are painted once per size, pixel by pixel, like a slow brush; the lamp, the foam and the flash are painted live over them
      const PAD = 60, MIST = [26, 36, 48], MT = [.6, .68, .84], LV = [-.5, -.62, .6], LN = Math.hypot(...LV);
      const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
      const vn = (a, b) => { const ia = Math.floor(a), ib = Math.floor(b), fa = a - ia, fb2 = b - ib, ua = fa * fa * (3 - 2 * fa), ub = fb2 * fb2 * (3 - 2 * fb2), p = hsh(ia, ib), q = hsh(ia + 1, ib), r = hsh(ia, ib + 1), t = hsh(ia + 1, ib + 1); return p + (q - p) * ua + (r - p) * ub + (p - q - r + t) * ua * ub };
      const fb = (a, b, o = 4) => { let sum = 0, amp = .5; for (let i = 0; i < o; i++) { sum += amp * vn(a, b); a = a * 2.03 + 17.1; b = b * 2.03 + 3.7; amp *= .5 } return sum / (1 - Math.pow(.5, o)) };
      const tp = y => proj(0, y, 0);
      let geo = null;
      const build = () => {
        const y0 = st.yaw; st.yaw = 0;
        const Wc = innerWidth, Hc = innerHeight, SW = Wc + PAD * 2, mk = () => { const c = document.createElement('canvas'); c.width = SW; c.height = Hc; return c };
        const F = mk(), N = mk(), FR = mk(), NR = mk(), [fi, ni, fri, nri] = [F, N, FR, NR].map(c => c.getContext('2d').createImageData(SW, Hc));
        const put = (im, px, py, c, a) => { if (a <= 0 || px < 0 || px >= SW || py < 0 || py >= Hc) return; const i = (py * SW + px) * 4, D = im.data, A = D[i + 3] / 255 * (1 - a), o = a + A; for (let k = 0; k < 3; k++) D[i + k] = (c[k] * a + D[i + k] * A) / o; D[i + 3] = o * 255 };
        // the tower: whitewash under a cold moon from the left, rust bleeding from the gallery, streaks where rain has run for a hundred years
        const b0 = proj(0, 7, 0), b1 = proj(0, 30, 0);
        for (let py = Math.max(0, Math.floor(b1.y)); py < Math.min(Hc, Math.ceil(b0.y)); py++) {
          const f = (py - b1.y) / (b0.y - b1.y), h = 30 - f * 23, r = 4.5 - Math.max(0, h - 10) * .075, sc = b1.s + (b0.s - b1.s) * f, cx = b1.x + (b0.x - b1.x) * f, hw = r * sc;
          for (let px = Math.floor(cx - hw - 1); px <= cx + hw + 1; px++) {
            const u = (px + .5 - cx) / hw, a = H.clamp((1 - Math.abs(u)) * hw + .5, 0, 1); if (a <= 0) continue;
            const th = Math.asin(H.clamp(u, -1, 1)), lamb = Math.max(0, Math.cos(th + .95)), band = (h > 16 && h < 18.5) || (h > 24 && h < 26.5);
            const streak = Math.max(0, vn(th * 26, h * .09) - .45) * 1.6 * (.4 + .6 * f) + Math.max(0, vn(th * 9 + 4, h * .3) - .6) * .8;
            const rust = Math.exp(-(29.6 - h) / 1.8) * vn(th * 30, h * .5) * .9 + (Math.abs(u) < .3 && h < 20.5 && h > 15 ? Math.max(0, vn(th * 40, 3) - .5) * (20.5 - h) / 5 : 0);
            const shd = 1 - .7 * Math.exp(-(29.8 - h) / 1.3), grime = .72 + .28 * fb(th * 5, h * .4, 3) - f * .25;
            const door = Math.abs(u) < .16 && (h < 11.8 || (h < 12.4 && Math.abs(u) < .16 * Math.sqrt(Math.max(0, 1 - ((h - 11.8) / .6) ** 2)))) ? .1 : 1;
            const lit = (.05 + .6 * lamb + .14 * Math.pow(lamb, 12)) * shd * grime * (1 - Math.min(.8, streak * .5)) * door;
            put(fi, px + PAD, py, (band ? [150, 54, 50] : [206, 204, 196]).map((v, k) => v * lit * MT[k] * (1 - rust * [.25, .55, .7][k]) * .82 + MIST[k] * .18), a);
          }
        }
        // stone: a ridged field, lit by the moon, cracked into strata, wet where the spray reaches
        const stone = (px, py, top, k) => {
          const sc = k ? .011 : .016, hf = (a, b) => { const v = 1 - Math.abs(fb(a * sc, b * sc * 1.3 + 9, 4) * 2 - 1); return v * .8 + .2 * vn(a * sc * 9, b * sc * 9) };
          const c0 = hf(px, py), gx = (hf(px + 2, py) - c0) * 14, gy = (hf(px, py + 2) - c0) * 14, nl = Math.hypot(gx, gy, 1), dif = Math.max(0, (-gx * LV[0] - gy * LV[1] + LV[2]) / nl / LN);
          const dep = py - top, fall = Math.exp(-dep / (k ? 50 : 90)), rimv = Math.exp(-dep / 2) * (.3 + .7 * dif), crack = Math.max(0, .08 - Math.abs(((py * .05 + c0 * 2.5) % 1) - .5)) * 8;
          const wet = vn(px * .9, py * .9) > .9 && dif > .55 ? vn(px * 3, py * 3) : 0, v = (.03 + Math.pow(dif, 3)) * (.15 + .85 * fall) * (1 - crack * .7);
          const c = [4, 6, 8].map((b, i) => b + [34, 40, 52][i] * v + [96, 108, 126][i] * (rimv * (k ? .45 : .22) + wet * (k ? .5 : .3)));
          return k ? c : c.map((v2, i) => v2 * .64 + MIST[i] * (.36 + .2 * H.clamp((py - top) / 300, 0, 1)));
        };
        const hp = HEAD.map(q => proj(...q)).filter(Boolean).sort((a, b) => a.x - b.x), hN = hp[hp.length - 1], h0 = hp[0];
        const poly = px => { if (px < h0.x) return 1e9; for (let i = 1; i < hp.length; i++) if (px <= hp[i].x) { const a = hp[i - 1], b = hp[i]; return a.y + (b.y - a.y) * (px - a.x) / Math.max(1e-3, b.x - a.x) } return hN.y + (px - hN.x) * .05 };
        const top = px => poly(px) + (fb(px * .03, 2.2, 5) - .5) * 26 - Math.pow(fb(px * .09, 5.5, 2), 3) * 14;
        const dg = py => h0.x + (py - h0.y) / (Hc - h0.y) * Wc * .12 + (fb(py * .035, 7.3, 5) - .5) * 34;
        for (let px = Math.floor(h0.x - 20); px < Wc + PAD; px++) {
          const t0 = top(px); if (t0 > Hc) continue;
          for (let py = Math.max(0, Math.floor(t0)); py < Hc; py++) {
            const a = Math.min(H.clamp(py + 1 - t0, 0, 1), H.clamp(px + 1 - dg(py), 0, 1)); if (a <= 0) continue;
            put(fi, px + PAD, py, stone(px, py, t0, 0), a);
            put(fri, px + PAD, py, [255, 232, 195], a * (Math.exp(-(py - t0) / 3) * .9 + Math.exp(-(py - t0) / 45) * .16));
          }
        }
        // the rocks under your feet: nearer, blacker, wetter
        const top2 = px => Hc * (.95 - .07 * fb(px * .006 + 3, 1.7, 4) - .05 * Math.pow(fb(px * .018, 9.1, 3), 2.5)) - (fb(px * .08, 4.4, 2) - .5) * 6;
        for (let px = -PAD; px < Wc + PAD; px++) { const t0 = top2(px); for (let py = Math.floor(t0); py < Hc; py++) { const a = H.clamp(py + 1 - t0, 0, 1); put(ni, px + PAD, py, stone(px, py, t0, 1).map(v => v * .38), a); put(nri, px + PAD, py, [255, 232, 195], a * (Math.exp(-(py - t0) / 2.5) * .8 + Math.exp(-(py - t0) / 30) * .12)) } }
        [F, N, FR, NR].forEach((c, i) => c.getContext('2d').putImageData([fi, ni, fri, nri][i], 0, 0));
        // where the sea throws itself at the stone
        const em = [...Array(6)].map((_, j) => { const py = h0.y + (Hc - h0.y) * (.06 + j * .09); return [dg(py), py, 10 + j * 4, -1, .45 + j * .15] }).concat([...Array(5)].map((_, j) => { const px = Wc * (.04 + j * .1); return [px, top2(px) + 10, 30, (R() - .5), 1.3] }));
        geo = { w: Wc, h: Hc, F, N, FR, NR, bx: b0.x, em, dg, y0: h0.y };
        st.yaw = y0;
      };
      const spray = []; let surfT = 1.5;
      // the lantern room, live: glazing lit from inside, the lens turning, astragals and rail catching the light
      const lantern = (flash, d) => {
        const g0 = tp(30), l0 = tp(30.5), l1 = tp(34.4), rf = tp(37.4); if (!g0 || !l1) return;
        const S = g0.s * d, X = g0.x * d, gy = g0.y * d, ly0 = l0.y * d, ly1 = l1.y * d, warm = .55 + flash * .45, gw = 2.1 * S, lyc = (ly0 + ly1) / 2;
        x.globalCompositeOperation = 'lighter';
        for (const [hr, al] of [[(7 + flash * 16) * S, .16 + flash * .4], [(22 + flash * 40) * S, .05 + flash * .12]]) { const hg = x.createRadialGradient(X, lyc, 0, X, lyc, hr); hg.addColorStop(0, `rgba(255,224,170,${al.toFixed(3)})`); hg.addColorStop(.35, `rgba(255,214,150,${(al * .35).toFixed(3)})`); hg.addColorStop(1, 'rgba(255,210,150,0)'); x.fillStyle = hg; x.fillRect(X - hr, lyc - hr, hr * 2, hr * 2) }
        x.globalCompositeOperation = 'source-over';
        const ig = x.createLinearGradient(0, ly1, 0, ly0); ig.addColorStop(0, 'rgba(120,90,60,.9)'); ig.addColorStop(.5, `rgba(255,236,196,${(.8 * warm).toFixed(3)})`); ig.addColorStop(1, 'rgba(150,110,70,.9)');
        x.fillStyle = ig; x.fillRect(X - gw, ly1, gw * 2, ly0 - ly1);
        const ph = wrap(BC - st.B);
        if (Math.abs(ph) < 1.6) { const bx = X - Math.sin(ph) * gw * .9, bw = gw * .45 * (.4 + .6 * Math.cos(ph)), lg = x.createLinearGradient(bx - bw, 0, bx + bw, 0); lg.addColorStop(0, 'rgba(255,240,210,0)'); lg.addColorStop(.5, `rgba(255,248,230,${(Math.cos(ph) ** 2 * .95).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,240,210,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = lg; x.fillRect(bx - bw, ly1, bw * 2, ly0 - ly1); x.globalCompositeOperation = 'source-over' }
        x.save(); x.beginPath(); x.rect(X - gw, ly1, gw * 2, ly0 - ly1); x.clip(); x.strokeStyle = 'rgba(20,16,14,.7)'; x.lineWidth = Math.max(.7, .07 * S); x.beginPath();
        for (let i = -7; i <= 7; i++) { const ax = X + i * .75 * S; x.moveTo(ax, ly0); x.lineTo(ax + (ly0 - ly1) * .6, ly1); x.moveTo(ax, ly0); x.lineTo(ax - (ly0 - ly1) * .6, ly1) } x.stroke(); x.restore();
        for (const mx of [-1, -.42, .42, 1]) { x.fillStyle = 'rgb(12,12,13)'; x.fillRect(X + mx * gw - .09 * S, ly1, .18 * S, ly0 - ly1); x.fillStyle = `rgba(255,220,170,${(.35 * warm).toFixed(3)})`; x.fillRect(X + mx * gw + (mx < 0 ? .09 : -.13) * S, ly1, Math.max(1, .04 * S), ly0 - ly1) }
        x.fillStyle = 'rgb(12,12,13)'; x.fillRect(X - gw - .1 * S, ly1 - .12 * S, gw * 2 + .2 * S, .24 * S); x.fillRect(X - gw - .1 * S, ly0 - .15 * S, gw * 2 + .2 * S, .3 * S);
        const rg = x.createLinearGradient(X - 2.7 * S, 0, X + 2.7 * S, 0); rg.addColorStop(0, 'rgb(52,66,66)'); rg.addColorStop(.35, 'rgb(28,36,37)'); rg.addColorStop(1, 'rgb(6,8,9)');   // verdigris roof, moon on its shoulder
        x.fillStyle = rg; x.beginPath(); x.moveTo(X - 2.75 * S, ly1); x.quadraticCurveTo(X - 1.5 * S, ly1 - 2.1 * S, X, rf.y * d); x.quadraticCurveTo(X + 1.5 * S, ly1 - 2.1 * S, X + 2.75 * S, ly1); x.closePath(); x.fill();
        x.strokeStyle = `rgba(255,214,160,${(.55 * warm).toFixed(3)})`; x.lineWidth = Math.max(1, .08 * S); x.beginPath(); x.moveTo(X - 2.75 * S, ly1 + .5); x.lineTo(X + 2.75 * S, ly1 + .5); x.stroke();
        x.fillStyle = 'rgb(16,20,21)'; x.beginPath(); x.arc(X, rf.y * d - .3 * S, .32 * S, 0, 7); x.fill(); x.strokeStyle = 'rgba(150,165,170,.5)'; x.lineWidth = Math.max(.6, .05 * S); x.beginPath(); x.moveTo(X, rf.y * d - .6 * S); x.lineTo(X, rf.y * d - 2.2 * S); x.stroke();
        // the gallery: a stone ring, gilded on top by the lamp; an iron rail with glints
        x.fillStyle = 'rgb(14,16,19)'; x.beginPath(); x.ellipse(X, gy, 4.1 * S, .5 * S, 0, 0, 7); x.fill(); x.fillRect(X - 4.1 * S, gy, 8.2 * S, .35 * S);
        x.strokeStyle = `rgba(255,220,170,${(.4 * warm).toFixed(3)})`; x.lineWidth = Math.max(1, .07 * S); x.beginPath(); x.ellipse(X, gy, 4.1 * S, .5 * S, 0, Math.PI, 7); x.stroke();
        x.strokeStyle = 'rgba(10,11,12,.95)'; x.lineWidth = Math.max(.8, .07 * S); x.beginPath();
        for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, bx = X + Math.cos(a) * 4 * S, by = gy + Math.sin(a) * .5 * S; x.moveTo(bx, by); x.lineTo(bx, by - 1.15 * S) } x.stroke();
        x.lineWidth = Math.max(1, .1 * S); x.beginPath(); x.ellipse(X, gy - 1.15 * S, 4 * S, .5 * S, 0, 0, Math.PI); x.stroke();
        x.fillStyle = `rgba(255,230,190,${(.5 * warm).toFixed(3)})`; for (const a of [.35, .6, 2.3, 2.6]) x.fillRect(X + Math.cos(a) * 4 * S - .5, gy - 1.15 * S + Math.sin(a) * .5 * S - .6, Math.max(1, .12 * S), Math.max(1, .06 * S));
      };
      H.loop((dt, now) => {
        const c = cam(), W2 = cv.w, Hh = cv.h, d = cv.dpr;
        st.yaw += ((P.nx - .5) * .08 - st.yaw) * Math.min(1, dt * 1.5);
        // the light lingers on whatever you are looking at; holding hurries it round
        const lookAt = hovO ? 1 - .7 * H.clamp(hovO.vis, 0, 1) : 1;
        if (drag) { drag.t += dt; st.held = drag.moved < 8 && drag.t > .35 ? Math.min(1, st.held + dt * 2) : 0 } else st.held = Math.max(0, st.held - dt * 2);
        if (st.hold && (st.holdT -= dt) <= 0) { st.hold.ans = 0; st.hold = null }
        const prevB = st.B; if (st.hold && !drag) st.B += wrap(Math.atan2(st.hold.wx, st.hold.wz) - st.B) * Math.min(1, dt * 2); else if (!st.lock) st.B += st.om * dt * lookAt * (1 + st.held * 5);
        if (s && Math.floor(st.B * 16) !== Math.floor(prevB * 16)) H.thud(2600 + R() * 600, .05, .02 + st.held * .01);   // the clockwork, tooth by tooth
        const fa = wrap(BC - st.B), flash = Math.exp(-fa * fa / .012);
        if (s && flash > .5 && st.flash <= .5) { H.blip(1318.5, 2.5, .025); H.blip(1975.5, 2, .012) }   // it sings as it passes over you
        st.flash = flash; st.far = Math.max(0, st.far - dt * .5);
        const lp = proj(...LMP);
        g?.draw({ B: st.B, FOG: fog, MOON: moon(), PITCH: c.pitch, YAW: c.yaw, FF: c.ff, FAR: st.far, FLASH: flash, HV: [(P.x - innerWidth / 2) / innerHeight, (innerHeight / 2 - P.y) / innerHeight], LS: lp ? [(lp.x - innerWidth / 2) / innerHeight, (innerHeight / 2 - lp.y) / innerHeight] : [9, 9], RO });
        x.clearRect(0, 0, W2, Hh);
        let hv = null;
        const drawn = obs.map(o => [o, proj(o.wx, o.y || 0, o.wz)]).sort((a, b) => (b[1]?.z || 0) - (a[1]?.z || 0));
        for (const [o, p] of drawn) {
          const bob = Math.sin(now * 1.1 + o.wx) * .35;
          o.vis = Math.max(Math.min(1, lightOn(o.wx, o.wz, o.y || 2) * (o.k === 'house' ? 2.2 : 1.6)), o.vis - dt * .8);
          if (o.vis > .35) o.seen = true; else if (o.vis < .01 && o.seen) { o.seen = false; change(o) }
          if (o.fl) o.fl = Math.min(1, o.fl + dt * 1.5);
          o.box = null; if (!p || o.gone && !o.fl) continue;
          const v = H.clamp(o.vis + (o.fl || 0), 0, 1.6), haze = 1 - Math.exp(-p.z * .0011 * fog);
          if (o.k === 'buoy') {   // its own small red light, the only thing out there that does not need ours
            const on = (now % 4) < .25 ? 1 : 0;
            x.fillStyle = `rgba(255,60,40,${.85 * on})`; x.shadowColor = '#f42'; x.shadowBlur = 10 * d * on; x.beginPath(); x.arc(p.x * d, (p.y - (bob + 3) * p.s) * d, Math.max(1.2, .25 * p.s) * d, 0, 7); x.fill(); x.shadowBlur = 0;
          }
          if (v < .01) continue;
          const shade = (k, a) => { const l = [235, 230, 210].map((cc, i) => cc * k * (1 - haze) + [30, 44, 58][i] * haze); return `rgba(${l.map(n => n | 0)},${H.clamp(a * v, 0, 1).toFixed(3)})` };
          const S = p.s * d, X = p.x * d, Y = p.y * d;
          x.save(); x.shadowColor = `rgba(230,235,220,${(.5 * Math.min(v, 1)).toFixed(3)})`; x.shadowBlur = (3 + o.hov * 10 + (o.fl || 0) * 30) * d;
          if (o.k === 'rock') {
            x.beginPath(); o.sh.forEach(([a, h], i) => { const px = X + a * o.w * S, py = Y - h * o.h * S; i ? x.lineTo(px, py) : x.moveTo(px, py) }); x.closePath();
            const gr = x.createLinearGradient(0, Y - o.h * S, 0, Y); gr.addColorStop(0, shade(.4, 1)); gr.addColorStop(1, shade(.05, 1)); x.fillStyle = gr; x.fill();
            x.shadowBlur = 0; x.strokeStyle = shade(.8, .55); x.lineWidth = Math.max(1, .08 * S); x.beginPath(); o.sh.slice(1, -1).forEach(([a, h], i) => { const px = X + a * o.w * S, py = Y - h * o.h * S; i ? x.lineTo(px, py) : x.moveTo(px, py) }); x.stroke();
            o.fo = o.fo || [...Array(26)].map(() => [R() - .5, R(), R() * 6]);   // surf worrying at the base
            for (const [a, r, ph] of o.fo) { const sw = .5 + .5 * Math.sin(now * 1.4 + ph); x.fillStyle = shade(1, .5 * sw * r); x.fillRect(X + a * o.w * 1.25 * S, Y - (sw * .6 - .1 - r * .3) * S, (.6 + r * 1.6) * S, Math.max(1, .16 * S)) }
            o.box = [p.x - o.w * p.s / 2, p.y - o.h * p.s, p.x + o.w * p.s / 2, p.y];
          } else if (o.k === 'buoy') {
            const yb = Y - bob * S; x.fillStyle = shade(.5, 1); x.beginPath(); x.moveTo(X - .9 * S, yb); x.lineTo(X + .9 * S, yb); x.lineTo(X + .3 * S, yb - 2.6 * S); x.lineTo(X - .3 * S, yb - 2.6 * S); x.fill();
            o.box = [p.x - p.s, p.y - 3 * p.s, p.x + p.s, p.y];
          } else if (o.k === 'boat') {
            const S2 = S * 1.4, f = o.dir, yb = Y - bob * S * .4;
            x.fillStyle = shade(.55, 1); x.beginPath(); x.moveTo(X - 3 * S2 * f, yb - .7 * S2); x.lineTo(X + 3.2 * S2 * f, yb - 1 * S2); x.lineTo(X + 2.4 * S2 * f, yb + .35 * S2); x.lineTo(X - 2.4 * S2 * f, yb + .35 * S2); x.fill();
            x.fillStyle = shade(.3, 1); x.fillRect(X + (f > 0 ? -1.4 : -.6) * S2, yb - 2.3 * S2, 2 * S2, 1.5 * S2);
            x.strokeStyle = shade(.6, .9); x.lineWidth = Math.max(1, .12 * S2); x.beginPath(); x.moveTo(X - 1 * S2 * f, yb - .8 * S2); x.lineTo(X - 1 * S2 * f, yb - 6 * S2); x.stroke();
            if (o.lamp) { const sw = o.ans ? Math.sin(now * 2.2) * .9 : 0, lx = X + (.2 * f + sw) * S2, ly = yb - (2.8 - Math.abs(sw) * .3) * S2; if (o.ans) { x.strokeStyle = shade(.6, .9); x.lineWidth = Math.max(1, .1 * S2); x.beginPath(); x.moveTo(X + .2 * S2 * f, yb - 4.2 * S2); x.lineTo(lx, ly); x.stroke() } x.fillStyle = `rgba(255,190,110,${Math.min(1, v)})`; x.shadowColor = '#fa6'; x.shadowBlur = (14 + o.ans * 30) * d; x.beginPath(); x.arc(lx, ly, Math.max(1.3 * d, (.3 + o.ans * .25) * S2), 0, 7); x.fill() }   // someone aboard swings the lantern at you
            o.box = [p.x - 4.5 * p.s, p.y - 8.5 * p.s, p.x + 4.5 * p.s, p.y + 1.5 * p.s];
          } else if (o.k === 'figure') {   // facing you. a little too tall.
            const k = S * 1.7, gw = x.createLinearGradient(0, Y - 1.8 * k, 0, Y);
            gw.addColorStop(0, shade(.95, 1)); gw.addColorStop(1, shade(.35, 1)); x.fillStyle = gw;
            x.beginPath(); x.arc(X, Y - 1.68 * k, .12 * k, 0, 7); x.fill();
            x.beginPath(); x.moveTo(X - .2 * k, Y - 1.52 * k); x.lineTo(X + .2 * k, Y - 1.52 * k); x.lineTo(X + .16 * k, Y); x.lineTo(X - .16 * k, Y); x.fill();
            if (o.ans) { x.strokeStyle = gw; x.lineWidth = Math.max(1, .09 * k); x.beginPath(); x.moveTo(X + .18 * k, Y - 1.45 * k); x.lineTo(X + .3 * k, Y - 2.05 * k); x.stroke() }   // a hand raised, against the light
            x.shadowBlur = 0; x.globalAlpha = .2; x.fillRect(X - .14 * k, Y, .28 * k, 1.3 * k); x.globalAlpha = 1;   // its reflection
            const rr = .6 + (now * .4 % 1); x.strokeStyle = shade(.8, .3 * (1.6 - rr)); x.lineWidth = d; x.beginPath(); x.ellipse(X, Y, rr * k, rr * k * .16, 0, 0, 7); x.stroke();
            o.box = [p.x - .7 * p.s * 1.7 - 6, p.y - 1.9 * p.s * 1.7 - 6, p.x + .7 * p.s * 1.7 + 6, p.y + 6];
          } else if (o.k === 'house') {
            x.fillStyle = shade(.45, 1); x.beginPath(); x.moveTo(X - 7 * S, Y + 3 * S); x.lineTo(X - 7 * S, Y - 6 * S); x.lineTo(X, Y - 11 * S); x.lineTo(X + 7 * S, Y - 6 * S); x.lineTo(X + 7 * S, Y + 3 * S); x.fill();
            if (o.win) { x.fillStyle = `rgba(255,200,120,${Math.min(1, v)})`; x.shadowColor = '#fb6'; x.shadowBlur = 10 * d; x.fillRect(X - 1.6 * S, Y - 4.5 * S, 3.2 * S, 2.8 * S); if (o.win === 2) { x.shadowBlur = 0; x.fillStyle = shade(.05, 1); x.beginPath(); x.arc(X, Y - 3.6 * S, .5 * S, 0, 7); x.fillRect(X - .6 * S, Y - 3.2 * S, 1.2 * S, 1.5 * S); x.fill() } }
            o.box = [p.x - 8 * p.s, p.y - 11 * p.s, p.x + 8 * p.s, p.y + 3 * p.s];
          } else if (o.k === 'foam') {   // written on the water, foreshortened, already coming apart
            const fz = H.clamp((RO[1] / p.z) * 2.2, .42, .7), fs = 4.6 * S;
            x.translate(X, Y); x.scale(1, fz); x.font = `italic ${fs}px Georgia`; x.textAlign = 'center';
            for (let i = 0; i < 3; i++) { x.fillStyle = shade(1, .35); x.fillText(o.text, Math.sin(now * .8 + i * 2) * .3 * S, Math.cos(now * .6 + i) * .4 * S) }
            const w = x.measureText(o.text).width / d;
            o.box = [p.x - w / 2, p.y - fs / d * fz, p.x + w / 2, p.y + 4];
          }
          x.restore();
          if (o.fl && o.box) { const cx = (o.box[0] + o.box[2]) / 2 * d, cy = (o.box[1] + o.box[3]) / 2 * d, r = (30 + o.fl * 90) * d, bg = x.createRadialGradient(cx, cy, 0, cx, cy, r); bg.addColorStop(0, `rgba(255,240,210,${(.7 * o.fl).toFixed(3)})`); bg.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = bg; x.fillRect(cx - r, cy - r, r * 2, r * 2) }
          if (DEST[o.k] && o.vis > .22 && inBox(o, P.x, P.y, 14)) hv = o;
          o.hov = Math.max(o === hv ? 1 : 0, o.hov - dt * 2);
        }
        if (hv !== hovO) { if (hv) H.blip(880 + R() * 30, 1.5, .012); hovO = hv }
        if (!H.touch) stage.style.cursor = hv ? 'pointer' : drag && drag.moved > 8 ? 'grabbing' : '';
        // the painted layers, slid sideways as you turn your head
        if (!geo || geo.w !== innerWidth || geo.h !== innerHeight) build();
        const ox = (proj(0, 7, 0)?.x ?? geo.bx) - geo.bx, sx = (ox - PAD) * d, sw = (innerWidth + PAD * 2) * d;
        x.drawImage(geo.F, sx, 0, sw, Hh);
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = .04 + flash * .85; x.drawImage(geo.FR, sx, 0, sw, Hh); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        const w1 = tp(21); if (w1) {   // a window lit inside. now and then someone passes it on the stairs.
          const S = w1.s * d, wx = w1.x * d, wy = w1.y * d, on = (now % 23) < .7 ? .15 : .85 + Math.sin(now * 9) * .05;
          x.fillStyle = 'rgb(10,9,9)'; x.fillRect(wx - .42 * S, wy - .75 * S, .84 * S, 1.4 * S);
          x.fillStyle = `rgba(255,196,120,${on.toFixed(3)})`; x.fillRect(wx - .3 * S, wy - .62 * S, .6 * S, 1.15 * S);
          x.globalCompositeOperation = 'lighter'; const wg = x.createRadialGradient(wx, wy, 0, wx, wy, 3 * S); wg.addColorStop(0, `rgba(255,180,100,${(.22 * on).toFixed(3)})`); wg.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = wg; x.fillRect(wx - 3 * S, wy - 3 * S, 6 * S, 6 * S); x.globalCompositeOperation = 'source-over';
        }
        lantern(flash, d);
        // foam working at the foot of the cliff, and the sea bursting against the stone
        x.globalCompositeOperation = 'lighter';
        for (let yy = geo.y0 + 4; yy < innerHeight * .93; yy += 5) { const al = .16 * (.5 + .5 * Math.sin(now * 1.6 + yy * .31)) * (1 + flash * 2), fx = geo.dg(yy) + ox; x.fillStyle = `rgba(200,212,228,${al.toFixed(3)})`; x.fillRect((fx - 2 - (yy * 7.3 % 9)) * d, yy * d, (3 + (yy * 3.1 % 7)) * d, 1.2 * d) }
        surfT -= dt; if (surfT < 0) { surfT = 2.5 + R() * 5; const e = H.pick(geo.em), n = 70 + R() * 60 | 0; for (let i = 0; i < n; i++) spray.push({ x: e[0] + (R() - .5) * e[2], y: e[1], vx: (R() - .5) * 60 * e[4] + e[3] * 25, vy: -(60 + R() * 170) * e[4], l: 0, L: .8 + R() * 1.4, r: (.35 + R() * 1.1) * e[4] }); spray.push({ mist: 1, x: e[0], y: e[1] - 12 * e[4], l: 0, L: 3, r: (25 + R() * 30) * e[4] }); if (s) H.thud(110 + R() * 60, 2.2, .08 + .07 * e[4]) }   // a wave breaks on the rocks
        for (let i = spray.length - 1; i >= 0; i--) {
          const p = spray[i]; p.l += dt; if (p.l > p.L) { spray.splice(i, 1); continue } const k = 1 - p.l / p.L, px = (p.x + ox) * d;
          if (p.mist) { const r2 = p.r * (1 + p.l * .8) * d, mg = x.createRadialGradient(px, p.y * d, 0, px, p.y * d, r2); mg.addColorStop(0, `rgba(190,205,225,${(.16 * k * (1 + flash)).toFixed(3)})`); mg.addColorStop(1, 'rgba(190,205,225,0)'); x.fillStyle = mg; x.fillRect(px - r2, p.y * d - r2, r2 * 2, r2 * 2); continue }
          p.vy += 230 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985;
          x.fillStyle = `rgba(205,215,232,${(.32 * k * k * (1 + flash)).toFixed(3)})`; x.fillRect(px - p.r * d, p.y * d - p.r * d, p.r * 2 * d, p.r * 2 * d);
        }
        x.globalCompositeOperation = 'source-over';
        x.drawImage(geo.N, sx, 0, sw, Hh);
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = .03 + flash * .6; x.drawImage(geo.NR, sx, 0, sw, Hh); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        if (s) {
          const t = H.ac.currentTime;
          s.motor.gain.setTargetAtTime(.006 + st.held * .01, t, .3);
          st.horn -= dt; if (st.horn < 0) { st.horn = 38 + R() * 30; const ours = R() < .8; if (ours) s.horn(.12, 520, 87); if (R() < (ours ? .45 : 1)) H.after((ours ? 5000 : 0) + R() * 4000, () => { s?.horn(.05, 260, 87 * .94); st.far = 1 }) }   // sometimes it answers. sometimes it starts.
        }
      });
    },
    sound(ac, bus) {
      H.clip('lighthouse_room', .5, true);
      const wind = H.gain(.025, bus), wf = H.filter('bandpass', 520, 1.4, wind); H.noise(wf); H.osc('sine', .06, H.gain(260, wf.frequency)); H.osc('sine', .11, H.gain(.012, wind.gain));
      const hiss = H.gain(.008, bus); H.noise(H.filter('highpass', 2500, .5, hiss));
      const surf = H.gain(.09, bus), sl = H.filter('lowpass', 380, .6, surf); H.noise(sl); H.osc('sine', .085, H.gain(.07, surf.gain)); H.osc('sine', .085, H.gain(150, sl.frequency));
      const motor = H.gain(.006, bus); H.osc('triangle', 49, motor); H.osc('sine', 98.5, H.gain(.4, motor));
      const horn = (vol, lp, f) => {   // a diaphone: a long low breath that groans down at the end
        if (!H.bus) return; const t = ac.currentTime, gg = ac.createGain(), fl = H.filter('lowpass', lp, 2), dur = 3.2;
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(vol, t + .35); gg.gain.setValueAtTime(vol, t + dur - .5); gg.gain.exponentialRampToValueAtTime(.0001, t + dur + .3);
        [1, 1.004, 2.01].forEach((m, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f * m, t); o.frequency.setValueAtTime(f * m, t + dur - .6); o.frequency.exponentialRampToValueAtTime(f * m * .72, t + dur + .2); o.connect(i === 2 ? H.gain(.25, fl) : fl); o.start(t); o.stop(t + dur + .4) });
        fl.connect(gg).connect(bus);
      };
      s = { motor, horn };
    }
  });
}
