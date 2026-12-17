// The stillness: only opens if you stop moving for long enough. Moving ends it.
{
  let s = null;
  const FRAG = `
uniform float AGE;
float rect(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}
vec3 pal(float t,vec3 o){return .5+.5*cos(6.283*(t+o));}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float t=T*.012;
  vec2 w=uv+.006*vec2(sin(uv.y*9.+T*.2),cos(uv.x*7.-T*.17));
  vec3 bg=pal(t,vec3(.0,.1,.2))*vec3(.45,.18,.22);
  vec3 c1=pal(t+.33,vec3(.05,.25,.45))*vec3(.85,.35,.25);
  vec3 c2=pal(t+.6,vec3(.3,.2,.1))*vec3(.25,.2,.45);
  vec3 c=bg;
  c=mix(c,c1,rect(w,vec2(.5,.66),vec2(.36,.19),.035+.01*sin(T*.21)));
  c=mix(c,c2,rect(w,vec2(.5,.3),vec2(.36,.13),.045+.01*sin(T*.13)));
  c*=smoothstep(0.,10.,AGE);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+T)*43758.)-.5)*.025;
  gl_FragColor=vec4(c,1.);
}`;
  const CHORDS = [[110, 164.8, 196, 246.9, 261.6], [87.3, 130.8, 164.8, 220, 261.6], [98, 146.8, 196, 246.9, 293.7], [82.4, 123.5, 146.8, 196, 246.9]];
  H.place('stillness', {
    title: '.', color: '#5a2a3a', noStill: true, out: 400, wet: .9,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .5 }), t0 = performance.now(), start = { x: P.x, y: P.y };
      const txt = H.el('div', 'display:flex;align-items:center;justify-content:center;color:rgba(255,240,230,0);font:italic 15px Georgia;transition:color 8s;pointer-events:none');
      let broken = false, late = false;
      const wake = () => {
        if (broken || performance.now() - t0 < 2000) return; broken = true;
        H.lose('broke', 'you moved, and the stillness ended', 'stillness');
        H.go(late ? H.fresh(['cathedral', 'orbit', 'pool', 'attic']) : H.prevPath || '');   // stay long enough and waking leads somewhere else
      };
      H.on(window, 'pointermove', e => { if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) wake() });
      H.on(window, 'keydown', wake); H.on(window, 'wheel', wake);   // a press held without moving is allowed: it deepens the stillness
      let age = 0, said = 0;   // time passes three times faster while you hold a press without moving
      const LINES = [[45, () => { txt.textContent = 'thank you for staying'; txt.style.color = 'rgba(255,240,230,.5)' }], [70, () => { txt.style.color = 'rgba(255,240,230,0)' }], [150, () => { late = true; txt.textContent = 'you can go now'; txt.style.color = 'rgba(255,240,230,.4)' }]];
      H.mem.stillness = (H.mem.stillness || 0) + 1;
      H.loop(dt => {
        age += dt * (P.down ? 3 : 1);
        while (said < LINES.length && age >= LINES[said][0]) LINES[said++][1]();
        g?.draw({ AGE: age });
      });
    },
    sound(ac, bus) {
      const out = H.filter('lowpass', 900, .5, bus);
      const vs = CHORDS[0].map((f, i) => { const g = H.gain(0, out); g.gain.setTargetAtTime(.05, ac.currentTime + i * 1.5, 3); return H.osc(i % 2 ? 'triangle' : 'sine', f, g) });
      let k = 0;
      H.every(13000, () => { k = (k + 1) % CHORDS.length; vs.forEach((o, i) => o.frequency.setTargetAtTime(CHORDS[k][i], H.ac.currentTime + i * .6, 2.5)) });
      s = { vs };
    }
  });
}
