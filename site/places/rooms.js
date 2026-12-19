// The rooms: a corridor of doorways. Turn and walk into one — its color decides where you end up.
// Walk: hold mouse / W / up / scroll.  Turn: A D / arrows / push the mouse to a screen edge / drag on touch.
{
  let s = null;
  const FRAG = `
uniform float X,Z,YAW,PITCH,PULL,SEED;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hsh(float n){return fract(sin(n*12.9898)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i.x+i.y*57.),hsh(i.x+1.+i.y*57.),f.x),mix(hsh(i.x+(i.y+1.)*57.),hsh(i.x+1.+(i.y+1.)*57.),f.x),f.y);}
float hb(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float kidx(float c,float s){return mod(c*7.+s*11.+floor(c/3.)*3.+SEED,13.);}
// most doorways open onto nothing. the few that lead somewhere are far apart, and none near the start
float lit(float c,float s){return step(3.,c)*step(mod(c*5.+s*3.+floor(c/7.)*2.+SEED,9.),.5);}
float seenAt(float cc){return smoothstep(22.,7.,abs(cc*4.+2.-Z));}   // a door's light does not carry far
vec3 pcol(float k){
  if(k<.5)return vec3(1.,.08,.04);   // red: deeper rooms
  if(k<1.5)return vec3(1.,.6,.75);   // pink: garden
  if(k<2.5)return vec3(.2,1.,.45);   // green: radio
  if(k<3.5)return vec3(1.,.5,.12);   // sodium: sea
  if(k<4.5)return vec3(1.);          // white: snow
  if(k<5.5)return vec3(.15,.2,1.);   // blue: the old page
  if(k<6.5)return vec3(.75,.5,.25);  // sepia: lost and found
  if(k<7.5)return vec3(.6,.9,1.);    // pale: mirror
  if(k<8.5)return vec3(1.,.78,.3);   // gold: the library
  if(k<9.5)return vec3(.6,.25,1.);   // violet: the sigil
  if(k<10.5)return vec3(1.,.15,.55); // magenta: the fever
  if(k<11.5)return vec3(.9,.85,.5);  // moth-pale: the moths
  return vec3(0.);                   // dark: unknown
}
float map(vec3 p){
  vec3 q=p;q.z=mod(p.z,4.)-2.;
  float d=min(min(1.6-abs(q.x),q.y+1.),2.-q.y);
  d=max(d,-hb(vec3(abs(q.x)-2.6,q.y+.15,q.z),vec3(1.1,.85,.45)));
  d=min(d,hb(vec3(abs(q.x)-1.55,q.y,abs(q.z)-2.),vec3(.1,3.,.12)));
  return d;
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float fb(vec2 p){return .5*vn(p)+.25*vn(p*2.1+7.)+.125*vn(p*4.3+13.)+.0625*vn(p*8.7+5.);}
// the tubes are not the same age. most hold; a few have a starter that never quite catches
float lamp(float c){
  float alive=step(.2+clamp((Z-16.)/160.,0.,.5),hsh(c*3.7));
  float bad=step(.78,hsh(c*9.1+2.));
  float st=step(.42,vn(vec2(T*7.+c*5.,c)))*step(.25,hsh(c+floor(T*30.)));
  float ok=.8+.2*hsh(c*1.9)-.025*step(.5,fract(T*23.+c*.37));
  return alive*mix(ok,mix(.07,.95,st),bad);}
vec3 lampc(float c){return mix(vec3(.9,1.,.94),vec3(1.,.94,.8),hsh(c*5.3+1.));}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(X,.2+sin(Z*1.57+X)*.02,Z);
  vec3 rd=normalize(vec3(uv,1.1));
  rd.yz*=rot(PITCH);rd.xz*=rot(YAW);
  float t=0.,d=1.;
  for(int i=0;i<110;i++){d=map(ro+rd*t);if(d<.0015||t>70.)break;t+=d*.85;}
  vec3 p=ro+rd*t,n=nor(p);
  float c=floor(p.z/4.);vec3 q=p;q.z=mod(p.z,4.)-2.;
  float ax=abs(q.x),az=abs(q.z),side=q.x>0.?1.:0.;
  float deep=smoothstep(16.,140.,Z);
  float lod=smoothstep(30.,5.,t);   // the fine grain fades with distance rather than shimmering
  vec3 wallc=mix(vec3(.5,.49,.45),vec3(.56,.5,.33),deep);
  vec3 alb=wallc;float gloss=0.;
  bool isdoor=ax>3.65&&az<.45&&q.y<.7;
  if(abs(n.y)<.5){
    float al=abs(n.x)>.5?p.z:p.x;
    alb*=.88+.14*fb(vec2(al*1.3,p.y*1.3))+.05*lod*(vn(vec2(al*70.,p.y*9.))-.5);
    alb*=1.-.04*lod*smoothstep(.93,1.,sin(al*11.8));   // where the paper was hung
    // water has come down from the ceiling here, more than once
    float run=smoothstep(.5,.68,fb(vec2(al*.9+3.,1.7)))*(.45+.55*vn(vec2(al*13.,3.)));
    float stn=run*smoothstep(.3+1.5*vn(vec2(al*5.,9.)),0.,2.-p.y);
    alb=mix(alb,alb*vec3(.7,.56,.34),stn*.85);
    if(p.y<-.15)alb*=mix(.82,.72,vn(vec2(al*3.,p.y*8.)));
    alb*=1.-.3*smoothstep(.7,.9,vn(vec2(al*2.3,p.y*40.)))*smoothstep(.4,0.,abs(p.y+.5))*lod;   // trolleys, luggage, shoulders
    float rail=smoothstep(.04,.028,abs(p.y+.15));
    alb=mix(alb,vec3(.3,.28,.24)*(.8+.7*smoothstep(-.02,.03,p.y+.15)),rail);
    alb*=1.-.35*smoothstep(-.5,-1.,p.y)*fb(vec2(al*2.,5.));
    if(p.y<-.86){   // skirting, kicked for years
      alb=mix(vec3(.12,.105,.09),vec3(.2,.18,.15),vn(vec2(al*38.,p.y*6.)))*(1.+.2*deep);
      alb*=1.+1.6*smoothstep(-.885,-.862,p.y);
      alb=mix(alb,vec3(.45,.43,.38),smoothstep(.8,.95,vn(vec2(al*9.,p.y*70.)))*.5*lod);
      alb*=1.-.5*smoothstep(.82,.9,vn(vec2(al*1.7,2.)))*lod;gloss=.5;
    }
    alb*=.8+.2*smoothstep(2.,1.7,p.y);
    if(isdoor){   // a door. most of them are only doors
      float u=q.z*(q.x>0.?1.:-1.),v=q.y;
      if(abs(u)>.385||v>.63){alb=wallc*vec3(.62,.6,.55)*(.9+.2*vn(vec2(u*9.,v*40.)));alb*=1.-.4*smoothstep(.02,0.,min(abs(abs(u)-.385),abs(v-.63)));}
      else{
        alb=mix(vec3(.2,.14,.095),vec3(.27,.2,.13),vn(vec2(u*70.,v*2.5)))*(.8+.3*fb(vec2(u*9.,v*1.5)));
        vec2 pa=abs(vec2(u,v-.24))-vec2(.27,.26),pb=abs(vec2(u,v+.53))-vec2(.27,.3);
        float sp=min(max(pa.x,pa.y),max(pb.x,pb.y));
        alb*=1.-.45*smoothstep(.022,0.,abs(sp))*lod-.12*step(sp,0.);
        alb*=1.-.4*smoothstep(-.7,-1.,v)*vn(vec2(u*20.,v*8.));   // kicked, low down
        vec2 pl=abs(vec2(u-.3,v+.14))-vec2(.03,.13);
        if(max(pl.x,pl.y)<0.){alb=vec3(.4,.33,.17)*(.7+.4*vn(vec2(u*90.,v*90.)));gloss=1.;}
        if(length(vec2(u-.3,v+.1))<.047){alb=vec3(.62,.5,.24)*(.55+.9*smoothstep(.05,0.,length(vec2(u-.288,v+.085))));gloss=2.;}
        if(length(vec2((u-.3)*1.6,v+.215))<.014)alb=vec3(.02);
      }
    }
  }else if(n.y>.5){   // carpet. the pile is gone down the middle where everyone walked
    float wear=exp(-p.x*p.x*3.)*(.5+.5*fb(vec2(p.x*1.5,p.z*.3)))*step(ax,1.62);
    wear=max(wear,exp(-q.z*q.z*14.)*smoothstep(.3,1.5,ax)*.55);
    vec3 pile=mix(vec3(.25,.27,.33),vec3(.3,.27,.18),deep);
    alb=mix(pile,vec3(.62,.56,.44),wear*.85);
    alb*=1.+.3*(vn(p.xz*vec2(130.,70.))-.5)*lod;
    alb=mix(alb,alb*vec3(.6,.72,1.25),step(.8,hsh(dot(floor(p.xz*13.),vec2(1.,57.))))*.4*(1.-wear)*lod);
    vec2 g=abs(fract(p.xz)-.5);alb*=1.-.14*smoothstep(.482,.5,max(g.x,g.y))*lod;
    alb*=1.-.4*smoothstep(.6,.74,fb(p.xz*.7+11.));
    if(ax<1.6)alb*=.62+.38*smoothstep(1.6,1.15,ax);
  }else{   // ceiling tiles, mineral fibre, in a grid that has sagged
    vec2 tp=vec2(p.x/.64+.5,p.z/.8+.5),ti=floor(tp),tf=fract(tp);
    float th=hsh(dot(ti,vec2(1.,57.))+3.);
    vec3 tile=mix(vec3(.6,.6,.56),vec3(.63,.56,.37),deep)*(.9+.12*th);
    tile*=1.-.28*lod*step(.83,vn(tp*vec2(46.,58.)+th*9.));
    tile*=1.-.12*lod*smoothstep(.55,.8,vn(tp*vec2(34.,9.)+th*40.));
    float sd=length(tf-.5+.3*(vec2(hsh(th*7.),hsh(th*13.))-.5))+.2*(fb(tp*3.)-.5);
    float wet=step(.8,th);
    tile=mix(tile,tile*vec3(.78,.62,.38),wet*(smoothstep(.42,.3,sd)*.55+smoothstep(.045,0.,abs(sd-.37))*.4));
    vec2 gg=abs(tf-.5);float m=max(gg.x,gg.y),bar=smoothstep(.468,.482,m);
    tile*=1.-.3*smoothstep(.42,.468,m)*(1.-bar);
    tile=mix(tile,vec3(.5,.5,.46),bar*.7);
    if(th>.962&&abs(ti.x)>.5&&bar<.5)tile=vec3(.012);   // one has come down, or been taken
    alb=tile;
  }
  float ao=.5+.5*clamp(map(p+n*.3)/.3,0.,1.);
  vec3 col=alb*mix(vec3(.012,.014,.014),vec3(.016,.014,.008),deep);
  for(int k=-1;k<=1;k++){
    float cc=c+float(k);vec3 l=vec3(0.,1.9,cc*4.+2.)-p;float dl=length(l);l/=dl;
    vec3 lc=lampc(cc)*mix(vec3(.95,1.,.92),vec3(1.,.97,.7),deep)*lamp(cc)*2./(1.+dl*dl*.35);
    col+=(alb*(max(dot(n,l),0.)+.16)+gloss*.12*pow(max(dot(reflect(rd,n),l),0.),24.))*lc*ao;
    for(int sd=0;sd<2;sd++){
      float sf=float(sd);vec3 pc=pcol(kidx(cc,sf));
      vec3 lc2=vec3(sf>.5?2.:-2.,.1,cc*4.+2.)-p;float dc=length(lc2);lc2/=dc;
      col+=alb*pc*(max(dot(n,lc2),0.)*.8+.2)*(3.2+.5*sin(T*1.3+cc))/(1.+dc*dc*.6)*lit(cc,sf)*seenAt(cc);
    }
  }
  if(q.y>1.97&&ax<.32&&az<1.2){   // the troffer: two tubes behind a ribbed diffuser, and what has died in it
    float L=lamp(c),bad=step(.78,hsh(c*9.1+2.));
    float tb=exp(-pow((q.x-.13)/.07,2.))+exp(-pow((q.x+.13)/.07,2.))*(1.-bad*.85);
    float flies=smoothstep(.72,.9,vn(vec2(q.x*38.+c*3.,q.z*38.)))*smoothstep(.55,1.15,abs(q.z+.2));
    vec3 e=lampc(c)*(L*(.55+.75*tb)*(.94+.06*sin(q.z*150.)*lod)*mix(.6,1.,smoothstep(1.2,.95,az))*(1.-.55*flies)+.035);
    col=mix(e,col*.6,max(smoothstep(.29,.31,ax),smoothstep(1.16,1.185,az)));
  }
  if(ax>1.5&&ax<1.62&&q.y<.82&&((az>.45&&az<.56)||(q.y>.7&&az<.56)))col=mix(col,pcol(kidx(c,side))*1.4,lit(c,side)*seenAt(c));   // glowing door frame, only where there is a door
  if(isdoor){   // the door itself: lit from behind where it leads somewhere, its panels and its handle dark against the light
    float u=q.z*(q.x>0.?1.:-1.),on=lit(c,side)*seenAt(c);
    float sil=1.-.85*step(length(vec2(u-.3,q.y+.1)),.047)-.5*step(max(abs(u-.3)-.03,abs(q.y+.14)-.13),0.);
    vec2 pa=abs(vec2(u,q.y-.24))-vec2(.27,.26),pb=abs(vec2(u,q.y+.53))-vec2(.27,.3);
    float sp=min(max(pa.x,pa.y),max(pb.x,pb.y));
    col=mix(col,pcol(kidx(c,side))*(1.1+.15*sin(T*2.+c))*sil*(.82+.18*step(sp,0.)-.2*smoothstep(.02,0.,abs(sp))),on);
  }
  col=mix(col,mix(vec3(.03,.035,.035),vec3(.045,.042,.03),deep),1.-exp(-t*(.07+deep*.06)));
  col*=1.-(.35+PULL*.5)*length(uv);
  col+=(hsh(dot(gl_FragCoord.xy,vec2(1.,113.))+T)-.5)*.05;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.85)),1.);
}`;
  let seed = 0;   // reshuffled every visit: the same doorway rarely leads to the same place twice
  const kidx = (c, sd) => (((c * 7 + sd * 11 + Math.floor(c / 3) * 3 + seed) % 13) + 13) % 13;
  const dest = (c, sd) => ['nowhere/red-room-' + c, 'garden', 'radio', 'sea', 'snow', 'index', 'lost', 'mirror', 'library', 'sigil', 'fever', 'moths'][kidx(c, sd)] ?? (c % 2 ? H.fresh(['laundromat', 'platform', 'stairwell', 'hotel', 'foodcourt', 'fort', 'aurora', 'human', 'jisei', 'starlings', 'aquarium', 'wheat', 'elevator', 'showroom', 'cinema', 'payphone', 'dollhouse', 'ballroom', 'lighthouse']) : `nowhere/door-${c}-${sd ? 'east' : 'west'}`);   // the unmarked doors open onto the newer wings
  const lit = (c, sd) => c >= 3 && ((((c * 5 + sd * 3 + Math.floor(c / 7) * 2 + seed) % 9) + 9) % 9) < .5;
  const TONE = [41, 523, 392, 220, 1046, 330, 262, 1568, 147, 185, 466, 698, 98];
  const mod4 = v => ((v % 4) + 4) % 4;
  H.place('rooms', {
    title: 'rooms', color: '#8a8f88', wet: .9,
    enter() {
      s = null; seed = Math.random() * 13 | 0;
      const st = { x: 0, z: H.mem.roomsZ || 0, head: 0, look: 0, pitch: 0, v: 0, lastStep: 0, gone: false };
      if (st.z > 400 || st.z < 6) st.z = 6;   // arrive a few rooms in, not with your back to the exit
      const t0 = performance.now();
      const g = H.shader(FRAG, { scale: .85 }), keys = {};
      H.dbg = st;
      H.on(window, 'keydown', e => { keys[e.key.toLowerCase()] = 1 });
      H.on(window, 'keyup', e => { keys[e.key.toLowerCase()] = 0 });
      H.on(window, 'wheel', e => { st.v += e.deltaY * .003 }, { passive: true });
      let lastX = null;
      H.on(window, 'pointermove', e => { if (H.touch && P.down && lastX != null) st.head -= (e.clientX - lastX) * .006; lastX = e.clientX });
      let downT = 0;
      H.on(window, 'pointerdown', e => { lastX = e.clientX; downT = performance.now() });
      // a quick tap is a knock on the wall. sometimes, somewhere down the corridor, something knocks back
      H.on(window, 'pointerup', () => { if (performance.now() - downT > 220 || st.gone) return; H.thud(320, .12, .5); H.after(140, () => H.thud(300, .12, .4)); if (Math.random() < .45) H.after(1800 + Math.random() * 2500, () => { for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) H.after(i * 170, () => H.thud(260 + Math.random() * 20, .15, .12)) }) });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      H.loop(dt => {
        // turning
        if (keys.a || keys.arrowleft) st.head += dt * 1.8;
        if (keys.d || keys.arrowright) st.head -= dt * 1.8;
        if (!H.touch) { const e = P.nx - .5; if (Math.abs(e) > .32) st.head -= Math.sign(e) * (Math.abs(e) - .32) * dt * 9 }
        const k = Math.min(1, dt * 3);
        st.look += ((H.touch ? 0 : (.5 - P.nx) * .8) - st.look) * k;
        st.pitch += ((H.touch ? 0 : (P.ny - .5) * .6) - st.pitch) * k;
        const yaw = st.head + st.look;
        // walking
        let f = keys.arrowup || keys.w ? 1 : keys.arrowdown || keys.s ? -1 : 0;
        if (P.down && performance.now() - t0 > 1200) f = 1;   // ignore the click that brought you here
        st.v += f * dt * 2.5; st.v *= Math.pow(.15, dt);
        const step = st.v * dt * 3;
        let nx = st.x - Math.sin(yaw) * step, nz = st.z + Math.cos(yaw) * step;
        if (Math.abs(st.x) > 1.35) {               // inside a doorway: stay within its walls
          const cz = Math.floor(st.z / 4) * 4 + 2;
          nz = H.clamp(nz, cz - .33, cz + .33);
          nx = H.clamp(nx, -3.5, 3.5);
        } else {
          const mz = mod4(nz);
          nx = mz > 1.67 && mz < 2.33 ? H.clamp(nx, -3.5, 3.5) : H.clamp(nx, -1.35, 1.35);
        }
        st.lastStep += Math.hypot(nx - st.x, nz - st.z); st.x = nx; st.z = nz;
        if (st.lastStep > 1.1) { st.lastStep = 0; H.thud(140 + Math.random() * 40, .35, .5) }
        // which door are you near, and how deep in it
        const c = Math.floor(st.z / 4), sd = st.x > 0 ? 1 : 0, mz = mod4(st.z);
        const atDoor = mz > 1.4 && mz < 2.6, pull = atDoor ? H.clamp((Math.abs(st.x) - .6) / 1.9, 0, 1) : 0;
        if (Math.abs(st.x) > 2.6 && lit(c, sd)) go(dest(c, sd));
        // a dark alcove is a dead end. but step back out and the corridor may not be where you left it
        if (Math.abs(st.x) > 2.2 && !lit(c, sd)) st.inDark = 1;
        if (st.inDark && Math.abs(st.x) < 1.3) { st.inDark = 0; if (Math.random() < .3) { st.z += 4 * (Math.random() < .3 ? -1 : 1) * (5 + Math.random() * 9 | 0); st.z = Math.max(6, st.z); if (s) H.thud(48, 1.6, .5) } }
        if (st.z < -8) go('');                     // walk all the way back out the way you came
        if (st.z > 420) go('machine');             // far enough and the corridor turns out to be made of code
        st.up = st.pitch < -.24 && Math.abs(st.v) < .1 ? (st.up || 0) + dt : 0;
        if (st.up > 4) go('cathedral');            // stand still and stare at the ceiling: it is higher than it should be
        g?.draw({ X: st.x, Z: st.z, YAW: yaw, PITCH: st.pitch, PULL: pull, SEED: seed });
        if (!st.gone && Math.abs(st.x) < 1.4) H.mem.roomsZ = st.z;
        if (s) {
          const t = H.ac.currentTime;
          s.hum.gain.setTargetAtTime(Math.random() < .06 ? .005 : .035, t, .02);
          s.door.frequency.setTargetAtTime(TONE[kidx(c, sd)], t, .1);
          s.dg.gain.setTargetAtTime(pull * pull * .09, t, .2);
        }
      });
    },
    sound(ac, bus) {
      const hum = H.gain(.035, bus);
      H.osc('sawtooth', 60, H.filter('lowpass', 320, 2, hum)); H.osc('sine', 120, H.gain(.5, hum));
      H.noise(H.filter('lowpass', 180, 1, H.gain(.05, bus)));
      const dg = H.gain(0, bus), door = H.osc('triangle', 220, H.filter('lowpass', 1200, 1, dg));
      // the tubes themselves: a thin mains whine, and the one overhead whose starter keeps trying
      H.osc('sawtooth', 120.3, H.filter('bandpass', 2900, 7, H.gain(.012, bus)));
      const air = H.gain(.014, bus), ab = H.filter('bandpass', 620, .6, air); H.noise(ab); H.osc('sine', .05, H.gain(180, ab.frequency));   // air moving in a duct, somewhere above the tiles
      const tick = () => { H.after(900 + Math.random() * 5000, tick); for (let i = 0, n = 1 + (Math.random() * 5 | 0); i < n; i++) H.after(i * (40 + Math.random() * 90), () => { H.thud(3400 + Math.random() * 1500, .02, .05); H.blip(120, .09, .012, 'sawtooth') }) }; tick();
      // far off: a door let go on its closer; a phone nobody is going to answer; water in a pipe
      const far = () => { H.after(14000 + Math.random() * 26000, far); const r = Math.random(), v = H.verb;
        if (r < .45) { H.thud(70, 1.4, .5, v); H.after(260, () => H.thud(1500, .04, .12, v)) }
        else if (r < .65) for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) { H.blip(440, .07, .006, 'sine', v, k * 3 + j * .08); H.blip(480, .07, .006, 'sine', v, k * 3 + j * .08) }
        else if (r < .85) { H.thud(210, 2.5, .1, v); H.blip(96, 2.5, .01, 'triangle', v) }
        else H.blip(659, 2.5, .008, 'sine', v) };   // or a lift arriving, on a floor that is not this one
      far();
      // footsteps that are not yours, somewhere behind, never when you look
      H.every(7000, () => { if (Math.random() < .3) for (let i = 0; i < 3 + Math.random() * 4; i++) H.after(i * 550, () => H.thud(130 + Math.random() * 30, .3, .12)) });
      s = { hum, dg, door };
    }
  });
}
