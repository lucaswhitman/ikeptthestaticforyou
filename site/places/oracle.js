// The eye: it watches you. Type a question and press enter. It answers, after its fashion.
{
  let s = null;
  const FRAG = `
uniform vec2 LOOK;uniform float LID,DIL,CY,WET,TWO,TEAR,TRL;uniform vec3 WIN;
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
  // age: crow's feet that do not fan evenly, fine lines under the eye that follow the lid, the lid's own creases
  vec2 oc=p-vec2(EW,.0);
  float w1=n(p*vec2(9.,30.));
  hh+=.0016*sin(atan(oc.y,oc.x)*23.+n(p*14.)*9.)*smoothstep(.0,.1,oc.x)*exp(-length(oc)*5.)*(.25+w1);
  float dl=lo-p.y,du=p.y-up;
  hh+=.0011*sin((p.y-lo*.75)*250.+w1*8.)*smoothstep(.006,.04,dl)*smoothstep(.27,.08,dl)*s*(.35+n(p*6.+3.));
  hh+=.0008*sin((p.y-up*.9)*330.+w1*7.)*smoothstep(.004,.02,du)*smoothstep(.14,.05,du)*s;
  // pores are pits, not bumps
  hh+=(fbm(p*150.)-.5)*.0012-.0007*smoothstep(.6,.9,n(p*310.));
  return hh;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;uv.y-=CY;
  float SC=min(1.,R.x/R.y/1.55),px=1./(R.y*SC);
  uv/=SC;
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
    // the white of the eye: warm, pinker toward the corners, threaded with fine vessels that run in from the corners
    float edge=smoothstep(.25,1.,abs(xn));
    vec3 sc=mix(vec3(.87,.83,.79),vec3(.82,.6,.56),edge*.65+WET*.22);
    vec2 ue=uv-LOOK*.6;   // they ride the ball, so they slide when it looks
    float hg=.2*pow(shp(ue.x),.8)+.02,yv=ue.y/hg;
    float f1=yv*1.5+n(vec2(ue.x*7.,1.))*2.6+.3,f2=yv*3.1+n(vec2(ue.x*13.,5.))*3.2,f3=yv*6.3+n(vec2(ue.x*23.,9.))*3.4;
    float far=smoothstep(1.2,2.3,rho)*(.4+.6*edge+WET*.7)*smoothstep(.97,.78,abs(ue.x/EW));
    sc=mix(sc,vec3(.7,.24,.23),smoothstep(.0034,.0006,abs(fract(f1)-.5)*hg/1.5)*smoothstep(.4,.7,n(vec2(ue.x*2.5+floor(f1)*3.7,floor(f1))))*far*.6);
    sc=mix(sc,vec3(.75,.33,.31),smoothstep(.0026,.0004,abs(fract(f2)-.5)*hg/3.1)*smoothstep(.5,.75,n(vec2(ue.x*4.+floor(f2)*5.3,floor(f2))))*far*.5);
    sc=mix(sc,vec3(.8,.45,.43),smoothstep(.002,.0003,abs(fract(f3)-.5)*hg/6.3)*smoothstep(.55,.8,n(vec2(ue.x*7.+floor(f3)*2.9,floor(f3))))*far*.4);
    col=sc;
    if(rho<1.08){
      vec2 id=vec2(cos(th),sin(th));
      // the iris lies deeper than the cornea: the pupil sits a little behind where the gaze points, and the rim shades one side and lights the other
      float rp=length(rho*id+LOOK*.22);
      float pr=DIL/IA+.012*(n(vec2(th*5.,3.))-.5);
      float fib=fbm(vec2(th*26.,rho*3.2))*.6+fbm(vec2(th*72.,rho*9.))*.4;
      float crypt=smoothstep(.55,.78,fbm(vec2(th*6.5,rho*2.4+3.)));
      vec3 ir=mix(vec3(.6,.43,.16),vec3(.33,.43,.47),smoothstep(pr+.06,.58,rp));
      ir*=.5+.8*fib;ir*=1.-crypt*.5;
      float cr=.44+.05*n(vec2(th*9.,1.));
      ir+=vec3(.22,.17,.1)*smoothstep(.045,0.,abs(rp-cr))*.7;
      float cau=dot(id,vec2(.64,-.77));
      ir*=1.+.6*max(cau,0.)*smoothstep(.3,.85,rho)-.35*max(-cau,0.)*smoothstep(.35,.95,rho);
      ir*=mix(1.,.22,smoothstep(.76,1.,rho));
      ir=mix(ir,vec3(.012,.009,.009),smoothstep(pr+.014,pr-.006,rp));
      if(TWO>0.){   // once, rarely: another
        float r2=length(rho*id-vec2(.52,.16))-TWO*pr*.5;
        ir+=vec3(.2,.15,.08)*smoothstep(.05,0.,abs(r2-.035))*.5*TWO;
        ir=mix(ir,vec3(.012,.009,.009),smoothstep(.012,-.008,r2)*step(.001,TWO));
      }
      col=mix(col,ir,smoothstep(1.03,.97,rho));
    }
    col*=.5+.55*max(dot(nb,L),0.);
    // the cornea: a wet bulge. what it catches is your window, lit, and you in front of it
    vec3 nc=normalize(nb+g*.5*smoothstep(1.15,0.,rho));
    vec3 rf=reflect(vec3(0,0,-1),nc);
    vec2 wd=rf.xy-vec2(-.4,.42);
    float win=smoothstep(.12,.075,abs(wd.x))*smoothstep(.09,.05,abs(wd.y));
    float you=min(length((wd-vec2(.004,-.012))*vec2(1.,.82))-.027,length((wd-vec2(.004,-.1))*vec2(.6,1.))-.052);
    win*=mix(.1,1.,smoothstep(-.004,.012,you));
    win*=.82+.18*n(vec2(T*7.,2.));
    col+=WIN*win*1.05+vec3(1.,.98,.95)*(pow(max(dot(rf,normalize(vec3(.35,.2,1.))),0.),500.)*.5+pow(max(dot(rf,L),0.),24.)*.07);
    float dUp=up-uv.y,dLo=uv.y-lo;
    col*=mix(.18,1.,smoothstep(0.,.1,dUp))*mix(.55,1.,smoothstep(0.,.045,dLo));
    // the tear line: it brims when it has been hurt
    float tw=.005*(1.+WET*.8);
    col+=vec3(.95,.9,.9)*smoothstep(tw,0.,abs(dLo-tw))*(.4+.3*WET)*smoothstep(.0,.06,up-lo);
    float car=smoothstep(.07,.0,length((uv-vec2(-EW+.05,-.005))*vec2(1.,1.5)));
    col=mix(col,vec3(.72,.36,.36)*(.75+.35*n(uv*70.)),car*.9);
  }else{
    // skin, lit from above: pores, blotches, the crease, the soft bag beneath, the violet of not sleeping
    vec2 e=vec2(.0015,0.);
    float hx=skinH(uv+e)-skinH(uv-e),hy=skinH(uv+e.yx)-skinH(uv-e.yx);
    vec3 nr=normalize(vec3(-hx,-hy,2.*e.x));
    float dif=max(dot(nr,L),0.),s=shp(uv.x);
    vec3 sk=vec3(.78,.56,.46)*(.85+.3*n(uv*9.))*(.9+.2*fbm(uv*70.));
    sk=mix(sk,vec3(.66,.36,.36),smoothstep(.5,.8,n(uv*21.+4.))*.14);
    float near=min(abs(uv.y-up),abs(uv.y-lo)),t2=lo-uv.y;
    sk=mix(sk,vec3(.5,.35,.43),.34*s*smoothstep(0.,.05,t2)*smoothstep(.25,.07,t2));
    sk=mix(sk,vec3(.72,.42,.38),smoothstep(.06,0.,near)*(.5+.3*WET));
    col=sk*(.42+.62*(dif*.7+.3))+vec3(.5,.15,.1)*.08+vec3(.3,.05,.03)*(1.-dif)*.16;
    float sp=max(dot(reflect(vec3(0,0,-1),nr),L),0.);
    col+=pow(sp,18.)*.07+pow(sp,60.)*.05*n(uv*40.);
    if(near<.007&&abs(xn)<1.02)col=mix(col,vec3(.66,.33,.31)+.25*pow(sp,40.),.85);
    float fl=1.-2.*smoothstep(.72,.96,LID),t=(uv.y-up)*sign(fl);fl=pow(abs(fl),.4);
    if(t>0.&&s>0.){
      // lashes: three rows, each hair its own length and lean, soft at any size
      float acc=0.;
      for(int k=0;k<3;k++){float fk=float(k),F=70.+fk*34.;
        float lane=(uv.x-t*t*(9.+fk*3.)*(xn+.15+fk*.12))*F+fk*.37;
        float id=floor(lane),r1=h(vec2(id,3.+fk)),r2=h(vec2(id,8.+fk));
        lane+=t*t*(18.+fk*9.)*(r2-.5)+t*(r1-.5)*4.+(r2-.5)*.5;
        float len=(.045+.1*r1*r1)*pow(s,.45)*(1.-fk*.18)*fl+.0001;
        float w=.26*pow(max(1.-t/len,0.),.8),aa=F*px*.9;
        acc=max(acc,step(t,len)*smoothstep(w+aa,max(w-aa,0.),abs(fract(lane)-.5))*min(1.,w/aa+.3)*step(.2+fk*.12,r2)*(.6+.4*r1));}
      col*=1.-.45*exp(-t*90.)*smoothstep(0.,.25,s)*fl;
      col=mix(col,vec3(.03,.022,.018),acc);
    }
    if(t2>0.&&s>0.){
      float lane=(uv.x-t2*(xn*.9+.1)-t2*t2*6.*xn)*74.,id=floor(lane),r1=h(vec2(id,9.));
      lane+=t2*(r1-.5)*14.+(r1-.5)*.5;
      float len=(.014+.034*r1)*pow(s,.6),w=.15*max(1.-t2/len,0.),aa=74.*px*.9;
      col=mix(col,vec3(.08,.06,.055),step(t2,len)*smoothstep(w+aa,max(w-aa,0.),abs(fract(lane)-.5))*min(1.,w/aa+.3)*.55*step(.4,h(vec2(id,5.))));
    }
    if(TRL>0.){   // you hurt it. one tear, and the track it leaves
      float ys=lidLo(-.3),yb=ys-.01-TEAR*.5,tx=-.3+.013*sin(uv.y*36.)+.02*(uv.y-ys);
      float tr=smoothstep(.008,.002,abs(uv.x-tx))*step(yb,uv.y)*smoothstep(ys+.004,ys-.01,uv.y);
      col=mix(col,col*.72+vec3(.42,.37,.34)*pow(sp+.25,2.),tr*.7*TRL);
      vec2 bd=(uv-vec2(-.3+.013*sin(yb*36.)+.02*(yb-ys),yb))*vec2(1.,.72)/.017;
      float br=length(bd);
      if(br<1.){vec3 d=col*(.72+.5*bd.y*bd.y)+vec3(.9,.85,.8)*smoothstep(.34,0.,length(bd-vec2(-.3,.38)))+vec3(.3,.25,.22)*smoothstep(.5,0.,length(bd-vec2(.25,-.45)))*.5;
        col=mix(col,d,smoothstep(1.,.8,br)*min(1.,TRL*3.));}
    }
  }
  col*=smoothstep(1.05,.18,length(uv*vec2(.82,1.45)));
  col*=mix(.1,1.,smoothstep(-.44,-.17,uv.y));   // the face goes out below the eye: the words live in that dark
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
      const g = H.shader(FRAG, { scale: .8 }), m = H.mem, ink = a => `rgba(236,224,232,${a})`;
      const st = { lid: 1, blinkT: 2, dil: .1, look: [0, 0], sac: [0, 0], sacT: .5, closing: 0, t: 0, cy: .07, cyT: .07, sc: 1, wet: 0, tear: 0, two: 0, vox: 0, talk: 0, past: 0, stare: 0, doze: 0, pokes: 0 };
      // one voice, set in the dark under the eye: what it says, then where you write, then the way out
      const box = H.el('div', 'display:flex;flex-direction:column;align-items:center;box-sizing:border-box;pointer-events:none;bottom:auto;overflow:hidden');
      const hold = H.el('div', 'flex:none;height:5.7em;font-size:clamp(16px,4.6vw,19px);display:flex;flex-direction:column;justify-content:flex-end', box);
      const ans = H.el('div', `font:italic 1em/1.42 Georgia,serif;color:${ink(0)};transition:color 2.5s;text-align:center;max-width:min(86vw,560px);min-height:1.42em;pointer-events:auto;text-shadow:0 0 14px #000,0 0 3px #000;text-wrap:balance`, hold);
      const inp = H.el('input', `flex:none;pointer-events:auto;background:linear-gradient(90deg,transparent,${ink(.2)},transparent) bottom/100% 1px no-repeat;border:0;border-radius:0;outline:0;-webkit-appearance:none;color:${ink(.78)};caret-color:#e6c8a0;font:italic 16px Georgia,serif;text-align:center;width:min(460px,80vw);padding:8px 6px;margin-top:12px;transition:opacity 1.4s`, box);
      inp.placeholder = ''; inp.maxLength = 120; inp.autocomplete = 'off'; inp.spellcheck = false; inp.enterKeyHint = 'go';
      inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('aria-label', 'ask');
      H.after(400, () => inp.focus());
      // the eye sits above the middle, and rises to stay with you when a keyboard takes the bottom of the screen
      const vv = window.visualViewport;
      const lay = () => {
        const h = innerHeight, vh = vv ? vv.height : h, top = vv ? vv.offsetTop : 0, cyPx = top + vh * (innerWidth < h ? .36 : .43);
        st.sc = Math.min(1, innerWidth / h / 1.55); st.cyT = .5 - cyPx / h;
        box.style.top = top + 'px'; box.style.height = vh + 'px'; box.style.paddingTop = Math.max(0, cyPx - top + .185 * st.sc * h) + 'px';
      };
      lay(); st.cy = st.cyT; H.on(window, 'resize', lay); if (vv) { H.on(vv, 'resize', lay); H.on(vv, 'scroll', lay) }
      const aim = (x, y) => [H.clamp((x / innerWidth - .5) * .6, -.3, .3), H.clamp((innerHeight * (.5 - st.cy) - y) / innerHeight * .34, -.16, .16)];
      // it tells you what it wants, once, quietly; and there is always a way to look away
      ans.textContent = H.pick(['ask.', 'ask me something.', 'you may ask one thing. then another.']);
      H.after(1500, () => { if (!st.asked) ans.style.color = ink(.6) });
      const away = H.el('div', `flex:none;margin-top:24px;font:italic 12px Georgia,serif;letter-spacing:.12em;color:${ink(0)};transition:color 4s;pointer-events:auto;cursor:pointer;padding:4px 10px`, box);
      away.textContent = 'look away';
      H.after(9000, () => { away.style.color = ink(.34) });
      away.onmouseenter = () => { away.style.color = ink(.8) }; away.onmouseleave = () => { away.style.color = ink(.34) };
      away.onclick = () => { st.closing = 9; H.after(900, () => H.go(H.fresh(Object.values(PL)))) };
      H.on(window, 'keydown', e => { if (e.key === 'Escape') away.onclick() });
      // what its cornea catches is your window: tinted, faintly, by the last place you were
      const lastP = (m.trail || []).map(t => t[0]).filter(n => n !== 'oracle').pop(), hex = H.places[lastP]?.color;
      const rgb = /^#[0-9a-f]{6}$/i.test(hex || '') ? [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) + 8) : [1, 1, 1], top = Math.max(...rgb);
      const WIN = rgb.map((c, i) => [1, .98, .95][i] * (.5 + .5 * c / top));
      // it only answers questions. tell it something and it just looks at you
      const QW = /^(who|what|when|where|why|how|which|whose|whom|is|are|am|was|were|do|does|did|will|would|should|shall|can|could|may|might|must|have|has|had|if|tell me|should i)\b/i;
      const NOT = ['that is not a question.', 'ask.', 'i only answer questions.', 'you are telling me. i already know.', 'say it like you want to know.', 'mm.', 'and?'];
      H.on(stage, 'pointerdown', e => {
        if (e.target !== inp && !e.target.dataset?.go) setTimeout(() => inp.focus(), 0);
        const ux = (e.clientX - innerWidth / 2) / innerHeight / st.sc, uy = (innerHeight * (.5 - st.cy) - e.clientY) / innerHeight / st.sc, sh = 1 - (ux / .58) ** 2;
        if (sh > 0 && uy < .21 * sh && uy > -.15 * sh && st.closing <= 0 && e.target !== inp && !e.target.dataset?.go) {   // poke the eye: it flinches shut, the pupil pins down to nothing, and it waters
          st.closing = .45; st.dil = .035; st.wet = 1; if (s) H.thud(90, .25, .12);
          if (++st.pokes === 3) st.tear = .0001;   // the third time, it cries. only once
        }
      });
      // a word in its answer is a little more awake than the rest. come near and it glances there; touch it and it looks, and widens; touch it again and you go
      const link = () => ans.querySelector('[data-go]');
      H.on(window, 'pointermove', e => {
        const l = link(); if (!l || st.focus?.hot) return; const r = l.getBoundingClientRect();
        if (e.clientX > r.left - 60 && e.clientX < r.right + 60 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40) st.focus = { el: l, until: st.t + 1 };
      });
      ans.onclick = e => {
        const l = e.target, d = l.dataset?.go; if (!d) return;
        if (H.arm('eye:' + d)) return H.go(d);
        st.focus = { el: l, until: st.t + 9, hot: 1 }; st.sacT = 0; st.past = 0;
        l.style.textShadow = '0 0 22px rgba(255,214,160,.95),0 0 3px #000'; l.style.letterSpacing = '.07em';
        H.after(9000, () => { if (l.isConnected) { l.style.textShadow = LINK_GLOW; l.style.letterSpacing = '' } });
      };
      const LINK_GLOW = '0 0 14px rgba(255,214,160,.4),0 0 3px #000';
      let an = null, fb = null;   // a listener on the room's sound, so the eye can carry its own voice
      H.on(inp, 'beforeinput', e => { if (st.doze > 0) e.preventDefault() });   // it has closed. you wait
      H.on(inp, 'input', () => {
        st.dil = Math.min(.2, st.dil + .006);   // it widens as you type
        if (!st.dozed && inp.value.length > 5 && Math.random() < .004) { st.dozed = 1; st.doze = st.closing = 2.6 + Math.random() * 1.6; inp.style.opacity = .3 }   // once, rarely, it closes while you are still writing
      });
      inp.onkeydown = e => {
        if (e.key !== 'Enter') return;
        if (st.doze > 0) return;
        const q = inp.value.trim(); if (!q) return; inp.value = ''; st.asked = 1; st.focus = null; H.disarm();
        if (!q.endsWith('?') && !QW.test(q)) {   // not a question: no answer, just a long look
          ans.style.color = ink(0); st.dil = .16; st.stare = 3; st.past = 0; st.sac = aim(innerWidth / 2, innerHeight * (.5 - st.cy));
          H.after(900, () => { ans.textContent = H.pick(NOT); ans.style.color = ink(.55) });
          return;
        }
        const r = H.rng(H.hash(q.toLowerCase())), p = H.pick(Object.keys(PL), r);
        const tpl = H.pick(A, r), a = tpl.replace('{p}', p);
        st.closing = 1.6; ans.style.color = ink(0);
        H.after(1600, () => {
          m.asked = m.asked || []; const ql = q.toLowerCase(), before = m.asked.find(x => x.q === ql), other = m.asked.filter(x => x.q !== ql);
          const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), cut = t => t.length > 64 ? t.slice(0, 62).trimEnd() + '\u2026' : t;
          const mem = before ? `you asked me that ${H.ago(before.at)}. i have not changed.` : other.length && Math.random() < .18 ? `you once asked me \u201c${esc(cut(H.pick(other).q))}\u201d. you already knew.` : '';
          if (!before) { m.asked.push({ q: ql, at: Date.now() }); if (m.asked.length > 30) m.asked.shift(); H.save() }
          ans.innerHTML = (mem ? `<div style="font-size:.7em;opacity:.55;margin-bottom:.5em">${mem}</div>` : '') + a.replace(p, `<span data-go="${PL[p]}" style="color:#fff6e8;cursor:pointer;text-shadow:${LINK_GLOW};transition:text-shadow 1.2s,letter-spacing 1.2s">${p}</span>`);
          link()?.animate?.([{ opacity: .68 }, { opacity: 1 }, { opacity: .68 }], { duration: 4600, iterations: Infinity, easing: 'ease-in-out' });
          ans.style.color = ink(.9); st.dil = .075;
          // sometimes, having answered, it goes on looking at something just past your shoulder. and once in a long while there are two
          if (Math.random() < .22) { st.past = 5 + Math.random() * 5; st.pastAt = [(Math.random() < .5 ? -1 : 1) * (.2 + Math.random() * .06), .09 + Math.random() * .05]; st.sacT = .6 }
          if (!st.twoT && Math.random() < .04) { st.twoT = 1; st.twoAge = 0 }
          H.lose('asked', `${q} \u2014 \u201c${a}\u201d`, 'oracle');
          st.talk = 0; st.v = null;
          const whisper = () => { st.v = null; st.talk = .8 + a.length * .11; H.say(a, .3, .55, .5, ['Whisper', 'Samantha (Enhanced)']) };
          if (s) {   // its own recorded voice, slowed so it sits low and strange; the browser's whisper if not recorded
            const ai = A.indexOf(tpl), name = A[ai].includes('{p}') ? `oracle_${ai}_${PL[p]}` : `oracle_${ai}`;
            const v = H.clip(name, .9, false, whisper);
            if (v) {
              v.preservesPitch = false; v.playbackRate = .86; st.v = v;
              if (!an && H.ac && H.bus) try { an = H.ac.createAnalyser(); an.fftSize = 1024; fb = new Float32Array(1024); const b = H.bus; b.connect(an); H.track(() => { try { b.disconnect(an) } catch (e) { } }) } catch (e) { an = null }
            }
          } else st.talk = .8 + a.length * .11;   // no sound at all: it still mouths it
        });
      };
      H.track(() => window.speechSynthesis?.cancel());
      H.loop((dt) => {
        st.t += dt; st.cy += (st.cyT - st.cy) * Math.min(1, dt * 5);
        // where it wants to look: the word you touched, something past your shoulder, or you
        const f = st.focus && st.t < st.focus.until && st.focus.el.isConnected ? st.focus : null;
        let tgt;
        if (f) { const r = f.el.getBoundingClientRect(); tgt = aim(r.left + r.width / 2, r.top + r.height / 2) }
        else if (st.past > 0) { tgt = st.pastAt; if ((st.past -= dt) <= 0) st.blinkT = 0 }
        else tgt = aim(P.x, P.y);
        // real eyes do not glide: they notice late, jump (saccades), then hold with a faint tremor. sometimes they look away from you first
        st.sacT -= dt; st.stare -= dt;
        if (!st.avert && st.sacT > .17 && Math.hypot(tgt[0] - st.sac[0], tgt[1] - st.sac[1]) > .1) st.sacT = .09 + Math.random() * .08;
        if (st.sacT <= 0 && st.stare <= 0) {
          const was = st.sac;
          if (!st.avert && !f && st.past <= 0 && Math.random() < .13) { st.avert = 1; st.sac = [H.clamp(tgt[0] + (Math.random() < .5 ? -1 : 1) * (.1 + Math.random() * .12), -.3, .3), tgt[1] + (Math.random() - .4) * .09]; st.sacT = .22 + Math.random() * .5 }
          else { st.avert = 0; st.sac = [tgt[0] + (Math.random() - .5) * .024, tgt[1] + (Math.random() - .5) * .016]; st.sacT = .35 + Math.random() * 1.6 }
          if (Math.hypot(st.sac[0] - was[0], st.sac[1] - was[1]) > .2 && Math.random() < .35) st.blinkT = Math.min(st.blinkT, .03);   // a long look across takes a blink with it
        }
        // while it speaks, the lid, the pupil and a faint tremor carry the voice
        let amp = 0;
        if (st.v) {
          if (st.v.ended) st.v = null;
          else if (!st.v.paused && an) { an.getFloatTimeDomainData(fb); let a = 0; for (let i = 0; i < 1024; i += 4) a += fb[i] * fb[i]; amp = H.clamp((Math.sqrt(a / 256) - .03) / .1, 0, 1) }   // louder than the room's own hum means it is speaking
        } else if (st.talk > 0) { st.talk -= dt; amp = Math.max(0, Math.sin(st.t * 9.7) * Math.sin(st.t * 3.3 + 1) + .15) * Math.min(1, st.talk * 2) }
        st.vox += (amp - st.vox) * Math.min(1, dt * 16);
        const k = Math.min(1, dt * 28), j = .002 + st.vox * .004;
        st.look[0] += (st.sac[0] - st.look[0]) * k + (Math.random() - .5) * j; st.look[1] += (st.sac[1] - st.look[1]) * k + (Math.random() - .5) * j;
        // blinks at human intervals; now and then a slow one, a tired one
        st.blinkT -= dt;
        let want = 0;
        if (st.closing > 0) { st.closing -= dt; want = 1 }
        else if (st.blinkT < 0) { want = 1; if (st.blinkT < -(st.slow ? .4 : .13)) { st.blinkT = 2.4 + Math.random() * 5; st.slow = Math.random() < .12 } }
        if (st.doze > 0 && (st.doze -= dt) <= 0) inp.style.opacity = 1;
        st.lid += (want - st.lid) * Math.min(1, dt * (st.slow && st.closing <= 0 ? 7 : want ? 22 : 9));
        if (!want && st.lid < .02 && Math.random() < .002) st.blinkT = .05;   // sometimes, a second blink
        // the pupil never quite holds still: wide for a word it is looking at or for whatever is behind you, pinned when hurt
        const dT = (f?.hot ? .185 : st.past > 0 ? .135 : .1) + .01 * Math.sin(st.t * 1.7) + .008 * Math.sin(st.t * 3.1);
        st.dil += (dT - st.dil) * dt * (f?.hot ? 2.2 : .4);
        st.wet = Math.max(0, st.wet - dt / 16);
        if (st.tear > 0 && st.lid < .5) { st.tear += dt / 9; if (st.tear > 2.4) st.tear = 0 }
        if (st.twoT) { st.twoAge += dt; st.two += (1 - st.two) * Math.min(1, dt * .8); if (st.twoAge > 7 && st.lid > .9) { st.twoT = 0; st.two = 0 } }   // it is gone after a blink
        g?.draw({ LOOK: st.look, LID: Math.min(1, st.lid + st.vox * .07), DIL: st.dil * (1 + st.vox * .12), CY: st.cy, WET: st.wet, TWO: st.two, TEAR: Math.min(st.tear, 1.3), TRL: st.tear > 0 ? H.clamp((2.4 - st.tear) / 1.1, 0, 1) : 0, WIN });
        if (s) s.g.gain.setTargetAtTime(.02 + st.dil * .12, H.ac.currentTime, .3);
      });
    },
    sound(ac, bus) {
      const lp = H.filter('lowpass', 400, 2, bus), g = H.gain(.04, lp); H.lfo(.07, 130, lp.frequency);   // it breathes, slower than you do
      [36.7, 55, 73.4].forEach(f => H.osc('sawtooth', f, g));
      // the wet of it: a thin glass tone that drifts
      const gl = H.gain(.004, bus), go = H.osc('sine', 1174, gl); H.lfo(.05, 9, go.frequency); H.lfo(.03, .003, gl.gain); H.osc('sine', 1761.5, H.gain(.5, gl));
      // a heart, not yours, slower than yours
      H.every(1500, () => { H.blip(55, .3, .03, 'sine', lp); H.blip(48, .35, .02, 'sine', lp, .3) });
      // it draws breath as if to speak, and doesn't
      H.sometimes(12000, 34000, () => { const b = H.hush(1800, 3, .06, 1.8, 1.2); if (b) b.frequency.linearRampToValueAtTime(2600, ac.currentTime + 2) });
      s = { g };
    }
  });
}
