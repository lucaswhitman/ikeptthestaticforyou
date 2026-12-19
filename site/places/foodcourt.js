// The food court, after close: chairs up on the tables, the escalator still running for no one, one neon sign
// humming, a fountain under the skylight. Every coin in it is someone else's wish (touch the water).
// The muzak is the same four bars, and it is slowly going out of tune. One gate is half open onto somewhere else.
// Exits: wishes that name a place, the half-open gate, the escalator, the skylight, the one chair someone set down for you.
// Each of those answers the first touch (the gate lifts, the stairs hurry, the sky opens a little) and lets you through on the second.
{
  let s = null;
  const RO = [.6, 1.75, -2.4], TA = [-.1, 1.55, 8];
  // tables with chairs up: [x, z]; the one at T0 has its chairs down and a tray on it
  const TABLES = [[-4.6, 2.2], [-4.9, 5.6], [-4.4, 9.2], [-2.4, 10.6], [3.2, 2.1], [3.5, 4.4], [2.4, 10.4], [-6.4, 12.4]], T0 = [-2.5, 2.6];
  const F = v => v.toFixed(3);
  const tableCode = TABLES.map(([x, z], i) => `{vec3 q=p-vec3(${F(x)},0.,${F(z)});float bd=length(q.xz)-.95;
    if(bd>.4)r=U(r,vec2(bd,13.));else{
    r=U(r,vec2(max(length(q.xz)-.5,abs(q.y-.74)-.02)-.008,13.));
    r=U(r,vec2(max(length(q.xz)-.045,abs(q.y-.37)-.37),16.));
    r=U(r,vec2(max(length(q.xz)-.28,abs(q.y-.02)-.015)-.005,16.));
    vec3 c=q;c.xz=mat2(${F(Math.cos(i * 1.7))},${F(Math.sin(i * 1.7))},${F(-Math.sin(i * 1.7))},${F(Math.cos(i * 1.7))})*c.xz;c.x=abs(c.x)-.33;
    r=U(r,vec2(bx(c-vec3(0,.795,0),vec3(.19,.018,.19))-.012,14.));
    r=U(r,vec2(bx(vec3(abs(c.x)-.16,c.y-1.03,abs(c.z)-.16),vec3(.014,.22,.014)),16.));
    r=U(r,vec2(bx(c-vec3(.21,.56,0),vec3(.014,.22,.18))-.01,14.));}}`).join('\n  ');
  const FRAG = `
uniform float FOC,NE,GATE,SKYI,STAR,DROP,ESC;uniform vec3 SKYC,GC;uniform vec2 DROPP;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// the escalator's own frame: along the incline, up from it
vec3 escF(vec3 p){vec3 q=p-vec3(5.8,1.875,9.);float ca=.8,sa=.6;return vec3(q.x,-q.z*sa+q.y*ca,q.z*ca+q.y*sa);}
vec2 furn(vec3 p){
  vec2 r=vec2(1e3,0.);
  ${tableCode}
  {vec3 q=p-vec3(${T0[0]},0.,${T0[1]});
   r=U(r,vec2(max(length(q.xz)-.5,abs(q.y-.74)-.02)-.008,13.));
   r=U(r,vec2(max(length(q.xz)-.045,abs(q.y-.37)-.37),16.));
   r=U(r,vec2(bx(q-vec3(-.08,.79,-.05),vec3(.2,.012,.14))-.006,15.));
   r=U(r,vec2(max(length(q.xz-vec2(.0,-.04))-.045,abs(q.y-.86)-.07),17.));
   vec3 c=q;c.z=abs(c.z)-.72;
   r=U(r,vec2(bx(c-vec3(0,.45,0),vec3(.2,.018,.19))-.012,14.));
   r=U(r,vec2(bx(vec3(abs(c.x)-.16,c.y-.22,abs(c.z)-.16),vec3(.014,.22,.014)),16.));
   r=U(r,vec2(bx(c-vec3(0,.72,.2),vec3(.18,.22,.014))-.01,14.));}
  {vec3 q=p-vec3(0,0,6);float l=length(q.xz);
   r=U(r,vec2(max(abs(l-1.62)-.12,q.y-.55)-.01,11.));
   r=U(r,vec2(max(l-.24,q.y-1.25),11.));
   r=U(r,vec2(max(abs(l-.6)-.05,abs(q.y-1.3)-.07)-.01,11.));
   r=U(r,vec2(max(l-.56,abs(q.y-1.27)-.02),19.));}
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  float well=max(abs(p.x)-2.2,abs(p.z-6.)-2.);
  r=U(r,vec2(max(5.-p.y,-well),3.));
  r=U(r,vec2(max(6.5-p.y,well+.01),5.));
  r=U(r,vec2(max(-well-.0,max(p.y-6.5,5.-p.y)),4.));
  r=U(r,vec2(8.-abs(p.x),2.));r=U(r,vec2(p.z+3.,2.));
  r=U(r,vec2(15.-p.z,6.));
  r=U(r,vec2(max(bx(p-vec3(0,3.75,13.25),vec3(8.,.15,1.75)),-bx(p-vec3(5.8,3.75,11.9),vec3(.7,.5,.5))),9.));
  r=U(r,vec2(bx(p-vec3(0,4.4,11.55),vec3(8.,.5,.02)),10.));
  {vec3 e=escF(p);r=U(r,vec2(bx(e,vec3(.62,.22,3.15))-.01,12.));
   r=U(r,vec2(bx(vec3(abs(e.x)-.66,e.y-.55,e.z),vec3(.03,.45,3.1)),10.));
   r=U(r,vec2(bx(vec3(abs(e.x)-.66,e.y-1.02,e.z),vec3(.05,.035,3.12))-.02,18.));}
  return U(r,furn(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// the skylight: light from above, only where it falls through the opening
const vec3 LS=vec3(.015,.99,-.05);
float shaft(vec3 p){vec3 q=p+LS*((6.5-p.y)/LS.y);vec2 d=vec2(abs(q.x)-2.1,abs(q.z-6.)-1.9);
  float o=smoothstep(.15,-.15,max(d.x,d.y));vec2 m=abs(fract(vec2(q.x,q.z-6.)*.5+.5)-.5);o*=smoothstep(.0,.04,min(m.x,m.y));return o;}
vec3 sky(vec3 rd){return SKYC*(.7+.5*rd.y)+STAR*vec3(.9,.9,1.)*step(.996,h(floor(rd.xz/max(rd.y,.1)*90.)));}
vec3 NP=vec3(-5.5,3.25,14.8),GP=vec3(1.8,.35,14.6),EP=vec3(5.8,2.2,9.);
vec3 neonC(){return vec3(1.,.25,.55)*NE;}
// what a glossy floor sees, roughly: the bright things, stretched
vec3 env(vec3 p,vec3 r){
  vec3 c=vec3(0);
  if(r.y>0.){vec3 q=p+r*((6.5-p.y)/r.y);float o=step(abs(q.x),2.1)*step(abs(q.z-6.),1.9);c+=sky(r)*SKYI*.35*o;}
  vec3 d=NP-p;float a=dot(normalize(d.xz),normalize(r.xz));c+=neonC()*pow(max(a,0.),300.)*.8*smoothstep(-.1,.3,r.y);
  d=GP-p;a=dot(normalize(d.xz),normalize(r.xz));c+=GC*GATE*pow(max(a,0.),120.)*.5;
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')}),ta=vec3(${TA.join(',')});
  ro.x+=sin(T*.13)*.06;ro.y+=sin(T*.21)*.02;
  vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.02;vec2 hm;for(int i=0;i<130;i++){hm=map(ro+rd*t);if(hm.x<.0008*t)break;t+=hm.x*.95;if(t>40.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.5),emit=vec3(0);float m=hm.y,gloss=0.;
  if(m==1.){
    vec2 c=floor(p.xz*26.);float sp=h(c),far=smoothstep(3.,11.,t);alb=vec3(.6,.57,.52)*(.92+.08*h(floor(p.xz*3.)));
    vec3 chip=sp>.93?vec3(.3,.26,.25):sp>.88?vec3(.62,.38,.3):sp>.84?vec3(.32,.42,.46):alb;alb=mix(mix(alb,chip,.55),alb*.97,far);
    vec2 g=abs(fract(p.xz*.5)-.5);if(max(g.x,g.y)>.493)alb=vec3(.55,.42,.2);
    gloss=1.;}
  else if(m==2.){alb=vec3(.16,.15,.17);if(abs(fract(p.z*.5+p.x*.5)-.5)>.48)alb*=.6;}
  else if(m==3.){vec2 g=abs(fract(p.xz*.8)-.5);alb=vec3(.42,.42,.4)*(1.-.35*step(.46,max(g.x,g.y)));}
  else if(m==4.){alb=vec3(.7,.7,.68);}
  else if(m==5.){vec2 g=abs(fract(vec2(p.x,p.z-6.)*.5+.5)-.5);float mul=step(.03,min(g.x,g.y));
    emit=sky(rd)*(SKYI*.55+.15)*mul;alb=vec3(.05);}
  else if(m==6.){alb=vec3(.2,.19,.2);
    float sx=p.x+7.;float k=floor(sx/3.6),f=fract(sx/3.6);
    if(f>.08&&f<.92&&p.y<3.2){
      float gap=k==2.?1.1:0.;
      if(p.y>gap){alb=vec3(.42,.43,.46)*(.72+.28*smoothstep(-1.,1.,sin(p.y*38.)))*(1.-.5*smoothstep(.2,0.,p.y-gap));gloss=.4;}
      else{alb=vec3(.02);float w=sin(p.x*3.+T*1.3)*sin(p.y*7.-T)*.5+.5;emit=GC*GATE*(.9+.7*w)*(.6+.4*smoothstep(gap,0.,p.y));}
    }
    if(p.y>3.2&&p.y<3.55&&f>.08&&f<.92)alb=vec3(.07,.06,.08);}
  else if(m==9.){alb=vec3(.5,.5,.52);if(p.y<3.62&&p.z>11.6){float sp=step(.5,fract((p.x+7.)/3.6-.5))*0.;vec2 c=vec2(fract((p.x+7.)/3.6)-.5,p.z-13.25);emit=vec3(1.,.85,.6)*.9*smoothstep(.12,.06,length(c*vec2(3.6,1.)));}}
  else if(m==10.){alb=vec3(.1,.14,.14);gloss=.6;}
  else if(m==12.){vec3 e=escF(p);alb=vec3(.3,.31,.33);
    if(e.y>.2){float k=fract((e.z+T*.45*ESC)*3.);alb=vec3(.22)*(.7+.3*step(.5,fract(e.x*40.)));alb*=1.-.6*smoothstep(.9,.97,k);if(abs(abs(e.x)-.55)<.03)alb=vec3(.7,.6,.1);}
    else if(abs(e.x)>.6){alb=vec3(.55,.56,.6)*(.85+.15*h(vec2(floor(e.z*60.),0.)));gloss=.5;}}
  else if(m==18.){alb=vec3(.02);gloss=.3;}
  else if(m==11.){alb=vec3(.75,.73,.68);float l=length(p.xz-vec2(0,6));if(p.y<.5&&l>1.55){vec2 g=floor(vec2(atan(p.z-6.,p.x)*44.,p.y*40.));alb=mix(vec3(.16,.42,.46),vec3(.62,.7,.7),step(.72,h(g))*(1.-.6*smoothstep(4.,9.,t)))*(.78+.08*h(g+1.));}}
  else if(m==19.){alb=vec3(.03,.08,.09);gloss=1.;emit=vec3(.7,.9,1.)*pow(h(floor(p.xz*30.)+floor(T*6.)),30.)*.6;}
  else if(m==13.){alb=vec3(.82,.8,.74);gloss=.25;if(p.y<.73)alb*=.6;}
  else if(m==14.){alb=vec3(.72,.5,.14);gloss=.3;}
  else if(m==15.){alb=vec3(.6,.1,.08);gloss=.4;}
  else if(m==16.){alb=vec3(.6,.62,.66);gloss=.7;}
  else if(m==17.){alb=vec3(.9,.88,.82);}
  // the fountain's water: you see through it to the coins
  vec3 wcol=vec3(0);float isW=0.;
  {vec3 q=ro-vec3(0,0,6);float tw=(.42-ro.y)/rd.y;vec3 wp=ro+rd*tw;float lw=length(wp.xz-vec2(0,6));
   if(rd.y<0.&&tw>0.&&tw<t&&lw<1.5&&lw>.24){isW=1.;
    float dr=length(wp.xz-DROPP);
    vec2 wn=vec2(sin(wp.x*7.+T*1.7)+sin(wp.z*9.-T*1.3),cos(wp.x*8.-T*1.1)+cos(wp.z*6.+T*1.9))*.04;
    wn+=normalize(wp.xz-vec2(0,6)+.001)*sin(lw*22.-T*5.)*.025*smoothstep(1.2,.3,lw);
    wn+=normalize(wp.xz-DROPP+.001)*sin(dr*30.-DROP*14.)*.08*exp(-DROP*1.2)*smoothstep(DROP*2.+.3,0.,dr);
    vec3 wN=normalize(vec3(wn.x,1.,wn.y));
    vec3 rr=refract(rd,wN,.75);vec3 bp=wp+rr*((.06-wp.y)/rr.y);
    vec2 cc=bp.xz*7.;vec2 ci=floor(cc);vec2 cf=fract(cc)-.5;float hh=h(ci);
    vec3 bot=mix(vec3(.08,.3,.34),vec3(.6,.75,.75),step(.8,h(floor(bp.xz*14.))))*.7;
    vec2 co=vec2(h(ci+3.),h(ci+5.))-.5;float cd=length(cf-co*.4);
    if(hh>.55&&cd<.22){vec3 cc2=hh>.85?vec3(.85,.65,.25):hh>.7?vec3(.75,.75,.78):vec3(.7,.38,.2);bot=cc2*(.6+.5*pow(1.-cd/.22,.5));bot+=vec3(1.,.9,.7)*pow(h(ci+floor(T*2.)),40.)*.8;}
    float caus=pow(.5+.5*sin(bp.x*14.+wn.x*30.+T)*sin(bp.z*13.+wn.y*30.-T*.8),6.);
    float sh=shaft(bp);
    bot*=(.25+SKYI*.5*sh+caus*sh*SKYI*.8)+.2*GATE*0.;
    float fr=.04+.96*pow(1.-max(dot(-rd,wN),0.),5.);
    wcol=mix(bot*vec3(.55,.9,.9),sky(reflect(rd,wN))*SKYI*.5+neonC()*.2,fr);
    wcol+=vec3(1.)*pow(max(dot(reflect(rd,wN),LS),0.),80.)*SKYI*.6;
  }}
  // lights
  vec3 L=vec3(0);
  {float sh=shaft(p);if(sh>0.){float s2=1.,st=.05;for(int j=0;j<24;j++){float d=furn(p+n*.02+LS*st).x;s2=min(s2,8.*d/st);st+=clamp(d,.03,.4);if(st>8.)break;}sh*=clamp(s2,0.,1.);}
   L+=SKYC*SKYI*1.6*max(dot(n,LS),0.)*sh;}
  vec3 ld=NP-p;float dl=length(ld);L+=neonC()*max(dot(n,ld/dl),0.)*5./(1.+dl*dl*.5);
  ld=GP-p;dl=length(ld);L+=GC*GATE*max(dot(n,ld/dl),0.)*6./(1.+dl*dl*.45);
  ld=EP-p;dl=length(ld);L+=vec3(.7,.85,1.)*max(dot(n,ld/dl),0.)*1.2/(1.+dl*dl*.3);
  for(int k=0;k<4;k++){vec3 lp=vec3(-5.4+float(k)*3.6,3.5,13.2);ld=lp-p;dl=length(ld);L+=vec3(1.,.82,.55)*max(dot(n,ld/dl),0.)*smoothstep(.3,.9,-ld.y/dl)*2.6/(1.+dl*dl*.6);}
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.09;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.16,0.,1.);
  vec3 amb=mix(vec3(.07,.07,.09),SKYC*.3,SKYI*.25)+vec3(.04,.035,.04);
  vec3 col=alb*(L+amb)*ao+emit;
  if(gloss>0.){vec3 rr=reflect(rd,n);float fr=.06+.6*pow(1.-max(dot(-rd,n),0.),4.);col+=env(p,rr)*gloss*fr*2.;}
  if(isW>0.)col=wcol;
  // dust turning in the skylight
  float vs=0.;float tm=min(t,30.);for(int i=0;i<36;i++){float tt=(float(i)+h(gl_FragCoord.xy+T))/36.*tm;vec3 q=ro+rd*tt;
    if(q.y<6.5)vs+=shaft(q)*(.5+.5*sin(q.x*3.+T*.2)*sin(q.y*2.7-T*.15)*sin(q.z*2.3));}
  col+=SKYC*SKYI*vs/36.*tm*.035;
  col+=neonC()*.04/(1.+length(cross(rd,NP-ro))*.6);
  col=mix(col,vec3(.03,.03,.045)+SKYC*.03,1.-exp(-t*.03));
  col=col/(1.+col*.3);col=pow(col,vec3(.88));
  col*=vec3(1.02,.98,1.04);
  col+=(h(gl_FragCoord.xy+fract(T*7.))-.5)*.035;
  col*=1.-.42*dot(uv,uv);
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  const WISHES = [
    ['that she calls back', 'kitchen'], ['for the dog to come home', 'lost'], ['to see the ocean before i\u2019m old', 'sea'], ['i want to go to space', 'orbit'],
    ['that mom stops crying in the car', 'drive'], ['to stop being afraid of the dark', 'moths'], ['please let me go home', 'attic'], ['to sleep through the night', 'stillness'],
    ['a snow day', 'snow'], ['to find the thing i lost in 1994', 'lost'], ['grandma\u2019s hands, one more time', 'kitchen'], ['that the escalator goes somewhere new', 'stairwell'],
    ['to be somebody\u2019s favorite person'], ['i wish the mall never closes'], ['that it doesn\u2019t hurt'], ['to be brave at the doctor'], ['that we stay friends after summer'],
    ['to remember this exact day'], ['a quiet house'], ['for the test to be easy'], ['i wish i was a bird'], ['for the rain to stop'], ['i wish for more wishes'], ['that he says yes'],
    ['for the baby to be okay'], ['nothing. i just like the sound'], ['that you, reading this, are alright'], ['i wish i had made a different wish'], ['for my brother to stop being sad'],
    ['i wish someone would find this coin'], ['let me stay here forever'], ['to hear the song again, the one from the car']];
  H.place('foodcourt', {
    title: 'the food court', color: '#e06aa0', wet: .75,
    enter() {
      s = null;
      const st = { pick: null, gone: false, ne: 1, neT: 0, drop: 9, dropp: [0, 6], det: 1, held: 0, t: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const gateTo = H.fresh(['sea', 'pool', 'garden', 'orbit', 'spectrum', 'aurora', 'plate']);
      const hx = c => { const v = parseInt((c || '#88aaff').slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255] };
      const GC = hx(H.places[gateTo]?.color);
      // the real sky, through the skylight
      const now = new Date(), hr = now.getHours() + now.getMinutes() / 60;
      const day = H.clamp(Math.min((hr - 5.5) / 2, (20 - hr) / 2), 0, 1), dusk = H.clamp(1 - Math.abs(hr - 19) / 1.5, 0, 1) + H.clamp(1 - Math.abs(hr - 6.5) / 1.2, 0, 1);
      const SKYC = [.06 + .5 * day + .5 * dusk, .08 + .62 * day + .18 * dusk, .16 + .8 * day + .05 * dusk], SKYI = .75 + 1.7 * day;
      const g = H.shader(FRAG, { scale: .62 });
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.3 ? 1.1 * a / 1.3 : 1.1 };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      // screen point -> where it lands on a horizontal plane at height y
      const unproj = (px, py, y) => { const u = (px - innerWidth / 2) / innerHeight, v = -(py - innerHeight / 2) / innerHeight, f = foc();
        const rd = norm([0, 1, 2].map(i => u * uu[i] + v * vv[i] + f * ww[i])); const t = (y - RO[1]) / rd[1]; return t > 0 ? [RO[0] + rd[0] * t, RO[2] + rd[2] * t, t] : null };
      const inBox = (px, py, a, b, pad = 6) => { const [x0, y0] = proj(a), [x1, y1] = proj(b); return px > Math.min(x0, x1) - pad && px < Math.max(x0, x1) + pad && py > Math.min(y0, y1) - pad && py < Math.max(y0, y1) + pad };
      const neon = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%) rotate(-4deg);font:italic 400 10px "Snell Roundhand","Brush Script MT","Segoe Script",cursive;color:#ffd6ea;white-space:nowrap;pointer-events:none;text-shadow:0 0 4px #ff4fa0,0 0 10px #ff2f8a,0 0 22px #ff2f8a,0 0 40px #c01060');
      neon.textContent = 'always open';
      const card = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-115%);max-width:min(320px,70vw);padding:12px 16px;background:rgba(246,240,226,.95);color:#2a2320;font:italic 15px/1.5 Georgia;box-shadow:0 12px 34px rgba(0,0,0,.65);opacity:0;transition:opacity .7s;pointer-events:none');
      const deck = WISHES.map(w => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
      const ph = H.phrase(); if (ph) deck.splice(3 + (Math.random() * 6 | 0), 0, [ph, 'letters', true]);
      let wi = 0, cardTo = null, cardAt = null;
      const thing = H.motif.thing('foodcourt'), left = thing && stage.appendChild(H.motif.sprite(thing));
      card.onclick = e => { e.stopPropagation(); if (cardTo) go(cardTo) };
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX, py = e.clientY;
        if (e.target === card) return;
        const wt = what(px, py), w = unproj(px, py, .42);
        if (st.pick) return;
        if (wt === 'coin') {   // a coin
          st.open = null; H.disarm();
          const [txt, to, mine] = deck[wi++ % deck.length];
          st.drop = 0; st.dropp = [w[0], w[1]]; cardAt = [w[0], .45, w[1]]; cardTo = to || null;
          const yr = 1971 + (Math.random() * 40 | 0), coin = H.pick(['a penny', 'a dime', 'a nickel', 'a quarter', 'a foreign coin', 'a token']);
          card.innerHTML = '';
          const t = card.appendChild(document.createElement('div')); t.textContent = '\u201c' + txt + '\u201d';
          if (to) { t.style.cssText = 'cursor:pointer;border-bottom:1px solid rgba(120,60,90,.35);display:inline'; card.style.pointerEvents = 'auto' } else card.style.pointerEvents = 'none';
          const sm = card.appendChild(document.createElement('div')); sm.style.cssText = 'font:11px Georgia;color:#8a7a6a;margin-top:6px;font-style:normal;letter-spacing:.05em';
          sm.textContent = mine ? 'this one is in your handwriting' : `${coin}, ${yr}`;
          card.style.opacity = 1; H.lose('wish', `a wish in the fountain: \u201c${txt}\u201d`, 'foodcourt');
          if (s) { H.thud(900, .25, .12); H.blip(1760 + Math.random() * 600, 1.2, .015) }
          return;
        }
        const to = wt === 'gate' ? gateTo : wt === 'esc' ? H.fresh(['stairwell', 'hotel', 'waiting', 'rooms', 'showroom']) : wt === 'seat' ? H.fresh(['kitchen', 'letters', 'waiting', 'raincheck']) : wt === 'sky' ? (day > .5 ? H.fresh(['garden', 'aurora']) : H.fresh(['orbit', 'aurora', 'snow'])) : null;
        if (to && !H.arm(wt)) {   // first touch: it answers, and stays like that a while
          st.open = wt; const me = st.openN = (st.openN || 0) + 1; H.after(9000, () => { if (st.openN === me) { st.open = null; card.style.opacity = 0 } });
          cardTo = null; card.style.pointerEvents = 'none'; card.innerHTML = '';
          card.appendChild(document.createElement('div')).textContent = wt === 'gate' ? H.pick(['the grille lifts a little. the air under it is not mall air.', 'something on the other side is the colour of somewhere else.', 'it is open just enough to crawl under.']) : wt === 'esc' ? H.pick(['it is going up. it has been going up all night.', 'the steps hurry, as if you were late.', 'there is someone at the top, waiting to see if you come.']) : wt === 'seat' ? thing && !st.told ? (st.told = 1, `on the seat they saved for you: ${H.motif.OBJ[thing]}.`) : H.pick(['the chair is still warm. someone saved you a seat.', 'there is a tray, and a straw already in the cup.', 'the napkin has your name on it, spelled wrong.']) : day > .5 ? 'the skylight. a cloud, then another. the glass is warm.' : 'the skylight. stars, and a plane that is not moving.';
          cardAt = wt === 'gate' ? [1.8, 1.4, 15] : wt === 'esc' ? [5.4, 1.4, 8] : wt === 'seat' ? [T0[0], 1.1, T0[1]] : [0, 4.6, 8]; card.style.opacity = 1;
          if (s) wt === 'gate' ? H.thud(300, .8, .15) : wt === 'esc' ? H.thud(80, .8, .15) : H.blip(wt === 'sky' ? 1760 : 880, 2, .015);
          return;
        }
        if (to) { st.pick = wt; if (wt === 'seat') H.whisper('someone saved you a seat', 3000); H.thud(wt === 'esc' ? 80 : 400, .5, .15); return H.after(700, () => go(to)) }   // it answers first: the gate lifts, the stairs hurry, the sky opens
        card.style.opacity = 0; cardTo = null; st.open = null; H.disarm();
      });
      // what the hand is over: the water, the gate, the escalator, the saved seat, the skylight
      const what = (px, py) => { const w = unproj(px, py, .42), r = w && Math.hypot(w[0], w[1] - 6);
        return r < 1.5 && r > .25 ? 'coin' : inBox(px, py, [.3, 1.15, 15], [3.3, 0, 15]) ? 'gate' : inBox(px, py, [5.1, 4.5, 11.5], [6.5, 0, 6.5]) ? 'esc' : inBox(px, py, [T0[0] - .7, 1, T0[1] - 1], [T0[0] + .7, 0, T0[1] + 1]) ? 'seat' : py < innerHeight * .14 ? 'sky' : null };
      let near = null, hv = 0, rip = 0; H.track(() => { stage.style.cursor = '' });
      H.loop(dt => {
        const k = P.down ? 6 : 1; st.t += dt * k; st.held += P.down ? dt : 0;
        st.drop += dt;
        const nw = st.pick || (H.touch && !P.down ? null : what(P.x, P.y)) || st.open || null;
        if (nw !== near) { near = nw; hv = 0; stage.style.cursor = nw ? 'pointer' : ''; if (nw) H.blip(nw === 'coin' ? 2637 : nw === 'sky' ? 1760 : nw === 'esc' ? 330 : 990, 1.3, .01) }
        hv = Math.min(st.pick ? 3 : 1, hv + dt * (st.pick ? 4 : 2));
        if (nw === 'coin' && !st.pick && (rip -= dt) < 0 && st.drop > 1.2) { const w = unproj(P.x, P.y, .42); if (w) { st.drop = .9; st.dropp = [w[0], w[1]]; rip = 1.4 } }   // the water feels you over it
        // the neon breathes, then stutters
        if (st.neT > 0) { st.neT -= dt; st.ne = Math.random() < .45 ? .15 : .9 } else { st.ne = Math.min(1, st.ne + dt * 5) * (.96 + .04 * Math.sin(st.t * 50)); if (Math.random() < dt * .35) st.neT = .05 + Math.random() * .5 }
        st.det = 1 + st.t * .00035 * (1 + Math.sin(st.t * .05) * .4);   // the muzak, going out of tune
        const [nx, ny] = proj([-5.5, 3.38, 14.9]), nz = dot(sub([-5.5, 3.38, 14.9], RO), ww);
        neon.style.left = nx + 'px'; neon.style.top = ny + 'px'; neon.style.fontSize = (.5 * foc() / nz * innerHeight) + 'px'; neon.style.opacity = .25 + .75 * st.ne;
        if (left) { const q = [T0[0] + .02, .5, T0[1] + .68], [lx, ly] = proj(q), sz = .38 * foc() / dot(sub(q, RO), ww) * innerHeight; left.style.left = lx + 'px'; left.style.top = ly + 'px'; left.style.width = left.style.height = sz + 'px'; left.style.transform = 'translate(-50%,-50%) scaleY(.5)'; left.style.filter = 'brightness(.5) saturate(.8)' }
        if (cardAt) { const [cx, cy] = proj(cardAt); card.style.left = cx + 'px'; card.style.top = cy + 'px' }
        g?.draw({ FOC: foc(), NE: st.ne, GATE: .8 + .2 * Math.sin(st.t * .7) + (near === 'gate' ? .45 * hv : 0), SKYI: SKYI * (near === 'sky' ? 1 + .25 * hv : 1), STAR: 1 - day, DROP: st.drop, ESC: k * (near === 'esc' ? (st.pick ? 4 : 2.2) : 1), SKYC, GC, DROPP: st.dropp });
        if (s) { s.buzz.gain.setTargetAtTime(.004 + .012 * st.ne * (st.neT > 0 ? 1.6 : 1), H.ac.currentTime, .01); s.det = st.det }
      });
    },
    sound(ac, bus) {
      // the ceiling speakers: small, far away, the same four bars forever
      const spk = H.filter('bandpass', 1100, .6, H.gain(.9, bus));
      const buzz = H.gain(.01, bus); H.osc('sawtooth', 120, H.filter('bandpass', 360, 8, buzz));
      H.noise(H.filter('bandpass', 700, .4, H.gain(.012, bus)));          // the fountain
      H.noise(H.filter('lowpass', 140, .7, H.gain(.03, bus)));            // the escalator, below hearing
      H.clip('foodcourt_room', .3, true);
      s = { buzz, det: 1 };
      const BARS = [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.7], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]];
      const MEL = [[659, 587, 523, 587], [587, 523, 494, 523], [523, 494, 440, 494], [494, 523, 392, 392]];
      let bar = 0;
      const play = () => {
        if (!s) return; const d = s.det, b = bar++ % 4, wob = () => 1 + (Math.random() - .5) * .004 * (d - 1) * 40;
        BARS[b].forEach((f, i) => { H.blip(f * d * wob(), 2.6, .022, 'triangle', spk, i * .02); H.blip(f * 2 * d * wob(), 1.2, .006, 'sine', spk, i * .02) });
        MEL[b].forEach((f, i) => H.blip(f * d * wob() * (i === 3 && d > 1.03 ? 1.06 : 1), .55, .012, 'sine', spk, i * .62));
      };
      play(); H.every(2480, play);
    }
  });
}
