// The mirror: old glass, a room behind you that is only light. The tab is where it answers. Something copies you.
{
  let s = null;
  const ANS = { hello: 'hello?', hi: 'hi.', who: 'you', 'who are you': 'who are you', where: 'here', help: 'no', why: 'because you looked', 'i love you': 'i know', goodbye: 'not yet', sorry: 'me too' };
  H.place('mirror', {
    title: '', wet: .5, ownKeys: true,
    fav() { },
    enter() {
      s = null;
      // the glass: old silver, a bevel, the room behind you given only by its light
      const g = H.shader(`
uniform vec3 G;uniform float PASS,WARM;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
vec3 room(vec2 p){
  float as=R.x/R.y;vec2 q=(p-.5)*vec2(as,1.);
  float wall=smoothstep(-.275,-.255,q.y);
  vec3 c=vec3(.026,.028,.035)*mix(.55,1.,wall)+vec3(.034,.035,.046)*wall*max(0.,1.-length(q-vec2(-.1,.08))*1.05);
  float dx=min(.33,as*.36),lit=(1.-PASS)*(.93+.07*sin(T*.9)*sin(T*2.3));vec3 warm=vec3(1.,.77,.5);
  // a door behind your shoulder, not quite closed
  float top=smoothstep(.37,.355,q.y),bot=smoothstep(-.268,-.258,q.y);
  c+=warm*lit*(smoothstep(.0065,.002,abs(q.x-dx))*(.8+.25*vn(vec2(q.y*9.,2.)))+.3*exp(-abs(q.x-dx)*90.)+.1*exp(-abs(q.x-dx)*12.)+.035*smoothstep(-.005,.012,q.x-dx)*smoothstep(.19,.02,q.x-dx))*top*bot;
  c+=warm*lit*.03*exp(-length((q-vec2(dx,.05))*vec2(2.2,1.))*3.2)*wall;
  // and what it lets fall across the floor, toward you
  float fy=-.262-q.y;
  if(fy>0.){float cl=dx-fy*.62,wd=.011+fy*.2;c+=warm*lit*(smoothstep(wd,wd*.45,abs(q.x-cl))*.62+.1*exp(-abs(q.x-cl)/wd*.9))*exp(-fy*2.3)*(.85+.3*vn(q*40.));}
  // whoever is standing where you are standing
  vec2 f=q-vec2(G.x,G.y);
  float d=min(min(length((f-vec2(G.z,.07))*vec2(1.,.8))-.082,length((f-vec2(G.z*.4,-.03))*vec2(1.,.55))-.045),length((f-vec2(0.,-.47))*vec2(.6,1.))-.32);
  c=mix(c,vec3(.007,.008,.011),smoothstep(.045,-.03,d)*.9);
  c+=warm*lit*.05*smoothstep(.03,.0,abs(d))*smoothstep(.0,.25,f.x)*step(-.3,q.y);   // the door light finds the edge of a shoulder
  return c;}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 a=uv*vec2(as,1.);
  vec2 e=min(uv,1.-uv)*vec2(as,1.);float ed=min(e.x,e.y),bw=.04,bev=smoothstep(bw+.002,bw-.002,ed);
  vec2 dir=e.x<e.y?vec2(sign(.5-uv.x),0.):vec2(0.,sign(.5-uv.y));
  vec2 p=uv+bev*dir*(.02+.045*(1.-ed/bw))*vec2(1./as,1.);
  vec3 c=room(p)+room(p+vec2(.007,-.0045))*.17;   // the second, fainter one is the front of the glass
  float mot=fbm(a*3.2+1.7);c*=.86+.3*mot;c*=vec3(.95,1.,.97);
  c+=vec3(.5,.56,.66)*.02*exp(-pow((a.x*.9+uv.y*.33-(1.-M.x)*as*.9-.12)*4.5,2.))*(.6+.8*mot);
  // foxing: where the silver has let go, from the edges in
  float ew=smoothstep(.2,.0,ed);ew*=ew;float fx=fbm(a*6.+3.)*.62+fbm(a*21.+9.)*.38,th=.7-.24*ew;
  float fox=smoothstep(th,th+.1,fx)*ew;
  c+=vec3(.05,.036,.02)*ew*smoothstep(th-.16,th,fx)*(1.-fox);
  c=mix(c,vec3(.03,.023,.015),fox*.72);
  c*=1.-.75*step(.9965-.03*ew*ew,h21(floor(gl_FragCoord.xy/1.5)+3.))*ew;
  float tl=.35+.65*smoothstep(-.6,.6,dot(dir,vec2(.6,-.8)));
  c+=vec3(.5,.53,.58)*(.11*smoothstep(.0035,.0,abs(ed-bw))*tl+bev*.012+.07*smoothstep(.0025,.0,abs(ed-.008))*tl);
  c*=smoothstep(.002,.008,ed);
  c+=vec3(.9,.95,1.)*WARM*.05*exp(-length((uv-.5)*vec2(as,1.))*2.);
  c*=1.-.3*dot(uv-.5,uv-.5);
  c+=(h21(gl_FragCoord.xy+fract(T*7.))-.5)*.014;
  gl_FragColor=vec4(c,1.);
}`, { scale: .75 });
      const cv = H.canvas2d(), x = cv.x, root = H.el('div', 'overflow:hidden');
      // breath on the glass is kept in a small soft picture of its own, and fades
      const fb = document.createElement('canvas'), fx = fb.getContext('2d'); fb.width = Math.ceil(innerWidth / 4); fb.height = Math.ceil(innerHeight / 4);
      const blob = document.createElement('canvas'); blob.width = blob.height = 64; { const c = blob.getContext('2d'), bg = c.createRadialGradient(32, 32, 0, 32, 32, 32); bg.addColorStop(0, 'rgba(206,214,228,1)'); bg.addColorStop(.35, 'rgba(206,214,228,.62)'); bg.addColorStop(.7, 'rgba(206,214,228,.16)'); bg.addColorStop(1, 'rgba(206,214,228,0)'); c.fillStyle = bg; c.fillRect(0, 0, 64, 64) }
      const breathe = (px, py, a, r = 34) => { fx.globalAlpha = Math.min(1, a); fx.drawImage(blob, px / 4 - r + (Math.random() - .5) * 3, py / 4 - r + (Math.random() - .5) * 3, r * 2, r * 2); fx.globalAlpha = 1 };   // a stamped blob, not a gradient: a gradient's dither adds up into a grid
      // the other one: not an arrow. a hand, laid against the far side of the glass
      const hand = document.createElement('canvas'); hand.width = 96; hand.height = 120;
      { const c = hand.getContext('2d'); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = 'rgba(232,238,250,.5)'; c.shadowColor = 'rgba(225,232,250,.9)'; c.shadowBlur = 7;
        const F = [[64, 70, 73, 44, 6], [56, 63, 60, 29, 7], [47, 60, 47, 21, 7.5], [38, 63, 33, 28, 7], [31, 86, 14, 67, 8]];
        c.beginPath(); c.ellipse(48, 84, 19, 21, 0, 0, 7); c.fill(); for (const [x0, y0, x1, y1, w] of F) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
        c.shadowBlur = 3; c.fillStyle = 'rgba(245,248,255,.75)'; for (const [, , x1, y1, w] of F) { c.beginPath(); c.arc(x1, y1, w * .42, 0, 7); c.fill() } c.beginPath(); c.ellipse(52, 96, 9, 6, -.3, 0, 7); c.ellipse(39, 76, 5, 7, .3, 0, 7); c.fill() }
      let stillT = 0, plx = P.x, ply = P.y, vX = 0, vY = 0, mode = 0, modeT = 5, wr = 0, tt = 0, shown = '', ta = 0, anchor = [innerWidth / 2, innerHeight * .4], pass = 0, nextPass = 25 + Math.random() * 30, fgx = 0, warm = 0;
      H.track(() => { stage.style.cursor = '' });
      const up = H.el('div', 'position:absolute;left:50%;top:6px;transform:translateX(-50%);color:#3a3a3a;font:13px monospace;animation:pulse 3s infinite;padding:6px;cursor:default', root);
      up.textContent = '\u2191';
      up.onclick = () => H.whisper('not down there. up here.', 4000);
      up.onpointerenter = () => { up.style.color = '#888' }; up.onpointerleave = () => { up.style.color = '' };
      // a phone has no tab to look at: there, the title surfaces faintly in the glass itself, backwards
      const refl = H.touch ? H.el('div', 'position:absolute;left:0;right:0;top:44px;text-align:center;font:13px Georgia;letter-spacing:.08em;color:#2c2c2e;transform:scaleX(-1);white-space:nowrap;overflow:hidden;pointer-events:none', root) : null;
      if (refl) H.every(220, () => { refl.textContent = document.title });
      const marq = 'you are looking in the wrong place \u00b7 ';
      let held = 0, typed = '', mi = 0, quiet = 0, gx = innerWidth - P.x, gy = P.y, blink = 0, caught = false;
      H.every(220, () => { if (typed || quiet > Date.now()) return; mi = (mi + 1) % marq.length; document.title = marq.slice(mi) + marq.slice(0, mi) });
      H.every(110, () => {   // the tab icon watches the cursor
        blink = Math.random() < .03 ? 3 : Math.max(0, blink - 1);
        const a = Math.atan2(P.y, P.x);
        H.favicon(f => {
          f.fillStyle = '#000'; f.fillRect(0, 0, 32, 32);
          if (blink) { f.strokeStyle = '#ddd'; f.lineWidth = 2; f.beginPath(); f.moveTo(4, 16); f.lineTo(28, 16); f.stroke(); return }
          f.fillStyle = '#e8e4dc'; f.beginPath(); f.ellipse(16, 16, 13, 8, 0, 0, 7); f.fill();
          f.fillStyle = '#111'; f.beginPath(); f.arc(16 + Math.cos(a) * 6, 16 + Math.sin(a) * 3, 4, 0, 7); f.fill();
        });
      });
      H.on(window, 'keydown', e => {
        if (e.metaKey || e.ctrlKey) return;
        if (e.key === 'Backspace') typed = typed.slice(0, -1);
        else if (e.key === 'Enter') {
          const q = typed.trim().toLowerCase(); if (!q) return;
          H.lose('said', typed.trim(), 'mirror');
          if (['eye', 'oracle', 'i see you'].includes(q)) { typed = ''; document.title = 'i see you too'; return H.after(1500, () => H.go('oracle')) }
          document.title = ANS[q] || [...typed.trim()].reverse().join('') + '?';
          typed = ''; quiet = Date.now() + 3500; H.blip(330, 2, .05); return;
        } else if (e.key.length === 1) typed += e.key;
        else return;
        document.title = typed ? '\u203a ' + [...typed].reverse().join('') : ' ';
      });
      H.on(stage, 'pointerdown', e => {
        if (!caught && Math.hypot(e.clientX - gx, e.clientY - gy) < (held > performance.now() ? 40 : 22)) {
          if (!H.arm('ghost')) { held = performance.now() + 9000; H.blip(2400, .8, .03); H.blip(1200, 2, .02, 'sine', H.bus, .1); H.whisper(H.pick(['it stopped', 'it is looking at you', 'don\u2019t move']), 3500); return }   // first touch: it stops copying you, and turns around
          caught = true; H.blip(2400, 2, .04); H.lose('caught', 'you caught yourself, once', 'mirror'); H.whisper('oh. it\u2019s you.', 4000); H.after(1200, () => H.go(H.fresh(['lost', 'witness', 'letters'])));
        }
      });
      H.on(stage, 'pointerdown', () => { if (held && Math.hypot(P.x - gx, P.y - gy) > 40) { held = 0; H.disarm() } });   // touch anywhere else and it goes back to copying you
      H.loop(dt => {
        const still = held > performance.now(), W = cv.w, Hh = cv.h, d = cv.dpr; tt += dt;
        if (dt > 0) { vX += ((P.x - plx) / dt - vX) * Math.min(1, dt * 6); vY += ((P.y - ply) / dt - vY) * Math.min(1, dt * 6) }
        stillT = Math.hypot(P.x - plx, P.y - ply) < 1 ? stillT + dt : 0; plx = P.x; ply = P.y;
        // it copies you a little late. sometimes not late at all. sometimes it goes first
        if ((modeT -= dt) <= 0) { const r = Math.random(); mode = mode ? 0 : r < .28 ? 1 : r < .5 ? 2 : 0; modeT = mode ? 1.8 + Math.random() * 2.6 : 5 + Math.random() * 9 }
        // and if you hold still long enough, it does not: it comes across the glass toward your hand
        wr = H.clamp(wr + (stillT > 11 && !still && !caught ? dt * .22 : -dt * 1.6), 0, 1);
        if (!still) { const lead = mode === 2 ? .32 : 0, k = Math.min(1, dt * (wr > 0 ? .25 + .3 * wr : mode === 1 ? 40 : mode === 2 ? 9 : 3.5));
          const tx = wr > 0 ? P.x + 30 : innerWidth - P.x - vX * lead, ty = wr > 0 ? P.y + 8 : P.y + vY * lead; gx += (tx - gx) * k; gy += (ty - gy) * k }
        const nr = Math.hypot(P.x - gx, P.y - gy), hot = nr < 22;   // close, it starts to tremble, as if it could feel you too
        if (!caught) stage.style.cursor = hot || (still && nr < 40) ? 'pointer' : '';
        // someone goes past the door behind you
        if ((nextPass -= dt) <= 0) { pass = .001; nextPass = 35 + Math.random() * 50 } if (pass) { pass += dt * .9; if (pass > 1) pass = 0 }
        fgx += (((gx / innerWidth - .5) * .16 + wr * .05) - fgx) * Math.min(1, dt * 1.2); warm += ((caught ? 1 : 0) - warm) * Math.min(1, dt * 2);
        g?.draw({ G: [fgx * Math.min(1.4, innerWidth / innerHeight), -.03 + (still ? .012 : 0) + .004 * Math.sin(tt * .9), still ? 0 : wr * .03 * Math.sin(tt * .35) + .006 * Math.sin(tt * .23)], PASS: pass ? Math.sin(pass * 3.1416) * .92 : 0, WARM: warm });
        // breath: yours where your hand rests, its own where it has stopped to look
        fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = `rgba(0,0,0,${Math.min(1, dt * .11)})`; fx.fillRect(0, 0, fb.width, fb.height); fx.globalCompositeOperation = 'source-over';
        if (stillT > .7) breathe(P.x, P.y - 22, dt * .16 * Math.max(0, Math.sin(tt * 1.15)) * Math.min(1, stillT / 3));
        if (still || wr > .5) breathe(gx + Math.sin(tt * 1.3) * 3, gy - 30, dt * .2 * Math.max(0, -Math.sin(tt * 1.15)), 28);
        x.clearRect(0, 0, W, Hh); x.imageSmoothingEnabled = true; x.globalAlpha = .6; x.drawImage(fb, 0, 0, W, Hh); x.globalAlpha = 1;
        // what you type is written in the fog by a finger, from the other side
        if (typed) { if (!ta) anchor = [H.clamp(P.x, innerWidth * .3, innerWidth * .7), H.clamp(P.y - 30, innerHeight * .2, innerHeight * .75)]; shown = typed; ta = Math.min(1, ta + dt * 2.5) } else ta = Math.max(0, ta - dt * .3);
        if (ta > 0 && shown) { let fs = 30 * d; x.font = `italic ${fs}px Georgia`; let tw = x.measureText(shown).width; if (tw > W * .8) { fs *= W * .8 / tw; x.font = `italic ${fs}px Georgia`; tw = W * .8 }
          const ax = anchor[0] * d, ay = anchor[1] * d, rx = tw / 2 + 110 * d, ry = 84 * d; x.save(); x.translate(ax, ay); x.scale(1, ry / rx); const pg = x.createRadialGradient(0, 0, 0, 0, 0, rx); pg.addColorStop(0, `rgba(206,214,228,${.17 * ta})`); pg.addColorStop(.35, `rgba(206,214,228,${.13 * ta})`); pg.addColorStop(.65, `rgba(206,214,228,${.055 * ta})`); pg.addColorStop(.85, `rgba(206,214,228,${.015 * ta})`); pg.addColorStop(1, 'rgba(206,214,228,0)'); x.fillStyle = pg; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore();
          x.save(); x.globalCompositeOperation = 'destination-out'; x.translate(ax, ay); x.scale(-1, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = x.lineCap = 'round'; x.fillStyle = x.strokeStyle = `rgba(0,0,0,${.92 * ta})`; x.lineWidth = 2.2 * d; x.strokeText(shown, 0, 0); x.fillText(shown, 0, 0); x.restore() }
        // the hand, with a little light of its own
        { const jx = nr < 80 ? (Math.random() - .5) * (80 - nr) / 25 : 0, hx = (gx + jx) * d, hy = gy * d, pulse = still ? .5 + .5 * Math.sin(tt * 4.2) : 0, cf = caught ? Math.min(1, warm * 1.5) : 0;
          const al = cf ? 1 : .2 + (hot ? .2 : 0) + (still ? .3 + .15 * pulse : 0) + wr * .18 + .04 * Math.sin(tt * 1.7), lr = (64 + (still ? 26 + 8 * pulse : 0) + cf * 160) * d, lg = x.createRadialGradient(hx, hy, 0, hx, hy, lr);
          lg.addColorStop(0, `rgba(196,208,240,${.1 + (hot ? .06 : 0) + (still ? .1 : 0) + cf * .6})`); lg.addColorStop(.35, `rgba(170,186,230,${.04 + (still ? .04 : 0) + cf * .25})`); lg.addColorStop(1, 'rgba(150,170,230,0)');
          x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = lg; x.beginPath(); x.arc(hx, hy, lr, 0, 7); x.fill();
          const sc = d * .64 * (1 + cf * .6 + (still ? .06 : 0)); x.translate(hx, hy); x.rotate((still ? 0 : -.12 + vX * -.00012) + wr * .15 * Math.sin(tt * .5)); x.scale(still && !caught ? sc : -sc, sc); x.globalAlpha = Math.min(1, al); x.drawImage(hand, -48, -70); if (cf) { x.globalAlpha = cf; x.drawImage(hand, -48, -70) } x.restore() }
        if (s) { const near = Math.max(0, 1 - Math.hypot(P.x - gx, P.y - gy) / 200); s.whine.gain.setTargetAtTime(near * near * .02, H.ac.currentTime, .1) }
      });
    },
    sound(ac, bus) {
      const low = H.gain(.03, bus); H.osc('sine', 70, low); H.lfo(.06, .012, low.gain);
      const whine = H.gain(0, bus); H.osc('sine', 2400, whine); H.osc('sine', 2403, whine);
      // the tube over the glass, and the vent
      const bz = H.gain(.012, bus); H.osc('sawtooth', 120, H.filter('bandpass', 360, 6, bz)); H.lfo(.37, .004, bz.gain);
      const vg = H.gain(.08, bus), vf = H.filter('bandpass', 240, 1.2, vg); H.noise(vf); H.lfo(.04, 60, vf.frequency);
      // a tap that was not quite turned off
      H.sometimes(2200, 7000, () => { const p = 1500 + Math.random() * 900; H.blip(p, .07, .014); H.blip(p * .62, .12, .008, 'sine', H.bus, .06) });
      // pipes in the wall: someone else in the building is running a bath
      const wall = H.filter('lowpass', 420, .7, bus);
      H.sometimes(12000, 36000, () => { if (Math.random() < .5) { let w = 0; for (let i = 0, n = 4 + Math.random() * 4; i < n; i++) { H.thud(170 + Math.random() * 40, .2, .3 * Math.pow(.8, i), wall, w); w += .16 + i * .05 } } else H.hush(700, 2, .15, 1.5, 4, wall) });
      // breath on the glass, from the other side
      H.sometimes(20000, 55000, () => H.hush(1400, .8, .04, 1.2, 2.4));
      s = { whine };
    }
  });
}
