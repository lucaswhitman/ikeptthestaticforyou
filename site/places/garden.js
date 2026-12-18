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
      if (!g.plants.length) for (let i = 0; i < 3; i++) g.plants.push({ x: .2 + i * .3 + Math.random() * .1, s: Math.random() * 1e6 | 0, gr: .7 });
      if (m.seed) { g.plants.push({ x: .15 + Math.random() * .7, s: Math.random() * 1e6 | 0, gr: 0, glow: 1 }); m.seed = 0 }
      const bg = H.shader(FRAG, { scale: .6 });
      const cv = H.canvas2d(), x = cv.x, petals = [];
      const blades = [...Array(760)].map((_, i) => ({ x: rr(i * 7.1), h: 5 + rr(i * 3.3) * rr(i * 1.9) * 30, hue: rr(i * 9.7), ph: rr(i * 2.9) * 6, front: rr(i * 5.5) < .45 }));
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
        if (u?.k === 'fruit') { if (H.arm('fruit' + g.plants.indexOf(u.p))) return leave(u, H.fresh(['snow', 'snow', 'aurora', 'jisei'])); ripe.set(u.p, 9); H.blip(523, 3, .04); H.blip(784, 3, .02, 'sine', H.bus, .3); H.whisper(H.pick(['it is heavy', 'ripe', 'it is cold inside']), 3000); return }
        if (u?.k === 'petal') { if (H.arm('petal' + u.p.ph)) return leave(u, 'lost'); if (!u.p.held) H.lose('petal', 'a petal, caught before it landed', 'garden'); u.p.held = 9; H.blip(1318, 1.5, .025); return }
        H.disarm(); holOpen = 0; if (moth) moth.held = 0; ripe.clear();
        if (py > gy() - 10 * d) {
          g.plants.push({ x: e.clientX / innerWidth, s: Math.random() * 1e6 | 0, gr: 0 });
          if (g.plants.length > 12) { g.plants.shift(); H.lose('plant', 'something you planted, gone to make room', 'garden') }
          H.blip(880, 2.5, .04); H.save();
        }
      });
      function branch(px, py, a, len, dep, p, id, hl) {
        const grow = Math.min(1, p.gr * 7 - dep); if (grow <= 0) return;
        a += Math.sin(t * .7 + dep * .6 + p.x * 9) * .025 * dep;
        const dx = px / cv.dpr - P.x, dd = Math.hypot(dx, py / cv.dpr - P.y);
        if (dd < 150) a += Math.sign(dx) * (1 - dd / 150) * .22;          // they flinch from you
        a += Math.sign(a || 1) * (1 - hl) * .12 * dep;                      // and droop when neglected
        const L = len * grow, nx = px + Math.sin(a) * L, ny = py - Math.cos(a) * L;
        x.strokeStyle = `hsla(${95 - dep * 7 - (1 - hl) * 50},${15 + 40 * hl}%,${24 + dep * 6 + (1 - hl) * 25}%,.95)`;
        x.lineWidth = Math.max(.8, (7 - dep) * 1.15 * cv.dpr * Math.min(1, p.gr * 1.6));
        const bend = Math.sin(id * 1.3) * L * .12;
        x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo((px + nx) / 2 + bend, (py + ny) / 2, nx, ny); x.stroke();
        if (dep >= 1 && dep <= 4 && grow > .6 && rr(id * 2.7 + p.s) < .7) {   // a leaf
          const side = rr(id * 4.1) < .5 ? -1 : 1, la = a + side * (.9 + rr(id) * .4) + (1 - hl) * side * .8, lx = (px + nx) / 2, ly = (py + ny) / 2, ll = (5 + rr(id * 6.3) * 6) * cv.dpr * grow;
          x.fillStyle = `hsla(${100 - (1 - hl) * 55 + rr(id) * 15},${20 + 35 * hl}%,${32 + (1 - hl) * 22 + rr(id * 8) * 10}%,.85)`;
          x.beginPath(); x.ellipse(lx + Math.sin(la) * ll * .6, ly - Math.cos(la) * ll * .6, ll * .3, ll * .7, la, 0, 7); x.fill();
        }
        if (grow < 1 || dep >= 6) { tips.push({ x: nx, y: ny, p, dep }); return }
        const n = rr(id * 1.7 + p.s) < .3 ? 3 : 2;
        for (let i = 0; i < n; i++) branch(nx, ny, a + (rr(id * 3.1 + i + p.s) - .5) * 1.1 + (i - (n - 1) / 2) * .4, len * (.66 + rr(id * 5.3 + i) * .14), dep + 1, p, id * 4 + i + 1, hl);
      }
      H.loop(dt => {
        t += dt; const W = cv.w, Hh = cv.h, d = cv.dpr, hl = g.health;
        g.health = Math.min(1, g.health + dt * .003);
        bg?.draw({ HL: hl });
        x.clearRect(0, 0, W, Hh); x.lineCap = 'round';
        holOpen = Math.max(0, holOpen - dt); hollow0 += ((holOpen ? 2.2 + Math.sin(t * 2) * .3 : hollow) - hollow0) * Math.min(1, dt * 4); const hr0 = (26 + hollow0 * 8) * d;
        const hol = x.createRadialGradient(.89 * W, gy() + 2 * d, 0, .89 * W, gy() + 2 * d, hr0); hol.addColorStop(0, 'rgba(15,8,12,.95)'); hol.addColorStop(.6, 'rgba(30,18,20,.7)'); hol.addColorStop(1, 'rgba(40,30,30,0)');
        x.fillStyle = hol; x.beginPath(); x.ellipse(.89 * W, gy() + 2 * d, hr0, (8 + hollow0 * 3) * d, 0, 0, 7); x.fill();
        const grass = front => { for (const b of blades) { if (b.front !== front) continue;
          const bx = b.x * W, by = gy() + (front ? 6 : 0) * d + Math.sin(b.x * 40) * 1.5 * d, dx = bx / d - P.x, fl = Math.abs(dx) < 90 && Math.abs(by / d - P.y) < 90 ? Math.sign(dx) * (1 - Math.abs(dx) / 90) * 8 : 0;
          const sw = (Math.sin(t * 1.2 + b.x * 9 + b.ph) * 3 + fl + (1 - hl) * 4) * d, hh = b.h * d * (.5 + .5 * hl) * (front ? 1 : .8);
          x.strokeStyle = `hsla(${(70 + b.hue * 40) - (1 - hl) * 35},${15 + 30 * hl}%,${(front ? 30 : 42) + b.hue * 15 + (1 - hl) * 15}%,${front ? .9 : .7})`; x.lineWidth = (1 + b.hue) * d;
          x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + sw * .3, by - hh * .6, bx + sw, by - hh); x.stroke() } };
        grass(false);
        tips = [];
        for (const p of g.plants) {
          const before = p.gr * 7 | 0;
          p.gr = Math.min(1.3, p.gr + dt * .02 * (.3 + hl) * (P.down ? 6 : 1));   // hold your warmth over them and they grow
          if ((p.gr * 7 | 0) > before && s) H.blip(440 * Math.pow(2, H.pick(PENTA) / 12), 3, .035);
          const n0 = tips.length;
          branch(p.x * W, gy(), 0, 52 * d, 0, p, 1, hl);
          let top = null;
          for (let i = n0; i < tips.length; i++) {
            const tp = tips[i]; if (!top || tp.y < top.y) top = tp;
            if (tp.dep >= 4 && p.gr > .6) {
              const hu = (330 + p.s % 70) % 360, fr = (2.2 + hl * 3.2) * d * Math.min(1, (p.gr - .6) * 3), rot = p.s % 6 + tp.x * .01;
              x.fillStyle = `hsla(${hu},${55 * hl + 10}%,${84 - (1 - hl) * 22}%,${.55 + .4 * hl})`;
              for (let k = 0; k < 5; k++) { const pa = rot + k * 1.2566 + (1 - hl) * .5; x.beginPath(); x.ellipse(tp.x + Math.cos(pa) * fr * .7, tp.y + Math.sin(pa) * fr * .7 + (1 - hl) * fr * .6, fr * .62, fr * .38, pa, 0, 7); x.fill() }
              x.fillStyle = `hsla(${45 - (1 - hl) * 20},${70 * hl + 10}%,${60 - (1 - hl) * 20}%,.95)`; x.beginPath(); x.arc(tp.x, tp.y, fr * .3, 0, 7); x.fill();
              if (Math.random() < dt * .04 * (1.2 - hl)) petals.push({ x: tp.x, y: tp.y, ph: Math.random() * 6, h: (330 + p.s % 70) % 360, life: 0 });
            }
          }
          const rp = ripe.get(p) || 0; if (rp) rp > dt ? ripe.set(p, rp - dt) : ripe.delete(p);
          if (top && p.gr > 1.15 && hl > .55) { top.fruit = true; const r = (4 + Math.sin(t * (rp ? 5 : 2)) * 1.5 + Math.max(0, 1 - Math.hypot(top.x / d - P.x, top.y / d - P.y) / 90) * 3 + Math.min(1, rp) * 7) * d; x.fillStyle = 'rgba(255,255,250,.95)'; x.shadowColor = '#fff'; x.shadowBlur = 20 * d; x.beginPath(); x.arc(top.x, top.y - 6 * d, r, 0, 7); x.fill(); x.shadowBlur = 0; top.y -= 6 * d }
          if (p.glow) { p.glow = Math.max(0, p.glow - dt * .05); x.fillStyle = `rgba(255,200,140,${p.glow * .5})`; x.beginPath(); x.arc(p.x * W, gy(), 30 * d * p.glow, 0, 7); x.fill() }
        }
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i]; p.life += dt;
          if (p.held) { p.held = Math.max(0, p.held - dt); x.fillStyle = `hsla(${p.h},70%,92%,${Math.min(1, p.held) * (.25 + .1 * Math.sin(t * 4))})`; x.beginPath(); x.arc(p.x, p.y, 12 * d, 0, 7); x.fill() }   // held in the air, glowing, until you let it go
          if (!p.landed && !p.held) { p.y += 22 * d * dt; p.x += Math.sin(t * 1.3 + p.ph) * 18 * d * dt; if (p.y > gy()) p.landed = true }
          const a = p.landed ? Math.max(0, 1 - (p.life - 6) / 20) : 1; if (a <= 0) { petals.splice(i, 1); continue }
          const pn = p.landed ? 0 : Math.max(0, 1 - Math.hypot(p.x / d - P.x, p.y / d - P.y) / 60); x.fillStyle = `hsla(${p.h},${45 + pn * 30}%,${85 + pn * 8}%,${a * (.8 + pn * .2)})`; x.beginPath(); x.ellipse(p.x, p.y, 3 * d, 1.6 * d, p.ph + t, 0, 7); x.fill();
        }
        if (moth) {
          if (moth.held > 0) { moth.held -= dt; const k = Math.min(1, dt * 3); moth.x += (P.nx + Math.sin(t * 3) * .02 - moth.x) * k; moth.y += (P.ny - .04 + Math.cos(t * 4) * .015 - moth.y) * k }   // it settles near your hand and waits
          else { const k = Math.min(1, dt * 2); moth.x += (.5 + Math.sin(t * .37) * .3 + Math.sin(t * 1.9) * .04 - moth.x) * k; moth.y += (.5 + Math.sin(t * .53) * .15 + Math.cos(t * 2.3) * .03 - moth.y) * k }
          const mn = Math.max(0, 1 - Math.hypot(moth.x * innerWidth - P.x, moth.y * innerHeight - P.y) / 120);   // it notices you, and its wings go pale
          const f = Math.abs(Math.sin(t * (25 + mn * 20))) * (5 + mn * 2) * d; x.fillStyle = `rgba(${120 + mn * 90},${105 + mn * 85},${90 + mn * 70},${.75 + mn * .2})`;
          x.beginPath(); x.ellipse(moth.x * W - f * .6, moth.y * Hh, f + d, 2 * d, .4, 0, 7); x.ellipse(moth.x * W + f * .6, moth.y * Hh, f + d, 2 * d, -.4, 0, 7); x.fill();
        }
        grass(true);
        if (leaving) { leaving.t += dt; const fr = x.createRadialGradient(leaving.x, leaving.y, 0, leaving.x, leaving.y, (20 + leaving.t * 260) * d); fr.addColorStop(0, `rgba(255,252,240,${Math.min(.9, leaving.t * 3)})`); fr.addColorStop(1, 'rgba(255,245,230,0)'); x.fillStyle = fr; x.fillRect(0, 0, W, Hh) }   // what you touched blooms into light
        const vg = x.createRadialGradient(W * .3, Hh * .35, Hh * .2, W * .5, Hh * .5, Math.max(W, Hh) * .8); vg.addColorStop(0, 'rgba(255,240,220,.06)'); vg.addColorStop(1, `rgba(${50 + (1 - hl) * 30},30,40,.28)`);
        x.fillStyle = vg; x.fillRect(0, 0, W, Hh);
        x.font = `italic ${13 * d}px Georgia`; x.textAlign = 'center';
        if (hl < .15) { x.fillStyle = 'rgba(80,70,70,.35)'; x.fillText('it waited', W / 2, gy() + 40 * d) }
        if (msg) { msg.life += dt; const a = Math.min(1, msg.life / 2, (9 - msg.life) / 2); if (a <= 0) msg = null; else { x.fillStyle = `rgba(90,80,80,${a * .45})`; x.fillText(msg.t, W / 2, Hh * .3) } }
        x.textAlign = 'left';
        if (s) s.pad.gain.setTargetAtTime(.012 + hl * .02, H.ac.currentTime, 1);
      });
    },
    leave() { H.mem.garden.left = Date.now(); H.save() },
    sound(ac, bus) {
      const pad = H.gain(.02, H.filter('lowpass', 1100, .5, bus));
      [220, 261.6, 329.6, 392].forEach((f, i) => H.osc('triangle', f * (1 + (i % 2 ? .004 : -.004)), H.gain(.5, pad)));
      const wind = H.gain(.03, bus), bp = H.filter('bandpass', 500, .8, wind); H.noise(bp);
      const lfo = H.osc('sine', .07, H.gain(300, bp.frequency));
      s = { pad, lfo };
    }
  });
}
