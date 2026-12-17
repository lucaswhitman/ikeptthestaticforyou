// The eye: it watches you. Type a question and press enter. It answers, after its fashion.
{
  let s = null;
  const FRAG = `
uniform vec2 LOOK;uniform float LID,DIL;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 col=vec3(.012,.008,.02);
  float vein=pow(abs(sin(atan(uv.y,uv.x)*7.+n(uv*3.+T*.05)*6.)),40.)*smoothstep(1.2,.3,length(uv));
  col+=vec3(.25,.02,.05)*vein*.25;
  vec2 e=uv/vec2(.62,.36);
  float lidOpen=.36*(1.-LID);
  float top=lidOpen*(1.-uv.x*uv.x/.38),bot=-lidOpen*(1.-uv.x*uv.x/.38);
  if(uv.y<top&&uv.y>bot&&abs(uv.x)<.62){
    float r=length(uv-LOOK);
    vec3 sc=mix(vec3(.85,.8,.74),vec3(.55,.35,.33),smoothstep(.2,.62,length(uv)));
    sc+=vec3(.4,0.,0.)*pow(abs(sin(atan(uv.y,uv.x)*13.+n(uv*9.)*4.)),60.)*.4;
    col=sc;
    float a=atan(uv.y-LOOK.y,uv.x-LOOK.x);
    float fib=n(vec2(a*20.,r*30.))*.6+n(vec2(a*60.,r*8.-T*.1))*.4;
    vec3 iris=mix(vec3(.1,.25,.2),vec3(.85,.6,.15),fib*smoothstep(.04,.17,r));
    iris*=.6+.6*fib;
    col=mix(col,iris,smoothstep(.172,.165,r));
    col=mix(col,vec3(0.),smoothstep(.172,.18,r)*smoothstep(.2,.18,r)*.8);
    col=mix(col,vec3(.0),smoothstep(DIL+.004,DIL,r));
    col+=vec3(1.)*smoothstep(.025,.0,length(uv-LOOK-vec2(-.05,.05)))*.8;
    float edge=min(top-uv.y,uv.y-bot);
    col*=smoothstep(0.,.05,edge);
  }
  col*=1.-.5*length(uv);
  col+=(h(gl_FragCoord.xy+T)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;
  const A = ['yes. but not in this life.', 'no. and that is a mercy.', 'it already happened. you were asleep.', 'ask the {p}.', 'the answer is buried in the {p}.', 'you know. you have always known.', 'not yet.', 'only if you stop asking.', 'it is the wrong question, but it is yours.', 'go down. ask again at the bottom of the {p}.', 'the {p} remembers. i only watch.', 'everything you lose is kept. look in the {p}.', 'i see you. that is all i can do.', 'once, for a moment. then never again.', 'the door you want is the one you are afraid of.'];
  const PL = { garden: 'garden', snow: 'snow', sea: 'sea', well: 'well', library: 'library', mirror: 'mirror', sigil: 'sigil', 'lost and found': 'lost', machine: 'machine', orrery: 'orrery' };
  H.place('oracle', {
    title: 'the eye', color: '#d0b0ff', wet: .8, ownKeys: true,
    fav() { H.favicon(f => { f.fillStyle = '#000'; f.fillRect(0, 0, 32, 32); f.fillStyle = '#c90'; f.beginPath(); f.arc(16, 16, 9, 0, 7); f.fill(); f.fillStyle = '#000'; f.beginPath(); f.arc(16, 16, 4, 0, 7); f.fill() }) },
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .6 });
      const box = H.el('div', 'display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:9vh;box-sizing:border-box;pointer-events:none');
      const ans = H.el('div', 'font:italic 19px Georgia;color:rgba(230,210,255,0);transition:color 2.5s;text-align:center;max-width:80vw;min-height:1.5em;margin-bottom:22px;pointer-events:auto;text-shadow:0 0 18px #000', box);
      const inp = H.el('input', 'pointer-events:auto;background:transparent;border:0;border-bottom:1px solid rgba(200,180,255,.15);outline:0;color:#bba8dd;font:15px Georgia;text-align:center;width:min(480px,80vw);padding:6px', box);
      inp.placeholder = ''; inp.maxLength = 120; inp.autocomplete = 'off';
      H.after(400, () => inp.focus());
      H.on(stage, 'pointerdown', e => { if (e.target !== inp && !e.target.dataset?.go) setTimeout(() => inp.focus(), 0) });
      ans.onclick = e => { const d = e.target.dataset?.go; if (d) H.go(d) };
      const st = { lid: 1, blinkT: 2, dil: .05, look: [0, 0], closing: 0 };
      inp.onkeydown = e => {
        if (e.key !== 'Enter') { st.dil = Math.min(.12, st.dil + .006); return }
        const q = inp.value.trim(); if (!q) return; inp.value = '';
        const r = H.rng(H.hash(q.toLowerCase())), p = H.pick(Object.keys(PL), r);
        const a = H.pick(A, r).replace('{p}', p);
        st.closing = 1.6; ans.style.color = 'rgba(230,210,255,0)';
        H.after(1600, () => {
          ans.innerHTML = a.replace(p, `<span data-go="${PL[p]}" style="border-bottom:1px solid rgba(220,190,255,.5);cursor:default">${p}</span>`);
          ans.style.color = 'rgba(230,210,255,.85)'; st.dil = .03;
          H.lose('asked', `${q} \u2014 \u201c${a}\u201d`, 'oracle');
          if (s) H.say(a, .2, .6, .5);
        });
      };
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt) => {
        const tx = (P.nx - .5) * .22, ty = (.5 - P.ny) * .1;
        st.look[0] += (tx - st.look[0]) * Math.min(1, dt * 4); st.look[1] += (ty - st.look[1]) * Math.min(1, dt * 4);
        st.blinkT -= dt;
        let want = 0;
        if (st.closing > 0) { st.closing -= dt; want = 1 }
        else if (st.blinkT < 0) { want = 1; if (st.blinkT < -.15) st.blinkT = 2 + Math.random() * 6 }
        st.lid += (want - st.lid) * Math.min(1, dt * (want ? 14 : 5));
        st.dil += (.05 + .02 * Math.sin(performance.now() / 900) - st.dil) * dt * .5;
        g?.draw({ LOOK: st.look, LID: st.lid, DIL: st.dil });
        if (s) s.g.gain.setTargetAtTime(.03 + st.dil * .3, H.ac.currentTime, .3);
      });
    },
    sound(ac, bus) {
      const g = H.gain(.04, H.filter('lowpass', 400, 2, bus));
      [36.7, 55, 73.4].forEach(f => H.osc('sawtooth', f, g));
      s = { g };
    }
  });
}
