// The stairwell: concrete switchback stairs around a gap that has no bottom. Hold (or scroll, or arrow keys) to go down; scroll up to climb.
// Every half-landing has a steel door, a stenciled floor number, and a wired-glass window. The numbers stop making sense.
// The doors lead into the house. The window leads wherever its sky does. The gap leads to the well.
// A door's first touch only clunks the push bar and lets the light out; a window's only warms. Touch again to go. Tap the air and you call down the shaft.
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
uniform float FOC,SKYPH,EM;uniform vec3 RO,TA;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float stH(float s){return clamp((floor(s/.24)+1.)*.15,.15,1.5);}
// one flight: s runs 0..2.4 along the run (lower end at 0), y is height above the lower landing, zz distance from the gap side
float flight(float s,float y,float zz){
  float i=clamp(floor(s/.24),0.,9.),d=1e3;
  for(int k=-1;k<=1;k++){float j=clamp(i+float(k),0.,9.);d=min(d,bx(vec3(s-(j+.5)*.24,y-((j+1.)*.15-.3),zz-1.28),vec3(.12,.3,.92)));}
  return max(d,(s*.625-.32)-y);
}
float rail(float s,float y,float zz){
  float tube=length(vec2((y-(s*.625+.95))*.85,zz-.4))-.028;tube=max(tube,abs(s-1.2)-1.3);
  float sb=mod(s+.12,.24)-.12;float bal=length(vec2(sb,zz-.4))-.011;
  bal=max(bal,max(stH(s)-.02-y,y-(s*.625+.95)));bal=max(bal,abs(s-1.2)-1.2);
  return min(tube,bal);
}
float y0f(float y){return mod(y+.8,3.)-.8;}            // height above the nearest main landing
float ymf(float y){return mod(y-1.5+.8,3.)-.8;}        // height above the nearest half-landing
vec2 furn(vec3 p){
  float y1=mod(p.y-1.5+.5,3.)-.5,y2=mod(p.y+.5,3.)-.5,y0=y0f(p.y),ym=ymf(p.y);
  vec2 r=vec2(flight(p.x+1.2,y1,p.z),1.);                 // going down, toward the half-landing
  r=U(r,vec2(flight(1.2-p.x,y2,-p.z),1.));                // coming down from the half-landing
  r=U(r,vec2(bx(vec3(p.x-1.8,y0+.15,p.z),vec3(.6,.15,2.2)),1.));
  r=U(r,vec2(bx(vec3(p.x+1.8,ym+.15,p.z),vec3(.6,.15,2.2)),1.));
  float rl=min(rail(p.x+1.2,y1,p.z),rail(1.2-p.x,y2,-p.z));
  rl=min(rl,max(length(vec2(p.x+1.22,ym-.95))-.028,abs(p.z)-.42));   // across the gap at each landing
  rl=min(rl,max(length(vec2(p.x-1.22,y0-.95))-.028,abs(p.z)-.42));
  rl=min(rl,length(vec2(p.x+1.22,abs(p.z)-.4))-.03+max(0.,max(-ym,ym-.97)));
  rl=min(rl,length(vec2(p.x-1.22,abs(p.z)-.4))-.03+max(0.,max(-y0,y0-.97)));
  r=U(r,vec2(rl,2.));
  return r;
}
vec2 map(vec3 p){
  float ym=ymf(p.y),y0=y0f(p.y);
  vec2 r=vec2(min(2.4-abs(p.x),2.2-abs(p.z)),3.);
  r=U(r,vec2(bx(vec3(p.x+2.39,ym-1.03,p.z),vec3(.03,1.03,.48)),4.));          // the door
  r=U(r,vec2(bx(vec3(p.x+2.33,ym-1.05,p.z),vec3(.02,.03,.36))-.012,5.));       // push bar
  r=U(r,vec2(bx(vec3(p.x+2.36,ym-2.22,p.z),vec3(.05,.07,.16))-.01,6.));        // emergency light
  r=U(r,vec2(bx(vec3(p.x-2.35,y0-2.35,p.z),vec3(.06,.08,.22))-.01,7.));        // wall-pack on the main landing
  return U(r,furn(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 skyc(float ph,vec2 q){
  // each landing's window has its own hour: night, dawn, day, dusk, and round again
  float a=fract(ph);
  vec3 n0=vec3(.02,.03,.08),n1=vec3(.06,.08,.18),d0=vec3(.95,.55,.45),d1=vec3(.35,.45,.8),m0=vec3(.75,.85,1.),m1=vec3(.35,.55,.9),k0=vec3(1.,.45,.15),k1=vec3(.3,.15,.35);
  vec3 lo,hi;float w=fract(a*4.);float i=floor(a*4.);
  vec3 L0=i<1.?n0:i<2.?d0:i<3.?m0:k0,H0=i<1.?n1:i<2.?d1:i<3.?m1:k1;
  vec3 L1=i<1.?d0:i<2.?m0:i<3.?k0:n0,H1=i<1.?d1:i<2.?m1:i<3.?k1:n1;
  w=smoothstep(.55,1.,w);lo=mix(L0,L1,w);hi=mix(H0,H1,w);
  vec3 c=mix(lo,hi,smoothstep(0.,1.,q.y));
  float night=1.-smoothstep(.0,.3,min(abs(a-.0),abs(a-1.)))*1.;
  c+=vec3(1.)*step(.996,h(floor(q*60.)))*night*.8;
  return c;
}
void main(){
  float pk=floor(h(vec2(floor(T*60.),3.))*4.);vec2 pq=mod(floor(gl_FragCoord.xy)+vec2(pk,floor(pk*.5)),2.);   // four rays to every 2x2 block, each at its own place inside its pixel, dealt again every frame: the canvas blur and the eye fold them into one soft edge
  vec2 fc=gl_FragCoord.xy;   // one ray through the middle of each pixel: crisp, as it was
  vec2 uv=(fc-.5*R)/R.y;
  vec3 ww=normalize(TA-RO),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww),ro=RO;
  float t=.02;vec2 hm;for(int i=0;i<150;i++){hm=map(ro+rd*t);if(hm.x<.0007*t)break;t+=hm.x*.75;if(t>60.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.5),emit=vec3(0);float m=hm.y;
  float ym=ymf(p.y),y0=y0f(p.y),li=floor((p.y-1.5+.8)/3.);
  if(t>59.){emit=vec3(0);alb=vec3(0);}
  else if(m==1.){                                        // concrete: treads, nosings, landings
    alb=vec3(.46,.45,.42)*(.75+.35*vn(p.xz*14.)*vn(p.xz*3.+p.y));
    if(n.y>.5){float sf=fract((p.z>0.?p.x+1.2:1.2-p.x)/.24);float nose=abs(p.x)<1.2?smoothstep(.16,.08,sf):0.;alb=mix(alb,vec3(.75,.6,.1)*(.7+.3*vn(p.xz*30.)),nose*step(.36,abs(p.z))*.9);
      alb*=.85+.15*smoothstep(1.4,.6,abs(p.z)-.36);}   // worn where feet go
    else alb*=.8;
  }
  else if(m==2.){alb=vec3(.42,.08,.05)*(.8+.4*vn(p.xy*40.+p.z*20.));if(vn(p.xz*70.+p.y*40.)*vn(p.xy*9.)>.55)alb=vec3(.32,.31,.29);}   // oxide red, chipped
  else if(m==3.){
    float y1=mod(p.y-1.5+.5,3.)-.5,y2=mod(p.y+.5,3.)-.5;
    float hy=p.x<-1.2?ym:p.x>1.2?y0:p.z>0.?y1-(p.x+1.2)*.625:y2-(1.2-p.x)*.625;   // the paint line follows the stairs
    alb=hy<1.1?vec3(.36,.42,.37):vec3(.72,.71,.66);                 // two-tone institutional paint
    alb=mix(alb,vec3(.22,.24,.22),smoothstep(.04,.0,abs(hy-1.1)));
    alb*=.82+.25*vn(vec2(p.x+p.z,p.y)*vec2(6.,1.2))*vn(vec2(p.x+p.z,p.y)*30.);   // streaks, grime
    alb*=1.-.25*smoothstep(.6,.0,hy)*vn(vec2(p.x+p.z,0.)*4.);
    // the window, on each half-landing's far wall
    if(p.z>2.15&&abs(p.x+1.75)<.55&&ym>.85&&ym<2.05){
      vec2 q=vec2((p.x+1.75)/1.1+.5,(ym-.85)/1.2);
      vec3 sk=skyc(SKYPH+li*.37,q);
      float wire=max(smoothstep(.025,0.,abs(fract((q.x+q.y)*6.)-.5)-.47),smoothstep(.025,0.,abs(fract((q.x-q.y)*6.)-.5)-.47));
      sk*=.85+.3*vn(q*40.);
      emit=sk*1.6*(1.-wire*.6);alb=vec3(.05);
      if(abs(q.x-.5)>.47||abs(q.y-.5)>.46){emit=vec3(0);alb=vec3(.3);}
    }
  }
  else if(m==4.){alb=vec3(.28,.33,.38)*(.85+.2*vn(p.zy*12.));if(abs(p.z)>.44||ym>2.)alb*=.7;}
  else if(m==5.){alb=vec3(.6);}
  else if(m==6.){alb=vec3(.3);if(p.x>-2.31)emit=mix(vec3(1.,.95,.85),vec3(1.,.08,.04),EM)*1.8;}
  else if(m==7.){alb=vec3(.3);if(p.x<2.29)emit=vec3(1.,.93,.75)*1.6;}
  vec3 L=vec3(0);
  float base=floor((p.y+.8)/3.)*3.;
  for(int j=-1;j<=1;j++){
    float fy=base+float(j)*3.;
    for(int k=0;k<2;k++){
      vec3 lp=k==0?vec3(2.15,fy+2.3,0.):vec3(-2.15,fy+1.5+2.15,0.);
      vec3 lc=k==0?vec3(1.,.92,.75)*2.4:mix(vec3(1.,.95,.85)*2.6,vec3(1.,.15,.08)*2.4,EM);
      vec3 l=lp-p;float dl=length(l);l/=dl;
      float sh=1.;if(abs(float(j))<.5||k==0){float st=.06;for(int q=0;q<14;q++){float d=furn(p+n*.015+l*st).x;sh=min(sh,7.*d/st);st+=clamp(d,.03,.4);if(st>dl-.2)break;}sh=clamp(sh,0.,1.);}
      L+=lc*max(dot(n,l),0.)*sh/(1.+dl*dl*.45);
    }
  }
  if(p.z>2.15&&m==3.&&false){}
  // sky light spilling from the window onto the half-landing
  {vec3 wp=vec3(-1.8,floor((p.y-1.5+.8)/3.)*3.+1.5+1.45,2.1);vec3 l=wp-p;float dl=length(l);L+=skyc(SKYPH+li*.37,vec2(.5,.3))*max(dot(n,l/dl),0.)*1.2/(1.+dl*dl*1.5);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.06;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.22,0.,1.);
  vec3 col=alb*(L+.035)*ao+emit;
  // the gap: down there it only gets darker
  col=mix(col,vec3(.006,.006,.01),1.-exp(-t*.05));
  col=col/(1.+col*.3);col=pow(col,vec3(.9));
  col*=vec3(.97,1.,.96);
  col+=(h(gl_FragCoord.xy+fract(T*.9))-.5)*.035;
  col*=1.-.5*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  const DOORS = ['attic', 'kitchen', 'waiting', 'pool', 'rooms', 'hotel', 'witness', 'machine', 'cathedral', 'index', 'radio', 'library', 'elevator', 'ballroom', 'cinema'];
  H.place('stairwell', {
    title: 'the stairwell', color: '#8a9a8c', wet: .85, ownKeys: true,
    enter() {
      s = null;
      const m = H.mem, seed = H.hash('stairs' + (m.first || 0)), hr = new Date().getHours() + new Date().getMinutes() / 60;
      const st = { d: 0, v: 0, gone: false, up: 0, em: 0, emT: 4, step: 0 };
      const SC = devicePixelRatio < 1.5 && !H.touch ? .72 : .6;   // one-to-one screens show every stair-step: give them more pixels
      const g = H.shader(FRAG, { scale: SC });
      const soft = g && soften(g);
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.3 ? .85 * a / 1.3 : .85 };
      const cam = () => { const y = 1.62 - st.d * 3, sw = Math.sin(st.step) * .03; return [[.55 + sw, y - .45 + Math.sin(st.step * .5) * .02, 0], [-2.25, y - 2.8, .12 + Math.sin(st.d * .9) * .35]] };   // you are not on the stairs. you are in the gap between them
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const proj = q => { const [ro, ta] = cam(), ww = nrm(sub(ta, ro)), uu = nrm(cr([0, 1, 0], ww)), vv = cr(ww, uu), d = sub(q, ro), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f, z] };
      // the floor numbers: true for a while, then not
      const label = j => {
        const r = H.rng(seed + j * 7907 + (j < 1 ? st.up * 131 : 0));
        if (j < 1) return H.pick(['5', 'R', '4', '\u221e', '6', '4'], r);   // above you it is never the same twice
        const SEQ = ['4', '4', '3', '11', '0', String(m.visits || 1), '-1', 'B'];
        if (j <= SEQ.length) return SEQ[j - 1];
        return r() < .1 ? 'YOU' : r() < .2 ? String(j * -1) : H.pick(['4', '13', '?', 'B2', '0', '44', '\u00bd', String(new Date().getDate())], r);
      };
      const ov = H.canvas2d(), ox = ov.x;
      // the numbers are painted on, not floating: a coarse copy of the concrete decides what the eye can see
      const md = (a, b) => ((a % b) + b) % b, stH = q => H.clamp((Math.floor(q / .24) + 1) * .15, .15, 1.5);
      const solid = ([x, y, z]) => {
        const y1 = md(y - 1.5 + .5, 3) - .5, y2 = md(y + .5, 3) - .5, y0 = md(y + .8, 3) - .8, ym = md(y - 1.5 + .8, 3) - .8;
        if (x < -1.2 && ym > -.3 && ym < 0) return 1;                       // half-landing slab
        if (x > 1.2 && y0 > -.3 && y0 < 0) return 1;                        // main landing slab
        const f = (q, yy) => q > 0 && q < 2.4 && yy > q * .625 - .32 && yy < stH(q);
        return Math.abs(x) < 1.2 && ((z > .36 && f(x + 1.2, y1)) || (z < -.36 && f(1.2 - x, y2)));
      };
      const seen = q => { const [ro] = cam(); for (let k = 2; k < 48; k++) { const t = k / 48; if (solid([ro[0] + (q[0] - ro[0]) * t, ro[1] + (q[1] - ro[1]) * t, ro[2] + (q[2] - ro[2]) * t])) return 0 } return 1 };
      const landingY = j => 1.5 - 3 * j;   // half-landings, numbered from the first one below you
      H.on(window, 'wheel', e => { st.v += e.deltaY * .0015 }, { passive: true });
      const keys = {}; H.on(window, 'keydown', e => keys[e.key] = 1); H.on(window, 'keyup', e => keys[e.key] = 0);
      let pressAt = 0, px0 = 0, py0 = 0;
      H.on(stage, 'pointerdown', e => { pressAt = performance.now(); px0 = e.clientX; py0 = e.clientY });
      // what is under a point: a door, a window, or the gap. the same test answers the hand that hovers and the hand that taps
      const inR = (px, py, x0, x1, y0, y1, z0, z1) => { const q = [[x0, y0, z0], [x1, y0, z1], [x0, y1, z0], [x1, y1, z1]].map(proj); if (q.some(v => v[2] < .3)) return false; const xs = q.map(v => v[0]), ys = q.map(v => v[1]); return px > Math.min(...xs) && px < Math.max(...xs) && py > Math.min(...ys) && py < Math.max(...ys) };   // the box round all four corners: the window is seen nearly edge-on
      const hit = (px, py) => {
        for (let j = Math.floor(st.d); j <= Math.floor(st.d) + 2; j++) {
          const y = landingY(j);
          if (inR(px, py, -2.38, -2.38, y, y + 2.06, -.48, .48)) return { k: 'door', j, y };
          if (inR(px, py, -2.3, -1.2, y + .85, y + 2.05, 2.18, 2.18)) return { k: 'win', j, y };
        }
        const ga = proj([-1.1, 1.62 - st.d * 3 - 3.2, -.3]), gb = proj([1.1, 1.62 - st.d * 3 - 3.2, .3]);
        if (px > Math.min(ga[0], gb[0]) && px < Math.max(ga[0], gb[0]) && Math.abs(py - (ga[1] + gb[1]) / 2) < Math.abs(ga[1] - gb[1]) / 2 + 30) return { k: 'gap', j: 0, y: 0 };
        return null;
      };
      const hv = { key: '', a: 0, t: null, fl: 0 };   // what the hand is near, how much it has noticed, and the flare of a chosen thing
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerup', e => {
        if (performance.now() - pressAt > 280 || Math.hypot(e.clientX - px0, e.clientY - py0) > 12 || hv.fl) return;
        const t = hit(e.clientX, e.clientY);
        if (!t) { st.open = null; H.disarm(); return call() }
        if (t.k !== 'gap' && !H.arm(t.k + t.j)) {   // first touch: the push bar clunks and the door gives an inch; the window warms. it stays like that a while
          st.open = { t, at: performance.now() };
          if (t.k === 'door') { H.thud(600, .08, .3); H.thud(110, .6, .25) } else H.blip(1320, 2, .015);
          return;
        }
        st.open = null; hv.t = t; hv.key = t.k + t.j; hv.fl = .001; const j = t.j;
        if (t.k === 'door') { H.thud(120, .5, .35); H.lose('door', 'a door on floor ' + label(j), 'stairwell'); return H.after(650, () => go(H.pick(DOORS.concat(['nowhere/floor-' + label(j).toLowerCase()]), H.rng(seed + j)))) }
        if (t.k === 'win') { const ph = ((hr / 24 + .25 + j * .37) % 1 + 1) % 1, q = Math.floor(ph * 4); H.blip(1320, 2, .02); return H.after(650, () => go(['orbit', 'sea', 'garden', 'sea'][q])) }
        H.lose('fell', 'you let go over the stairwell', 'stairwell'); H.thud(50, 1.6, .3); H.after(900, () => go('well'));   // the gap between the flights
      });
      // call down the shaft: your voice goes down and down. sometimes, far below, something knocks back
      const call = () => {
        if (!s) return; const f = 380 + Math.random() * 120;
        for (let i = 0; i < 6; i++) H.blip(f * (1 - i * .04), .5, .03 * Math.pow(.55, i), 'triangle', H.bus, i * .38);
        if (Math.random() < .3) H.after(3200 + Math.random() * 2000, () => { [0, 1, 2].forEach(i => H.after(i * 260, () => H.thud(70, .25, .18))); if (Math.random() < .5) H.whisper('floor ' + label(Math.floor(st.d) + 9), 2500) });
      };
      const hint = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:italic 12px Georgia;color:rgba(200,210,200,.0);transition:color 2s;pointer-events:none');
      hint.textContent = ''; H.after(2500, () => hint.style.color = 'rgba(200,210,200,.35)'); H.after(9000, () => hint.style.color = 'rgba(200,210,200,0)');
      let lastFloor = 0;
      H.loop(dt => {
        const held = P.down && performance.now() - pressAt > 280;
        const dir = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
        const target = held ? .45 : dir * .4;
        st.v += (target - st.v) * Math.min(1, dt * 3);
        const prev = st.d;
        st.d = Math.max(-40, st.d + st.v * dt);
        if (st.d < prev - .001 && Math.floor(prev) !== Math.floor(st.d)) st.up++;
        st.step += Math.abs(st.v) * dt * 14;
        if (s && Math.abs(st.v) > .05 && Math.floor(st.step / Math.PI) !== Math.floor((st.step - Math.abs(st.v) * dt * 14) / Math.PI)) H.thud(70 + Math.random() * 20, .12, .25);
        if (Math.floor(st.d) !== lastFloor) { lastFloor = Math.floor(st.d); if (lastFloor > 12) H.whisper('floor ' + label(lastFloor), 2500) }
        // the emergency lights: rarer at the top, constant at the bottom
        st.emT -= dt; if (st.emT < 0) { st.em = st.em > .5 ? 0 : 1; st.emT = st.em ? 1 + Math.random() * 3 : Math.max(.4, 8 - st.d * .6) * (.5 + Math.random()) }
        const [ro, ta] = cam();
        soft?.({ FOC: foc(), SKYPH: hr / 24 + .25, EM: st.em, RO: ro, TA: ta });
        // stenciled numbers on the wall beside each door
        const W = ov.w, Hh = ov.h, dd = ov.dpr; ox.clearRect(0, 0, W, Hh);
        for (let j = Math.floor(st.d) - 1; j <= Math.floor(st.d) + 3; j++) {
          const y = landingY(j);
          const A = proj([-2.395, y + 1.75, .7]), B = proj([-2.395, y + 1.75, 1.7]), C = proj([-2.395, y + 1.05, .7]);
          if (A[2] < .4 || B[2] < .4 || C[2] < .4) continue;
          const vis = (seen([-2.38, y + 1.4, .75]) + seen([-2.38, y + 1.4, 1.2]) + seen([-2.38, y + 1.4, 1.65])) / 3;
          if (!vis) continue;
          const fade = Math.exp(-Math.max(0, A[2] - 3) * .18) * vis;
          ox.save(); ox.setTransform((B[0] - A[0]) * dd, (B[1] - A[1]) * dd, (C[0] - A[0]) * dd, (C[1] - A[1]) * dd, A[0] * dd, A[1] * dd);
          const t = label(j); ox.font = `900 ${t.length > 2 ? .62 : .9}px Impact, "Arial Black", sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle';
          ox.fillStyle = `rgba(20,22,20,${.62 * fade})`; ox.fillText(t, .5, .52, .98);
          ox.restore();
        }
        // the near thing answers: light leaks round a door that could open, a window warms, the gap breathes up at you
        const t = hv.fl ? hv.t : (H.touch && !P.down) ? null : hit(P.x, P.y), key = t ? t.k + t.j : '';
        if (!hv.fl && key !== hv.key) { hv.key = key; hv.t = t; hv.a = 0; if (t) H.blip(t.k === 'gap' ? 220 : t.k === 'win' ? 1568 : 880, 1.2, .012) }
        if (!hv.fl) stage.style.cursor = t ? 'pointer' : '';
        hv.a = Math.min(1, hv.a + dt * 2.5); if (hv.fl) hv.fl += dt;
        if (st.open && performance.now() - st.open.at > 9000) st.open = null;
        const draw = (L, A, fl) => {
          ox.save(); ox.globalCompositeOperation = 'lighter';
          const quad = (pts, f) => { const q = pts.map(proj); if (q.some(v => v[2] < .3)) return; ox.beginPath(); q.forEach(([qx, qy], i) => ox[i ? 'lineTo' : 'moveTo'](qx * dd, qy * dd)); ox.closePath(); f() };
          if (L.k === 'door') {
            const y = L.y, v = seen([-2.3, y + 1, 0]) * .7 + .3;
            quad([[-2.37, y + .01, -.48], [-2.37, y + .01, .48], [-2.37, y + 2.06, .48], [-2.37, y + 2.06, -.48]], () => { ox.shadowColor = `rgba(255,190,120,${Math.min(1, .6 * A * v)})`; ox.shadowBlur = 16 * dd; ox.strokeStyle = `rgba(255,214,160,${Math.min(.9, .28 * A * v)})`; ox.lineWidth = 1.5 * dd; ox.stroke(); if (fl) { ox.fillStyle = `rgba(255,220,170,${Math.min(.85, fl * 1.3)})`; ox.fill() } });
            quad([[-2.37, y + .01, -.5], [-2.37, y + .01, .5], [-2.2, y + .01, .5], [-2.2, y + .01, -.5]], () => { ox.fillStyle = `rgba(255,200,130,${Math.min(.8, .3 * A * v)})`; ox.shadowColor = 'rgba(255,170,90,.9)'; ox.shadowBlur = 22 * dd; ox.fill() });   // the strip of light under it
          } else if (L.k === 'win') {
            const y = L.y; quad([[-2.25, y + .9, 2.17], [-1.25, y + .9, 2.17], [-1.25, y + 2, 2.17], [-2.25, y + 2, 2.17]], () => { ox.fillStyle = `rgba(255,236,210,${Math.min(.9, .09 * A + fl * 1.2)})`; ox.shadowColor = 'rgba(255,230,200,.5)'; ox.shadowBlur = 30 * dd; ox.fill() });
          } else {
            const [gx, gy] = proj([0, 1.62 - st.d * 3 - 3.2, 0]), r = Math.min(W, Hh) * .22;
            ox.globalCompositeOperation = 'source-over'; const gr = ox.createRadialGradient(gx * dd, gy * dd, 0, gx * dd, gy * dd, r * (1 + fl * 6));
            gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, .35 * A)})`); gr.addColorStop(.6, `rgba(0,0,0,${Math.min(1, .12 * A + fl * .8)})`); gr.addColorStop(1, `rgba(0,0,0,${Math.min(1, fl * .9)})`); ox.fillStyle = gr; ox.fillRect(0, 0, W, Hh);   // it pulls a little dark up out of itself
          }
          ox.restore();
        };
        const L = hv.t, A = L ? hv.a * (1 + hv.fl * 5) : 0;
        if (L) draw(L, A, hv.fl);
        if (st.open && !hv.fl) draw(st.open.t, 1.6 + .2 * Math.sin(performance.now() / 300), .13 + .03 * Math.sin(performance.now() / 170));   // left ajar: light leaking round it, breathing
        if (s) s.wind.gain.setTargetAtTime(.02 + Math.min(.05, st.d * .003) + (L?.k === 'gap' ? .03 * A : 0), H.ac.currentTime, .5);
      });
    },
    sound(ac, bus) {
      const wind = H.gain(.02, bus); H.noise(H.filter('bandpass', 160, .6, wind));         // the shaft breathing
      H.osc('sawtooth', 120, H.filter('bandpass', 240, 8, H.gain(.006, bus)));            // the wall-pack
      H.every(9000, () => { if (Math.random() < .35) H.thud(45 + Math.random() * 20, 1.4, .3) });   // a door, many floors away
      H.clip('stairwell_room', .3, true);
      s = { wind };
    }
  });
}
