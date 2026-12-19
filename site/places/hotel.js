// The corridor: a hotel hallway that does not end. Every door is numbered as a year. Open one and the year is in there:
// a television, a song through the wall, the light that year had. 1997 is the old page.
// Hold (or scroll, or arrow keys) to walk. Walk back and the doors behind you are not the doors you passed.
// A door opens a crack the first time: the year's light, and someone in it. Touch it again to go in. Knock on the wall and the song stops.
{
  let s = null;
  const CELL = 3.2;
  const FRAG = `
uniform float CZ,OZ,OS,OPEN,FOC,BOB,FLK,HZ,HS,HV;uniform vec3 OCOL;uniform vec2 SW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// local frame of a wall: x = distance-ish across, z = position within this side's cell (doors at lz=0, sconces at lz=+-1.6)
float lzOf(vec3 p){float off=p.x>0.?1.6:0.;return mod(p.z+off,${CELL.toFixed(1)})-1.6;}
vec2 map(vec3 p){
  float ax=abs(p.x),lz=lzOf(p);
  float w=1.4-ax;
  w=max(w,-bx(vec3(ax-1.45,p.y-1.06,lz),vec3(.06,1.08,.5)));            // the door opening
  vec2 r=vec2(w,3.);
  r=U(r,vec2(bx(vec3(ax-1.49,p.y-1.06,lz),vec3(.02,1.06,.48)),4.));   // the door
  float cas=bx(vec3(ax-1.39,p.y-1.1,lz),vec3(.025,1.12,.6));cas=max(cas,-bx(vec3(ax-1.39,p.y-1.06,lz),vec3(.1,1.06,.5)));
  r=U(r,vec2(cas,5.));
  float cut=-bx(vec3(ax-1.4,p.y-1.06,lz),vec3(.2,1.08,.62));
  r=U(r,vec2(max(bx(vec3(ax-1.39,p.y-.07,lz),vec3(.02,.07,1.7)),cut),5.));        // baseboard
  r=U(r,vec2(max(bx(vec3(ax-1.385,p.y-.92,lz),vec3(.015,.02,1.7)),cut),5.));      // chair rail
  r=U(r,vec2(bx(vec3(ax-1.38,p.y-2.62,lz),vec3(.04,.05,1.7)),5.));       // crown
  float sz=abs(lz)-1.6;vec3 sp=vec3(ax-1.3,p.y-1.85,sz);
  r=U(r,vec2(length(sp*vec3(1.,1.4,1.))-.11,6.));                       // sconce shades, between doors
  r=U(r,vec2(bx(vec3(ax-1.465,p.y-1.6,lz),vec3(.008,.055,.13))-.004,7.));      // number plaque
  r=U(r,vec2(p.y,1.));r=U(r,vec2(2.7-p.y,2.));
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 carpet(vec2 q){
  // a woven medallion pattern: burgundy field, gold lattice, a darker runner border
  vec2 g=q*vec2(2.2,2.2);vec2 c=fract(g)-.5;float id=h(floor(g));
  float dia=abs(c.x)+abs(c.y);
  vec3 col=vec3(.32,.05,.06);
  col=mix(col,vec3(.62,.42,.14),smoothstep(.05,.0,abs(dia-.42))*.9);
  col=mix(col,vec3(.12,.03,.04),smoothstep(.2,.12,dia));
  col=mix(col,vec3(.55,.36,.12),smoothstep(.06,.0,abs(dia-.12))*.7);
  float b=abs(q.x);col=mix(col,vec3(.08,.03,.03),smoothstep(.9,.92,b));col=mix(col,vec3(.55,.38,.14),smoothstep(.03,.0,abs(b-.97))*.8);
  col*=.82+.3*vn(q*60.)*vn(q*7.);      // pile
  col*=.85+.15*vn(q*vec2(1.5,.4));     // wear down the middle
  return col;
}
vec3 paper(vec3 p){
  float z=p.z,y=p.y;
  float st=abs(fract(z*2.6)-.5);vec3 col=mix(vec3(.55,.48,.33),vec3(.46,.4,.27),smoothstep(.22,.26,st));
  vec2 d=vec2(fract(z*2.6)-.5,fract(y*1.8)-.5);float fl=length(d*vec2(1.,1.5));col=mix(col,vec3(.62,.54,.36),smoothstep(.16,.1,fl)*smoothstep(.04,.08,fl)*.6);
  if(y<.92)col=vec3(.24,.14,.09)*(.8+.3*vn(vec2(z*3.,y*40.)));   // wainscot: dark wood
  col*=.9+.14*vn(p.zy*9.);col*=1.-.25*smoothstep(1.,.0,y)*step(.92,y)*.0;
  return col;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(SW.x,1.58+SW.y,CZ);   // the sway and step are worked out in the page, so the numbers ride the doors exactly
  vec3 rd=normalize(vec3(uv,FOC));
  float t=.01;vec2 hm;for(int i=0;i<120;i++){hm=map(ro+rd*t);if(hm.x<.0008*t)break;t+=hm.x*.9;if(t>70.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.5),emit=vec3(0);float m=hm.y,lz=lzOf(p);
  float side=sign(p.x),k=floor((p.z+(p.x>0.?1.6:0.))/${CELL.toFixed(1)});
  bool isOpen=abs(side-OS)<.5&&abs(k*${CELL.toFixed(1)}+1.6-(p.x>0.?1.6:0.)-OZ)<.5;
  if(m==1.){alb=carpet(vec2(p.x,p.z));
    if(HV>0.&&abs(sign(p.x)-HS)<.5){float dz=abs(p.z-HZ);emit+=vec3(1.,.62,.26)*HV*.55*smoothstep(.5,.3,dz)*exp(-(1.4-abs(p.x))*7.);}}   // a lamp on behind the door you are near: it shows under the door
  else if(m==2.){vec2 c=abs(fract(vec2(p.x*.55+.5,p.z*.55))-.5);alb=vec3(.78,.74,.64)*(1.-.18*smoothstep(.4,.46,max(c.x,c.y)));}
  else if(m==3.)alb=paper(p);
  else if(m==4.){
    alb=vec3(.3,.16,.09)*(.75+.3*vn(vec2(lz*3.,p.y*30.)));                       // mahogany
    vec2 pq=vec2(abs(lz),abs(p.y-1.06));float pan=step(.08,.4-pq.x)*step(.08,.95-pq.y);alb*=mix(1.,.82,pan*step(abs(abs(p.y-1.06)-.48),.4));
    float knob=length(vec2(lz+.38*side,p.y-1.)); if(knob<.035){alb=vec3(.8,.6,.25);}
    if(HV>0.&&abs(side-HS)<.5&&abs(p.z-HZ)<.6)emit+=vec3(1.,.6,.25)*HV*(smoothstep(.035,.0,p.y)*1.4+smoothstep(.42,.48,abs(lz))*.35+smoothstep(2.06,2.12,p.y)*.6);
  }
  if((m==4.||m==7.)&&isOpen&&OPEN>0.){   // the year, through the gap: a lamp, a television, someone standing there
    float gap=smoothstep(.5-OPEN*1.,.52-OPEN*1.,-lz*side);
    float x=-lz*side,y=p.y;
    vec3 room=OCOL*.22*(.35+.65*smoothstep(-.2,2.,y));
    room+=OCOL*.9*exp(-length(vec2(x+.25,y-1.35))*5.);                                     // lamp
    float tv=h(vec2(floor(T*12.),2.));room+=vec3(.3,.45,.9)*(.35+.4*tv)*exp(-length(vec2((x-.2)*1.5,y-.75))*3.5);
    float fx=x-.08,fig=min(length(vec2(max(abs(fx)-.06-.05*smoothstep(1.,1.38,y)*smoothstep(1.5,1.4,y),0.),max(abs(y-.72)-.7,0.)))-.06,length(vec2(fx,(y-1.62)*.85))-.085);
    room*=mix(1.,.12,smoothstep(.02,-.01,fig)*smoothstep(.15,.4,OPEN));                     // someone
    room*=.85+.3*vn(vec2(x,y)*9.);
    emit=mix(emit,room*1.6,gap);alb*=1.-gap;
  }
  else if(m==5.)alb=vec3(.82,.78,.68)*(.9+.1*vn(p.zy*20.));
  else if(m==6.){alb=vec3(.9,.8,.6);emit=vec3(1.,.72,.4)*(1.6+.2*n.y)*(abs(fract(k*.137)-.4)<.02?FLK:1.);}
  else if(m==7.){alb=vec3(1.,.78,.38);emit=vec3(.25,.17,.06);if(HV>0.&&abs(side-HS)<.5&&abs(p.z-HZ)<.6)emit+=vec3(1.,.66,.3)*HV*.7;}
  vec3 L=vec3(0);
  for(int j=-1;j<=1;j++)for(int sd=0;sd<2;sd++){
    float sgn=sd==0?-1.:1.,off=sgn>0.?1.6:0.;float kk=floor((p.z+off)/${CELL.toFixed(1)})+float(j);
    vec3 lp=vec3(sgn*1.25,1.85,kk*${CELL.toFixed(1)}+${CELL.toFixed(1)}-off);
    float fl=abs(fract(kk*.137)-.4)<.02?FLK:1.;
    vec3 l=lp-p;float dl=length(l);l/=dl;
    float sc=1.;if(m==3.||m==5.){float dz=abs(p.z-lp.z),dy=p.y-1.85;sc=.35+1.6*smoothstep(.15+abs(dy)*.55,0.,dz)*step(.12,abs(dy))*smoothstep(1.3,0.,abs(dy))+.3*smoothstep(.4,0.,length(vec2(dz,dy)));sc*=step(.2,abs(sgn-sign(p.x)))+step(abs(sgn-sign(p.x)),.2);}
    float facing=sign(p.x)==sgn&&(m==3.||m==5.)?1.:max(dot(n,l),0.);
    L+=vec3(1.,.7,.42)*facing*sc*fl*1.5/(1.+dl*dl*.7);}
  if(OPEN>0.){vec3 lp=vec3(OS*1.3,1.,OZ);vec3 l=lp-p;float dl=length(l);L+=OCOL*OPEN*max(dot(n,l/dl),0.)*2.2/(1.+dl*dl*1.2);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.07;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.2,0.,1.);
  vec3 col=alb*(L+.025)*ao+emit;
  float fog=1.-exp(-t*.06);col=mix(col,vec3(.05,.025,.015),fog);
  col=col/(1.+col*.35);col=pow(col,vec3(.88));
  col*=vec3(1.04,.97,.86);
  col+=(h(gl_FragCoord.xy+fract(T*.7))-.5)*.035;
  col*=1.-.5*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  const DEST = ['kitchen', 'attic', 'pool', 'waiting', 'drive', 'radio', 'letters', 'witness', 'stillness', 'fever', 'snow', 'stranger', 'showroom', 'plate'];
  H.place('hotel', {
    title: 'the corridor', color: '#a8643c', wet: .55, ownKeys: true,
    enter() {
      s = null;
      const now = new Date().getFullYear(), m = H.mem, seed = H.hash('hotel' + (m.first || 0));
      const st = { z: 0, v: 0, maxZ: 0, back: 0, open: null, oa: 0, gone: false, bob: 0, flk: 1, flT: 0, down: 0 };
      const g = H.shader(FRAG, { scale: .7 });
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.4 ? 1.15 * a / 1.4 : 1.15 };
      // door k on side sd (-1 left, +1 right): left doors sit at k*CELL+1.6, right doors at k*CELL
      const doorZ = (k, sd) => k * CELL + (sd > 0 ? 0 : 1.6);
      const year = (k, sd) => {
        if (k === 2 && sd > 0) return 1997;
        if (k > 0 && k % 13 === 0 && sd < 0) return now + 1;                                  // tomorrow
        const rs = doorZ(k, sd) < st.maxZ - 1 && doorZ(k, sd) < st.z ? st.back : 0;          // the ones behind you change
        const r = H.rng(seed + k * 7919 + sd * 104729 + rs * 31);
        if (r() < .14) return year(k - 1, sd);                                              // numbers repeat
        return 1931 + (r() * (now - 1931) | 0);
      };
      const destOf = (y, k, sd) => y === 1997 ? 'index' : y > now ? 'nowhere/tomorrow' : H.pick(DEST.concat(['nowhere/' + y]), H.rng(seed + y * 13 + k));
      const colOf = y => { const t = (y - 1930) / (now - 1930); return y > now ? [.4, .55, 1.] : [1, .5 + .2 * Math.sin(t * 9), .22 + .45 * t * t] };
      const sw = [0, 0]; const proj = (x, y, z) => { const dz = z - st.z, f = foc() / dz * innerHeight; return [innerWidth / 2 + (x - sw[0]) * f, innerHeight / 2 - (y - 1.58 - sw[1]) * f, f, dz] };
      const plates = [...Array(16)].map(() => H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%);font:700 10px Georgia;color:#1c1004;text-shadow:0 1px 0 rgba(255,220,150,.35);letter-spacing:.06em;pointer-events:none;white-space:nowrap'));
      const visible = () => { const out = []; const k0 = Math.floor(st.z / CELL); for (let k = k0; k < k0 + 9; k++) for (const sd of [-1, 1]) { const z = doorZ(k, sd); if (z - st.z > .9) out.push({ k, sd, z }) } return out };
      const cap = H.el('div', 'inset:auto 0 8vh 0;text-align:center;font:italic 15px/1.5 Georgia;color:#f0d7b0;opacity:0;transition:opacity 1.5s;pointer-events:none;text-shadow:0 0 8px #000;padding:0 10vw');
      const say = t => { cap.textContent = t; cap.style.opacity = .85; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 5000) };
      const shut = () => { if (st.open?.crack) { st.open.closing = true; H.disarm(); H.thud(70, .3, .2); if (s) { s.song.frequency.setTargetAtTime(520, H.ac.currentTime, .4); s.sg.gain.setTargetAtTime(.015, H.ac.currentTime, .4) } } };
      const openDoor = d => {
        if (st.gone || (st.open && !st.open.crack)) return;
        const y = year(d.k, d.sd), key = d.k + ':' + d.sd;
        if (H.arm(key) && st.open?.key === key) {   // the second touch: all the way, and in
          st.open.crack = st.open.closing = false; H.lose('opened', 'room ' + y, 'hotel'); H.thud(90, .6, .4);
          if (s) { s.song.frequency.setTargetAtTime(2400, H.ac.currentTime, .4); s.sg.gain.setTargetAtTime(.05, H.ac.currentTime, .4) }
          return;
        }
        // the first: it opens a crack on the year, and there is someone in it
        st.open = { ...d, y, key, to: destOf(y, d.k, d.sd), col: colOf(y), crack: true, at: performance.now() }; st.oa = 0;
        H.thud(600, .06, .2); H.thud(90, .4, .2);
        say(y > now ? 'tomorrow. the bed is made. someone is waiting up for you.' : y === 1997 ? '1997. a computer is on. the modem is singing to itself.' : `${y}. ` + H.pick(['a television on. someone standing in front of it, not watching.', 'someone is standing by the window. they have not turned around.', 'the lamp is on. someone is standing just inside. they were expecting you.', 'a radio. a woman ironing. she knows you are there.', 'someone standing very close to the door.', 'it smells like that year. someone is breathing.']));
        if (s) { s.song.frequency.setTargetAtTime(1100, H.ac.currentTime, .4); s.sg.gain.setTargetAtTime(.03, H.ac.currentTime, .4) }
      };
      // knock on the wall: the song through it stops. then, sometimes, something knocks back
      const knock = () => {
        H.thud(160, .15, .3); H.after(180, () => H.thud(160, .15, .3)); H.disarm();
        if (!s || st.hush) return; st.hush = 1; s.sg.gain.setTargetAtTime(0, H.ac.currentTime, .05);
        H.after(2600, () => { if (Math.random() < .5) { H.thud(130, .15, .15); H.after(200, () => H.thud(130, .15, .15)); H.after(400, () => H.thud(130, .15, .15)) } });
        H.after(5000, () => { st.hush = 0 });
      };
      let pressAt = 0, px0 = 0, py0 = 0;
      H.on(stage, 'pointerdown', e => { pressAt = performance.now(); px0 = e.clientX; py0 = e.clientY });
      H.on(stage, 'pointerup', e => {
        if (performance.now() - pressAt > 280 || Math.hypot(e.clientX - px0, e.clientY - py0) > 12) return;   // that was a walk, not a knock
        const d = doorAt(e.clientX, e.clientY); if (d) return openDoor(d);
        if (st.open?.crack) return shut(); knock();
      });
      const doorAt = (px, py) => { for (const d of visible().sort((a, b) => a.z - b.z)) { const [x0, y0] = proj(d.sd * 1.45, 2.12, d.z - .5 * -d.sd), [x1, y1] = proj(d.sd * 1.45, 0, d.z + .5 * -d.sd); if (px > Math.min(x0, x1) && px < Math.max(x0, x1) && py > y0 && py < y1) return d } return null };
      let hovK = ''; H.track(() => { stage.style.cursor = '' });
      H.on(window, 'wheel', e => { st.v += e.deltaY * .004 }, { passive: true });
      const keys = {}; H.on(window, 'keydown', e => keys[e.key] = 1); H.on(window, 'keyup', e => keys[e.key] = 0);
      let wasBack = false;
      H.loop(dt => {
        const held = P.down && performance.now() - pressAt > 280;
        const fwd = (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? 1 : 0);
        if (held && st.open?.crack) shut();
        const target = st.open && !st.open.closing ? 0 : held ? 2.2 : fwd ? fwd * 1.8 : .12;
        st.v += (target - st.v) * Math.min(1, dt * 2.5);
        const back = st.v < -.05;
        if (back && !wasBack) { st.back++; if (st.back === 1) H.whisper('it was longer than this', 3000) }
        wasBack = back;
        st.z = Math.max(-1e4, st.z + st.v * dt * (back ? .55 : 1));          // behind you, it is longer
        st.maxZ = Math.max(st.maxZ, st.z); st.bob += Math.abs(st.v) * dt * 4.2;
        if (st.flT > 0) { st.flT -= dt; st.flk = Math.random() < .5 ? .05 : .7 } else { st.flk = Math.min(1, st.flk + dt * 5); if (Math.random() < dt * .5) st.flT = .05 + Math.random() * .4 }
        if (st.open?.crack) {   // ajar: it holds a while, then swings shut on its own
          if (performance.now() - st.open.at > 9000 && !st.open.closing) shut();
          st.oa = st.open.closing ? st.oa - dt * .9 : Math.min(.42, st.oa + dt * .5);
          if (st.oa <= 0) st.open = null;
        } else if (st.open) {
          st.oa = Math.min(1, st.oa + dt * (P.down ? 2.5 : .7));
          if (st.oa >= 1 && !st.gone) { st.gone = true; H.after(900, () => H.go(st.open.to)) }
        }
        sw[0] = Math.sin(performance.now() / 1000 * .23) * .015 + Math.sin(st.bob * .5) * .02; sw[1] = Math.abs(Math.sin(st.bob)) * .025;
        const vis = visible();
        // a door you could open: its brass number warms, as if someone inside turned on a lamp
        const hd = (st.open && !st.open.crack) || (H.touch && !P.down) ? null : doorAt(P.x, P.y), hk = hd ? hd.k + ':' + hd.sd : '';
        st.hv = hk === hovK ? Math.min(1, (st.hv || 0) + dt * 2) : 0;
        if (hk !== hovK) { hovK = hk; stage.style.cursor = hd ? 'pointer' : ''; if (hd) H.blip(1320 + hd.k % 5 * 60, 1.4, .01) }
        plates.forEach((el, i) => {
          const d = vis[i]; if (!d || (st.open && st.open.k === d.k && st.open.sd === d.sd && st.oa > .15)) { el.style.opacity = 0; return }
          const [x, y, f, dz] = proj(d.sd * 1.455, 1.6, d.z);
          el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.fontSize = Math.max(4, .085 * f) + 'px';
          el.style.transform = `translate(-50%,-50%) perspective(400px) rotateY(${d.sd * -62}deg)`;
          el.style.opacity = Math.exp(-dz * .06) * H.clamp(f / 60, 0, 1);
          el.textContent = year(d.k, d.sd);
          const lit = hd && hd.k === d.k && hd.sd === d.sd; el.style.color = lit ? '#2a1404' : '#1c1004'; el.style.textShadow = lit ? '0 0 .5em rgba(255,200,120,.95),0 0 1.4em rgba(255,150,60,.7)' : '0 1px 0 rgba(255,220,150,.35)';
        });
        const o = st.open;
        g?.draw({ CZ: st.z, OZ: o ? o.z : -999, OS: o ? o.sd : 0, OPEN: o ? st.oa : 0, OCOL: o ? o.col : [0, 0, 0], FOC: foc(), SW: sw, BOB: st.bob, FLK: st.flk, HZ: hd ? hd.z : -999, HS: hd ? hd.sd : 0, HV: st.hv });
        if (s) {
          const near = Math.min(...vis.filter(d => d.z - st.z < 4).map(d => Math.abs(d.z - st.z - 1.2)), 9);
          // behind one door, every seventy-odd metres, it is not that song: it is the waltz from the ballroom
          const wd = Math.abs(((st.z + 1.2 - 20.8) % 73.6 + 110.4) % 73.6 - 36.8), wn = Math.exp(-wd * wd * .1);
          if (!o && !st.hush) s.sg.gain.setTargetAtTime((.012 + .02 * Math.exp(-near)) * (1 - .9 * wn), H.ac.currentTime, .3);
          s.wz?.out.gain.setTargetAtTime(st.hush ? 0 : .5 * wn, H.ac.currentTime, .3);
        }
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 180, .7, H.gain(.03, bus)));             // the air handling
      H.osc('sine', 50, H.gain(.01, bus));
      // a song through the wall: muffled, always the same four chords, always someone else's
      const sg = H.gain(.015, bus), song = H.filter('lowpass', 520, 1.5, sg);
      const ch = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 311.1]];
      const vs = [0, 1, 2].map(i => { const o = H.osc('triangle', ch[0][i], H.gain(.33, song)); return o });
      const bass = H.osc('sine', 110, H.gain(.5, song));
      let c = 0; H.every(2400, () => { c = (c + 1) % 4; vs.forEach((o, i) => o.frequency.setTargetAtTime(ch[c][i], ac.currentTime, .04)); bass.frequency.setTargetAtTime(ch[c][0] / 2, ac.currentTime, .04) });
      H.clip('hotel_room', .3, true);
      const wz = H.motif.waltz(H.filter('lowpass', 600, .8, bus), { vol: 0 });   // someone else's waltz, through a different wall
      s = { sg, song, wz };
    }
  });
}
