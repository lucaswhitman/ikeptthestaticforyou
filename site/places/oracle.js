// The eye: it watches you. Type a question and press enter. It answers, after its fashion.
{
  let s = null;
  const FRAG = `
uniform vec2 LOOK;uniform float LID,DIL;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
#define EW .58
float shp(float x){float q=clamp(x/EW,-1.,1.);return max(0.,1.-q*q);}
float lidLo(float x){float q=x/EW;return -.155*pow(shp(x),.9)*(1.+.12*q)*(1.-LID*.2);}
float lidUp(float x){float q=x/EW;float o=.215*pow(shp(x),.72)*(1.-.14*q);return mix(lidLo(x)+.004,o,1.-LID);}
float skinH(vec2 p){
  float s=shp(p.x),up=lidUp(p.x),lo=lidLo(p.x);
  float hh=.06*s*smoothstep(0.,.03,p.y-up)*smoothstep(.17,.04,p.y-up);
  hh-=.025*s*exp(-pow((p.y-(up+.14*s+.035))/.014,2.));
  hh+=.09*smoothstep(.22,.62,p.y);
  hh+=.035*s*exp(-pow((p.y-(lo-.09))/.05,2.))-.025*s*exp(-pow((p.y-(lo-.17))/.022,2.));
  vec2 oc=p-vec2(EW,.0);
  hh+=.0012*sin(atan(oc.y,oc.x)*31.+n(p*14.)*5.)*smoothstep(.0,.1,oc.x)*exp(-length(oc)*6.);
  hh+=(fbm(p*150.)-.5)*.0011+(n(p*520.)-.5)*.0004;
  return hh;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  uv/=min(1.,R.x/R.y/1.55);
  vec3 L=normalize(vec3(-.5,.6,.65));
  float up=lidUp(uv.x),lo=lidLo(uv.x),xn=uv.x/EW;
  vec3 col;
  if(uv.y<up&&uv.y>lo&&abs(xn)<1.){
    float Rb=.62;
    vec3 nb=vec3(uv,sqrt(max(Rb*Rb-dot(uv,uv),0.)))/Rb;
    vec3 g=normalize(vec3(LOOK,1.));
    float ang=acos(clamp(dot(nb,g),-1.,1.)),IA=.385,rho=ang/IA;
    vec3 tu=normalize(cross(vec3(0,1,0),g)),tv=cross(g,tu);
    float th=atan(dot(nb,tv),dot(nb,tu));
    // the white of the eye: warm, pinker toward the corners, threaded with vessels
    float edge=smoothstep(.25,1.,abs(xn));
    vec3 sc=mix(vec3(.87,.83,.79),vec3(.82,.6,.56),edge*.65);
    float v1=abs(n(uv*13.+n(uv*5.)*2.5)-.5),v2=abs(n(uv*38.+7.)-.5);
    float far=smoothstep(1.3,2.4,rho);
    sc=mix(sc,vec3(.68,.18,.17),smoothstep(.018,.0,v1)*smoothstep(.5,.72,n(uv*4.+9.))*far*.9);
    sc=mix(sc,vec3(.76,.38,.35),smoothstep(.009,0.,v2)*smoothstep(.45,.7,n(uv*7.+2.))*far*.35);
    col=sc;
    if(rho<1.08){
      float pr=DIL/IA+.012*(n(vec2(th*5.,3.))-.5);
      float fib=fbm(vec2(th*26.,rho*3.2))*.6+fbm(vec2(th*72.,rho*9.))*.4;
      float crypt=smoothstep(.55,.78,fbm(vec2(th*6.5,rho*2.4+3.)));
      vec3 ir=mix(vec3(.6,.43,.16),vec3(.33,.43,.47),smoothstep(pr+.06,.58,rho));
      ir*=.5+.8*fib;ir*=1.-crypt*.5;
      float cr=.44+.05*n(vec2(th*9.,1.));
      ir+=vec3(.22,.17,.1)*smoothstep(.045,0.,abs(rho-cr))*.7;
      ir*=mix(1.,.22,smoothstep(.76,1.,rho));
      ir=mix(ir,vec3(.012,.009,.009),smoothstep(pr+.014,pr-.006,rho));
      col=mix(col,ir,smoothstep(1.03,.97,rho));
    }
    col*=.5+.55*max(dot(nb,L),0.);
    // the cornea: a wet bulge that catches a window of light
    vec3 nc=normalize(nb+g*.5*smoothstep(1.15,0.,rho));
    vec3 rf=reflect(vec3(0,0,-1),nc);
    vec2 wd=rf.xy-vec2(-.4,.42);
    float win=smoothstep(.12,.07,abs(wd.x))*smoothstep(.085,.045,abs(wd.y));
    win*=1.-.6*smoothstep(.006,0.,abs(wd.x))-.6*smoothstep(.006,0.,abs(wd.y));
    float spec=win*1.05+pow(max(dot(rf,normalize(vec3(.35,.2,1.))),0.),500.)*.5+pow(max(dot(rf,L),0.),24.)*.07;
    col+=vec3(1.,.98,.95)*spec;
    float dUp=up-uv.y,dLo=uv.y-lo;
    col*=mix(.18,1.,smoothstep(0.,.1,dUp))*mix(.55,1.,smoothstep(0.,.045,dLo));
    col+=vec3(.95,.9,.9)*smoothstep(.005,0.,abs(dLo-.005))*.4;
    float car=smoothstep(.07,.0,length((uv-vec2(-EW+.05,-.005))*vec2(1.,1.5)));
    col=mix(col,vec3(.72,.36,.36)*(.75+.35*n(uv*70.)),car*.9);
  }else{
    // skin, lit from above, with pores, a crease, and the soft bag beneath
    vec2 e=vec2(.0015,0.);
    float hx=skinH(uv+e)-skinH(uv-e),hy=skinH(uv+e.yx)-skinH(uv-e.yx);
    vec3 nr=normalize(vec3(-hx,-hy,2.*e.x));
    float dif=max(dot(nr,L),0.);
    vec3 sk=vec3(.78,.56,.46)*(.85+.3*n(uv*9.));
    float near=min(abs(uv.y-up),abs(uv.y-lo));
    sk=mix(sk,vec3(.72,.42,.38),smoothstep(.06,0.,near)*.5);
    col=sk*(.42+.62*(dif*.7+.3))+vec3(.5,.15,.1)*.08;
    col+=pow(max(dot(reflect(vec3(0,0,-1),nr),L),0.),18.)*.07;
    if(near<.007&&abs(xn)<1.02)col=mix(col,vec3(.66,.33,.31)+.25*pow(max(dot(reflect(vec3(0,0,-1),nr),L),0.),40.),.85);
    float s=shp(uv.x);
    float t=uv.y-up;
    if(t>0.&&s>0.){
      float acc=0.;
      for(int k=0;k<3;k++){float fk=float(k);
        float lane=(uv.x-t*t*(9.+fk*3.)*(xn+.15+fk*.12))*(95.+fk*45.)+fk*.37;
        float id=floor(lane),r1=h(vec2(id,3.+fk)),r2=h(vec2(id,8.+fk));
        lane+=t*t*(18.+fk*9.)*(r2-.5)+t*(r1-.5)*3.;
        float len=(.04+.09*r1*r1)*pow(s,.45)*(1.-fk*.18);
        float w=.3*pow(max(1.-t/len,0.),.9);
        acc=max(acc,step(t,len)*smoothstep(w,w*.15,abs(fract(lane)-.5))*step(.22+fk*.12,r2)*(.55+.4*r1));}
      col*=1.-.4*exp(-t*110.)*smoothstep(0.,.25,s);
      col=mix(col,vec3(.03,.022,.018),acc);
    }
    float t2=lo-uv.y;
    if(t2>0.&&s>0.){
      float lane=(uv.x+t2*t2*3.*xn)*60.;
      float len=(.015+.03*h(vec2(floor(lane),9.)))*s;
      float w=.12*(1.-t2/len);
      col=mix(col,vec3(.08,.06,.055),step(t2,len)*smoothstep(w,w*.25,abs(fract(lane)-.5))*.45*step(.55,h(vec2(floor(lane),5.))));
    }
  }
  col*=smoothstep(1.05,.18,length(uv*vec2(.82,1.45)));
  col+=(h(gl_FragCoord.xy+fract(T))-.5)*.025;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.95)),1.);
}`;
  const A = ['yes. but not in this life.', 'no. and that is a mercy.', 'it already happened. you were asleep.', 'ask the {p}.', 'the answer is buried in the {p}.', 'you know. you have always known.', 'not yet.', 'only if you stop asking.', 'it is the wrong question, but it is yours.', 'go down. ask again at the bottom of the {p}.', 'the {p} remembers. i only watch.', 'everything you lose is kept. look in the {p}.', 'i see you. that is all i can do.', 'once, for a moment. then never again.', 'the door you want is the one you are afraid of.'];
  const PL = { garden: 'garden', snow: 'snow', sea: 'sea', well: 'well', library: 'library', mirror: 'mirror', sigil: 'sigil', 'lost and found': 'lost', machine: 'machine', orrery: 'orrery', kitchen: 'kitchen', attic: 'attic', 'empty pool': 'pool', 'waiting room': 'waiting', stars: 'orbit', 'letter you never sent': 'letters' };
  H.place('oracle', {
    title: 'the eye', color: '#d0b0ff', wet: .8, ownKeys: true,
    fav() { H.favicon(f => { f.fillStyle = '#000'; f.fillRect(0, 0, 32, 32); f.fillStyle = '#c90'; f.beginPath(); f.arc(16, 16, 9, 0, 7); f.fill(); f.fillStyle = '#000'; f.beginPath(); f.arc(16, 16, 4, 0, 7); f.fill() }) },
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: .8 }), m = H.mem;
      const box = H.el('div', 'display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:9vh;box-sizing:border-box;pointer-events:none');
      const ans = H.el('div', 'font:italic 19px Georgia;color:rgba(230,210,255,0);transition:color 2.5s;text-align:center;max-width:80vw;min-height:1.5em;margin-bottom:22px;pointer-events:auto;text-shadow:0 0 18px #000', box);
      const inp = H.el('input', 'pointer-events:auto;background:transparent;border:0;border-bottom:1px solid rgba(200,180,255,.15);outline:0;color:#bba8dd;font:15px Georgia;text-align:center;width:min(480px,80vw);padding:6px', box);
      inp.placeholder = ''; inp.maxLength = 120; inp.autocomplete = 'off';
      H.after(400, () => inp.focus());
      // it tells you what it wants, once, quietly; and there is always a way to look away
      ans.textContent = H.pick(['ask.', 'ask me something.', 'you may ask one thing. then another.']);
      H.after(1500, () => { if (!st.asked) ans.style.color = 'rgba(230,210,255,.45)' });
      const away = H.el('div', 'margin-top:26px;font:italic 12px Georgia;letter-spacing:.12em;color:rgba(200,180,255,0);transition:color 4s;pointer-events:auto;cursor:pointer', box);
      away.textContent = 'look away';
      H.after(9000, () => { away.style.color = 'rgba(200,180,255,.32)' });
      away.onmouseenter = () => { away.style.color = 'rgba(220,200,255,.8)' }; away.onmouseleave = () => { away.style.color = 'rgba(200,180,255,.32)' };
      away.onclick = () => { st.closing = 9; H.after(900, () => H.go(H.fresh(Object.values(PL)))) };
      H.on(window, 'keydown', e => { if (e.key === 'Escape') away.onclick() });
      // it only answers questions. tell it something and it just looks at you
      const QW = /^(who|what|when|where|why|how|which|whose|whom|is|are|am|was|were|do|does|did|will|would|should|shall|can|could|may|might|must|have|has|had|if|tell me|should i)\b/i;
      const NOT = ['that is not a question.', 'ask.', 'i only answer questions.', 'you are telling me. i already know.', 'say it like you want to know.', 'mm.', 'and?'];
      H.on(stage, 'pointerdown', e => { if (e.target !== inp && !e.target.dataset?.go) setTimeout(() => inp.focus(), 0);
        const ux = (e.clientX - innerWidth / 2) / innerHeight, uy = (innerHeight / 2 - e.clientY) / innerHeight;
        if (Math.abs(ux) < .58 && Math.abs(uy) < .22 && st.closing <= 0) { st.closing = .45; st.dil = .035; if (s) H.thud(90, .25, .12) } });   // poke the eye: it flinches shut and the pupil pins down to nothing
      ans.onclick = e => { const d = e.target.dataset?.go; if (d) H.go(d) };
      const st = { lid: 1, blinkT: 2, dil: .1, look: [0, 0], sac: [0, 0], sacT: .5, closing: 0, t: 0 };
      inp.onkeydown = e => {
        if (e.key !== 'Enter') { st.dil = Math.min(.2, st.dil + .006); return }   // it widens as you type
        const q = inp.value.trim(); if (!q) return; inp.value = ''; st.asked = 1;
        if (!q.endsWith('?') && !QW.test(q)) {   // not a question: no answer, just a long look
          ans.style.color = 'rgba(230,210,255,0)'; st.dil = .16;
          H.after(900, () => { ans.textContent = H.pick(NOT); ans.style.color = 'rgba(230,210,255,.5)' });
          return;
        }
        const r = H.rng(H.hash(q.toLowerCase())), p = H.pick(Object.keys(PL), r);
        const tpl = H.pick(A, r), a = tpl.replace('{p}', p);
        st.closing = 1.6; ans.style.color = 'rgba(230,210,255,0)';
        H.after(1600, () => {
          m.asked = m.asked || []; const ql = q.toLowerCase(), before = m.asked.find(x => x.q === ql), other = m.asked.filter(x => x.q !== ql);
          const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
          const mem = before ? `you asked me that ${H.ago(before.at)}. i have not changed.` : other.length && Math.random() < .18 ? `you once asked me \u201c${esc(H.pick(other).q)}\u201d. you already knew.` : '';
          if (!before) { m.asked.push({ q: ql, at: Date.now() }); if (m.asked.length > 30) m.asked.shift(); H.save() }
          ans.innerHTML = (mem ? `<div style="font-size:13px;opacity:.55;margin-bottom:8px">${mem}</div>` : '') + a.replace(p, `<span data-go="${PL[p]}" style="border-bottom:1px solid rgba(220,190,255,.6);cursor:pointer" onmouseenter="this.style.color='#fff'" onmouseleave="this.style.color=''">${p}</span>`);
          ans.style.color = 'rgba(230,210,255,.85)'; st.dil = .075;
          H.lose('asked', `${q} \u2014 \u201c${a}\u201d`, 'oracle');
          if (s) {   // its own recorded voice, slowed so it sits low and strange; the browser's whisper if not recorded
            const ai = A.indexOf(tpl), name = A[ai].includes('{p}') ? `oracle_${ai}_${PL[p]}` : `oracle_${ai}`;
            const v = H.clip(name, .9, false, () => H.say(a, .3, .55, .5, ['Whisper', 'Samantha (Enhanced)']));
            if (v) { v.preservesPitch = false; v.playbackRate = .86 }
          }
        });
      };
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt) => {
        // real eyes do not glide: they jump (saccades), then hold with a faint tremor
        st.t += dt; st.sacT -= dt;
        if (st.sacT <= 0) { st.sacT = .25 + Math.random() * 1.3; st.sac = [(P.nx - .5) * .6 + (Math.random() - .5) * .04, (.5 - P.ny) * .3 + (Math.random() - .5) * .03] }
        const k = Math.min(1, dt * 28);
        st.look[0] += (st.sac[0] - st.look[0]) * k + (Math.random() - .5) * .002; st.look[1] += (st.sac[1] - st.look[1]) * k + (Math.random() - .5) * .002;
        st.blinkT -= dt;
        let want = 0;
        if (st.closing > 0) { st.closing -= dt; want = 1 }
        else if (st.blinkT < 0) { want = 1; if (st.blinkT < -.15) st.blinkT = 2 + Math.random() * 6 }
        st.lid += (want - st.lid) * Math.min(1, dt * (want ? 22 : 9));
        if (!want && st.lid < .02 && Math.random() < .002) st.blinkT = .05;   // sometimes, a second blink
        st.dil += (.1 + .01 * Math.sin(st.t * 1.7) + .008 * Math.sin(st.t * 3.1) - st.dil) * dt * .4;   // the pupil never quite holds still
        g?.draw({ LOOK: st.look, LID: st.lid, DIL: st.dil });
        if (s) s.g.gain.setTargetAtTime(.02 + st.dil * .12, H.ac.currentTime, .3);
      });
    },
    sound(ac, bus) {
      const g = H.gain(.04, H.filter('lowpass', 400, 2, bus));
      [36.7, 55, 73.4].forEach(f => H.osc('sawtooth', f, g));
      s = { g };
    }
  });
}
