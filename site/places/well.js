// The well: a fall into a pattern that never ends — until the machine can no longer see.
// Fall: scroll / drag down / hold. The sound is a tone that descends forever.
{
  let s = null;
  const FRAG = `
uniform float DEPTH,SPIN;
vec3 pal(float t){return .5+.5*cos(6.283*(vec3(1.,.9,.8)*t+vec3(.05,.15,.3)));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  float a=SPIN;uv*=mat2(cos(a),-sin(a),sin(a),cos(a));
  vec2 c=vec2(-.743643887037151,.131825904205330)+uv*3.*exp(-DEPTH);
  vec2 z=vec2(0.);float it=0.;float mx=120.+DEPTH*28.;
  for(int i=0;i<520;i++){
    if(float(i)>mx)break;
    z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
    if(dot(z,z)>256.)break;
    it+=1.;
  }
  vec3 col=vec3(0.);
  if(it<mx){
    float sm=it-log2(log2(dot(z,z)))+4.;
    float k=sm*.035+DEPTH*.06-T*.02;
    col=pal(k)*(.35+.65*pow(.5+.5*sin(sm*.4),2.));
    col*=vec3(1.,.82,.55);
    col=pow(col,vec3(1.3));
  }
  col*=1.-.55*length(uv);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+T)*43758.)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;
  const SAY = [[1.5, 'deeper'], [3.5, 'the pattern was here before you'], [5.5, 'every edge contains the whole'], [7.5, 'it does not end. it only repeats'], [9.5, 'this is as far as the machine can see'], [11.6, 'beyond this, only you'], [13.2, '']];
  H.place('well', {
    title: 'the well', color: '#c9a050', wet: .8, out: 2200,
    enter() {
      s = null;
      const st = { d: 0, v: .04, gone: false, said: 0, ph: 0 };
      const g = H.shader(FRAG, { scale: .5 });
      const txt = H.el('div', 'display:flex;align-items:center;justify-content:center;color:rgba(255,230,180,0);font:italic 16px Georgia;letter-spacing:.08em;pointer-events:none;transition:color 3s;text-shadow:0 0 12px #000');
      let drag = null;
      H.on(window, 'wheel', e => { st.v += Math.max(0, e.deltaY) * .0015 }, { passive: true });
      let moved = 0, t0 = 0;
      H.on(stage, 'pointerdown', e => { drag = e.clientY; moved = 0; t0 = performance.now() });
      H.on(window, 'pointermove', e => { if (drag != null) { moved += Math.abs(e.clientY - drag); st.v += Math.max(0, e.clientY - drag) * .005; drag = e.clientY } });
      H.on(window, 'pointerup', e => { if (drag != null && moved < 8 && performance.now() - t0 < 350) pebble(e.clientX, e.clientY); drag = null });
      // a quick touch drops a pebble. it spirals in toward the middle, and you listen for it to land. sometimes it doesn't
      const pebble = (px, py) => {
        const p = H.el('div', `left:${px - 3}px;top:${py - 3}px;right:auto;bottom:auto;width:6px;height:6px;border-radius:50%;background:#ffe6b4;box-shadow:0 0 8px #ffd890;pointer-events:none;transition:transform 2.6s cubic-bezier(.3,0,.9,.6),opacity 2.6s ease-in`);
        requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = `translate(${innerWidth / 2 - px}px,${innerHeight / 2 - py}px) rotate(400deg) scale(.1)`; p.style.opacity = 0 }));
        [0, .5, 1, 1.5, 2].forEach((w, i) => H.blip(900 * Math.pow(.7, i), .25, .02, 'sine', H.bus, w));
        const ok = Math.random() < .8; H.after(ok ? 3500 + Math.random() * 3000 : 6000, () => { if (ok) { H.thud(400, .5, .12); H.blip(1600, .8, .01) } else H.whisper('it has not landed yet', 3500) });
        H.after(2700, () => p.remove());
      };
      H.loop((dt, now) => {
        st.v = Math.min(1.5, st.v * Math.pow(.6, dt) + (P.down ? .8 : 0) * dt + .06 * dt);   // drifts down by itself in about two minutes; hold to plunge
        st.d += st.v * dt; st.ph += st.v * dt * .6;
        while (st.said < SAY.length && st.d > SAY[st.said][0]) {
          const t = SAY[st.said++][1];
          if (!t) { if (!st.gone) { st.gone = true; H.mem.bottomed = (H.mem.bottomed || 0) + 1; H.lose('bottom', 'you reached the bottom of the well', 'well'); H.go(H.fresh(['', 'under', 'sea', 'stairwell', 'nowhere/the-bottom-of-the-well'])) } }
          else { txt.textContent = t; txt.style.color = 'rgba(255,230,180,.7)'; H.after(3000, () => { txt.style.color = 'rgba(255,230,180,0)' }) }
        }
        g?.draw({ DEPTH: st.d, SPIN: now * .03 + st.d * .2 });
        if (s) {   // the endless falling tone
          const t = H.ac.currentTime;
          s.vs.forEach((v, i) => {
            const pos = ((i - st.ph) % 8 + 8) % 8, f = 30 * Math.pow(2, pos);
            v.o.frequency.setTargetAtTime(f, t, .05);
            v.g.gain.setTargetAtTime(.05 * Math.pow(Math.sin(Math.PI * pos / 8), 2), t, .05);
          });
        }
      });
    },
    sound(ac, bus) {
      const out = H.filter('lowpass', 2500, .5, bus);
      s = { vs: [...Array(8)].map(() => { const g = H.gain(0, out); return { g, o: H.osc('sine', 100, g) } }) };
      H.noise(H.filter('bandpass', 90, 1, H.gain(.04, bus)));
    }
  });
}
