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
float lamp(float c){float alive=step(.2+clamp((Z-16.)/160.,0.,.5),hsh(c*3.7));float fl=step(.08,hsh(c+floor(T*12.)));return alive*mix(.15,1.,fl);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(X,.2+sin(Z*1.57+X)*.02,Z);
  vec3 rd=normalize(vec3(uv,1.1));
  rd.yz*=rot(PITCH);rd.xz*=rot(YAW);
  float t=0.,d=1.;
  for(int i=0;i<110;i++){d=map(ro+rd*t);if(d<.0015||t>70.)break;t+=d*.85;}
  vec3 p=ro+rd*t,n=nor(p);
  float c=floor(p.z/4.);vec3 q=p;q.z=mod(p.z,4.)-2.;
  vec2 tc=abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy;
  float deep=smoothstep(16.,140.,Z);
  vec3 alb=mix(vec3(.44,.45,.42),vec3(.52,.48,.33),deep)*(.88+.08*vn(tc*3.)+.06*vn(tc*17.)+.03*vn(tc*60.));
  if(abs(n.x)>.5){if(p.y<-.15)alb*=.78;if(abs(p.y+.15)<.02)alb=vec3(.3,.3,.28);}
  if(n.y>.5){vec2 g=abs(fract(p.xz*1.)-.5);alb*=.72+.28*smoothstep(.5,.47,max(g.x,g.y));alb*=.9+.1*vn(p.xz*2.3);}
  if(n.y<-.5){vec2 g=abs(fract(p.xz*vec2(1.,.5))-.5);alb*=.8+.2*smoothstep(.5,.48,max(g.x,g.y));}
  vec3 col=vec3(0.);
  for(int k=-1;k<=1;k++){
    float cc=c+float(k);vec3 l=vec3(0.,1.9,cc*4.+2.)-p;float dl=length(l);l/=dl;
    col+=alb*max(dot(n,l),0.)*lamp(cc)*2./(1.+dl*dl*.35)*mix(vec3(.95,1.,.92),vec3(1.,.97,.7),deep);
    for(int sd=0;sd<2;sd++){
      float sf=float(sd);vec3 pc=pcol(kidx(cc,sf));
      vec3 lc=vec3(sf>.5?2.:-2.,.1,cc*4.+2.)-p;float dc=length(lc);lc/=dc;
      col+=alb*pc*(max(dot(n,lc),0.)*.8+.2)*(3.2+.5*sin(T*1.3+cc))/(1.+dc*dc*.6)*lit(cc,sf)*seenAt(cc);
    }
  }
  if(q.y>1.97&&abs(q.x)<.22&&abs(q.z)<1.1)col=vec3(.9,.97,.88)*lamp(c)*1.3;
  float ax=abs(q.x),az=abs(q.z);
  if(ax>1.5&&ax<1.62&&q.y<.82&&((az>.45&&az<.56)||(q.y>.7&&az<.56)))col=mix(col,pcol(kidx(c,q.x>0.?1.:0.))*1.4,lit(c,q.x>0.?1.:0.)*seenAt(c));   // glowing door frame, only where there is a door
  if(ax>3.65&&az<.45&&q.y<.7)col=mix(col*.4,pcol(kidx(c,q.x>0.?1.:0.))*(1.1+.15*sin(T*2.+c)),lit(c,q.x>0.?1.:0.)*seenAt(c));  // the door itself, or a blank wall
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
      const g = H.shader(FRAG, { scale: .7 }), keys = {};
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
      // footsteps that are not yours, somewhere behind, never when you look
      H.every(7000, () => { if (Math.random() < .3) for (let i = 0; i < 3 + Math.random() * 4; i++) H.after(i * 550, () => H.thud(130 + Math.random() * 30, .3, .12)) });
      s = { hum, dg, door };
    }
  });
}
