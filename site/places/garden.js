// The garden: it grows while you watch and wilts while you are gone. Touch the soil to plant.
{
  let s = null;
  const PENTA = [0, 3, 5, 7, 10, 12, 15, 17, 19];
  const rr = n => { const v = Math.sin(n) * 43758.5453; return v - Math.floor(v) };
  const FRAG = `
uniform float HL;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec2 q=gl_FragCoord.xy/R;float as=R.x/R.y;
  vec3 top=mix(vec3(.56,.54,.53),vec3(.78,.7,.8),HL),hor=mix(vec3(.78,.72,.62),vec3(1.,.86,.72),HL);
  vec3 col=mix(hor,top,smoothstep(.15,1.,q.y));
  vec2 sp=vec2(.24,.7);vec2 dv=(q-sp)*vec2(as,1.);float d=length(dv);
  vec3 sun=mix(vec3(1.,.92,.8),vec3(1.,.82,.6),HL);
  col+=sun*(exp(-d*3.5)*.45+exp(-d*14.)*.4+smoothstep(.045,.035,d)*.5);
  float a=atan(dv.y,dv.x);col+=sun*.1*pow(n2(vec2(a*9.,T*.04)),3.)*exp(-d*1.2)*HL;
  float cl=fbm(vec2(q.x*2.5+T*.004,q.y*5.));col=mix(col,col*1.05+.04,smoothstep(.55,.8,cl)*smoothstep(.4,.9,q.y)*.6);
  float g0=.2+.004*sin(q.x*40.);
  float r1=g0+.1+.11*fbm(vec2(q.x*1.6*as+1.3,1.))+.03*sin(q.x*as*2.1+1.);
  float r2=g0+.045+.05*fbm(vec2(q.x*5.*as+7.,2.))+.045*pow(smoothstep(.35,.85,fbm(vec2(q.x*14.*as,4.))),1.5);
  vec3 far=mix(hor,mix(vec3(.62,.58,.6),vec3(.72,.62,.75),HL),.45);
  vec3 near=mix(mix(vec3(.5,.47,.4),vec3(.52,.58,.45),HL),hor,.35);
  col=mix(col,far*(.97+.03*n2(q*200.)),smoothstep(r1+.002,r1-.002,q.y));
  col=mix(col,near*(.95+.05*n2(q*vec2(300.,80.))),smoothstep(r2+.002,r2-.002,q.y));
  if(q.y<g0){float gy=q.y/g0;vec3 gt=mix(vec3(.6,.55,.42),vec3(.66,.7,.46),HL),gb=mix(vec3(.32,.28,.2),vec3(.3,.38,.22),HL);
    col=mix(gb,gt,pow(gy,.7))*(.85+.25*n2(q*vec2(500.,90.)))*(.92+.08*n2(q*vec2(40.,8.)));
    col=mix(col,hor,smoothstep(.75,1.,gy)*.3);}
  col=mix(col,hor,smoothstep(.07,0.,abs(q.y-g0-.03))*.25);
  for(int l=0;l<3;l++){float fl=float(l);vec2 g=q*vec2(as,1.)*(9.+fl*7.)+vec2(T*.03*(1.+fl),T*(.02+fl*.012))+fl*17.;vec2 id=floor(g);
    if(h2(id)>.86){vec2 o=vec2(h2(id+1.),h2(id+2.))-.5;float pd=length(fract(g)-.5-o*.5);col+=sun*.35*smoothstep(.09-fl*.02,.0,pd)*(.4+.6*sin(T*.8+h2(id)*30.))*HL;}}
  col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.55+.45*HL);
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.035;
  col*=1.-.3*pow(length(q-.5),2.);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('garden', {
    title: 'the garden', color: '#d9b8c4', wet: .7,
    enter() {
      s = null;
      const m = H.mem, g = m.garden || (m.garden = { plants: [], health: 1, left: 0 }), now = Date.now();
      let away = 0;
      if (g.left) { away = (now - g.left) / 864e5; g.health = Math.max(0, g.health - away * .9) }
      if (!g.plants.length) for (let i = 0; i < 3; i++) g.plants.push({ x: .2 + i * .3 + Math.random() * .1, s: Math.random() * 1e6 | 0, gr: .7, w: i === 1 ? 1 : 0 });
      if (m.seed) { g.plants.push({ x: .15 + Math.random() * .7, s: Math.random() * 1e6 | 0, gr: 0, glow: 1, w: 1 }); m.seed = 0 }
      const bg = H.shader(FRAG, { scale: .6 });
      const cv = H.canvas2d(), x = cv.x, petals = [];
      const blades = [...Array(760)].map((_, i) => ({ x: rr(i * 7.1), h: 5 + rr(i * 3.3) * rr(i * 1.9) * 30 + (i % 19 ? 0 : 16 + rr(i) * 22), seed: !(i % 19), hue: rr(i * 9.7), ph: rr(i * 2.9) * 6, front: rr(i * 5.5) < .45 }));
      const wrong = () => false;   // the tree that flowered in small lit windows was taken out: it read as a glitch, not a wonder
      const gust = xn => { const v = .5 + .5 * Math.sin(xn * 5 - t * .6 + Math.sin(t * .13) * 2); return v * v * v };   // the wind arrives from the left, in slow waves
      let gw = 0, hum = 0;
      let tips = [], t = 0, hollow0 = 0, msg = away > 1 ? { t: 'you were gone ' + Math.round(away) + ' days', life: 0 } : null;
      const gy = () => cv.h * .8;
      let hollow = 0, leaving = null;
      let holOpen = 0;   // first touch: the hollow breathes open and you hear the corridor down there. again, and you go in
      H.door(.86, .775, .06, .05, null, { hover: v => { hollow = v ? 1 : 0 }, cursor: 'pointer', go: () => { if (leaving) return; if (!H.arm('hollow')) { holOpen = 9; H.thud(60, 2, .5); H.blip(220, 3, .02, 'triangle'); H.whisper('footsteps, underneath', 3500); return } H.go('rooms') } });   // a hollow in the ground, that opens a little when you lean over it
      const hr = new Date().getHours(), night = hr >= 22 || hr < 5 || g.health < .3;
      const moth = night ? { x: .5, y: .45 } : null;   // at night, or when it is dying, something comes to the flowers
      // what is under the hand: the moth, a fruit, a falling petal
      const under = (ex, ey) => { const d = cv.dpr, px = ex * d, py = ey * d;
        if (moth && Math.hypot(ex - moth.x * innerWidth, ey - moth.y * innerHeight) < 26) return { k: 'moth', x: moth.x * cv.w, y: moth.y * cv.h };
        for (const tp of tips) if (tp.fruit && Math.hypot(px - tp.x, py - tp.y) < 24 * d) return { k: 'fruit', x: tp.x, y: tp.y, p: tp.p };
        for (const p of petals) if (!p.landed && Math.hypot(px - p.x, py - p.y) < 18 * d) return { k: 'petal', x: p.x, y: p.y, p };
        return null };
      let hot = null; const ripe = new Map();
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointermove', e => { hot = leaving ? null : under(e.clientX, e.clientY); stage.style.cursor = hot ? 'pointer' : '' });
      const leave = (o, to) => { leaving = { ...o, t: 0 }; H.blip(1046, 2.2, .04); H.blip(1568, 2.2, .02, 'sine', H.bus, .12); H.after(700, () => H.go(to)) };
      H.on(stage, 'pointerdown', e => {
        if (leaving || e.target.classList.contains('door')) return;
        const d = cv.dpr, py = e.clientY * d, u = under(e.clientX, e.clientY);
        // first touch plays: the moth comes to your hand, the fruit swells heavy, the petal stops in the air. touch it again to follow it
        if (u?.k === 'moth') { if (H.arm('moth')) return leave(u, 'moths'); moth.held = 9; H.blip(2093, .6, .02); H.blip(1760, .8, .015, 'sine', H.bus, .15); return }
        if (u?.k === 'fruit') { if (H.arm('fruit' + g.plants.indexOf(u.p))) return leave(u, H.fresh(['snow', 'aurora', 'jisei', 'bloom', 'dusk'])); ripe.set(u.p, 9); H.blip(523, 3, .04); H.blip(784, 3, .02, 'sine', H.bus, .3); H.blip(98, 6, .06); H.blip(147.4, 6, .03, 'sine', H.bus, .2); H.whisper(H.pick(['it is heavy', 'ripe', 'it is cold inside']), 3000); return }
        if (u?.k === 'petal') { if (H.arm('petal' + u.p.ph)) return leave(u, 'lost'); if (!u.p.held) H.lose('petal', 'a petal, caught before it landed', 'garden'); u.p.held = 9; H.blip(1318, 1.5, .025); return }
        H.disarm(); holOpen = 0; if (moth) moth.held = 0; ripe.clear();
        if (py > gy() - 10 * d) {
          g.plants.push({ x: e.clientX / innerWidth, s: Math.random() * 1e6 | 0, gr: 0 });
          if (g.plants.length > 12) { g.plants.shift(); H.lose('plant', 'something you planted, gone to make room', 'garden') }
          H.blip(880, 2.5, .04); H.save();
        }
      });
      // a leaf, lit from behind: the half toward the sun goes gold
      const leaf = (lx, ly, la, ll, hl, v) => {
        const c = Math.cos(la), sn = Math.sin(la), tx = lx + sn * ll, ty = ly - c * ll, w = ll * .62, mx = lx + sn * ll * .45, my = ly - c * ll * .45;
        const hue = 84 - (1 - hl) * 50 + v * 14, sat = 18 + 34 * hl;
        x.fillStyle = `hsla(${hue},${sat}%,${30 + (1 - hl) * 18 + v * 8}%,.9)`;
        x.beginPath(); x.moveTo(lx, ly); x.quadraticCurveTo(mx + c * w, my + sn * w, tx, ty); x.quadraticCurveTo(mx - c * w, my - sn * w, lx, ly); x.fill();
        const sd = c * (lx - sunX) + sn * (ly - sunY) > 0 ? -1 : 1;
        x.fillStyle = `hsla(${hue - 24},${sat + 30}%,${62 + v * 12 - (1 - hl) * 12}%,${.35 + .4 * hl})`;
        x.beginPath(); x.moveTo(lx, ly); x.quadraticCurveTo(mx + c * w * sd, my + sn * w * sd, tx, ty); x.closePath(); x.fill();
      };
      let sunX = 0, sunY = 0;
      function branch(px, py, a, len, dep, p, id, hl, wr) {
        const grow = Math.min(1, p.gr * 7 - dep); if (grow <= 0) return;
        a += (Math.sin(t * .7 + dep * .6 + p.x * 9) * .02 + gw * .03) * dep;
        const dx = px / cv.dpr - P.x, dd = Math.hypot(dx, py / cv.dpr - P.y);
        if (dd < 150) a += Math.sign(dx) * (1 - dd / 150) * .22;          // they flinch from you
        a += Math.sign(a || 1) * (1 - hl) * .12 * dep;                      // and droop when neglected
        const L = len * grow, nx = px + Math.sin(a) * L, ny = py - Math.cos(a) * L;
        const lw = Math.max(.7, Math.pow(6.6 - dep, 1.25) * .62 * cv.dpr * Math.min(1, .35 + p.gr)), bend = Math.sin(id * 1.3) * L * (wr ? .04 : .14), cx = (px + nx) / 2 + bend, cy = (py + ny) / 2;
        // the stem is mostly shadow, with the low sun along one edge of it
        x.strokeStyle = wr ? `hsl(${20 + dep * 3},${10 + 8 * hl}%,${13 + dep * 2.5 + (1 - hl) * 20}%)` : `hsl(${48 + dep * 9 - (1 - hl) * 24},${12 + 18 * hl}%,${15 + dep * 4 + (1 - hl) * 24}%)`;
        x.lineWidth = lw; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(cx, cy, nx, ny); x.stroke();
        if (lw > 1.7 * cv.dpr) { const o = (px > sunX ? -1 : 1) * lw * .3; x.strokeStyle = `hsla(${wr ? 36 : 56},${30 + 45 * hl}%,${wr ? 62 : 72}%,${.18 + .4 * hl})`; x.lineWidth = lw * .3; x.beginPath(); x.moveTo(px + o, py); x.quadraticCurveTo(cx + o, cy, nx + o, ny); x.stroke() }
        if (dep >= 1 && dep <= 5 && grow > .6 && rr(id * 2.7 + p.s) < (wr ? .22 : .72)) {   // a leaf
          const side = rr(id * 4.1) < .5 ? -1 : 1, la = a + side * (.9 + rr(id) * .4) + (1 - hl) * side * .8 + gw * .12, ll = (8 + rr(id * 6.3) * 9) * cv.dpr * grow * (1 - dep * .07);
          leaf((px + nx) / 2, (py + ny) / 2, la, ll, hl, rr(id * 8));
        }
        if (grow < 1 || dep >= 6) { tips.push({ x: nx, y: ny, p, dep, id, a }); return }
        const n = rr(id * 1.7 + p.s) < .3 ? 3 : 2;
        for (let i = 0; i < n; i++) branch(nx, ny, a + (rr(id * 3.1 + i + p.s) - .5) * 1.1 + (i - (n - 1) / 2) * .4, len * (.66 + rr(id * 5.3 + i) * .14), dep + 1, p, id * 4 + i + 1, hl, wr);
      }
      H.loop(dt => {
        t += dt; const W = cv.w, Hh = cv.h, d = cv.dpr, hl = g.health;
        g.health = Math.min(1, g.health + dt * .003);
        bg?.draw({ HL: hl });
        x.clearRect(0, 0, W, Hh); x.lineCap = 'round';
        sunX = .24 * W; sunY = .3 * Hh;
        holOpen = Math.max(0, holOpen - dt); hollow0 += ((holOpen ? 2.2 + Math.sin(t * 2) * .3 : hollow) - hollow0) * Math.min(1, dt * 4); const hr0 = (26 + hollow0 * 8) * d;
        {   // the hollow: worn earth around a dark that goes down. when it opens, the light that comes up is not daylight
          const hx = .89 * W, hy = gy() + 2 * d, ry = (8 + hollow0 * 3) * d;
          const er = x.createRadialGradient(hx, hy, hr0 * .5, hx, hy, hr0 * 1.9); er.addColorStop(0, 'rgba(70,52,40,.55)'); er.addColorStop(1, 'rgba(90,75,55,0)');
          x.fillStyle = er; x.beginPath(); x.ellipse(hx, hy, hr0 * 1.9, ry * 2.1, 0, 0, 7); x.fill();
          const hol = x.createRadialGradient(hx, hy + ry * .3, 0, hx, hy, hr0); hol.addColorStop(0, 'rgba(8,4,8,.98)'); hol.addColorStop(.62, 'rgba(22,13,16,.9)'); hol.addColorStop(.9, 'rgba(48,34,30,.5)'); hol.addColorStop(1, 'rgba(60,45,38,0)');
          x.fillStyle = hol; x.beginPath(); x.ellipse(hx, hy, hr0, ry, 0, 0, 7); x.fill();
          x.strokeStyle = 'rgba(255,236,200,.22)'; x.lineWidth = d; x.beginPath(); x.ellipse(hx, hy, hr0 * .86, ry * .82, 0, .15, Math.PI - .15); x.stroke();   // the near lip, catching the sun
          if (hollow0 > .05) { const fl = Math.min(1, hollow0 / 2) * (Math.random() < .07 ? .3 : 1), lg = x.createRadialGradient(hx, hy, 0, hx, hy, hr0 * .8); lg.addColorStop(0, `rgba(196,232,206,${.38 * fl})`); lg.addColorStop(1, 'rgba(196,232,206,0)'); x.fillStyle = lg; x.beginPath(); x.ellipse(hx, hy, hr0 * .8, ry * .75, 0, 0, 7); x.fill() }
        }
        const grass = front => { for (const b of blades) { if (b.front !== front) continue;
          const bx = b.x * W, by = gy() + (front ? 6 : 0) * d + Math.sin(b.x * 40) * 1.5 * d, dx = bx / d - P.x, fl = Math.abs(dx) < 90 && Math.abs(by / d - P.y) < 90 ? Math.sign(dx) * (1 - Math.abs(dx) / 90) * 8 : 0;
          const sw = (Math.sin(t * 2.1 + b.x * 9 + b.ph) * 1.4 + gust(b.x) * (7 + b.h * .22) + fl + (1 - hl) * 4) * d, hh = b.h * d * (.5 + .5 * hl) * (front ? 1 : .8);
          x.strokeStyle = `hsla(${(58 + b.hue * 38) - (1 - hl) * 30},${16 + 34 * hl}%,${(front ? 27 : 46) + b.hue * (front ? 14 : 22) + (1 - hl) * 15}%,${front ? .92 : .7})`; x.lineWidth = (.8 + b.hue) * d;
          x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + sw * .25, by - hh * .6, bx + sw, by - hh); x.stroke();
          if (b.seed) { x.fillStyle = `hsla(${44 - (1 - hl) * 14},${50 * hl + 12}%,${front ? 60 : 78}%,.85)`; const sa = Math.atan2(sw * .75, hh * .4); x.beginPath(); x.ellipse(bx + sw * 1.1, by - hh - 3 * d, 1.5 * d, 5 * d, sa, 0, 7); x.fill() } } };
        grass(false);
        tips = []; hum = 0;
        for (const p of g.plants) {
          const before = p.gr * 7 | 0, wr = wrong(p), bx = p.x * W;
          p.gr = Math.min(1.3, p.gr + dt * .02 * (.3 + hl) * (P.down ? 6 : 1));   // hold your warmth over them and they grow
          if ((p.gr * 7 | 0) > before && s) H.blip(440 * Math.pow(2, H.pick(PENTA) / 12), 3, .035);
          // its shadow, long, lying away from the sun
          { const k = Math.min(1, p.gr * 1.5), sx = (bx - sunX) / Hh * 1.1 + .25, sl = Hh * .19 * k; x.fillStyle = 'rgba(46,44,52,.09)'; x.beginPath(); x.moveTo(bx - 3 * d, gy() + 2 * d); x.lineTo(bx + 3 * d, gy() + 2 * d); x.lineTo(bx + sx * sl + 22 * d * k, gy() + sl); x.lineTo(bx + sx * sl - 22 * d * k, gy() + sl); x.fill() }
          const n0 = tips.length; gw = gust(p.x);
          branch(bx, gy() + 2 * d, 0, Math.max(52, innerHeight * .062) * d * (.85 + (p.s % 97) / 97 * .25), 0, p, 1, hl, wr);
          let top = null;
          for (let i = n0; i < tips.length; i++) {
            const tp = tips[i]; if (!top || tp.y < top.y) top = tp;
            if (tp.dep >= 4 && p.gr > .6) {
              const hu = (330 + p.s % 70) % 360, op = Math.min(1, .35 + (p.gr - .6) * 2.2), kind = rr(tp.id * 1.37 + p.s);
              if (wr) {   // small windows, lit, with someone's evening going on behind them. they go dark one at a time
                if (kind < .4) { const ww = 3.6 * d * (.4 + .6 * op), wh = 5 * d * (.4 + .6 * op), on = rr(tp.id * 3.3 + Math.floor(t * .04 + rr(tp.id) * 9)) > .16 ? 1 : 0, wy = tp.y - wh * .4;
                  if (on > .5) { const gl = x.createRadialGradient(tp.x, wy, 0, tp.x, wy, 15 * d); gl.addColorStop(0, `rgba(255,206,130,${.4 * hl + .1})`); gl.addColorStop(1, 'rgba(255,206,130,0)'); x.fillStyle = gl; x.fillRect(tp.x - 15 * d, wy - 15 * d, 30 * d, 30 * d) }
                  x.fillStyle = 'rgba(34,26,26,.95)'; x.fillRect(tp.x - ww - d * .7, wy - wh - d * .7, ww * 2 + 1.4 * d, wh * 2 + 1.4 * d);
                  x.fillStyle = on ? `rgb(255,${214 + 20 * Math.sin(tp.id) | 0},${150 + 40 * rr(tp.id) | 0})` : 'rgb(96,92,116)'; x.fillRect(tp.x - ww, wy - wh, ww * 2, wh * 2);
                  x.fillStyle = 'rgba(34,26,26,.9)'; x.fillRect(tp.x - d * .3, wy - wh, d * .6, wh * 2); x.fillRect(tp.x - ww, wy - d * .3, ww * 2, d * .6) }
              } else if (kind < .46) {   // open
                const fr = (3.2 + hl * 3.6) * d * op * (.8 + kind), rot = p.s % 6 + tp.id + (1 - hl) * .5 + gw * .3, fy = tp.y + (1 - hl) * fr * .6;
                x.fillStyle = `hsla(${hu},80%,92%,${.1 * hl})`; x.beginPath(); x.arc(tp.x, fy, fr * 2.4, 0, 7); x.fill();   // the light coming through it
                for (let j = 0; j < 2; j++) { const R = fr * (j ? .62 : 1.15); x.fillStyle = j ? `hsla(${hu - 8},${62 * hl + 10}%,${74 - (1 - hl) * 20}%,${.5 + .2 * hl})` : `hsla(${hu},${55 * hl + 10}%,${89 - (1 - hl) * 24}%,${.6 + .32 * hl})`; x.beginPath();
                  for (let k = 0; k < 5; k++) { const pa = rot + k * 1.2566; x.moveTo(tp.x, fy); x.quadraticCurveTo(tp.x + Math.cos(pa - .62) * R * .85, fy + Math.sin(pa - .62) * R * .85, tp.x + Math.cos(pa) * R, fy + Math.sin(pa) * R); x.quadraticCurveTo(tp.x + Math.cos(pa + .62) * R * .85, fy + Math.sin(pa + .62) * R * .85, tp.x, fy) } x.fill() }
                x.fillStyle = `hsla(${45 - (1 - hl) * 20},${70 * hl + 10}%,${62 - (1 - hl) * 20}%,.95)`; x.beginPath(); x.arc(tp.x, fy, fr * .24, 0, 7); x.fill();
              } else if (kind < .8) { const br = (1.6 + hl * 1.2) * d * op; x.fillStyle = `hsla(${hu},${50 * hl + 10}%,${78 - (1 - hl) * 22}%,.9)`; x.beginPath(); x.ellipse(tp.x + Math.sin(tp.a) * br, tp.y - Math.cos(tp.a) * br, br * .75, br * 1.25, tp.a, 0, 7); x.fill() }   // a bud
              if (!wr && Math.random() < dt * .04 * (1.2 - hl)) petals.push({ x: tp.x, y: tp.y, ph: Math.random() * 6, h: hu, life: 0 });
            }
          }
          const rp = ripe.get(p) || 0; if (rp) rp > dt ? ripe.set(p, rp - dt) : ripe.delete(p);
          if (top && p.gr > 1.15 && hl > .55) {   // the fruit: pale, heavier than it looks, and if you lean close it is humming
            top.fruit = true; const nearF = Math.max(0, 1 - Math.hypot(top.x / d - P.x, top.y / d - P.y) / 90);
            const r = (6.5 + Math.sin(t * (rp ? 5 : 2)) * 1.2 + nearF * 3 + Math.min(1, rp) * 7) * d, fx = top.x, fy = top.y - 6 * d;
            hum = Math.max(hum, nearF * .5, Math.min(1, rp));
            const ha = x.createRadialGradient(fx, fy, r * .5, fx, fy, r * 3.4); ha.addColorStop(0, 'rgba(255,250,236,.4)'); ha.addColorStop(1, 'rgba(255,250,236,0)'); x.fillStyle = ha; x.beginPath(); x.arc(fx, fy, r * 3.4, 0, 7); x.fill();
            if (rp) for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; x.strokeStyle = `rgba(255,246,228,${(1 - q) * .35 * Math.min(1, rp)})`; x.lineWidth = d; x.beginPath(); x.arc(fx, fy, r * (1.2 + q * 3.2), 0, 7); x.stroke() }   // the sound of it, for a moment visible
            const fg = x.createRadialGradient(fx - r * .35, fy - r * .4, r * .1, fx, fy, r * 1.15); fg.addColorStop(0, '#fffaf0'); fg.addColorStop(.5, '#f7dcc6'); fg.addColorStop(1, '#d48d92');
            x.strokeStyle = 'rgba(70,60,40,.8)'; x.lineWidth = d; x.beginPath(); x.moveTo(top.x, top.y); x.lineTo(fx, fy + r * .6); x.stroke();
            x.fillStyle = fg; x.beginPath(); x.moveTo(fx, fy - r * 1.25); x.bezierCurveTo(fx + r * .55, fy - r * 1.05, fx + r * 1.08, fy - r * .3, fx + r, fy + r * .25); x.bezierCurveTo(fx + r * .9, fy + r * 1.05, fx - r * .9, fy + r * 1.05, fx - r, fy + r * .25); x.bezierCurveTo(fx - r * 1.08, fy - r * .3, fx - r * .55, fy - r * 1.05, fx, fy - r * 1.25); x.fill();
            x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(fx - r * .36, fy - r * .42, r * .2, r * .3, -.5, 0, 7); x.fill();
            top.y -= 6 * d }
          if (p.glow) { p.glow = Math.max(0, p.glow - dt * .05); const gg = x.createRadialGradient(bx, gy(), 0, bx, gy(), 34 * d * p.glow + 1); gg.addColorStop(0, `rgba(255,206,150,${p.glow * .6})`); gg.addColorStop(1, 'rgba(255,206,150,0)'); x.fillStyle = gg; x.beginPath(); x.arc(bx, gy(), 34 * d * p.glow + 1, 0, 7); x.fill() }
        }
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i]; p.life += dt;
          if (p.held) { p.held = Math.max(0, p.held - dt); const hg = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, 15 * d); hg.addColorStop(0, `hsla(${p.h},70%,94%,${Math.min(1, p.held) * (.4 + .12 * Math.sin(t * 4))})`); hg.addColorStop(1, `hsla(${p.h},70%,94%,0)`); x.fillStyle = hg; x.beginPath(); x.arc(p.x, p.y, 15 * d, 0, 7); x.fill() }   // held in the air, glowing, until you let it go
          if (!p.landed && !p.held) { p.y += 22 * d * dt; p.x += (Math.sin(t * 1.3 + p.ph) * 18 + gust(p.x / W) * 26) * d * dt; if (p.y > gy() + (p.ph - 2) * 2 * d) p.landed = true }
          const a = p.landed ? Math.max(0, 1 - (p.life - 6) / 20) : 1; if (a <= 0) { petals.splice(i, 1); continue }
          const pn = p.landed ? 0 : Math.max(0, 1 - Math.hypot(p.x / d - P.x, p.y / d - P.y) / 60), ro = p.landed ? p.ph : p.ph + t * 1.4, tw = p.landed ? .45 : .35 + .65 * Math.abs(Math.cos(t * 2.3 + p.ph * 3));   // it turns over as it falls
          x.fillStyle = `hsla(${p.h},${50 + pn * 30}%,${86 + pn * 8}%,${a * (.85 + pn * .15)})`; const c = Math.cos(ro), sn = Math.sin(ro), pl = 4.6 * d, pw = 2.6 * d * tw;
          x.beginPath(); x.moveTo(p.x - c * pl, p.y - sn * pl); x.quadraticCurveTo(p.x - sn * pw, p.y + c * pw, p.x + c * pl, p.y + sn * pl); x.quadraticCurveTo(p.x + sn * pw, p.y - c * pw, p.x - c * pl, p.y - sn * pl); x.fill();
        }
        if (moth) {
          if (moth.held > 0) { moth.held -= dt; const k = Math.min(1, dt * 3); moth.x += (P.nx + Math.sin(t * 3) * .02 - moth.x) * k; moth.y += (P.ny - .04 + Math.cos(t * 4) * .015 - moth.y) * k }   // it settles near your hand and waits
          else { const k = Math.min(1, dt * 2); moth.x += (.5 + Math.sin(t * .37) * .3 + Math.sin(t * 1.9) * .04 - moth.x) * k; moth.y += (.5 + Math.sin(t * .53) * .15 + Math.cos(t * 2.3) * .03 - moth.y) * k }
          const mn = Math.max(0, 1 - Math.hypot(moth.x * innerWidth - P.x, moth.y * innerHeight - P.y) / 120);   // it notices you, and its wings go pale
          const f = .18 + .82 * Math.abs(Math.sin(t * (moth.held > 0 ? 7 : 25 + mn * 20))), mx = moth.x * W, my = moth.y * Hh, u = d * (1.45 + mn * .3);
          const mg = x.createRadialGradient(mx, my, 0, mx, my, 20 * u); mg.addColorStop(0, `rgba(255,246,226,${.16 + mn * .14})`); mg.addColorStop(1, 'rgba(255,246,226,0)'); x.fillStyle = mg; x.beginPath(); x.arc(mx, my, 20 * u, 0, 7); x.fill();   // dust, lit
          for (const sd of [-1, 1]) {
            x.fillStyle = `rgba(${150 + mn * 80},${132 + mn * 80},${112 + mn * 80},${.82 + mn * .15})`;
            x.beginPath(); x.moveTo(mx, my - 2 * u); x.quadraticCurveTo(mx + sd * 6 * u * f, my - 11 * u, mx + sd * 12 * u * f, my - 7 * u); x.quadraticCurveTo(mx + sd * 10 * u * f, my - 1 * u, mx, my + u); x.fill();
            x.fillStyle = `rgba(${188 + mn * 50},${172 + mn * 55},${150 + mn * 60},${.8 + mn * .15})`;
            x.beginPath(); x.moveTo(mx, my); x.quadraticCurveTo(mx + sd * 9 * u * f, my + 1 * u, mx + sd * 7 * u * f, my + 7 * u); x.quadraticCurveTo(mx + sd * 2 * u * f, my + 6 * u, mx, my + 3 * u); x.fill();
            x.fillStyle = 'rgba(70,56,48,.55)'; x.beginPath(); x.arc(mx + sd * 7.5 * u * f, my - 6 * u, 1.3 * u, 0, 7); x.fill();
            x.strokeStyle = 'rgba(80,66,56,.7)'; x.lineWidth = .6 * d; x.beginPath(); x.moveTo(mx, my - 4 * u); x.quadraticCurveTo(mx + sd * 2 * u, my - 8 * u, mx + sd * 3.5 * u, my - 8.5 * u); x.stroke();
          }
          x.fillStyle = 'rgba(88,72,60,.95)'; x.beginPath(); x.ellipse(mx, my, 1.5 * u, 4.6 * u, 0, 0, 7); x.fill();
        }
        grass(true);
        if (leaving) { leaving.t += dt; const fr = x.createRadialGradient(leaving.x, leaving.y, 0, leaving.x, leaving.y, (20 + leaving.t * 260) * d); fr.addColorStop(0, `rgba(255,252,240,${Math.min(.9, leaving.t * 3)})`); fr.addColorStop(1, 'rgba(255,245,230,0)'); x.fillStyle = fr; x.fillRect(0, 0, W, Hh) }   // what you touched blooms into light
        const vg = x.createRadialGradient(W * .3, Hh * .35, Hh * .2, W * .5, Hh * .5, Math.max(W, Hh) * .8); vg.addColorStop(0, 'rgba(255,240,220,.06)'); vg.addColorStop(1, `rgba(${50 + (1 - hl) * 30},30,40,.28)`);
        x.fillStyle = vg; x.fillRect(0, 0, W, Hh);
        x.font = `italic ${13 * d}px Georgia`; x.textAlign = 'center';
        if (hl < .15) { x.fillStyle = 'rgba(80,70,70,.35)'; x.fillText('it waited', W / 2, gy() + 40 * d) }
        if (msg) { msg.life += dt; const a = Math.min(1, msg.life / 2, (9 - msg.life) / 2); if (a <= 0) msg = null; else { x.fillStyle = `rgba(90,80,80,${a * .45})`; x.fillText(msg.t, W / 2, Hh * .3) } }
        x.textAlign = 'left';
        if (s) { s.pad.gain.setTargetAtTime(.012 + hl * .02, H.ac.currentTime, 1); s.fruit.gain.setTargetAtTime(hum * .07, H.ac.currentTime, .4); s.rustle.gain.setTargetAtTime(.004 + gust(P.nx) * .022, H.ac.currentTime, .3); s.night = night }
      });
    },
    leave() { H.mem.garden.left = Date.now(); H.save() },
    sound(ac, bus) {
      const pad = H.gain(.02, H.filter('lowpass', 1100, .5, bus));
      [220, 261.6, 329.6, 392].forEach((f, i) => H.osc('triangle', f * (1 + (i % 2 ? .004 : -.004)), H.gain(.5, pad)));
      const wind = H.gain(.03, bus), bp = H.filter('bandpass', 500, .8, wind); H.noise(bp);
      const lfo = H.osc('sine', .07, H.gain(300, bp.frequency));
      const rustle = H.gain(.004, bus); H.noise(H.filter('highpass', 3800, .5, rustle));   // each gust, arriving in the leaves
      // the fruit is heavy with a sound: two low tones, beating, that you only hear when you are close to it
      const fruit = H.gain(0, bus); H.osc('sine', 98, fruit); H.osc('sine', 98.7, fruit); H.osc('sine', 147.2, H.gain(.4, fruit));
      // a bird, further off than the hills, that has been singing the same three phrases since before you came. at night, crickets
      const note = (f0, f1, when, dur, v) => { const t = ac.currentTime + when, o = ac.createOscillator(), gn = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + .02); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(gn).connect(H.verb); o.start(t); o.stop(t + dur + .05) };
      const PH = [[[2100, 2600, .16], [2600, 2300, .12], [3100, 2500, .22]], [[1900, 1900, .1], [2500, 2900, .18], [2400, 1800, .3]], [[2800, 3300, .09], [2800, 3300, .09], [2300, 2000, .25]]];
      const sing = () => { H.after(5000 + Math.random() * 14000, sing);
        if (s.night) { for (let k = 0, n = 3 + (Math.random() * 4 | 0); k < n; k++) for (let j = 0; j < 3; j++) note(4300, 4300, k * .42 + j * .045, .035, .006) }
        else { let w = 0; for (const [a, b, du] of H.pick(PH)) { note(a, b, w, du, .011); w += du + .05 } } };
      s = { pad, lfo, fruit, rustle };
      sing();
    }
  });
}
