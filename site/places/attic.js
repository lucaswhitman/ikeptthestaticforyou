// The attic: boxes labeled with years under an A-frame roof; a round window lets in a beam of moonlight with dust in it.
// Raymarched, with a volumetric beam. Open the boxes. The trapdoor (warm light from below) goes down to the kitchen.
{
  let s = null;
  const THINGS = [
    ['a cassette. side b: songs for when you\u2019re sad', 'spectrum'], ['crayon drawings', 'drawing'], ['letters tied with string', 'letters'],
    ['a toy telescope', 'orbit'], ['a music box that still works', 'stillness'], ['your first shoes', 'witness'],
    ['a photograph, too faded to see who', 'mirror'], ['seed packets, never planted', 'garden'], ['a nightlight shaped like the moon', 'moths'],
    ['a ticket stub', 'waiting'], ['swimming goggles', 'pool'], ['a road map with one town circled', 'drive']];
  // [x, z, w, h, d, y0]
  const BOXES = [[-1.55, 2.2, .62, .46, .5, 0], [-1.5, 2.22, .46, .34, .4, .46], [-.85, 3.5, .56, .5, .5, 0], [.95, 2.7, .7, .44, .55, 0],
    [1.75, 1.7, .5, .4, .5, 0], [1.72, 1.68, .38, .3, .38, .4], [-.15, 4.7, .62, .52, .5, 0], [.7, 4.45, .5, .36, .45, 0], [-1.85, 4.1, .5, .4, .45, 0]];
  const RO = [0, 1.45, -1.5], TA = [0, 1.25, 6];
  const MOON = [0, 2.0, 6], MR = .4, F = v => v.toFixed(3);
  const boxCode = BOXES.map(([x, z, w, h, d, y0], i) => `r=U(r,vec2(bx(p-vec3(${x},${(y0 + h / 2).toFixed(3)},${z}),vec3(${w / 2},${h / 2 - .01},${d / 2}))-.012,${20 + i}.));`).join('\n  ');
  const topCode = BOXES.map(([x, z, w, h, d, y0], i) => `if(m==${20 + i}.){c=vec3(${x},${y0 + h},${z});sz=vec3(${w / 2},${h / 2},${d / 2});}`).join('\n    ');
  const FRAG = `
uniform float OI,OA,FOC;uniform vec3 LID;uniform vec3 LIDS;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y);float b=mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y);return mix(a,b,f.z);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float roofIn(vec3 p){return (3.2-p.y-abs(p.x)*.92)*.736;}
vec2 furn(vec3 p){
  vec2 r=vec2(1e3,0.);
  ${boxCode}
  if(OA>0.)r=U(r,vec2(bx(p-LID,LIDS)-.006,30.));
  return r;
}
vec2 map(vec3 p){
  float ri=roofIn(p);
  vec2 r=vec2(ri,2.);
  r=U(r,vec2(p.y,1.));r=U(r,vec2(6.-p.z,3.));r=U(r,vec2(p.z+2.,3.));
  float zz=mod(p.z,1.1)-.55;r=U(r,vec2(max(abs(zz)-.05,ri-.16),4.));
  r=U(r,vec2(max(abs(p.x)-.07,3.2-.22-p.y)*.9,4.));
  r=U(r,vec2(max(max(abs(zz+.0)-.05,abs(p.y-2.72)-.06),-(ri)),4.));
  return U(r,furn(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
const vec3 LD=normalize(vec3(.28,-.55,-1.));
float moonlit(vec3 s){float t=(${F(MOON[2])}-s.z)/(-LD.z);vec3 h=s-LD*t;return smoothstep(${F(MR)},${F(MR - .04)},length(h.xy-vec2(${F(MOON[0])},${F(MOON[1])})));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')}),ta=vec3(${TA.join(',')});vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.01;vec2 hm;for(int i=0;i<170;i++){hm=map(ro+rd*t);if(abs(hm.x)<.001*t)break;t+=hm.x*.95;if(t>14.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.5),emit=vec3(0);float m=hm.y;
  if(m==1.){float bd=floor(p.z/.18);float gx=fract(p.z/.18);alb=vec3(.3,.2,.12)*(.75+.35*h2(vec2(bd,1.)))*(.85+.15*n2(vec2(p.x*2.+bd*7.,p.z*40.)));alb*=1.-.6*step(.94,gx);
    alb*=.8+.2*n2(p.xz*3.);
    vec2 td=abs(p.xz-vec2(0.,.5))-vec2(.45,.32);if(max(td.x,td.y)<0.){alb*=.6;}if(abs(max(td.x,td.y))<.012)emit=vec3(1.,.65,.3)*.9;}
  else if(m==2.){float sl=(p.y+abs(p.x)*.92);float bd=floor(sl/.2);alb=vec3(.26,.17,.1)*(.7+.4*h2(vec2(bd,sign(p.x))))*(.85+.15*n2(vec2(p.z*1.5+bd*9.,sl*30.)));alb*=1.-.6*step(.95,fract(sl/.2));}
  else if(m==3.){float bd=floor(p.x/.22);alb=vec3(.28,.19,.11)*(.7+.4*h2(vec2(bd,3.)))*(.85+.15*n2(vec2(p.x*30.,p.y*2.+bd*5.)));alb*=1.-.6*step(.94,fract(p.x/.22));
    float mr=length(p.xy-vec2(${F(MOON[0])},${F(MOON[1])}));
    if(p.z>5.9&&mr<${F(MR + .06)}){alb=vec3(.2,.14,.08);if(mr<${F(MR)}){vec2 q=p.xy-vec2(${F(MOON[0])},${F(MOON[1])});bool bar=abs(q.x)<.025||abs(q.y)<.025;
      if(!bar){alb=vec3(0.);float cl=n2(q*6.+vec2(T*.03,0.));emit=mix(vec3(.25,.32,.5),vec3(.75,.82,1.),smoothstep(.2,.8,cl))*1.4+vec3(1.,1.,.95)*2.*smoothstep(.12,.1,length(q-vec2(.12,.1)));}}}}
  else if(m==4.){alb=vec3(.2,.13,.08)*(.8+.3*n2(vec2(p.y*2.,p.z*60.+p.x*60.)));}
  else if(m>=20.&&m<30.){vec3 c=vec3(0),sz=vec3(1);
    ${topCode}
    vec3 q=p-c;alb=vec3(.52,.38,.24)*(.9+.1*n2(vec2(q.x+q.z,q.y)*90.))*(.85+.15*h2(vec2(m,2.)));
    if(n.y>.5){alb*=1.08;if(abs(q.x)<.05)alb=vec3(.68,.58,.42);if(abs(q.z)<.004)alb*=.4;
      if(abs(m-20.-OI)<.5&&OA>0.){alb=vec3(.05,.03,.02);emit=vec3(1.,.7,.35)*OA*(1.4+.3*sin(T*2.));}}
    else{if(abs(q.x)<.05&&q.y>sz.y*2.-.12)alb=vec3(.68,.58,.42);}
    alb*=.8+.2*smoothstep(.0,.05,min(sz.x-abs(q.x),sz.z-abs(q.z)));}
  else if(m==30.){alb=vec3(.55,.4,.26);}
  vec3 L=vec3(.03,.032,.045);
  vec3 bp=vec3(${F(MOON[0])},${F(MOON[1])},${F(MOON[2])})+LD*(${F(MOON[1])}/-LD.y);vec3 bl0=bp+vec3(0.,.3,0.)-p;float bd0=length(bl0);L+=vec3(.45,.55,.8)*.5*max(dot(n,bl0/bd0)*.7+.3,0.)/(1.+bd0*bd0*.25);
  float ml=moonlit(p);if(ml>0.){float sh=1.,st=.03;for(int j=0;j<28;j++){float d=furn(p+n*.02-LD*st).x;sh=min(sh,10.*d/st);st+=clamp(d,.02,.2);if(st>8.)break;}
    L+=vec3(.55,.65,.95)*1.1*ml*max(dot(n,-LD),0.)*clamp(sh,0.,1.);}
  vec3 tp=vec3(0.,-.05,.5);vec3 tl=tp-p;float td=length(tl);L+=vec3(1.,.6,.28)*.9*max(dot(n,tl/td),0.)/(1.+td*td*.8)*step(.01,p.y);
  if(OA>0.){vec3 bl=LID-vec3(0.,.08,0.)-p;float bd2=length(bl);L+=vec3(1.,.7,.35)*OA*.8*max(dot(n,bl/bd2),0.)/(1.+bd2*bd2*3.);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.07;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.2,0.,1.);
  vec3 col=alb*L*ao*2.2+emit;
  col=mix(col,vec3(.006,.007,.012),1.-exp(-t*.05));
  float vs=0.;float tm=min(t,12.);for(int j=0;j<36;j++){float tt=(float(j)+h2(gl_FragCoord.xy+fract(T)))*tm/36.;vec3 q=ro+rd*tt;float b=moonlit(q)*step(q.z,${F(MOON[2])});
    if(b>0.){float dn=.5+.8*n3(q*3.+vec3(0.,-T*.05,T*.03));float sp=step(.97,h3(floor(q*55.+vec3(0.,-T*.6,0.))));vs+=b*(dn*.035+sp*.35)*tm/36.;}}
  col+=vec3(.6,.7,1.)*vs*1.5;
  col=col/(1.+col*.5);col=pow(col,vec3(.88));
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.025;
  col*=1.-.4*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('attic', {
    title: 'the attic', color: '#c8aa8c', wet: .5,
    enter() {
      s = null;
      const R = H.rng(H.hash('attic' + H.mem.first)), yr = new Date().getFullYear();
      const deck = THINGS.map(t => [R(), t]).sort((p, q) => p[0] - q[0]).map(p => p[1]);   // dealt, never repeated
      const ph = H.phrase(); if (ph) deck[R() * BOXES.length | 0] = ['a letter in your handwriting: \u201c' + (ph.length > 38 ? ph.slice(0, 38) + '\u2026' : ph) + '\u201d', 'letters'];
      const boxes = BOXES.map((b, i) => ({ b, year: yr - Math.floor(R() * 34), thing: deck[i] }));
      const st = { oi: -1, oa: 0, gone: false };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const g = H.shader(FRAG, { scale: .7 });
      const cv = H.canvas2d(), x = cv.x;
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.3 ? 1.2 * a / 1.3 : 1.2 };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f, f] };
      const card = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-100%);padding:9px 14px;background:rgba(244,236,220,.94);color:#2a1e10;font:italic 15px Georgia;box-shadow:0 10px 30px rgba(0,0,0,.6);opacity:0;transition:opacity 1s,transform .5s,box-shadow .5s;white-space:nowrap;cursor:pointer');
      card.onpointerenter = () => { card.style.transform = 'translate(-50%,-100%) translateY(-4px) rotate(-1deg)'; card.style.boxShadow = '0 14px 34px rgba(0,0,0,.6),0 0 22px rgba(255,200,130,.35)' };   // it lifts toward your hand
      card.onpointerleave = () => { card.style.transform = 'translate(-50%,-100%)'; card.style.boxShadow = '0 10px 30px rgba(0,0,0,.6)' };
      let drawing = null;
      const showDrawing = () => {   // a child's drawing, made fresh every time
        drawing = H.el('canvas', 'position:absolute;inset:auto;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);width:min(70vw,520px);height:auto;box-shadow:0 20px 60px #000;z-index:4;cursor:pointer');
        const c = drawing, w = c.width = 520, h = c.height = 380, gx = c.getContext('2d'), r = Math.random;
        gx.fillStyle = '#f4efe2'; gx.fillRect(0, 0, w, h); gx.lineCap = gx.lineJoin = 'round'; gx.lineWidth = 5;
        const wob = (pts, col) => { gx.strokeStyle = col; gx.beginPath(); pts.forEach(([px, py], i) => { const jx = px + (r() - .5) * 6, jy = py + (r() - .5) * 6; i ? gx.lineTo(jx, jy) : gx.moveTo(jx, jy) }); gx.stroke() };
        wob([[0, 320], [520, 315]], '#3a8a3a');
        wob([[150, 320], [150, 200], [290, 200], [290, 320]], '#c03030'); wob([[135, 205], [220, 130], [305, 205]], '#7a3a20');
        wob([[200, 320], [200, 260], [240, 260], [240, 320]], '#5a3a20'); wob([[165, 225], [195, 225], [195, 250], [165, 250], [165, 225]], '#3060c0');
        gx.fillStyle = '#f0c020'; gx.beginPath(); gx.arc(440, 70, 34, 0, 7); gx.fill();
        for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; wob([[440 + Math.cos(a) * 44, 70 + Math.sin(a) * 44], [440 + Math.cos(a) * 64, 70 + Math.sin(a) * 64]], '#f0c020') }
        const fig = (fx, s2, col) => { gx.lineWidth = 4; wob([[fx, 320], [fx + 12 * s2, 290], [fx + 24 * s2, 320]], col); wob([[fx + 12 * s2, 290], [fx + 12 * s2, 245]], col); wob([[fx - 6 * s2, 262], [fx + 30 * s2, 262]], col); gx.strokeStyle = col; gx.beginPath(); gx.arc(fx + 12 * s2, 232, 12 * s2, 0, 7); gx.stroke() };
        fig(340, 1.6, '#202020'); fig(400, 1, '#2050a0');
        gx.fillStyle = '#c03030'; gx.font = 'bold 30px "Comic Sans MS","Chalkboard SE",cursive'; gx.fillText('me and mom', 300, 370);
        c.onclick = e => { e.stopPropagation(); go('garden') };
      };
      // screen-space rectangle of a box's front face and top
      const rect = ([bx, bz, w, h, d, y0]) => { const a = proj([bx - w / 2, y0 + h, bz - d / 2]), b = proj([bx + w / 2, y0, bz - d / 2]), c = proj([bx, y0 + h, bz + d / 2]); return [a[0], Math.min(a[1], c[1]), b[0], b[1]] };
      card.onclick = e => { e.stopPropagation(); const b = boxes[st.oi]; if (b) { card.style.boxShadow = '0 0 40px rgba(255,210,150,.9)'; b.thing[1] === 'drawing' ? showDrawing() : go(b.thing[1]) } };
      // front-most first: nearer boxes are lower z
      const order = boxes.map((b, i) => i).sort((i, j) => boxes[i].b[1] - boxes[j].b[1] || boxes[j].b[5] - boxes[i].b[5]);
      const hit = (px, py) => {
        for (const i of order) { const [x0, y0, x1, y1] = rect(boxes[i].b); if (px > x0 && px < x1 && py > y0 && py < y1) return i }
        const [mx, my, mf] = proj(MOON); if (Math.hypot(px - mx, py - my) < MR * mf) return 'moon';
        const t0 = proj([-.45, 0, .18]), t1 = proj([.45, 0, .82]), top = Math.min(t1[1] - 10, innerHeight - 30); if (px > t0[0] && px < t1[0] && py > top && py < t0[1] + 10) return 'trap';   // below the frame, its light still reaches the edge
        return null;
      };
      let hv = null, hva = 0, fl = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (e.target === card) return;
        const px = e.clientX, py = e.clientY;
        if (drawing) { drawing.remove(); drawing = null; return }
        const i = hit(px, py);
        if (typeof i === 'number') { if (st.oi !== i) { st.oi = i; st.oa = 0; card.style.opacity = 0; H.thud(160, .5, .5); if (s) [0, 4, 7, 12, 7, 4].forEach((n, k) => H.blip(1046 * Math.pow(2, n / 12), 1.2, .03, 'sine', H.bus, k * .28)); H.lose('opened', `a box from ${boxes[i].year}: ${boxes[i].thing[0]}`, 'attic') } return }
        if (!i) return H.disarm();
        if (!H.arm(i)) {   // the first touch only wakes it: snow in the moonbeam, or someone moving about downstairs
          if (i === 'moon') { if (s) [0, 7, 12, 19].forEach((n, k) => H.blip(1568 * Math.pow(2, n / 12), 2, .012, 'sine', H.bus, k * .35)); return say(H.pick(['it is snowing in the beam', 'the moon is very close tonight', 'it was snowing the night you were born'])) }
          [0, .55, 1.1, 1.65].forEach(w => H.after(w * 1000, () => H.thud(120, .3, .4))); return say(H.pick(['someone is walking around down there', 'dinner is almost ready', 'the radio is on downstairs', 'you can hear the kettle']));
        }
        fl = { k: i, t: 0 }; go(i === 'moon' ? 'snow' : 'kitchen');
      });
      const cap = H.el('div', 'inset:auto 0 7vh 0;text-align:center;font:italic 15px Georgia;color:#e6d2b8;opacity:0;transition:opacity 2s;pointer-events:none;text-shadow:0 0 10px #000');
      const say = t => { cap.textContent = t; cap.style.opacity = .7; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 4000) };
      H.track(() => clearTimeout(st.capT));
      H.loop((dt, now) => {
        const W = cv.w, Hh = cv.h, d = cv.dpr;
        if (st.oi >= 0) { st.oa = Math.min(1, st.oa + dt * (P.down ? 3 : .8)); if (st.oa > .6) card.style.opacity = 1 }
        const ob = st.oi >= 0 ? BOXES[st.oi] : null;
        g?.draw({ OI: Math.max(0, st.oi), OA: st.oa, FOC: foc(), LID: ob ? [ob[0] - ob[2] * .1 * st.oa, ob[5] + ob[3] + .015 + st.oa * .14, ob[1] + ob[4] * .35 * st.oa] : [0, -5, 0], LIDS: ob ? [ob[2] / 2, .008, ob[4] / 2] : [.1, .01, .1] });
        x.clearRect(0, 0, W, Hh); x.save(); x.scale(d, d); x.textAlign = 'center'; x.textBaseline = 'middle';
        // what your hand is over answers: a box's year surfaces and the box shivers, as if something inside heard you; the moon and the hatch breathe light
        const k = H.touch ? null : hit(P.x, P.y), kk = k === st.oi ? null : k;
        if (kk != null && kk !== hv) { hv = kk; if (s) H.blip(typeof kk === 'number' ? 700 + kk * 40 : kk === 'moon' ? 1568 : 330, 1, .012) }
        stage.style.cursor = kk != null ? 'pointer' : ''; hva = kk != null ? Math.min(1, hva + dt * 2.5) : Math.max(0, hva - dt * 2); if (!hva) hv = null;
        const bloom = (cx, cy, rr, a, c) => { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(${c},${.3 * a})`); gr.addColorStop(.4, `rgba(${c},${.1 * a})`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill() };
        const glowAt = (key, a, grow) => { if (key === 'moon') { const [mx, my, mf] = proj(MOON); bloom(mx, my, MR * mf * (2.2 + grow), a * 1.5, '190,210,255') } else if (key === 'trap') { const t0 = proj([-.45, 0, .18]), t1 = proj([.45, 0, .82]); bloom((t0[0] + t1[0]) / 2, Math.min((t0[1] + t1[1]) / 2, innerHeight), (t1[0] - t0[0]) * (.7 + grow), a, '255,170,90') } };
        if (typeof hv === 'string') glowAt(hv, hva * (.85 + .15 * Math.sin(now * 2.4)), 0);
        const hk = H._arm && performance.now() - H._arm.t < 9000 && !st.gone ? H._arm.k : null;   // what you touched stays awake, waiting for the second touch
        if (hk === 'moon' || hk === 'trap') glowAt(hk, .9 + .3 * Math.sin(now * 3), .3);
        if (hk === 'moon') { const [mx, my, mf] = proj(MOON); x.fillStyle = 'rgba(235,240,255,.7)'; for (let j = 0; j < 40; j++) { const r1 = Math.sin(j * 91.7) * .5 + .5, fy = (now * (14 + r1 * 20) + j * 37) % (innerHeight - my); x.beginPath(); x.arc(mx + (Math.sin(j * 12.9) * .8 + Math.sin(now * .7 + j) * .2) * MR * mf + fy * .62, my + fy, .8 + r1 * 1.4, 0, 7); x.fill() } }   // snow falls down the beam
        if (fl) { fl.t += dt; glowAt(fl.k, 2.4 * Math.max(0, 1 - fl.t / 1.2), fl.t * 1.4); if (fl.t > 1.2) fl = null }
        boxes.forEach((bo, i) => {   // years in marker on the front of each box
          const [bx, bz, w, h, dd, y0] = bo.b, [cx, cy, f] = proj([bx - w * .22, y0 + h * .55, bz - dd / 2 - .005]), on = hv === i ? hva : 0;
          if (on) { const [x0, y0r, x1, y1] = rect(bo.b); bloom((x0 + x1) / 2, (y0r + y1) / 2, (x1 - x0) * .9, on * .8, '255,190,120') }
          x.font = `${Math.max(7, .09 * f)}px "Marker Felt","Permanent Marker","Comic Sans MS",cursive`; x.fillStyle = `rgba(${25 + on * 35},${15 + on * 18},8,${.72 + on * .25})`;
          x.save(); x.translate(cx + (on ? Math.sin(now * 37) * .8 * on : 0), cy); x.rotate(-.05 + (bo.year % 7) * .015 + (on ? Math.sin(now * 23) * .02 * on : 0)); x.fillText(bo.year, 0, 0); x.restore();
        });
        x.restore();
        if (ob) { const [cx, cy] = proj([ob[0], ob[5] + ob[3] + .25, ob[1]]); card.style.left = cx + 'px'; card.style.top = cy + 'px'; card.textContent = boxes[st.oi].thing[0] }
        if (s && Math.random() < dt * .08) H.thud(90 + Math.random() * 60, .8, .3);   // the house settling
      });
    },
    sound(ac, bus) {
      const wind = H.gain(.03, bus), bp = H.filter('bandpass', 400, 1.5, wind); H.noise(bp); H.osc('sine', .09, H.gain(250, bp.frequency)); H.lfo(.037, .018, wind.gain);
      H.osc('sine', 65.4, H.gain(.012, bus));
      H.clip('attic_wind', .3, true);
      // the roof, holding
      H.sometimes(9000, 28000, () => { const o = H.tone(70 + Math.random() * 50, .012, .06, .5, 'sawtooth', H.filter('lowpass', 500, 3, H.bus)); if (o) o.frequency.linearRampToValueAtTime(o.frequency.value * (.9 + Math.random() * .25), ac.currentTime + .5) });
      // everything below comes up through the boards: the radio, in three-four
      const floor = H.filter('lowpass', 340, .7, bus);
      H.sometimes(16000, 45000, () => { const k = H.pick([196, 220, 174.6]); [0, 4, 7, 4, 9, 7, 5, 4].forEach((n, i) => H.tone(k * Math.pow(2, n / 12), .014, .08, 1.1, 'triangle', floor, i * .52)) });
      // someone is doing the dishes down there
      const sink = H.filter('lowpass', 1500, .7, bus);
      H.sometimes(12000, 36000, () => { for (let i = 0, n = 2 + Math.random() * 4; i < n; i++) H.blip(1800 + Math.random() * 1400, .18, .004, 'sine', sink, i * (.4 + Math.random() * .9)) });
      s = {};
    }
  });
}
