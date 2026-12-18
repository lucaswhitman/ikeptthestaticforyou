// The dark between stars: far out, drifting. Home is a dot smaller than one of your pixels.
// The things you lost drift here like satellites. Touch the dot to go home. Scroll or hold to drift farther.
{
  let s = null;
  const FRAG = `
uniform float DRIFT;uniform vec2 DOT,DISC,HV;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec2 q=uv+vec2(T*.004,DRIFT*.02);
  float neb=fbm(q*2.2+fbm(q*1.3+T*.01));
  vec3 col=vec3(.01,.008,.02)+vec3(.12,.05,.18)*pow(neb,3.)*1.6+vec3(.02,.08,.12)*pow(fbm(q*3.+5.),4.);
  for(int l=0;l<3;l++){float fl=float(l);vec2 g=q*(60.+fl*70.)+fl*13.;vec2 id=floor(g);float r=h(id);
    if(r>.985-fl*.004){vec2 o=vec2(h(id+1.),h(id+2.))-.5;float d=length(fract(g)-.5-o*.6);col+=vec3(.9,.92,1.)*smoothstep(.12,.0,d)*(.4+.6*sin(T*(1.+r*3.)+r*50.)*.5+.3)*(1.-fl*.25);}}
  float dd=length(uv-DOT);
  col+=vec3(.45,.65,1.)*(smoothstep(.0035,.0,dd)+.00025/(dd*dd+.0003))*(1./(1.+DRIFT*.05))*(1.+HV.x*1.4);
  col+=vec3(.35,.55,1.)*HV.x*.05*exp(-dd*28.);
  float tilt=2.2+.5*sin(T*.07),spin=T*.05;
  vec2 dv=(uv-DISC);dv=mat2(cos(.4),-sin(.4),sin(.4),cos(.4))*dv;dv.y*=tilt;float dr=length(dv);
  if(dr<.075){float an=atan(dv.y,dv.x)+spin;float rn=dr/.075;
    float aniso=pow(abs(sin(an-1.1+T*.03)),18.)*.9+pow(abs(sin(an-1.1+T*.03)),3.)*.25;
    float groove=.85+.15*sin(dr*1800.)*smoothstep(.36,.42,rn)*smoothstep(.97,.9,rn);
    vec3 gold=vec3(.75,.55,.22)*(.35+.65*aniso)*groove+vec3(1.,.9,.6)*aniso*.6*smoothstep(.36,.45,rn);
    if(rn<.36){gold=vec3(.55,.4,.18)*(.6+.3*aniso);float e=step(.94,fract(rn*14.))+step(.97,fract((an+3.14)/6.2832*16.))*step(.12,rn);gold*=1.-.35*e;}
    if(rn<.05)gold=vec3(.05);
    gold*=1.-.5*smoothstep(.93,1.,rn);gold+=vec3(1.,.85,.5)*.25*smoothstep(.96,1.,rn)*aniso;
    col=mix(col,gold,smoothstep(1.,.97,rn));
    col+=vec3(1.,.8,.4)*.04*exp(-abs(rn-1.)*30.);col+=vec3(1.,.85,.5)*HV.y*.12*aniso;}
  col+=vec3(1.,.8,.45)*HV.y*.05*exp(-max(dr-.075,0.)*40.);
  col*=1.-.35*length(uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('orbit', {
    title: 'far', color: '#6a90ff', wet: 1.2,
    enter() {
      s = null;
      const m = H.mem, st = { drift: 0, v: 0, gone: false, msgT: 6 };
      const g = H.shader(FRAG, { scale: .6 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const say = H.el('div', 'display:flex;align-items:flex-end;justify-content:center;padding-bottom:12vh;box-sizing:border-box;font:italic 15px Georgia;color:rgba(200,215,255,0);transition:color 3s;pointer-events:none;text-align:center');
      const sats = m.lost.slice(-12).map((l, i) => { const e = H.el('div', `position:absolute;inset:auto;left:0;top:0;padding:6px;font:italic 11px Georgia;color:rgba(200,200,220,.35);white-space:nowrap;cursor:pointer;transition:color .6s,text-shadow .6s`); e.textContent = '\u00b7 ' + l.t.slice(0, 40); e.dataset.sat = 1;
        e.onpointerenter = () => { e.style.color = 'rgba(225,230,255,.85)'; e.style.textShadow = '0 0 8px rgba(170,190,255,.7)'; if (s) H.blip(1760, 1.2, .01) }; e.onpointerleave = () => { e.style.color = 'rgba(200,200,220,.35)'; e.style.textShadow = '' };   // a lost thing turns in the light when you near it
        e.onclick = ev => { ev.stopPropagation(); if (!H.arm('sat' + i)) { if (s) H.blip(1760, 2, .015); return tell(`\u201c${l.t}\u201d \u2014 left ${H.ago(l.at)}${H.NAMES[l.f] ? ' in ' + H.NAMES[l.f] : ''}. it has been circling since.`) }   // first it tells you what it was; then it takes you to it
          e.style.color = '#fff'; e.style.textShadow = '0 0 14px #aac'; go('lost') }; return { e, a: Math.random() * 6.28, r: .25 + Math.random() * .3, w: (.01 + Math.random() * .02) * (Math.random() < .5 ? 1 : -1) } });
      const LINES = ['everyone you have ever loved is on that dot.', 'it is smaller than a single point of light on your screen.', `a signal you sent ${H.ago(m.first)} is only now arriving here.`, 'from this far away, there are no borders. only the light.', 'it is very quiet. it is not lonely. it is just far.'];
      let li = 0;
      const tell = t => { say.textContent = t; say.style.color = 'rgba(200,215,255,.7)'; st.msgT = 12; clearTimeout(st.tellT); st.tellT = setTimeout(() => { say.style.color = 'rgba(200,215,255,0)' }, 6000) };
      H.track(() => clearTimeout(st.tellT));
      const dotPos = () => [.18 - st.drift * .002, -.04 + Math.sin(performance.now() / 9000) * .01], disc = () => [Math.max(-.38, .1 - innerWidth / innerHeight / 2), .2];   // a narrow screen still has room for the record
      const hit = (cx, cy) => {
        const u = [(cx - innerWidth / 2) / innerHeight, -(cy - innerHeight / 2) / innerHeight], [dx, dy] = dotPos(), dp = disc();
        if (Math.hypot(u[0] - dx, u[1] - dy) < .03) return 'dot';
        if (Math.hypot(u[0] - dp[0], (u[1] - dp[1]) * 2.4) < .08) return 'disc';   // a golden record
      };
      const hv = [0, 0], fl = [0, 0];
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (e.target.dataset.sat) return;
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
      H.loop((dt, now) => {
        st.v = st.v * Math.pow(.5, dt) + (P.down ? 1.2 : 0) * dt; st.drift += (st.v + .02) * dt;
        if (st.drift > 40) { H.lose('drifted', 'you drifted until home went out', 'orbit'); go('well') }
        st.msgT -= dt; if (st.msgT <= 0) { say.textContent = LINES[li++ % LINES.length]; say.style.color = 'rgba(200,215,255,.6)'; H.after(6000, () => { say.style.color = 'rgba(200,215,255,0)' }); st.msgT = 11 }
        sats.forEach(q => { q.a += q.w * dt; q.e.style.transform = `translate(${innerWidth / 2 + Math.cos(q.a) * q.r * innerHeight * 1.4}px,${innerHeight / 2 + Math.sin(q.a) * q.r * innerHeight * .5}px)` });
        const k = H.touch ? null : hit(P.x, P.y);   // home brightens when your hand comes close; the record catches the light
        if (k && !hv[k === 'dot' ? 0 : 1] && s) H.blip(k === 'dot' ? 1318 : 523, 1.6, .012);
        stage.style.cursor = k ? 'pointer' : '';
        const hk = H._arm && performance.now() - H._arm.t < 9000 && !st.gone ? H._arm.k : null;   // the one you touched stays lit, waiting
        [0, 1].forEach(i => { hv[i] = H.clamp(hv[i] + ((k === 'dot') === !i && k || hk === ['dot', 'disc'][i] ? dt * 2.5 : -dt * 2), 0, 1); if (fl[i]) fl[i] += dt * 4 });
        sats.forEach((q, j) => { const on = hk === 'sat' + j; if (on !== !!q.on) { q.on = on; q.e.style.color = on ? 'rgba(235,238,255,.95)' : 'rgba(200,200,220,.35)'; q.e.style.textShadow = on ? '0 0 12px rgba(170,190,255,.9)' : '' } });
        g?.draw({ DRIFT: st.drift, DOT: dotPos(), DISC: disc(), HV: [hv[0] * (hk === 'dot' ? 1.4 + .4 * Math.sin(now * 5) : 1) + fl[0], hv[1] * (hk === 'disc' ? 1.5 : 1) + fl[1]] });
        if (s) s.g.gain.setTargetAtTime(.03 / (1 + st.drift * .03), H.ac.currentTime, .5);
      });
    },
    sound(ac, bus) {
      const g = H.gain(.03, bus);
      [55, 82.4, 110, 164.8].forEach((f, i) => { const o = H.osc('sine', f, H.gain(.5 / (i + 1), g)); H.osc('sine', .03 + i * .01, H.gain(f * .004, o.frequency)) });
      H.noise(H.filter('bandpass', 5000, 20, H.gain(.004, bus)));
      s = { g };
    }
  });
}
