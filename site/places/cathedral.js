// The cathedral: an endless nave, colored light falling through windows no one built.
// It carries you slowly toward the altar. Look up long enough, or down, and other things happen.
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
uniform float Z,YAW,PITCH,GLOW,PK,FL;
#define VS 8.5
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float vaultIn(vec3 p){return 5.-length(vec2(abs(p.x)+1.8,max(p.y-VS,0.)));}
vec2 map(vec3 p){
  float ax=abs(p.x);
  float nave=vaultIn(p),aisle=min(6.5-ax,4.6-p.y);
  float sp=max(nave,aisle);
  vec2 r=vec2(sp,p.y>4.55&&ax<3.25?4.:2.);
  r=U(r,vec2(p.y,1.));
  r=U(r,vec2(min(54.-p.z,p.z+6.),2.));
  float cz=mod(p.z,4.)-2.;vec2 cp=vec2(ax-3.2,cz);
  float colm=min(length(cp)-.3,min(length(cp-vec2(-.3,0.)),length(vec2(cp.x,abs(cp.y)-.3)))-.11);
  colm=max(colm,p.y-VS);
  r=U(r,vec2(colm,3.));
  float az=mod(p.z+2.,4.)-2.;
  float archIn=1.95-length(vec2(abs(az)+.4,max(p.y-2.8,0.)));
  float spand=max(max(abs(ax-3.2)-.25,archIn),p.y-4.65);
  r=U(r,vec2(spand,2.));
  float vi=vaultIn(p);
  float rib=max(max(abs(cz)-.13,abs(vi)-.16),VS-.1-p.y);
  float rib2=max(max(abs(abs(cz)-2.*(1.-ax/3.2))*.75-.1,abs(vi)-.13),VS-.1-p.y);
  r=U(r,vec2(min(rib,rib2),5.));
  float pz=mod(p.z,1.35)-.675;
  float pew=min(bx(vec3(ax-1.8,p.y-.45,pz),vec3(1.1,.035,.24)),bx(vec3(ax-1.8,p.y-.78,pz-.24),vec3(1.1,.33,.035)));
  pew=min(pew,bx(vec3(ax-2.92,p.y-.55,pz),vec3(.05,.55,.28)));
  pew=max(pew,max(3.-p.z,p.z-43.));
  r=U(r,vec2(pew,6.));
  float alt=min(bx(p-vec3(0.,.15,49.5),vec3(3.,.15,1.6)),bx(p-vec3(0.,.45,50.),vec3(2.,.15,1.1)));
  alt=min(alt,bx(p-vec3(0.,1.,50.3),vec3(1.1,.45,.45))-.02);
  r=U(r,vec2(alt,7.));
  r=U(r,vec2(max(length(vec2(abs(p.x)-.75,p.z-50.3))-.04,abs(p.y-1.62)-.17),8.));
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 pal(float k){return k<.3?vec3(.1,.2,.9):k<.55?vec3(.85,.08,.12):k<.75?vec3(1.,.72,.15):k<.88?vec3(.1,.6,.3):vec3(.6,.15,.7);}
// a lancet window: w in local coords (x across, y up from bottom), returns glass color or -1
vec4 lancet(vec2 w,float id){
  if(abs(w.x)>.62||w.y<0.)return vec4(0);
  if(length(vec2(abs(w.x)+.62,max(w.y-2.,0.)))>1.24)return vec4(0);
  vec2 c=floor(vec2(w.x*8.,w.y*7.));vec2 f=fract(vec2(w.x*8.,w.y*7.));
  float lead=step(.88,max(abs(f.x-.5),abs(f.y-.5))*2.)+step(.58,abs(w.x)/.62*.94)*0.;
  if(abs(w.x)<.03)lead=1.;
  vec3 g=pal(h2(c+id*7.3))*(.75+.5*h2(c+3.1));
  float med=length(vec2(w.x,w.y-1.6));if(med<.42)g=mix(g,pal(fract(id*.37+.5))*1.2,.7);if(abs(med-.42)<.03)lead=1.;
  return vec4(g*(1.-min(lead,1.)*.92),1.);
}
vec4 window(vec3 p){
  float cz=mod(p.z,4.);float id=floor(p.z/4.)+sign(p.x)*13.;
  if(abs(p.x)>3.1&&p.y>4.9&&p.y<VS){vec4 l=lancet(vec2(cz-2.,p.y-5.),id);if(l.w>0.)return l;}
  if(abs(p.x)>6.4&&p.y>1.&&p.y<4.3){vec4 l=lancet(vec2((cz-2.)*1.3,(p.y-1.2)*1.3),id+40.);if(l.w>0.)return vec4(l.rgb*.8,1.);}
  return vec4(0);
}
const vec3 LD=normalize(vec3(-.52,-.62,.22));
vec3 sunAt(vec3 p){float k=(3.18-p.x)/(-LD.x);vec3 w=p-LD*k;vec4 g=window(vec3(3.2,w.y,w.z));return g.w>0.?g.rgb:vec3(0.);}
vec3 rose(vec2 q){float r=length(q),a=atan(q.y,q.x);if(r>3.3)return vec3(-1.);
  float rn=r/3.3;float seg=rn<.28?6.:rn<.64?12.:24.;float sa=a/6.2832*seg;float fs=fract(sa);
  float lead=step(.9,abs(fs-.5)*2.)+step(abs(rn-.28),.012)+step(abs(rn-.64),.012)+step(.975,rn);
  float pet=.5+.5*cos(a*seg);if(rn>.64&&rn<.97&&abs(fract(sa)-.5)<.38&&abs(rn-.8)<.12*(.6+.4*pet))lead*=.0;
  vec3 g=pal(h2(vec2(floor(sa),floor(rn*6.))+1.3))*(.8+.4*h2(vec2(floor(sa*3.),floor(rn*14.))));
  if(rn<.08)g=vec3(1.,.85,.4)*1.5;
  return g*(1.-min(lead,1.)*.9);}
void main(){
  float pk=floor(h2(vec2(floor(T*60.),3.))*4.);vec2 pq=mod(floor(gl_FragCoord.xy)+vec2(pk,floor(pk*.5)),2.);   // four rays to every 2x2 block, each at its own place inside its pixel, dealt again every frame: the canvas blur and the eye fold them into one soft edge
  vec2 fc=gl_FragCoord.xy;   // one ray through the middle of each pixel: crisp, as it was
  vec2 uv=(fc-.5*R)/R.y;
  vec3 ro=vec3(sin(Z*.1)*.3,1.7,Z),rd=normalize(vec3(uv,1.15));
  rd.yz*=rot(PITCH);rd.xz*=rot(YAW);
  float t=0.;vec2 hm;
  for(int i=0;i<130;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0015*t||t>80.)break;t+=hm.x*.9;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.62,.58,.52),emit=vec3(0);float m=hm.y,spec=0.,kind=0.;
  if(m==1.){vec2 c=floor(p.xz/.9);alb=mix(vec3(.55,.52,.47),vec3(.38,.36,.33),mod(c.x+c.y,2.))*(.85+.2*n2(p.xz*3.));spec=.25;
    if(abs(p.x)<.9&&p.z>2.&&p.z<48.)alb=vec3(.35,.08,.07)*(.8+.2*n2(p.xz*30.));}
  else if(m==2.||m==3.||m==4.){vec2 tc=abs(n.x)>.5?p.zy:p.xy;if(m==4.)tc=vec2(p.z,p.y*1.3+abs(p.x));
    float row=floor(tc.y/.45);vec2 bl=vec2(tc.x/.9+row*.5,tc.y/.45);vec2 f=fract(bl);
    alb=vec3(.66,.61,.54)*(.82+.25*h2(floor(bl)))*(.9+.1*n2(tc*7.));alb*=1.-.35*step(.93,max(f.x,f.y));
    if(m==3.)alb=vec3(.6,.56,.5)*(.88+.12*n2(vec2(atan(p.z,p.x)*8.,p.y*.5)));
    vec4 wg=window(p);if(wg.w>0.){alb=vec3(0.);emit=wg.rgb*(1.6+.4*GLOW);kind=1.;}
    if(p.z>53.9){vec3 rg=rose(p.xy-vec2(0.,10.2));if(rg.x>=0.){alb=vec3(0.);emit=rg*(1.4+GLOW*2.2);kind=2.;}
      vec4 l=lancet(vec2(mod(p.x+3.,1.5)-.75,(p.y-4.6)*1.0)*1.4,floor(p.x/1.5)+90.);if(abs(p.x)<3.&&p.y>4.6&&p.y<6.6&&l.w>0.){alb=vec3(0.);emit=l.rgb*(1.2+GLOW);kind=1.;}}}
  else if(m==5.){alb=vec3(.7,.65,.57);}
  else if(m==6.){alb=vec3(.28,.16,.09)*(.85+.25*n2(vec2(p.x*20.,p.y*2.+p.z*2.)));spec=.3;}
  else if(m==7.){alb=vec3(.75,.72,.66);if(p.y>1.4&&p.y<1.47&&abs(p.x)<1.1)alb=vec3(.85,.82,.75);if(p.y>.55&&p.y<1.42&&abs(p.x)<1.05&&p.z<49.9)alb=mix(vec3(.5,.06,.08),vec3(.8,.6,.2),step(.94,fract(p.x*3.)));}
  else if(m==8.){alb=vec3(.9,.88,.8);if(p.y>1.77)emit=vec3(1.,.7,.3)*3.;}
  if(PK>.5){gl_FragColor=vec4(kind/4.,emit/max(max(emit.r,emit.g),max(emit.b,1e-4)));return;}  // picking: which glass is under the finger
  emit*=1.+FL*2.5;
  vec3 L=vec3(.2,.19,.22)+vec3(.08,.07,.08)*max(n.y,0.)+vec3(.12,.1,.14)*smoothstep(2.,10.,p.y);
  vec3 sl=sunAt(p);L+=sl*max(dot(n,-LD),0.)*2.2;
  for(int k=0;k<2;k++){vec3 cpos=vec3(float(k)*1.5-.75,1.9,50.3);vec3 cl=cpos-p;float cd=length(cl);L+=vec3(1.,.65,.3)*.9*max(dot(n,cl/cd),0.)/(1.+cd*cd*1.5);}
  L+=vec3(.5,.45,.6)*.12*GLOW*max(n.z*-1.,0.)*smoothstep(30.,54.,p.z);
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.12;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.16,0.,1.);
  vec3 col=alb*L*ao+emit;
  col+=spec*sunAt(p+n*.01)*pow(max(dot(reflect(rd,n),-LD),0.),20.)*.5;
  vec3 acc=vec3(0.);float tm=min(t,45.);
  for(int i=0;i<40;i++){float stp=(float(i)+h2(gl_FragCoord.xy+fract(T)))*tm/40.;vec3 q=ro+rd*stp;
    if(q.y<VS+1.&&q.x<3.1)acc+=sunAt(q)*.045*exp(-stp*.02)*tm/40.;}
  col+=acc*2.2;
  float dn=step(.995,h2(floor(uv*vec2(160.,90.)+vec2(T*.6,-T*1.4))));col+=dn*length(acc)*.6;
  col=mix(col,vec3(.2,.19,.23),1.-exp(-t*.02));
  col=col/(1.+col*.35);col=pow(col,vec3(.85));
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.025;
  col*=1.-.35*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  const VOWEL = [[800, 1150, 2900], [400, 1600, 2700], [350, 600, 2400]];
  const CH = [[146.8, 220, 293.7, 370], [130.8, 196, 261.6, 329.6], [110, 164.8, 220, 277.2], [123.5, 185, 246.9, 311.1]];
  H.place('cathedral', {
    title: 'the cathedral', color: '#ffe9b0', wet: 1.6, out: 1600,
    enter() {
      s = null;
      const st = { z: 0, yaw: 0, pitch: 0, up: 0, down: 0, gone: false };
      const SC = devicePixelRatio < 1.5 && !H.touch ? .66 : .55;   // one-to-one screens show every stair-step: give them more pixels
      const g = H.shader(FRAG, { scale: SC });
      const soft = g && soften(g);
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      // every pane leads somewhere its color remembers; the rose leads to the eye
      const GLASS = [[[.1, .2, .9], ['sea', 'pool', 'snow', 'trench']], [[.85, .08, .12], ['fever', 'sigil', 'wheels']], [[1, .72, .15], ['garden', 'orrery', 'plate']], [[.1, .6, .3], ['garden', 'moths']], [[.6, .15, .7], ['aurora', 'orbit']]];
      let pick = null, fl = 0, hv = false, hva = 0, hvT = 0, held = 0;
      // first touch on glass: the nave floods with that pane's colour and the glass keeps blazing; touch glass again to go where that colour leads (panes are mosaics, so keyed on glass not colour)
      const flood = H.el('div', 'pointer-events:none;mix-blend-mode:screen;opacity:0;transition:opacity 1.2s,background 1.2s');
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => { pick = [e.clientX / innerWidth, 1 - e.clientY / innerHeight] });
      H.loop(dt => {
        st.z = Math.min(46, st.z + dt * (P.down ? 3.2 : .8));
        const k = Math.min(1, dt * 2);
        st.yaw += ((.5 - P.nx) * 1.2 - st.yaw) * k; st.pitch += ((P.ny - .5) * 1.1 - st.pitch) * k;
        st.up = st.pitch < -.42 ? st.up + dt : 0;          // looking up into the vault
        st.down = st.pitch > .45 ? st.down + dt : 0;       // looking down at the floor
        if (st.up > 5) go('oracle');
        if (st.down > 5) go('under');
        const glow = H.clamp((st.z - 32) / 14, 0, 1);
        if (st.z >= 46 && !st.arrived) { st.arrived = true; H.after(3000, () => go(Math.random() < .3 ? 'jisei' : 'oracle')) }   // at the altar, the window becomes an eye
        if (fl) fl = Math.min(1, fl + dt * 1.5);
        const U = { Z: st.z, YAW: st.yaw, PITCH: st.pitch, GLOW: glow };
        // redraw a small square in picking mode and read it back, before the real frame paints over it
        const pickAt = pp => {
          const { gl, c } = g, px = [Math.max(0, (pp[0] * c.width | 0) - 4), Math.max(0, (pp[1] * c.height | 0) - 4)], all = new Uint8Array(324);
          gl.enable(gl.SCISSOR_TEST); gl.scissor(px[0], px[1], 9, 9);   // a forgiving fingertip: any glass in a small square counts
          g.draw({ ...U, PK: 1, FL: 0 });
          gl.readPixels(px[0], px[1], 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, all); gl.disable(gl.SCISSOR_TEST);
          let b = all.subarray(160, 164); for (let i = 0; i < 324; i += 4) if (all[i] > b[0]) b = all.subarray(i, i + 4);
          const kind = Math.round(b[0] / 255 * 4), rgb = [b[1] / 255, b[2] / 255, b[3] / 255];
          const [, near, gi] = GLASS.reduce((a, q, j) => { const d = Math.hypot(...q[0].map((v, i) => v / Math.max(...q[0]) - rgb[i])); return d < a[0] ? [d, q[1], j] : a }, [9, null, 0]);
          return kind && { kind, near, gi };
        };
        if (g && pick && !fl) {
          const h = pickAt(pick);
          if (h && H.arm(h.kind === 2 ? 'rose' : 'glass')) { held = 0; flood.style.opacity = 0; fl = .01; if (s) H.blip(784, 2.5, .03); H.after(1400, () => go(h.kind === 2 ? 'oracle' : H.fresh(h.near))) }
          else if (h) { const c = h.kind === 2 ? [1, .85, .4] : GLASS[h.gi][0]; held = 1; flood.style.background = `radial-gradient(ellipse at 50% 30%,rgba(${c.map(v => v * 255 | 0)},.55),rgba(${c.map(v => v * 160 | 0)},.25) 70%)`; flood.style.opacity = 1; if (s) [0, 7, 12].forEach((n, i) => H.blip(392 * Math.pow(2, n / 12), 3, .014, 'sine', H.bus, i * .18)) }
          else if (s) { const f = CH[s.k][Math.random() * 4 | 0] * (Math.random() < .5 ? 2 : 4); H.blip(f, 2.4, .02); H.blip(f * 1.005, 2.4, .012) }   // stone: it sings back one note of the chord
          pick = null;
        }
        // a hand over the glass: every pane in the nave warms a little, and a far bell of a note answers
        if (g && !H.touch && !fl && (hvT -= dt) <= 0) { hvT = .15; const on = !!pickAt([P.nx, 1 - P.ny]); if (on && !hv && s) H.blip(1175, 1.6, .012); hv = on; stage.style.cursor = on ? 'pointer' : '' }
        hva = H.clamp(hva + (hv && !fl ? dt * 2 : -dt * 2), 0, 1);
        if (held && (held = Math.max(0, held - dt / 9)) < .3) flood.style.opacity = held / .3;
        soft?.({ ...U, PK: 0, FL: fl || Math.max(hva * .18, held * .7) });
        if (s) s.out.gain.setTargetAtTime(.5 + glow * .5, H.ac.currentTime, 1);
      });
    },
    sound(ac, bus) {   // a choir of filtered voices, changing chords slowly
      const out = H.gain(.5, bus);
      const voices = CH[0].map((f, i) => {
        const g = H.gain(0, out), vw = VOWEL[i % 3];
        const o = H.osc('sawtooth', f, H.gain(1, null)); o.disconnect();
        vw.forEach((ff, j) => { const b = H.filter('bandpass', ff, 9); o.connect(b); b.connect(H.gain([.05, .025, .01][j], g)) });
        H.osc('sine', 4.5 + i * .3, H.gain(f * .006, o.frequency));
        g.gain.setTargetAtTime(1, ac.currentTime + i, 2);
        return o;
      });
      let k = 0;
      H.every(9000, () => { k = s.k = (k + 1) % CH.length; voices.forEach((o, i) => o.frequency.setTargetAtTime(CH[k][i], H.ac.currentTime + i * .4, 1.5)) });
      s = { out, k: 0 };
    }
  });
}
