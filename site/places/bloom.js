// The bloom: touch the dark and something grows from the place you touched. You can grow a garden of it.
// After a while it does not need you to touch it. It knows where you are.
{
  let s = null;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const COMMON = `precision highp float;
uniform sampler2D S;uniform vec2 R,M,HEART;uniform float T,TURN,HOL,HEARTR,SC;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
`;
  // state, one cell a texel. alive: r = how grown (thicker near you), g = whose colony, b = when it was born (for the rings). empty: a = food left in the stone, g = scraped bare, for a while
  const STEP = COMMON + `
uniform vec4 SEED,KA,KB;uniform float VIG[8];
void main(){
  vec2 px=gl_FragCoord.xy;vec4 c=texture2D(S,px/R);
  float rnd=h(px+fract(T*7.31)*vec2(91.7,37.3)),rnd2=h(px*1.37+fract(T*3.17)*vec2(13.1,77.7));
  float d=length(px-M),dh=length(px-HEART);
  // scraped, or flinching
  vec2 pa=px-KA.xy,ba=KB.xy-KA.xy;float kd=length(pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),.001),0.,1.));
  bool kill=KB.z>0.&&kd<KB.z*(.72+.5*n2(px/SC*.11));
  bool heart=dh<HEARTR*(.8+.4*n2(px/SC*.3+T*.2));
  if(c.r>0.&&!kill&&!heart){
    float r=c.r;
    if(HOL>0.&&d<HOL-2.*SC){ if(rnd<.1)r=0.; }   // it makes room
    else{
      float cap=.5;
      if(HOL>0.)cap=max(cap,smoothstep(HOL+30.*SC,HOL+4.*SC,d));
      cap=max(cap,.5+.38*TURN*smoothstep(130.*SC,20.*SC,d));
      float q=r<.5?.07:(.05+.3*step(.9,cap));
      if(r<cap&&rnd<q)r+=1./255.;
      if(r>cap+.02&&rnd<.02)r-=1./255.;
    }
    gl_FragColor=r>0.?vec4(r,c.g,c.b,1.):vec4(0.,0.,0.,.0);return;
  }
  if(kill||heart){gl_FragColor=vec4(0.,kill?max(KB.w,c.r>0.?0.:c.g):0.,0.,kill?.25:0.);return;}
  // empty stone: the food in it spreads, and comes back slowly
  float cnt=0.,idA=0.,conf=0.,ns=0.;vec2 ds=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    if(i==0&&j==0)continue;vec2 o=vec2(i,j);vec4 q=texture2D(S,(px+o)/R);
    if(q.r>0.){cnt+=1.;float qi=floor(q.g*8.+.5);if(idA==0.)idA=qi;else if(idA!=qi)conf=1.;ds+=o;}
    if(i==0||j==0)ns+=q.r>0.?0.:q.a;
  }
  float a=ns*.25+(rnd2-.5)/255.;
  if(rnd<(1.-a)*.3)a+=1./255.;
  float bare=c.g;if(bare>0.&&rnd2<.1)bare-=1./255.;
  vec4 o=vec4(0.,max(bare,0.),0.,clamp(a,0.,1.));
  if(SEED.w>0.&&length(px-SEED.xy)<SEED.z){gl_FragColor=vec4(.12,SEED.w/8.,fract(T/40.),1.);return;}
  if(cnt>0.&&conf==0.&&bare<.2&&!(HOL>0.&&d<HOL)){
    float hab=mod(idA,4.),v=0.;
    for(int i=0;i<8;i++)if(float(i)==idA)v=VIG[i];
    float th=hab<.5?.2:hab<1.5?.1:hab<2.5?.16:.3;   // how much open stone a tip needs ahead of it: this is the whole habit
    float rate=hab<.5?.035:hab<1.5?.025:hab<2.5?.03:.05;
    float crowd=hab>2.5&&cnt>2.?.25:1.;
    vec2 toP=(M-px)/max(d,1.);float al=dot(-normalize(ds+vec2(.001)),toP);
    float bias=mix(1.,.1+2.1*smoothstep(-.3,1.,al),TURN)*(1.+TURN*2.5*exp(-d/(150.*SC)));
    float sub=.3+1.4*n2(px/SC*.09+idA*7.);
    if(rnd2<rate*v*smoothstep(th,th+.12,a)*crowd*bias*sub)o=vec4(.12,idA/8.,fract(T/40.),1.);
  }
  gl_FragColor=o;
}`;
  const SHOW = COMMON + `
uniform float PULSE,PID,REV,HOLK;uniform vec3 SP[6];
vec3 pal(float id){float hb=mod(id,4.);vec3 c=hb<.5?vec3(.9,.85,.72):hb<1.5?vec3(.28,.74,.6):hb<2.5?vec3(.86,.36,.33):vec3(.4,.6,1.);return c*(.86+.28*h(vec2(id,3.)));}
vec4 tx(vec2 p){return texture2D(S,p/R);}
void main(){
  vec2 px=gl_FragCoord.xy,dv=px-M;float d=length(dv),br=.5+.5*sin(T*1.25);
  px-=dv/max(d,1.)*HOLK*exp(-pow((d-HOL)/(26.*SC),2.))*(br*5.-1.)*SC;   // the rim breathes
  vec4 c=tx(px);float id=floor(c.g*8.+.5);
  // the light it carries, bleeding into the dark round it; and how high it stands
  float g=0.,dens=0.;vec3 gc=vec3(0.);vec2 grad=vec2(0.);
  for(int k=0;k<16;k++){
    float an=float(k)*2.39996+h(px)*.6,rr=(k<5?1.6:k<10?4.:9.5)*SC,w=k<5?1.:k<10?.55:.3;
    vec2 o=vec2(cos(an),sin(an));vec4 q=tx(px+o*rr);
    if(q.r>0.){g+=w;gc+=pal(floor(q.g*8.+.5))*w*(.5+q.r);if(k<10){dens+=1.;grad+=o*q.r/(k<5?1.:2.2);}}
  }
  g/=8.3;dens/=10.;
  float st=n2(px/SC*.035)*.6+n2(px/SC*.21)*.4;
  vec3 col=vec3(.022,.02,.024)*(.5+st)+vec3(.012,.011,.01)*n2(px/SC*1.7);   // the stone
  float bare=smoothstep(.25,.6,c.r>0.?0.:c.g);
  if(bare>0.){   // what it was growing on
    vec2 u=px/SC/52.;u.x+=floor(u.y)*.5;vec2 f=fract(u)-.5;
    float fl=smoothstep(.34,.3,length(f*vec2(1.,.72))+.07*sin(atan(f.y,f.x)*6.))+smoothstep(.02,.0,abs(f.x))*step(f.y,-.1)*.7;
    float stripe=smoothstep(.46,.5,abs(fract(px.x/SC/104.)-.5));
    vec3 wp=mix(vec3(.3,.26,.2),vec3(.5,.42,.3),fl)*(.8+.2*stripe)*(.7+.5*st);
    col=mix(col,wp*(.5+REV*.9),bare);
  }
  col+=gc/max(g*8.3,.001)*pow(g,1.5)*1.1*(1.-bare*.6);
  if(c.r>0.){
    vec3 b=pal(id);
    float ring=.5+.5*sin(c.b*6.2832*14.),young=1.-smoothstep(.12,.42,c.r),thick=smoothstep(.52,1.,c.r);
    vec3 n=normalize(vec3(grad*(1.2+thick*2.),2.2));float lit=dot(n,normalize(vec3(-.5,.6,.62)));
    vec3 m=b*(.3+.32*ring)*(1.15-.55*dens);
    m*=.45+1.1*lit;
    m+=b*young*.95+vec3(1.,.96,.88)*young*young*.35;   // the growing edge is the brightest part
    m+=(b*.9+vec3(.5,.45,.4))*thick*(.5+.9*lit)+vec3(1.,.9,.8)*pow(thick,3.)*.25*br;
    float dh=length(px-HEART);
    if(id==PID)m+=(b+.3)*exp(-pow((dh-PULSE*260.*SC)/(22.*SC),2.))*1.1*smoothstep(4.,0.,PULSE);
    col=m+col*.25;
  }
  // the opening in the oldest one
  float dh=length(px-HEART);
  col+=vec3(.9,.28,.12)*exp(-dh/(HEARTR*.7+.001))*.6*step(.5,HEARTR)*(.7+.3*sin(T*.9))*(c.r>0.?.5:1.);
  for(int i=0;i<6;i++){float sd=length(px-SP[i].xy);col+=vec3(1.,.95,.8)*SP[i].z*(exp(-sd/(1.6*SC))+.25*exp(-sd/(6.*SC)));}
  vec2 uv=gl_FragCoord.xy/R-.5;col*=1.-.5*dot(uv,uv);
  col+=(h(px+fract(T)*31.)-.5)*.012;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);
}`;
  H.place('bloom', { noStill: true,
    title: 'the bloom', color: '#7fd0b8', wet: .6,
    enter() {
      s = null;
      const c = H.el('canvas'), gl = c.getContext('webgl', { antialias: false });
      if (!gl) { H.el('div', 'display:flex;align-items:center;justify-content:center;color:#343').textContent = 'nothing will grow here'; return }
      const prog = fs => {
        const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
        const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
        const loc = {}; p.U = n => n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n)); return p;
      };
      const stepP = prog(STEP), showP = prog(SHOW);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      let W, Hh, SC, bufs, cur = 0, bw = 0, bh = 0;
      const make = () => {
        if (bufs && innerWidth === bw && Math.abs(innerHeight - bh) < 120) return;   // a phone's address bar sliding away is not a reason to lose the garden
        bw = innerWidth; bh = innerHeight;
        SC = Math.min(1, Math.min(devicePixelRatio, 2) * .7, Math.sqrt((H.touch ? 5e5 : 1.15e6) / (innerWidth * innerHeight)));
        W = c.width = innerWidth * SC | 0; Hh = c.height = innerHeight * SC | 0;
        const init = new Uint8Array(W * Hh * 4); for (let i = 3; i < init.length; i += 4) init[i] = 255;
        bufs = [0, 1].map(() => {
          const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, Hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, init);
          for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
          const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          return { t, f };
        });
        st.cols = []; st.t0 = null;
      };
      // what it knows
      const st = { T: 0, t0: null, cols: [], turnAdd: 0, still: 0, stillAdd: 0, tight: 0, pulse: 9, rev: 0, next: 1 };
      const seeds = [], kills = [], spores = [], vig = new Float32Array(8);
      let turn = 0, hol = 0, heartR = 0, gone = false, lx = P.x, ly = P.y, drag = null, scraped = null, growth = 0, hot = '';
      make(); H.on(window, 'resize', make);
      H.track(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
      const sx = x => x * SC, sy = y => (innerHeight - y) * SC;
      const seed = (x, y, id, r = 2.2) => { seeds.push([sx(x), sy(y), r * SC, id]); const o = st.cols.find(q => q.id === id); if (o) o.t = st.T; else st.cols.push({ id, x, y, t: st.T }); if (st.t0 == null) st.t0 = st.T };
      const alive = (x, y) => { const px = new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, bufs[cur].f); gl.readPixels(sx(x) | 0, sy(y) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = px[0] > 0 ? 1 : 0; if (!n) { const b = new Uint8Array(4 * 81); gl.readPixels(Math.max(0, (sx(x) | 0) - 4), Math.max(0, (sy(y) | 0) - 4), 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, b); for (let i = 0; i < 324; i += 4) if (b[i] > 0) n++; n = n > 12 ? 1 : 0 } return n };
      const step = () => {
        st.T += 1 / (H.touch ? 180 : 240);
        const age = st.t0 == null ? 0 : st.T - st.t0;
        turn = H.clamp((age - 38 + st.cols.length * 2) / 55 + st.turnAdd, 0, 1); turn = turn * turn * (3 - 2 * turn);
        vig.fill(0); for (const o of st.cols) vig[o.id] = Math.max(Math.exp(-(st.T - o.t) / 6), turn * .55);
        growth = Math.max(...vig);
        const still = st.still + st.stillAdd, hs = H.clamp((still - 2.5) / 7, 0, 1);
        hol = turn > .3 ? (58 - st.tight * 26) * hs * hs * (3 - 2 * hs) * SC : 0;
        heartR = st.cols.length ? 12 * SC * H.clamp((turn - .2) / .5, 0, 1) : 0;
        const a = bufs[cur], b = bufs[1 - cur], p = stepP, h0 = st.cols[0];
        gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, W, Hh); gl.bindTexture(gl.TEXTURE_2D, a.t);
        gl.uniform2f(p.U('R'), W, Hh); gl.uniform2f(p.U('M'), sx(P.x), sy(P.y)); gl.uniform1f(p.U('T'), st.T); gl.uniform1f(p.U('TURN'), turn); gl.uniform1f(p.U('HOL'), hol); gl.uniform1f(p.U('SC'), SC);
        gl.uniform2f(p.U('HEART'), h0 ? sx(h0.x) : -999, h0 ? sy(h0.y) : -999); gl.uniform1f(p.U('HEARTR'), heartR);
        const sd = seeds.shift() || [0, 0, 0, 0], k = kills.shift() || [0, 0, 0, 0, 0, 0];
        gl.uniform4f(p.U('SEED'), ...sd); gl.uniform4f(p.U('KA'), k[0], k[1], 0, 0); gl.uniform4f(p.U('KB'), k[2], k[3], k[4], k[5]);
        gl.uniform1fv(p.U('VIG[0]'), vig);
        gl.drawArrays(gl.TRIANGLES, 0, 3); cur = 1 - cur;
      };
      const inHollow = (x, y) => turn > .5 && st.still + st.stillAdd > 10 && Math.hypot(x - P.x, y - P.y) < 50;
      const atHeart = (x, y) => heartR > 9 * SC && Math.hypot(x - st.cols[0].x, y - st.cols[0].y) < 20;
      const onBare = (x, y) => scraped && st.T < scraped.until && scraped.pts.some(q => Math.hypot(x - q[0], y - q[1]) < 30);
      H.on(stage, 'pointerdown', e => {
        if (gone) return; const x = e.clientX, y = e.clientY; drag = { x, y, len: 0, pts: [[x, y]], id: 0, t: performance.now() };
        if (onBare(x, y)) { if (H.arm('under')) { gone = true; H.thud(300, .3, .2); return H.after(500, () => H.go(H.fresh(['lost', 'attic']))) } st.rev = 1; H.blip(392, 2.5, .03); H.blip(466, 2.5, .02, 'sine', H.bus, .3); drag = null; return }
        if (Math.hypot(x - lx, y - ly) < 6 && inHollow(x, y)) { if (H.arm('hollow')) { gone = true; H.tone(49, .12, .2, 3); return H.after(600, () => H.go(H.fresh(['fever', 'under', 'well']))) } st.tight = 1; H.tone(98, .06, .3, 3); H.hush(400, .8, .08, .4, 2); drag = null; return }
        if (atHeart(x, y)) { if (H.arm('heart')) { gone = true; H.blip(196, 3, .05); return H.after(600, () => H.go(H.fresh(['garden', 'moths', 'sigil']))) } st.pulse = 0; H.blip(147, 3, .05); H.blip(220, 3, .03, 'sine', H.bus, .25); drag = null; return }
        H.disarm();
        if (alive(x, y)) {   // it flinches, and what it sheds goes elsewhere
          kills.push([sx(x), sy(y), sx(x), sy(y), 19 * SC, .22]); H.thud(240, .18, .14); H.hush(5200, 1.5, .05, .02, .7);
          const src = st.cols.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
          for (let i = 0; i < 4; i++) { const an = Math.random() * 6.283, r = 90 + Math.random() * 230; spores.push({ x, y, tx: H.clamp(x + Math.cos(an) * r, 8, innerWidth - 8), ty: H.clamp(y + Math.sin(an) * r, 8, innerHeight - 8), t: -i * .08, id: src ? src.id : 1 }) }
          drag.id = -1;
        } else { drag.id = st.next; st.next = st.next % 7 + 1; seed(x, y, drag.id); H.blip(1200 + Math.random() * 900, .5, .012); H.thud(4200, .02, .04) }
      });
      H.on(window, 'pointermove', e => {
        if (!drag || !P.down) return; const x = e.clientX, y = e.clientY, dl = Math.hypot(x - drag.x, y - drag.y), now = performance.now(), v = dl / Math.max(4, now - drag.t) * 1000;
        if (dl < 3) return;
        if (v > 700) {   // scraping
          kills.push([sx(drag.x), sy(drag.y), sx(x), sy(y), 27 * SC, 1]); drag.len += dl; drag.pts.push([x, y]); if (Math.random() < .4) H.thud(900 + Math.random() * 1400, .05, .05);
          if (drag.len > Math.min(innerWidth, innerHeight) * .5) scraped = { pts: drag.pts, until: st.T + 9 };
        } else if (drag.id > 0 && seeds.length < 12) seed(x, y, drag.id, 1.5);
        drag.x = x; drag.y = y; drag.t = now;
      });
      H.on(window, 'pointerup', () => { drag = null });
      H.track(() => { stage.style.cursor = '' });
      const sp = new Float32Array(18);
      H.loop(dt => {
        const mv = Math.hypot(P.x - lx, P.y - ly); lx = P.x; ly = P.y;
        st.still = mv < 2.5 ? st.still + dt : 0; if (mv >= 2.5) st.stillAdd = 0;
        st.tight = Math.max(0, st.tight - dt * .3); st.pulse += dt; st.rev = Math.max(0, st.rev - dt * .25);
        for (let i = 0, n = Math.max(H.touch ? 3 : 4, Math.min(seeds.length, 6)); i < n; i++) step();
        // spores in the air
        sp.fill(0);
        for (let i = spores.length; i--;) { const o = spores[i]; o.t += dt * 1.1; if (o.t >= 1) { seed(o.tx, o.ty, o.id, 1.6); spores.splice(i, 1); continue } if (i < 6 && o.t > 0) { const k = o.t * o.t * (3 - 2 * o.t); sp[i * 3] = sx(o.x + (o.tx - o.x) * k); sp[i * 3 + 1] = sy(o.y + (o.ty - o.y) * k - Math.sin(o.t * 3.14) * 30); sp[i * 3 + 2] = Math.sin(o.t * 3.14) * .9 } }
        const p = showP, h0 = st.cols[0];
        gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.bindTexture(gl.TEXTURE_2D, bufs[cur].t);
        gl.uniform2f(p.U('R'), W, Hh); gl.uniform2f(p.U('M'), sx(P.x), sy(P.y)); gl.uniform1f(p.U('T'), st.T); gl.uniform1f(p.U('TURN'), turn); gl.uniform1f(p.U('HOL'), hol); gl.uniform1f(p.U('SC'), SC);
        gl.uniform1f(p.U('HOLK'), hol > 0 ? Math.min(1, hol / (30 * SC)) : 0);
        gl.uniform2f(p.U('HEART'), h0 ? sx(h0.x) : -999, h0 ? sy(h0.y) : -999); gl.uniform1f(p.U('HEARTR'), heartR);
        gl.uniform1f(p.U('PULSE'), st.pulse); gl.uniform1f(p.U('PID'), h0 ? h0.id : -1); gl.uniform1f(p.U('REV'), st.rev); gl.uniform3fv(p.U('SP[0]'), sp);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!H.touch) { const cu = onBare(P.x, P.y) || inHollow(P.x, P.y) || atHeart(P.x, P.y) ? 'pointer' : ''; if (cu !== hot) stage.style.cursor = hot = cu }
        if (s) {
          const t = H.ac.currentTime;
          if (Math.random() < dt * (growth * 26 + turn * 5)) H.thud(2500 + Math.random() * 6000, .008 + Math.random() * .02, .012 + Math.random() * .03 * (.3 + growth));
          s.low.gain.setTargetAtTime(turn * (.05 + .04 * H.clamp(hol / (58 * SC), 0, 1)) + st.tight * .05, t, 1.5); s.o.frequency.setTargetAtTime(38 + turn * 9 + H.clamp(hol / (58 * SC), 0, 1) * 4, t, 2); s.o2.frequency.setTargetAtTime((38 + turn * 9) * 1.498 + .4, t, 2);
          s.br.gain.setTargetAtTime(hol > 0 ? .02 * (.5 + .5 * Math.sin(st.T * 1.25)) : 0, t, .2);
        }
      });
      this.dbg = { st, step(n) { for (let i = 0; i < n; i++) step() }, seed, info: () => ({ turn, hol, heartR, SC, W, Hh, cols: st.cols, seeds: seeds.length }) };
    },
    sound(ac, bus) {
      const low = H.gain(0, bus), o = H.osc('sine', 38, low), o2 = H.osc('sine', 57, H.gain(.35, low));
      H.osc('sine', 76.3, H.gain(.12, low));
      const br = H.gain(0, bus), bf = H.filter('bandpass', 380, .9, br); H.noise(bf);   // the hollow, breathing
      const air = H.gain(.006, bus), af = H.filter('lowpass', 500, .5, air); H.noise(af); H.lfo(.05, 150, af.frequency);
      s = { low, o, o2, br };
    }
  });
}
