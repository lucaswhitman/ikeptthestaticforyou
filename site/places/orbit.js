// The dark between stars: far out, drifting. Home is a dot smaller than one of your pixels.
// The things you lost drift here like satellites. Touch the dot to go home. Scroll or hold to drift farther.
{
  let s = null;
  const FRAG = `
uniform float DRIFT;uniform vec2 SUN,DISC,HV;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
vec3 stars(vec2 q,float sc,float th,float seed){
  vec2 g=q*sc+seed,id=floor(g);float r=h(id);if(r<th)return vec3(0.);
  vec2 o=vec2(h(id+1.3),h(id+2.7))-.5;float d=length(fract(g)-.5-o*.7),mag=(r-th)/(1.-th);mag*=mag*mag;
  float tw=.72+.28*sin(T*(1.+r*4.)+r*60.);
  vec3 tc=mix(vec3(1.,.74,.52),vec3(.66,.8,1.),h(id+5.1));tc=mix(vec3(1.),tc,.75);
  return tc*(smoothstep(.07+.09*mag,0.,d)*(.22+1.3*mag)*tw+mag*.16*exp(-d*10.));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y,par=(M-.5)*.014;
  // the galaxy, edge on, a long way behind everything
  vec2 q=uv+vec2(T*.0015,DRIFT*.005)+par*.4;
  vec2 b=mat2(.83,-.56,.56,.83)*q;float w=b.y+.07*sin(b.x*1.4+1.),band=exp(-w*w*13.),core=exp(-w*w*70.);
  float neb=fbm(q*2.2+fbm(q*1.3+T*.008)),lane=fbm(b*vec2(2.6,7.)+3.7);
  vec3 col=vec3(.006,.007,.015)+vec3(.07,.035,.11)*neb*neb*neb*.9;
  col+=mix(vec3(.05,.058,.095),vec3(.13,.105,.085),core)*band*(.25+1.1*neb)*(1.-.85*smoothstep(.42,.62,lane)*(.3+.7*core));
  col+=stars(q,300.,.86,7.)*band*.5;
  col+=stars(q,150.,.9,0.)*.55;
  col+=stars(uv+vec2(T*.0025,DRIFT*.012)+par,80.,.962,11.)*.9;
  col+=stars(uv+vec2(T*.0035,DRIFT*.028)+par*2.,38.,.972,23.)*1.15;
  // dust, close to the glass, catching the sun as you fall past it
  {vec2 g=(uv+vec2(T*.008,DRIFT*.16)+par*5.)*11.,id=floor(g);float r=h(id+3.3);
    if(r>.9){vec2 o=vec2(h(id+1.),h(id+2.))-.5;col+=vec3(.9,.86,.8)*.05*smoothstep(.05,.0,length(fract(g)-.5-o*.7))*(.5+.5*sin(T*.7+r*40.));}}
  // the sun: from here, the brightest star. farther, one more
  float si=1./(1.+DRIFT*.1);si*=si;vec2 sd=uv-SUN;float sl=length(sd);
  col+=vec3(1.,.95,.84)*(smoothstep(.0045*sqrt(si)+.0018,0.,sl)*(.5+2.5*si)+si*.0007/(sl*sl+.0005)+si*.07*exp(-sl*5.));
  col+=vec3(1.,.92,.78)*si*.45*(exp(-abs(sd.y)*420.)*exp(-abs(sd.x)*8.)+exp(-abs(sd.x)*420.)*exp(-abs(sd.y)*11.));
  // the golden record, tumbling: one face grooves, the other the etched cover
  vec2 s=uv-DISC;float RR=.085;
  if(length(s)<RR*1.03){
    float a=T*.085,bb=T*.053+.6;vec3 nn=vec3(sin(bb)*cos(a),-sin(a),cos(bb)*cos(a));
    float nz=abs(nn.z)<.04?(nn.z<0.?-.04:.04):nn.z,z=-(nn.x*s.x+nn.y*s.y)/nz;vec3 P=vec3(s,z);float rn=length(P)/RR;
    vec3 L=normalize(vec3(SUN-DISC,.3)),fn=nn*sign(nz);float ndl=dot(fn,L),lit=smoothstep(-.04,.1,ndl);
    vec3 tg=normalize(cross(nn,P)+1e-6),hv=normalize(L+vec3(0.,0.,1.));float th=dot(tg,hv),an=sqrt(max(0.,1.-th*th));
    float spec=pow(an,80.)*1.5+pow(an,8.)*.22;
    vec3 ux=normalize(cross(vec3(0.,1.,0.),nn)+1e-6),uy=cross(nn,ux);vec2 lp=vec2(dot(P,ux),dot(P,uy))/RR;
    vec3 gold=vec3(.84,.63,.26),c;
    if(nz>0.){float zone=smoothstep(.37,.4,rn)*smoothstep(.975,.95,rn),gr=1.-.22*zone*(.5+.5*sin(rn*230.))-.2*zone*step(.93,fract(rn*5.3));
      c=gold*(.035+lit*(.2+.5*max(ndl,0.)))*gr+vec3(1.,.9,.62)*spec*lit*(zone+.12);
      if(rn<.37)c=vec3(.6,.43,.18)*(.05+lit*(.3+.3*max(ndl,0.)))*(1.-.3*step(.9,fract(rn*17.)))+vec3(1.,.9,.62)*spec*lit*.1;
      if(rn<.055)c=vec3(.004);}
    else{vec2 pm=lp-vec2(-.3,-.22);float pa=atan(pm.y,pm.x),e=step(.84,fract(pa*2.228))*step(length(pm),.3+.3*h(vec2(floor(pa*2.228),1.)))*step(.04,length(pm));
      e=max(e,smoothstep(.022,.012,abs(length(lp-vec2(.36,.34))-.27)));e=max(e,smoothstep(.02,.01,abs(length(lp-vec2(-.42,.42))-.16)));e=max(e,step(abs(lp.y+.62),.012)*step(abs(lp.x-.25),.4));
      c=gold*(.035+lit*(.3+.5*max(ndl,0.)))*(1.-.45*e)+vec3(1.,.9,.62)*lit*(pow(max(dot(fn,hv),0.),40.)*.9+spec*.08);}
    c+=vec3(1.,.86,.52)*(.35*lit+.035)*smoothstep(.955,1.,rn)+vec3(.012,.016,.03)+gold*HV.y*.1*(.4+spec);
    col=mix(col,c,smoothstep(1.,1.-min(.5,.018/abs(nz)),rn));
    vec2 ed=normalize(nn.xy+1e-5);float ev=smoothstep(.2,.02,abs(nn.z));   // edge on: a line of light
    col+=vec3(1.,.84,.5)*ev*(.25+.6*lit)*smoothstep(.0022,.0006,abs(dot(s,ed)))*step(abs(dot(s,vec2(-ed.y,ed.x))),RR);}
  col+=vec3(1.,.8,.45)*HV.y*.05*exp(-max(length(s)-RR,0.)*40.);
  col*=1.-.3*length(uv);
  col+=(h(gl_FragCoord.xy+fract(T*7.))-.5)*.012;
  gl_FragColor=vec4(col,1.);
}`;
  // the vocabulary of small lost things. each is a silhouette in a unit box, and a few lines scored into it
  const PI = Math.PI, THINGS = {
    mitten: { col: [198, 82, 66], body(c) { c.moveTo(-.5, .95); c.lineTo(-.55, .55); c.lineTo(-.48, .5); c.lineTo(-.52, -.2); c.bezierCurveTo(-.52, -1, .5, -1, .46, -.2); c.lineTo(.44, .5); c.lineTo(.52, .55); c.lineTo(.48, .95); c.closePath(); c.moveTo(.42, .25); c.lineTo(.44, -.2); c.bezierCurveTo(.55, -.5, .78, -.62, .86, -.45); c.bezierCurveTo(.95, -.25, .6, .2, .42, .25); c.closePath() },
      lines(c) { c.moveTo(-.52, .55); c.lineTo(.5, .55); for (let k = -.3; k < .4; k += .2) { c.moveTo(k, .62); c.lineTo(k, .92) } } },
    key: { col: [222, 180, 104], flat: 1, eo: 1, body(c) { c.arc(0, -.58, .36, 0, 7); c.moveTo(.15, -.58); c.arc(0, -.58, .15, 0, 7); c.rect(-.075, -.225, .15, 1.2); c.rect(.075, .62, .24, .11); c.rect(.075, .82, .17, .11) }, lines(c) { c.moveTo(0, -.15); c.lineTo(0, .9) } },
    shoe: { col: [206, 198, 184], body(c) { c.moveTo(-.95, .4); c.lineTo(.9, .4); c.bezierCurveTo(1.05, .4, 1.05, .12, .85, .02); c.bezierCurveTo(.55, -.1, .3, -.12, .1, -.32); c.lineTo(-.05, -.62); c.lineTo(-.72, -.62); c.bezierCurveTo(-.86, -.3, -.95, 0, -.95, .4); c.closePath() },
      lines(c) { c.moveTo(-.95, .22); c.lineTo(1, .22); for (let k = 0; k < 3; k++) { c.moveTo(-.02 + k * .13, -.4 + k * .1); c.lineTo(.2 + k * .13, -.52 + k * .1) } c.moveTo(-.72, -.62); c.quadraticCurveTo(-.4, -.4, -.05, -.62) } },
    letter: { col: [232, 226, 208], flat: 1, body(c) { c.rect(-.95, -.62, 1.9, 1.24) }, lines(c) { c.moveTo(-.95, -.62); c.lineTo(0, .1); c.lineTo(.95, -.62); c.moveTo(-.95, .62); c.lineTo(-.25, -.08); c.moveTo(.95, .62); c.lineTo(.25, -.08) } },
    cup: { col: [222, 230, 234], body(c) { c.moveTo(-.6, -.62); c.lineTo(.5, -.62); c.lineTo(.38, .6); c.quadraticCurveTo(-.05, .76, -.48, .6); c.closePath(); c.moveTo(.49, -.42); c.bezierCurveTo(1.08, -.52, 1.08, .42, .41, .32); c.lineTo(.42, .17); c.bezierCurveTo(.84, .22, .84, -.32, .47, -.27); c.closePath() }, lines(c) { c.moveTo(-.58, -.48); c.lineTo(.49, -.48) } },
    ticket: { col: [226, 160, 108], flat: 1, body(c) { c.moveTo(-.95, -.5); c.lineTo(.95, -.5); c.lineTo(.95, -.15); c.arc(.95, 0, .15, -PI / 2, PI / 2, true); c.lineTo(.95, .5); c.lineTo(-.95, .5); c.lineTo(-.95, .15); c.arc(-.95, 0, .15, PI / 2, -PI / 2, true); c.closePath() },
      lines(c) { for (let k = -.4; k < .4; k += .2) { c.moveTo(.45, k); c.lineTo(.45, k + .1) } c.moveTo(-.7, -.16); c.lineTo(.2, -.16); c.moveTo(-.7, .12); c.lineTo(-.1, .12) } },
    shard: { col: [196, 216, 244], flat: 1, body(c) { c.moveTo(-.7, -.3); c.lineTo(.1, -.8); c.lineTo(.8, -.1); c.lineTo(.35, .7); c.lineTo(-.5, .5); c.closePath() }, lines(c) { c.moveTo(.1, -.8); c.lineTo(-.05, .1); c.lineTo(.35, .7); c.moveTo(-.05, .1); c.lineTo(-.7, -.3) } }
  };
  // what a lost thing was, guessed from what was written on it
  const what = l => { const t = (l.t + ' ' + (l.f || '')).toLowerCase();
    return /letter|wrote|dear|poem|page|read|library/.test(t) ? 'letter' : /key|door|lock|home|house|room/.test(t) ? 'key' : /shoe|walk|step|foot|stair|drift/.test(t) ? 'shoe' : /cup|coffee|tea|milk|kitchen|drink|water|pool|sea|well/.test(t) ? 'cup'
      : /ticket|train|platform|cinema|film|drive|yes/.test(t) ? 'ticket' : /mitten|glove|snow|cold|winter|hand|touch|caught|moth|warm/.test(t) ? 'mitten' : ['said', 'held', 'word', 'known'].includes(l.k) ? 'letter' : 'shard' };
  const NOBODY = [['mitten', 'a mitten. nobody\u2019s.'], ['key', 'a key. whatever it opened is gone.'], ['cup', 'a cup. something in it froze a long time ago.'], ['shoe', 'one shoe. it is only ever one.']];
  H.place('orbit', {
    title: 'far', color: '#6a90ff', wet: 1.2,
    enter() {
      s = null;
      const m = H.mem, st = { drift: 0, v: 0, gone: false, msgT: 10 };
      const g = H.shader(FRAG, { scale: .7 });
      const cv = H.canvas2d(), x = cv.x;
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const say = H.el('div', 'display:flex;align-items:flex-end;justify-content:center;padding:0 9vw 12vh;box-sizing:border-box;font:italic 15px/1.5 Georgia;color:rgba(200,215,255,0);transition:color 3s;pointer-events:none;text-align:center');
      const cap = H.el('div', 'inset:auto;left:0;top:0;max-width:210px;font:italic 11px/1.55 Georgia;color:rgba(216,224,246,.88);text-shadow:0 0 8px #000,0 0 3px #000;opacity:0;transition:opacity 1.6s;pointer-events:none');
      const R = H.rng(H.hash('orbit' + (m.first || 0)));
      const sats = (m.lost.length ? [...new Map(m.lost.map(l => [l.f || l.t, l])).values()].slice(-12).map(l => ({ kind: what(l), cap: `\u201c${l.t}\u201d \u2014 left ${H.ago(l.at)}${H.NAMES[l.f] ? ' in ' + H.NAMES[l.f] : ''}. it has been circling since.` })) : NOBODY.map(([kind, cap]) => ({ kind, cap })))
        .map(o => ({ ...o, a: Math.random() * 6.28, r: .42 + R() * .58, w: (.012 + R() * .02) * (R() < .5 ? 1 : -1), tilt: (R() - .5) * .6, spin: R() * 6, sw: (.12 + R() * .25) * (R() < .5 ? 1 : -1), tum: R() * 6, tw: .22 + R() * .3, sz: 17 + R() * 7, frost: [...Array(8)].map(() => [R() * 1.6 - .8, R() * 1.6 - .8, R() * 6]), x: -99, y: -99, hv: 0, gl: 0, psx: 0 }));
      const LINES = ['everyone you have ever loved is on that dot.', 'it is smaller than a single point of light on your screen.', `a signal you sent ${H.ago(m.first)} is only now arriving here.`, 'from this far away, there are no borders. only the light.', 'it is very quiet. it is not lonely. it is just far.'];
      let li = 0, capFor = null, capW = 0, capH = 0, capT;
      const tell = t => { say.textContent = t; say.style.color = 'rgba(200,215,255,.7)'; st.msgT = 26; clearTimeout(st.tellT); st.tellT = setTimeout(() => { say.style.color = 'rgba(200,215,255,0)' }, 6000) };
      // what a thing was is said once, small, beside it, and then it is only a thing again
      const showCap = q => { cap.textContent = q.cap; capFor = q; capW = cap.offsetWidth; capH = cap.offsetHeight; cap.style.opacity = 1; clearTimeout(capT); capT = setTimeout(() => { cap.style.opacity = 0 }, 7000) };
      H.track(() => { clearTimeout(st.tellT); clearTimeout(capT) });
      const asp = () => innerWidth / innerHeight;
      const dotPos = () => [.18 - st.drift * .002, -.04 + Math.sin(performance.now() / 9000) * .01], disc = () => [Math.max(-.38, .1 - asp() / 2), .2];   // a narrow screen still has room for the record
      const sunPos = () => [Math.min(.62, asp() / 2 - .12), .36];
      const px = u => [innerWidth / 2 + u[0] * innerHeight, innerHeight / 2 - u[1] * innerHeight];
      const satAt = (cx, cy) => { let b = null, bd = H.touch ? 30 : 22; for (const q of sats) { const dd = Math.hypot(q.x - cx, q.y - cy); if (dd < bd) { bd = dd; b = q } } return b };
      const hit = (cx, cy) => {
        const u = [(cx - innerWidth / 2) / innerHeight, -(cy - innerHeight / 2) / innerHeight], [dx, dy] = dotPos(), dp = disc();
        if (Math.hypot(u[0] - dx, u[1] - dy) < (H.touch ? .045 : .03)) return 'dot';
        if (Math.hypot(u[0] - dp[0], u[1] - dp[1]) < .09) return 'disc';   // a golden record
      };
      const hv = [0, 0], fl = [0, 0]; let look = 0, fog = 0, hovS = null, sT0 = null;
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        const q = satAt(e.clientX, e.clientY);
        if (q) { if (!H.arm('sat' + sats.indexOf(q))) { if (s) H.blip(1760, 2, .015); q.gl = 1; return showCap(q) }   // first it tells you what it was; then it takes you to it
          q.gl = 3; return go('lost') }
        const k = hit(e.clientX, e.clientY);
        if (!k) {   // a toy: touch the dark and a star comes on there, sings once, and goes out
          H.disarm(); const d = H.el('div', `left:${e.clientX - 40}px;top:${e.clientY - 40}px;width:80px;height:80px;inset:auto;position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(200,215,255,.7) 4%,rgba(120,150,255,.12) 22%,transparent 60%);transition:opacity 4s,transform 4s;transform:scale(.2)`);
          requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = 'scale(1)'; d.style.opacity = 0 })); H.after(4200, () => d.remove());
          if (s) H.blip([220, 247, 277, 330, 370, 440, 494, 554, 659][(1 - e.clientY / innerHeight) * 9 | 0] * 2, 3.5, .025, 'sine', H.bus);
          return;
        }
        if (!H.arm(k)) {   // the first touch only listens
          if (k === 'dot') { if (s) [0, .2, .3, .7, .8, .9].forEach(w => H.blip(1318, .06, .02, 'sine', H.bus, w)); return tell(H.pick(['a voice, very faint: \u201cis that you?\u201d', 'someone down there is calling you in for dinner', 'it is morning there. someone is making coffee for two'])) }
          if (s) [0, 4, 7, 11, 12, 7].forEach((n, j) => H.blip(392 * Math.pow(2, n / 12), 1.4, .02, 'triangle', H.bus, j * .35)); return tell(H.pick(['the record plays: \u201chello from the children of planet earth\u201d', 'the record plays a heartbeat, then a kiss', 'the record plays your name. you never sent it']));
        }
        if (k === 'dot') { fl[0] = 1; H.lose('home', 'you touched home from very far away', 'orbit'); return go('kitchen') }
        fl[1] = 1; go('spectrum');
      });
      H.on(window, 'wheel', e => { st.v += Math.max(0, e.deltaY) * .002 }, { passive: true });
      // one small lost thing, in hard sunlight: a lit side, a dark side, frost
      const thing = (q, X, Y, sc, sun, now, lum) => {
        const d = cv.dpr, S = THINGS[q.kind], sz = q.sz * sc * d, tsx = S.flat ? Math.cos(q.tum) : .74 + .26 * Math.cos(q.tum), sx = Math.abs(tsx) < .09 ? (tsx < 0 ? -.09 : .09) : tsx;
        let lx = sun[0] * d - X, ly = sun[1] * d - Y; const ll = Math.hypot(lx, ly) || 1; lx /= ll; ly /= ll;
        const facing = !S.flat || sx > 0, on = H._arm?.k === 'sat' + sats.indexOf(q) && performance.now() - H._arm.t < 9000 && !st.gone;
        if (S.flat && q.psx <= .12 && sx > .12) q.gl = Math.max(q.gl, .9); else if (!S.flat && Math.random() < .0015) q.gl = Math.max(q.gl, .6); q.psx = sx;   // the face comes round into the sun
        const glow = q.hv * .5 + (on ? .7 + .2 * Math.sin(now * 4) : 0);
        if (glow > .01) { const hg = x.createRadialGradient(X, Y, 0, X, Y, sz * 2.6); hg.addColorStop(0, `rgba(170,190,255,${.2 * glow})`); hg.addColorStop(1, 'rgba(120,150,255,0)'); x.fillStyle = hg; x.beginPath(); x.arc(X, Y, sz * 2.6, 0, 7); x.fill() }
        const build = f => { x.save(); x.translate(X, Y); x.rotate(q.spin); x.scale(sz * sx, sz); x.beginPath(); f(x); x.restore() };
        const [cr, cg, cb] = S.col.map(v => (v * .8 + 46) * lum * (1 + glow * .25)), lit = a => `rgba(${cr * a | 0},${cg * a | 0},${cb * a | 0},1)`;
        const gr = x.createLinearGradient(X + lx * sz, Y + ly * sz, X - lx * sz, Y - ly * sz);
        if (!S.flat) { gr.addColorStop(0, lit(1)); gr.addColorStop(.4, lit(.82)); gr.addColorStop(.55, 'rgb(9,11,21)'); gr.addColorStop(1, 'rgb(5,6,12)') }
        else if (facing) { const f = .55 + .45 * sx; gr.addColorStop(0, lit(f)); gr.addColorStop(1, lit(f * .62)) }
        else { gr.addColorStop(0, 'rgb(16,20,36)'); gr.addColorStop(1, 'rgb(5,6,12)') }
        build(S.body); x.save(); x.clip(S.eo ? 'evenodd' : 'nonzero'); x.fillStyle = gr; x.fillRect(X - sz * 1.4, Y - sz * 1.4, sz * 2.8, sz * 2.8);
        if (facing) { const c = Math.cos(q.spin), sn = Math.sin(q.spin); for (const [fx, fy, ph] of q.frost) { const ax = fx * sz * sx, ay = fy * sz, fxx = ax * c - ay * sn, fyy = ax * sn + ay * c; if (S.flat || fxx * lx + fyy * ly > -.05 * sz) { x.fillStyle = `rgba(240,247,255,${(.25 + .55 * Math.pow(.5 + .5 * Math.sin(now * 1.3 + ph), 3)) * lum})`; x.fillRect(X + fxx, Y + fyy, d, d) } } }
        x.restore();
        const eg = x.createLinearGradient(X + lx * sz, Y + ly * sz, X - lx * sz, Y - ly * sz); eg.addColorStop(0, `rgba(255,250,236,${facing ? .7 * lum : .3})`); eg.addColorStop(.5, `rgba(200,210,240,${facing ? .2 : .1})`); eg.addColorStop(1, 'rgba(110,140,220,.16)');
        x.strokeStyle = eg; x.lineWidth = .7 * d; x.lineJoin = 'round'; x.stroke();
        if (facing) { const sg = x.createLinearGradient(X + lx * sz, Y + ly * sz, X - lx * sz, Y - ly * sz); sg.addColorStop(0, 'rgba(24,16,16,.5)'); sg.addColorStop(S.flat ? 1 : .5, `rgba(24,16,16,${S.flat ? .4 : 0})`); sg.addColorStop(1, `rgba(24,16,16,${S.flat ? .4 : 0})`); build(S.lines); x.strokeStyle = sg; x.lineWidth = .8 * d; x.stroke() }
        if (q.gl > 0) { const gx = X + lx * sz * .55, gy = Y + ly * sz * .55, a = Math.min(1, q.gl), L = (8 + 16 * a) * d; x.strokeStyle = `rgba(255,250,235,${.75 * a})`; x.lineWidth = .7 * d; x.beginPath(); x.moveTo(gx - L, gy); x.lineTo(gx + L, gy); x.moveTo(gx, gy - L * .7); x.lineTo(gx, gy + L * .7); x.stroke();
          const bg = x.createRadialGradient(gx, gy, 0, gx, gy, L * .6); bg.addColorStop(0, `rgba(255,250,235,${.8 * a})`); bg.addColorStop(.25, `rgba(255,240,210,${.2 * a})`); bg.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = bg; x.beginPath(); x.arc(gx, gy, L * .6, 0, 7); x.fill() }
      };
      H.loop((dt, now) => {
        st.v = st.v * Math.pow(.5, dt) + (P.down ? 1.2 : 0) * dt; st.drift += (st.v + .02) * dt;
        if (st.drift > 40) { H.lose('drifted', 'you drifted until home went out', 'orbit'); go('well') }
        st.msgT -= dt; if (st.msgT <= 0) { say.textContent = LINES[li++ % LINES.length]; say.style.color = 'rgba(200,215,255,.6)'; H.after(6000, () => { say.style.color = 'rgba(200,215,255,0)' }); st.msgT = 26 }
        const W = cv.w, Hh = cv.h, d = cv.dpr, sunU = sunPos(), sun = px(sunU), home = px(dotPos()), si = Math.pow(1 / (1 + st.drift * .1), 2);
        const hs = H.touch ? null : satAt(P.x, P.y); if (hs !== hovS) { if (hs && s) H.blip(1760, 1.2, .01); hovS = hs }   // a lost thing turns in the light when you near it
        const k = H.touch || hs ? null : hit(P.x, P.y);   // home brightens when your hand comes close; the record catches the light
        if (k && !hv[k === 'dot' ? 0 : 1] && s) H.blip(k === 'dot' ? 1318 : 523, 1.6, .012);
        stage.style.cursor = k || hs ? 'pointer' : '';
        const hk = H._arm && performance.now() - H._arm.t < 9000 && !st.gone ? H._arm.k : null;   // the one you touched stays lit, waiting
        [0, 1].forEach(i => { hv[i] = H.clamp(hv[i] + ((k === 'dot') === !i && k || hk === ['dot', 'disc'][i] ? dt * 2.5 : -dt * 2), 0, 1); if (fl[i]) fl[i] += dt * 4 });
        look = H.clamp(look + (k === 'dot' || hk === 'dot' ? dt * .3 : -dt * .4), 0, 1);   // look at it long enough and it is not a point: it is a world, with a day side
        g?.draw({ DRIFT: st.drift, SUN: sunU, DISC: disc(), HV: [0, hv[1] * (hk === 'disc' ? 1.5 : 1) + fl[1]] });
        x.clearRect(0, 0, W, Hh);
        // home. it does not twinkle. farther out it is one more faint point, and you have to know where to look
        { const [hx, hy] = [home[0] * d, home[1] * d], z = 1 / (1 + st.drift * .09), fade = H.clamp(1 - (st.drift - 24) / 16, 0, 1), on = hv[0] * (hk === 'dot' ? 1.3 + .3 * Math.sin(now * 5) : 1) + fl[0], lk = look * look * (3 - 2 * look);
          const sa = Math.atan2(sun[1] - home[1], sun[0] - home[0]);
          if (lk > .01) { const bx = Math.cos(sa), by = Math.sin(sa), bl = Math.hypot(W, Hh), bg = x.createLinearGradient(hx - by * 26 * d, hy + bx * 26 * d, hx + by * 26 * d, hy - bx * 26 * d);   // a mote of dust, suspended in a sunbeam
            bg.addColorStop(0, 'rgba(255,240,215,0)'); bg.addColorStop(.5, `rgba(255,240,215,${.05 * lk * fade * Math.sqrt(si)})`); bg.addColorStop(1, 'rgba(255,240,215,0)'); x.save(); x.translate(hx, hy); x.rotate(sa); x.fillStyle = bg; x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.moveTo(hx - bx * bl - by * 26 * d, hy - by * bl + bx * 26 * d); x.lineTo(hx + bx * bl - by * 26 * d, hy + by * bl + bx * 26 * d); x.lineTo(hx + bx * bl + by * 26 * d, hy + by * bl - bx * 26 * d); x.lineTo(hx - bx * bl + by * 26 * d, hy - by * bl - bx * 26 * d); x.fill(); x.restore() }
          const hr = (10 + 22 * z + on * 22 + lk * 14) * d, hg = x.createRadialGradient(hx, hy, 0, hx, hy, hr);
          hg.addColorStop(0, `rgba(170,200,255,${(.1 + .16 * z + .22 * on + .1 * lk) * fade})`); hg.addColorStop(.3, `rgba(120,160,255,${(.03 + .05 * z + .08 * on + .05 * lk) * fade})`); hg.addColorStop(1, 'rgba(90,130,255,0)'); x.fillStyle = hg; x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.fill();
          const cr = (.7 + 1.5 * z + on * .8) * d * (1 - lk * .5), cg = x.createRadialGradient(hx, hy, 0, hx, hy, cr * 2.4); cg.addColorStop(0, `rgba(232,240,255,${(.35 + .65 * z + on * .4) * fade * (1 - lk * .7)})`); cg.addColorStop(.4, `rgba(190,212,255,${(.2 + .4 * z) * fade * (1 - lk * .7)})`); cg.addColorStop(1, 'rgba(150,185,255,0)');
          x.fillStyle = cg; x.beginPath(); x.arc(hx, hy, cr * 2.4, 0, 7); x.fill();
          if (lk > .01) { const r = (2.5 + 4.5 * lk) * (.45 + .55 * z) * d; x.fillStyle = `rgba(3,5,12,${.8 * lk * fade})`; x.beginPath(); x.arc(hx, hy, r, 0, 7); x.fill();
            x.fillStyle = `rgba(232,241,255,${lk * fade})`; x.beginPath(); x.arc(hx, hy, r, sa - PI / 2, sa + PI / 2); x.ellipse(hx, hy, r * .62, r, sa, PI / 2, -PI / 2, true); x.fill(); x.strokeStyle = `rgba(140,180,255,${.3 * lk * fade})`; x.lineWidth = 1.8 * d; x.beginPath(); x.arc(hx, hy, r + .6 * d, sa - .9, sa + .9); x.stroke() }
          if (fl[0]) { const fg = x.createRadialGradient(hx, hy, 0, hx, hy, fl[0] * 90 * d); fg.addColorStop(0, 'rgba(235,242,255,.9)'); fg.addColorStop(1, 'rgba(150,185,255,0)'); x.fillStyle = fg; x.beginPath(); x.arc(hx, hy, fl[0] * 90 * d, 0, 7); x.fill() } }
        // the lost things, each on its own slow way round
        const RX = Math.min(innerWidth * .47, innerHeight * .85), RY = Math.min(innerHeight * .36, innerWidth * .8), lum = .5 + .5 * Math.sqrt(si);
        for (const q of sats) {
          q.a += q.w * dt; q.spin += q.sw * dt; q.tum += q.tw * dt; q.gl = Math.max(0, q.gl - dt * 1.1); q.hv += ((q === hovS ? 1 : 0) - q.hv) * Math.min(1, dt * 4);
          const ct = Math.cos(q.tilt), sn = Math.sin(q.tilt), at = a => { const ex = Math.cos(a) * q.r * RX, ey = Math.sin(a) * q.r * RY; return [innerWidth / 2 + ex * ct - ey * sn, innerHeight / 2 + ex * sn + ey * ct] };
          [q.x, q.y] = at(q.a); const sc = .82 + .24 * Math.sin(q.a);
          for (let j = 1; j < 7; j++) { const [tx, ty] = at(q.a - Math.sign(q.w) * j * .028 * (1 + (j * 7 % 3) * .2)); x.fillStyle = `rgba(215,228,255,${.16 * (1 - j / 7) * lum})`; x.fillRect(tx * d + Math.sin(j * 5 + q.spin) * 2 * d, ty * d + Math.cos(j * 3 + q.spin) * 2 * d, .8 * d, .8 * d) }   // a little ice comes off it, and follows
          thing(q, q.x * d, q.y * d, sc, sun, now, lum);
        }
        if (capFor) { cap.style.transform = `translate(${H.clamp(capFor.x + 18, 8, innerWidth - capW - 8)}px,${H.clamp(capFor.y + 16, 8, innerHeight - capH - 8)}px)`; if (hk !== 'sat' + sats.indexOf(capFor) && cap.style.opacity !== '0') { cap.style.opacity = 0 } }
        // your own visor: breath that comes and clears, the rim of the helmet, the sun in the glass a second time
        if (s && sT0 == null) sT0 = now; const tb = (now - (sT0 || 0)) % 6.4, out = tb > 2.9 && tb < 4.7; fog += ((out ? 1 : 0) - fog) * Math.min(1, dt * (out ? 1 : .5));
        { const cx = W / 2, cy = Hh / 2, rad = Math.hypot(cx, cy), vg = x.createRadialGradient(cx, cy * .9, rad * .5, cx, cy * .9, rad * 1.04);
          vg.addColorStop(0, 'rgba(186,202,230,0)'); vg.addColorStop(.6, `rgba(186,202,230,${.012 + .03 * fog})`); vg.addColorStop(1, `rgba(196,210,236,${.05 + .1 * fog})`); x.fillStyle = vg; x.fillRect(0, 0, W, Hh);
          const bg = x.createLinearGradient(0, Hh, 0, Hh * .72); bg.addColorStop(0, `rgba(196,210,236,${.03 + .1 * fog})`); bg.addColorStop(1, 'rgba(196,210,236,0)'); x.fillStyle = bg; x.fillRect(0, Hh * .72, W, Hh * .28);
          x.save(); x.beginPath(); x.rect(0, 0, W, Hh); x.ellipse(cx, cy, W * .64, Hh * .68, 0, 0, 7); x.fillStyle = 'rgba(2,3,6,.72)'; x.fill('evenodd'); x.restore();
          const rg = x.createRadialGradient(sun[0] * d, sun[1] * d, 0, sun[0] * d, sun[1] * d, Math.max(W, Hh) * .8); rg.addColorStop(0, `rgba(255,244,222,${.1 + .3 * si})`); rg.addColorStop(.35, 'rgba(170,190,230,.09)'); rg.addColorStop(1, 'rgba(150,170,220,.03)');
          x.strokeStyle = rg; x.lineWidth = 1.2 * d; x.beginPath(); x.ellipse(cx, cy, W * .64, Hh * .68, 0, 0, 7); x.stroke(); x.strokeStyle = 'rgba(150,170,220,.03)'; x.lineWidth = 5 * d; x.beginPath(); x.ellipse(cx, cy, W * .64 - 4 * d, Hh * .68 - 4 * d, 0, 0, 7); x.stroke();
          for (const [f, r, a] of [[-.5, 30, .05], [-.82, 12, .04], [-1.15, 46, .018]]) { const gx = cx + (sun[0] * d - cx) * f, gy = cy + (sun[1] * d - cy) * f, gg = x.createRadialGradient(gx, gy, 0, gx, gy, r * d); gg.addColorStop(0, `rgba(255,236,200,${a * si})`); gg.addColorStop(.7, `rgba(200,215,255,${a * si * .6})`); gg.addColorStop(1, 'rgba(200,215,255,0)'); x.fillStyle = gg; x.beginPath(); x.arc(gx, gy, r * d, 0, 7); x.fill() } }
        // telemetry: how far, and how long anything you say now will take to get there
        { const au = 39.5 + st.drift * 1.6, lag = au * 499.005 | 0, p2 = n => String(n).padStart(2, '0'); x.font = `${9 * d}px monospace`; x.textBaseline = 'alphabetic'; x.fillStyle = `rgba(150,176,224,${.3 + .08 * Math.sin(now * 2)})`;
          const tx = Math.max(16, innerWidth * .06) * d, ty = Hh - Math.max(18, innerHeight * .045) * d; try { x.letterSpacing = d + 'px' } catch (e) {}
          x.fillText(`HOME ${au.toFixed(3)} AU`, tx, ty - 13 * d); x.fillText(`LAG  ${p2(lag / 3600 | 0)}:${p2(lag / 60 % 60 | 0)}:${p2(lag % 60)}`, tx, ty); try { x.letterSpacing = '0px' } catch (e) {} }
        if (s) s.g.gain.setTargetAtTime(.03 / (1 + st.drift * .03), H.ac.currentTime, .5);
      });
    },
    sound(ac, bus) {
      const g = H.gain(.03, bus);
      [55, 82.4, 110, 164.8].forEach((f, i) => { const o = H.osc('sine', f, H.gain(.5 / (i + 1), g)); H.osc('sine', .03 + i * .01, H.gain(f * .004, o.frequency)) });
      H.noise(H.filter('bandpass', 5000, 20, H.gain(.004, bus)));
      // the wind off the sun, which is not a sound, heard anyway
      const wg = H.gain(.08, bus), wf = H.filter('lowpass', 220, 1, wg); H.noise(wf); H.lfo(.021, 90, wf.frequency); H.lfo(.033, .04, wg.gain);
      // the only air for a very long way is the air you brought
      H.every(6400, () => { H.hush(900, 1, .03, 1.7, 1.2); H.hush(600, 1, .03, 1.2, 2.6, H.bus, 2.7) });
      // something still reporting its position to no one
      H.sometimes(10000, 30000, () => { for (let i = 0, n = 3 + Math.random() * 3 | 0; i < n; i++) H.blip(i % 2 ? 1318 : 1760, .09, .005, 'sine', H.bus, i * .42) });
      // and from the dot, a tune, most of it lost on the way
      const far = H.filter('bandpass', 1100, 2, bus);
      H.sometimes(26000, 75000, () => { [7, 4, 5, 2, 0].forEach((n, i) => { if (Math.random() < .75) H.tone(392 * Math.pow(2, n / 12), .006, .1, 1.4, 'triangle', far, i * .8) }); H.hush(1100, 3, .05, .5, 5, far) });
      s = { g };
    }
  });
}
