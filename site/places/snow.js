// The snow: words fall and settle. Your warmth melts them. Some settled words are doors.
{
  let s = null;
  const FR = ['the light was left on for no one', 'every room remembers the shape of leaving', 'it is so quiet here the quiet has a sound', 'you were here before and you will be here after', 'nothing is lost only misplaced in time', 'a signal then nothing then a signal', 'we were warm once', 'the snow keeps every footprint until it does not', 'all the windows face away', 'i counted the days and the days counted me'];
  const POOL = FR.join(' ').split(' ');
  // door words carry the same colors as the doors in the rooms
  const DC = { garden: '255,140,180', sea: '255,125,35', radio: '30,190,95', rooms: '120,125,115', mirror: '90,170,225', index: '40,60,240', lost: '180,120,60', library: '220,165,40', attic: '200,170,140', letters: '235,220,190', pool: '110,200,215', fort: '255,190,120', aurora: '120,255,190', platform: '255,170,60' };
  const DOORS = Object.keys(DC);
  H.place('snow', {
    title: 'snow', color: '#f4f4f2', wet: .8,
    enter() {
      s = null;
      const bg = H.shader(`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){
  vec2 q=gl_FragCoord.xy/R;float as=R.x/R.y;
  vec3 col=mix(vec3(.95,.95,.945),vec3(.79,.81,.84),pow(q.y,1.3));
  col+=vec3(1.,.97,.9)*.12*exp(-length((q-vec2(.78,.82))*vec2(as,1.))*5.);
  col=mix(col,col*.97+.02,smoothstep(.4,.7,n2(vec2(q.x*3.*as+T*.01,q.y*6.)))*q.y);
  for(int l=0;l<2;l++){float fl=float(l);float sx=q.x*as*(7.+fl*6.)+fl*31.;float id=floor(sx);float f=fract(sx);
    float w=.05+.1*h2(vec2(id,fl));float pos=.3+.4*h2(vec2(id,fl+5.));float tr=step(.5,h2(vec2(id,fl+9.)))*smoothstep(w,w*.5,abs(f-pos));
    float base=.22-fl*.03;tr*=smoothstep(base-.02,base+.2,q.y)*smoothstep(1.,.75-h2(vec2(id,3.))*.2,q.y);
    float bark=step(.82,n2(vec2(id*7.,q.y*(40.+fl*20.))));
    vec3 tc=mix(vec3(.55,.56,.58),vec3(.25,.26,.28),bark);tc=mix(tc,col,.78-fl*.18-(1.-q.y)*.0);
    col=mix(col,tc,tr);}
  col=mix(col,vec3(.96,.96,.955),smoothstep(.36,.12,q.y)*.85);
  for(int l=0;l<3;l++){float fl=float(l);vec2 g=vec2(q.x*as,q.y)*(10.+fl*9.);g.y+=T*(.35+fl*.25);g.x+=sin(T*.5+g.y*.4+fl)*.3;vec2 id=floor(g);
    if(h2(id+fl*7.)>.55){vec2 o=vec2(h2(id+1.),h2(id+2.))-.5;float d=length(fract(g)-.5-o*.6);float r=.06+.05*(2.-fl);col=mix(col,vec3(1.),smoothstep(r,r*.3*(fl+1.)/3.,d)*(.5+.25*fl));}}
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.02;
  col*=1.-.18*pow(length(q-.5),2.);
  gl_FragColor=vec4(col,1.);
}`, { scale: .5 });
      const cv = H.canvas2d(), x = cv.x, fl = [], set = [], COLS = 80, hm = new Float32Array(COLS);
      let spawn = 0, poem = H.pick(FR).split(' '), poemT = 0, t = 0, gone = false;
      let leaving = null;
      const under = (ex, ey) => { const px = ex * cv.dpr, py = ey * cv.dpr;
        for (const f of fl) if (DC[f.t] && Math.abs(px - f.x) < f.w / 2 + 10 * cv.dpr && Math.abs(py - f.y + f.s * .35) < f.s) return f;   // catch a door as it falls
        for (const w of set) if (!w.dead && w.vis > .3 && Math.abs(px - w.x) < w.w / 2 + 4 && Math.abs(py - w.y + w.s * .35) < w.s * .7) return w;
        return null };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointermove', e => { stage.style.cursor = !leaving && under(e.clientX, e.clientY) ? 'pointer' : '' });
      H.on(stage, 'pointerdown', e => {
        const w = !leaving && under(e.clientX, e.clientY); if (!w) { H.disarm(); return }
        if (DC[w.t] && !H.arm('w' + (w.k ??= Math.random()))) { fl.concat(set).forEach(o => { o.held = 0 }); w.held = t + 9; H.blip(784, 2.5, .03); H.blip(1175, 3, .015, 'sine', H.bus, .25); return }   // first touch: it stops in the air, warms, and whispers where it goes
        if (DC[w.t]) { leaving = w; w.flare = 0; w.vy = 0; H.blip(1046, 2.5, .035); H.blip(1568, 2.5, .02, 'sine', H.bus, .1); return H.after(650, () => H.go(w.t, true)) }   // the word holds still and burns before it opens
        H.lose('word', w.t, 'snow'); w.dead = 1; H.blip(1568, 1.5, .03);
      });
      const draw = (w, a) => {
        x.font = `italic ${w.s}px Georgia`;
        const c = DC[w.t];
        if (c) {   // a door: tinted, breathing, brighter when you come close
          const near = Math.max(0, 1 - Math.hypot(w.x - P.x * cv.dpr, w.y - P.y * cv.dpr) / (120 * cv.dpr)) + (w.flare ?? 0) + (w.held > t ? 1.2 + .5 * Math.sin(t * 4) : 0);
          x.shadowColor = `rgba(${c},${.8 * a})`; x.shadowBlur = (8 + 6 * Math.sin(t * 2 + w.x) + near * 14) * cv.dpr;
          if (w.flare != null) { w.flare += 1 / 30; for (let k = 0; k < 3; k++) x.fillText(w.t, w.x, w.y) }   // layered, it blazes
          x.fillStyle = `rgba(${c},${a * (.75 + near * .25)})`; x.fillText(w.t, w.x, w.y); x.shadowBlur = 0;
          return;
        }
        if (w.vis != null && !w.dead && Math.abs(w.x - P.x * cv.dpr) < w.w / 2 + 4 && Math.abs(w.y - w.s * .35 - P.y * cv.dpr) < w.s * .7) a *= .55 + .2 * Math.sin(t * 9);   // under your hand it starts, faintly, to melt
        x.fillStyle = `rgba(195,195,191,${a * .65})`; x.fillText(w.t, w.x + cv.dpr, w.y + cv.dpr);
        x.fillStyle = `rgba(255,255,255,${a})`; x.fillText(w.t, w.x, w.y);
      };
      H.loop(dt => {
        t += dt; const W = cv.w, Hh = cv.h, d = cv.dpr;
        if ((spawn -= dt) <= 0) {
          spawn = P.down ? .04 : .22;   // hold and it snows hard
          const word = Math.random() < (t < 6 ? .3 : .09) ? H.pick(DOORS) : H.pick(POOL), sz = (DC[word] ? 18 : 12 + Math.random() * 10) * d;
          x.font = `italic ${sz}px Georgia`;
          const ww = x.measureText(word).width, lo = ww / 2 + 16 * d, clear = px => !fl.some(f => f.y < 70 * d && Math.abs(f.x - px) < (f.w + ww) / 2 + 14 * d);   // a new word falls where there is room for it, and never half off the edge
          let px = lo + Math.random() * (W - lo * 2); for (let k = 0; k < 8 && !clear(px); k++) px = lo + Math.random() * (W - lo * 2);
          if (clear(px)) fl.push({ t: word, x: px, y: -20 * d, vy: (18 + Math.random() * 22) * d, ph: Math.random() * 6, s: sz, a: 1, w: ww });
        }
        bg?.draw({}); x.clearRect(0, 0, W, Hh);
        if ((poemT += dt) > 3.5) { poemT = 0; poem[Math.random() * poem.length | 0] = H.pick(POOL) }   // the poem rewrites itself
        x.textAlign = 'center'; x.font = `italic ${26 * d}px Georgia`; x.fillStyle = 'rgba(150,152,160,.35)';
        { const full = poem.join(' '); if (x.measureText(full).width <= W * .9) x.fillText(full, W / 2, Hh * .38); else { x.font = `italic ${21 * d}px Georgia`; const h = Math.ceil(poem.length / 2); x.fillText(poem.slice(0, h).join(' '), W / 2, Hh * .36, W * .92); x.fillText(poem.slice(h).join(' '), W / 2, Hh * .36 + 32 * d, W * .92) } }   // on a narrow screen the line breaks, it is not squeezed
        // the drift itself, so the rising snow reads as a bank
        x.fillStyle = '#fbfbfa'; x.shadowColor = 'rgba(0,0,0,.08)'; x.shadowBlur = 14 * d;
        x.beginPath(); x.moveTo(0, Hh);
        for (let c = 0; c < COLS; c++) x.lineTo((c + .5) / COLS * W, Hh - (hm[Math.max(0, c - 1)] + hm[c] * 2 + hm[Math.min(COLS - 1, c + 1)]) / 4);
        x.lineTo(W, Hh); x.fill(); x.shadowBlur = 0;
        for (const w of set) {
          w.vis = H.clamp(1 - (w.y - (Hh - hm[w.c])) / (45 * d), 0, 1);   // older words sink under newer snow
          if (w.dead) { w.a = (w.a ?? 1) - dt; if (w.a <= 0) continue }
          if (w.vis <= 0) continue;
          draw(w, (w.a ?? 1) * w.vis);
        }
        for (let i = fl.length - 1; i >= 0; i--) {
          const f = fl[i]; if (!(f.held > t)) { f.y += f.vy * dt * (P.down ? 2.5 : 1); f.x += Math.sin(t + f.ph) * 12 * d * dt }
          if (!DC[f.t] && Math.hypot(f.x - P.x * d, f.y - P.y * d) < 70 * d) { f.a -= dt * 2.2; if (f.a <= 0) { fl.splice(i, 1); if (Math.random() < .3) H.blip(2093 + Math.random() * 400, .4, .01); continue } }
          const col = H.clamp(f.x / W * COLS | 0, 0, COLS - 1), ground = Hh - hm[col];
          if (f.y >= ground) {
            set.push({ t: f.t, x: f.x, y: ground, s: f.s, w: f.w, c: col, vis: 1 });
            for (let k = -2; k <= 2; k++) { const c = col + k; if (c >= 0 && c < COLS) hm[c] += f.s * (k ? .12 : .35) }
            fl.splice(i, 1); if (Math.random() < .25) H.blip(1046 * Math.pow(2, H.pick([0, 3, 7, 10, 12]) / 12), 2, .012);
            continue;
          }
          draw(f, f.a * H.clamp((f.y + 10 * d) / (46 * d), 0, 1));   // it comes out of the white above, it does not pop in
        }
        x.textAlign = 'left';
        let avg = 0; for (const v of hm) avg += v; avg /= COLS;
        if (avg > Hh * .55 && !gone) { gone = true; H.go('nowhere/under-the-snow') }   // buried
      });
    },
    sound(ac, bus) {
      const hiss = H.gain(.012, bus); H.noise(H.filter('highpass', 5000, .7, hiss)); H.lfo(.09, .005, hiss.gain);
      H.osc('sine', 261.6, H.gain(.008, bus)); H.osc('sine', 392.4, H.gain(.006, bus)); H.osc('sine', 262.1, H.gain(.005, bus));   // a third voice, so the chord slowly beats
      // wind with nothing to blow against
      const wg = H.gain(.06, bus), wf = H.filter('bandpass', 320, .9, wg); H.noise(wf); H.lfo(.05, 140, wf.frequency); H.lfo(.083, .035, wg.gain);
      const far = H.filter('lowpass', 1800, .5, bus);
      // a bell from a town you cannot see, the snow taking its edges off
      H.sometimes(14000, 42000, () => [1, 2.01, 2.76, 4.07].forEach((q, i) => H.blip(196 * q, 7 / (1 + i), .014 / (1 + i), 'sine', far)));
      // someone walking out there, not toward you
      H.sometimes(9000, 30000, () => { const n = 5 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) { const w = i * .62 + Math.random() * .08, v = 1 - i / n * .6; H.thud(1500 + Math.random() * 500, .14, .09 * v, far, w); H.thud(600, .1, .08 * v, far, w + .05) } });
    }
  });
}
