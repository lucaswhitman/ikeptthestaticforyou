// The waiting room: a raymarched room under fluorescent panels, one of them dying. Orange chairs, all empty.
// Now serving 0000000. You are 0000001. Hold to make the wait pass. When they call you, go to the window.
// Also: the staff door (right wall), the television (left wall), the magazines on the low table.
{
  let s = null;
  // the scene goes to a texture first; one small pass then lays it on the canvas with every pixel sharing a little with its neighbours,
  // which folds the four jittered rays of each 2x2 block into one soft edge. (the same few lines live in each raymarched room: core.js is not this room's to change)
  const soften = g => {
    const gl = g.gl, pr = gl.getParameter(gl.CURRENT_PROGRAM), tex = gl.createTexture(), fb = gl.createFramebuffer(), bp = gl.createProgram(); let w = 0, h = 0;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(bp, o) };
    sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
    sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D S;uniform vec2 px;void main(){vec2 u=gl_FragCoord.xy*px,o=px*0.;gl_FragColor=(texture2D(S,u+o)+texture2D(S,u-o)+texture2D(S,u+vec2(o.x,-o.y))+texture2D(S,u+vec2(-o.x,o.y)))*.25;}');
    gl.bindAttribLocation(bp, 0, 'p'); gl.linkProgram(bp); const pxL = gl.getUniformLocation(bp, 'px'), sL = gl.getUniformLocation(bp, 'S');
    return u => {
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tex);   // a unit of its own, so a room's own textures stay where they were put
      if (w !== g.c.width || h !== g.c.height) {
        w = g.c.width; h = g.c.height; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.LINEAR); for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); g.draw(u); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(bp); gl.uniform1i(sL, 7); gl.uniform2f(pxL, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pr);
    };
  };
  const FRAG = `
uniform float FL,CALL,FOC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 furn(vec3 p){
  vec2 r=vec2(1e3,0.);
  vec3 q=vec3(abs(p.x)-3.4,p.y,p.z);float id=clamp(floor(q.z-1.),0.,7.);q.z-=1.5+id;
  r=U(r,vec2(bx(q-vec3(0,.45,0),vec3(.24,.035,.22))-.03,5.));
  r=U(r,vec2(bx(q-vec3(.25,.8,0),vec3(.03,.27,.22))-.03,5.));
  r=U(r,vec2(bx(vec3(q.x,q.y-.22,abs(q.z)-.2),vec3(.02,.22,.015)),6.));
  r=U(r,vec2(bx(p-vec3(0,.36,4.),vec3(.55,.025,.3))-.01,7.));
  r=U(r,vec2(bx(vec3(abs(p.x)-.48,p.y-.17,abs(p.z-4.)-.24),vec3(.02,.17,.02)),6.));
  r=U(r,vec2(bx(p-vec3(0,.5,9.75),vec3(1.4,.5,.25)),8.));
  r=U(r,vec2(bx(p-vec3(-3.78,2.3,5.5),vec3(.2,.28,.4)),9.));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(4.-abs(p.x),3.);
  r=U(r,vec2(p.y,1.));r=U(r,vec2(3.-p.y,2.));r=U(r,vec2(10.-p.z,4.));r=U(r,vec2(p.z+1.,3.));
  return U(r,furn(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float panel(vec3 p){return step(abs(p.x),.6)*step(abs(mod(p.z,3.)-1.5),1.)*step(p.z,9.5)*step(-.5,p.z);}
float lightI(float k){return k==1.?FL:1.;}
void main(){
  float pk=floor(h(vec2(floor(T*60.),3.))*4.);vec2 pq=mod(floor(gl_FragCoord.xy)+vec2(pk,floor(pk*.5)),2.);   // four rays to every 2x2 block, each at its own place inside its pixel, dealt again every frame: the canvas blur and the eye fold them into one soft edge
  vec2 fc=gl_FragCoord.xy;   // one ray through the middle of each pixel: crisp, as it was
  vec2 uv=(fc-.5*R)/R.y;
  vec3 ro=vec3(sin(T*.31)*.02,1.45+sin(T*.53)*.008,0.),rd=normalize(vec3(uv,FOC));
  float t=.01;vec2 hm;for(int i=0;i<96;i++){hm=map(ro+rd*t);if(hm.x<.001*t)break;t+=hm.x;if(t>30.)break;}
  vec3 p=ro+rd*t,n=nor(p),col=vec3(0),alb=vec3(.6),emit=vec3(0);float m=hm.y;
  if(m==1.){alb=vec3(.12,.2,.2)*(.75+.5*h(floor(p.xz*50.)));vec2 d=abs(fract(p.xz*1.5)-.5);alb*=1.-.25*step(.46,max(d.x,d.y));}
  else if(m==2.){vec2 g=abs(fract(p.xz*.8)-.5);alb=vec3(.7,.7,.66)*(1.-.4*step(.47,max(g.x,g.y)))*(.9+.1*h(floor(p.xz*40.)));
    if(panel(p)>0.){float k=floor(p.z/3.);emit=vec3(.95,1.,.92)*2.2*lightI(k)*(.9+.1*step(.5,fract(p.x*6.)));}}
  else if(m==3.||m==4.){alb=vec3(.62,.64,.52);if(p.y<.95)alb*=.72;if(abs(p.y-.95)<.03)alb=vec3(.35,.3,.25);
    alb*=.92+.08*h(floor(p.yz*30.)+floor(p.x));
    if(m==3.&&p.x>3.9&&abs(p.z-6.5)<.55&&p.y<2.1){alb=vec3(.42,.44,.4);if(p.y<.03)emit=vec3(1.,.9,.7)*1.5;if(abs(p.z-6.05)<.04&&abs(p.y-1.)<.04)alb=vec3(.8,.75,.5);}
    if(m==4.){
      if(abs(p.x)<1.&&p.y>1.05&&p.y<2.){alb=vec3(.05);emit=mix(vec3(.12,.14,.12),vec3(1.,.95,.75)*(1.6+.4*sin(T*3.)),CALL);}
      if(abs(p.x)<.65&&abs(p.y-2.4)<.2)alb=vec3(.04,.01,.01);
      vec2 cc=vec2(p.x+2.6,p.y-2.35);float cr=length(cc);
      if(cr<.28){alb=vec3(.9,.88,.82);
        vec2 hh=vec2(sin(1.85),cos(1.85)),mm=vec2(sin(3.46),cos(3.46));
        float dh=length(cc-hh*clamp(dot(cc,hh),0.,.14)),dm=length(cc-mm*clamp(dot(cc,mm),0.,.22));
        if(min(dh,dm)<.012||cr>.26)alb=vec3(.08);}
    }}
  else if(m==5.){alb=vec3(.75,.32,.1)*(.85+.15*n.y);}
  else if(m==6.){alb=vec3(.35);}
  else if(m==7.){alb=vec3(.4,.28,.18);if(p.y>.38){float k=floor((p.x+.55)/.275);alb=k<1.?vec3(.75,.82,.6):k<2.?vec3(.5,.65,.8):k<3.?vec3(.1,.1,.18):vec3(.6,.4,.3);if(abs(fract((p.x+.55)/.275)-.5)>.42)alb=vec3(.3,.22,.15);}}
  else if(m==8.){alb=vec3(.5,.48,.42);}
  else if(m==9.){alb=vec3(.08);if(p.x>-3.59&&abs(p.y-2.3)<.22&&abs(p.z-5.5)<.32){float g=h(floor(vec2(p.z*90.,p.y*60.))+floor(T*24.));emit=vec3(g)*.9;}}
  vec3 L=vec3(0);
  for(int k=0;k<3;k++){float fk=float(k);vec3 lp=vec3(0,2.92,fk*3.+1.5);vec3 l=lp-p;float dl=length(l);l/=dl;
    float sh=1.,st=.08;for(int j=0;j<20;j++){float d=furn(p+n*.02+l*st).x;sh=min(sh,6.*d/st);st+=clamp(d,.03,.35);if(st>dl-.3)break;}sh=smoothstep(0.,1.,sh);
    L+=vec3(1.,1.,.93)*max(dot(n,l),0.)*clamp(sh,0.,1.)*lightI(fk)*2.4/(1.+dl*dl*.35);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.08;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.18,0.,1.);
  col=alb*(L*1.15+.06)*ao+emit;
  col=mix(col,vec3(.03,.035,.03),1.-exp(-t*.035));
  col*=vec3(.95,1.03,.92);
  col=col/(1.+col*.25);
  col=pow(col,vec3(.85));
  col+=(h(gl_FragCoord.xy+fract(T))-.5)*.04;
  col*=1.-.45*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  const MAGS = ['garden', 'sea', 'orbit', 'library'], COVERS = ['BETTER GARDENS \u00b7 what grows over us', 'COASTAL LIVING \u00b7 the tide keeps your shape', 'SKY & STAR \u00b7 how far is far?', 'READER\u2019S DIGEST \u00b7 every book you never finished'];
  H.place('waiting', {
    title: 'please take a number', color: '#b8c4b0', wet: .45,
    enter() {
      s = null;
      const st = { wait: 0, called: false, gone: false, fl: 1, flT: 0 };
      const SC = devicePixelRatio < 1.5 && !H.touch ? .84 : .7;   // one-to-one screens show every stair-step: give them more pixels
      const g = H.shader(FRAG, { scale: SC });
      const soft = g && soften(g);
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.4 ? 1.2 * a / 1.4 : 1.2 };
      const proj = (x, y, z) => { const f = foc() / z; return [innerWidth / 2 + x * f * innerHeight, innerHeight / 2 - (y - 1.45) * f * innerHeight] };
      // a door or a set just past the edge of a narrow screen still answers there, the way light leaks round a corner
      const box = (a, b) => { const [x0, y0] = proj(...a), [x1, y1] = proj(...b); let l = Math.min(x0, x1) - 8, r = Math.max(x0, x1) + 8; if (r < 28) [l, r] = [-8, 28]; if (l > innerWidth - 28) [l, r] = [innerWidth - 28, innerWidth + 8]; return [l, Math.min(y0, y1) - 8, r, Math.max(y0, y1) + 8] };
      const near = (px, py, a, b) => { const [l, t, r, bt] = box(a, b); return px > l && px < r && py > t && py < bt };
      const HOT = { win: [[-1, 2, 10], [1, 1.05, 10]], door: [[3.95, 2.1, 5.95], [3.95, 0, 7.05]], tv: [[-3.58, 2.58, 5.1], [-3.58, 2.02, 5.9]], mags: [[-.55, .55, 3.7], [.55, .3, 4.3]] };
      const hit = (px, py) => Object.keys(HOT).find(k => (k !== 'win' || st.called) && near(px, py, ...HOT[k]));
      const mag = px => { const [x0] = proj(-.55, .4, 4), [x1] = proj(.55, .4, 4); return H.clamp((px - x0) / (x1 - x0) * 4 | 0, 0, 3) };
      const cv = H.canvas2d(), x = cv.x;
      let hv = null, hm = 0, hva = 0, fl = null;
      H.track(() => { stage.style.cursor = '' });
      const led = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%);font-family:"Courier New",monospace;color:#ff3a1a;text-shadow:0 0 6px #f20,0 0 14px #f20;letter-spacing:.08em;text-indent:.08em;pointer-events:none');
      const ticket = H.el('div', 'position:absolute;inset:auto 5vw 5vh auto;padding:10px 14px;background:#f2efe4;color:#333;font:12px "Courier New",monospace;transform:rotate(-4deg);box-shadow:0 6px 20px rgba(0,0,0,.6);pointer-events:none;line-height:1.5');
      ticket.innerHTML = 'PLEASE WAIT<br>YOUR NUMBER<br><b style="font-size:20px">0000001</b>';
      // take another number: it is always the same number
      ticket.style.pointerEvents = 'auto'; ticket.style.cursor = 'pointer'; ticket.style.transition = 'transform .25s'; let tn = 0;
      ticket.onpointerdown = e => { e.stopPropagation(); H.thud(2600, .12, .25); ticket.style.transform = `rotate(${-4 + (Math.random() - .5) * 14}deg) translateY(-6px)`; H.after(250, () => { ticket.style.transform = `rotate(${-4 + (Math.random() - .5) * 8}deg)` });
        ticket.innerHTML = `${['PLEASE WAIT', 'PLEASE KEEP WAITING', 'YOU ARE NEXT', 'YOU WERE NEXT', 'WE HAVE YOUR NUMBER', 'PLEASE WAIT'][++tn % 6]}<br>YOUR NUMBER<br><b style="font-size:20px">0000001</b>` };
      const cap = H.el('div', 'inset:auto 0 9vh 0;text-align:center;font:italic 15px Georgia;color:#dfe8d8;opacity:0;transition:opacity 2s;pointer-events:none;text-shadow:0 0 10px #000');
      const say = t => { cap.textContent = t; cap.style.opacity = .7; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 4000) };
      H.track(() => clearTimeout(st.capT));
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX, py = e.clientY, k = hit(px, py); if (!k) return H.disarm();
        if (k !== 'win' && !H.arm(k === 'mags' ? 'mags' + mag(px) : k)) {   // the first touch only wakes it
          if (k === 'door') { [0, .35, .7].forEach(w => H.after(w * 1000, () => H.thud(170, .25, .5))); return say(H.pick(['not yet', 'we\u2019ll call you', 'someone knocks back', 'staff only'])) }
          if (k === 'tv') { H.thud(4000, .8, .25); return say(H.pick(['channel 3: the weather, for a town that isn\u2019t there', 'channel 9: the sea, live, all night', 'channel 0: this room, from above. you are in it', 'channel 12: a radio, playing to no one'])) }
          H.thud(3000, .15, .2); return say(COVERS[mag(px)]);
        }
        fl = { k, m: mag(px), t: 0 }; if (s) H.blip(k === 'win' ? 880 : 440, 1.5, .03);
        if (k === 'win') return go('witness');
        if (k === 'door') return go(H.fresh(['machine', 'hotel', 'human', 'platform', 'elevator', 'showroom', 'stranger']));
        if (k === 'tv') return go('radio');
        go(MAGS[fl.m]);
      });
      // the thing your hand is near gets a little more of the light; the dying panel seems to notice
      const glowAt = (k, m, a, grow) => {
        let [l, t, r, b] = box(...HOT[k]); if (k === 'mags') { const w = (r - l - 16) / 4; l += 8 + m * w; r = l + w }
        const cx = H.clamp((l + r) / 2, 0, innerWidth), cy = k === 'door' ? b - 6 : (t + b) / 2, rr = Math.min(Math.max(r - l, b - t), 180) * (.8 + grow) + 22;
        const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, k === 'door' ? `rgba(255,220,160,${.3 * a})` : `rgba(235,255,230,${.24 * a})`); gr.addColorStop(.4, `rgba(200,230,200,${.08 * a})`); gr.addColorStop(1, 'rgba(200,230,200,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill();
      };
      H.track(() => window.speechSynthesis?.cancel());
      H.loop(dt => {
        st.wait += dt * (P.down ? 6 : 1);
        if (st.wait > 50 && !st.called) { st.called = true; H.blip(880, 1.5, .1); H.blip(660, 2, .1, 'sine', H.bus, .5); H.voice('waiting_called', 'now serving, number one. please proceed to the window.', .9, .85, .6); H.lose('called', 'your number, finally called', 'waiting') }
        if (st.flT > 0) { st.flT -= dt; st.fl = Math.random() < .5 ? .08 : .6 }
        else { st.fl = Math.min(1, st.fl + dt * 6); if (Math.random() < dt * .4) st.flT = .03 + Math.random() * .3 }
        const [lx, ly] = proj(0, 2.4, 10);
        led.style.left = lx + 'px'; led.style.top = ly + 'px'; led.style.fontSize = (.235 * foc() / 10 * innerHeight) + 'px';   // seven digits, inside the 1.3-wide sign
        led.textContent = st.called ? '0000001' : '0000000';
        soft?.({ FL: st.fl, CALL: st.called ? 1 : 0, FOC: foc() });
        const k = H.touch ? null : hit(P.x, P.y), km = k === 'mags' ? mag(P.x) : 0;
        if (k && (k !== hv || km !== hm)) { hv = k; hm = km; if (s) H.blip(k === 'mags' ? 600 + km * 90 : k === 'win' ? 880 : 330, 1, .012) }
        stage.style.cursor = k ? 'pointer' : ''; hva = k ? Math.min(1, hva + dt * 2.5) : Math.max(0, hva - dt * 2); if (!hva) hv = null;
        x.clearRect(0, 0, cv.w, cv.h); x.save(); x.scale(cv.dpr, cv.dpr);
        if (hv) glowAt(hv, hm, hva * (.6 + .4 * st.fl), 0);
        const hk = H._arm && performance.now() - H._arm.t < 9000 && !st.gone ? H._arm.k : null;   // what you touched stays lit, waiting for the second touch
        if (hk) glowAt(hk.slice(0, 4) === 'mags' ? 'mags' : hk, +hk[4] || 0, 1.3 + .3 * Math.sin(performance.now() / 250), .2);
        if (fl) { fl.t += dt; glowAt(fl.k, fl.m, 2.6 * Math.max(0, 1 - fl.t / 1.2), fl.t * 1.4); if (fl.t > 1.2) fl = null }
        x.restore();
        if (s) s.hum.gain.setTargetAtTime(.012 + .025 * st.fl, H.ac.currentTime, .01);
      });
    },
    sound(ac, bus) {
      const hum = H.gain(.03, bus); H.osc('sawtooth', 120, H.filter('bandpass', 240, 6, hum)); H.osc('sine', 60, H.gain(.5, hum));
      H.noise(H.filter('lowpass', 300, .7, H.gain(.02, bus)));
      H.every(2600, () => { if (Math.random() < .3) H.blip(300 + Math.random() * 200, .15, .03) });   // the water cooler
      H.clip('waiting_room', .25, true);
      s = { hum };
    }
  });
}
