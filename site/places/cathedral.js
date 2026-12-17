// The cathedral: an endless nave, colored light falling through windows no one built.
// It carries you slowly toward the altar. Look up long enough, or down, and other things happen.
{
  let s = null;
  const FRAG = `
uniform float Z,YAW,PITCH,GLOW;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hs(float n){return fract(sin(n*12.9898)*43758.5453);}
float map(vec3 p){
  float ax=abs(p.x);
  float fl=p.y+2.;
  float vault=6.-length(vec2(ax+2.,p.y-2.5));
  float wall=6.5-ax;
  vec3 c=p;c.z=mod(c.z,4.)-2.;
  float col=length(vec2(abs(c.x)-3.2,c.z))-.32-.04*sin(p.y*6.);
  float rib=max(abs(c.z)-.12,abs(length(vec2(ax+2.,p.y-2.5))-5.75)-.18);
  float d=min(min(fl,vault),wall);
  d=min(d,col);d=min(d,rib);
  if(p.z>48.)d=min(d,54.-p.z);
  return d;
}
vec3 nor(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
vec3 glass(float id){float k=hs(id);return k<.33?vec3(.9,.15,.2):k<.66?vec3(.15,.3,.95):vec3(1.,.75,.25);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(sin(Z*.1)*.3,0.,Z),rd=normalize(vec3(uv,1.2));
  rd.yz*=rot(PITCH);rd.xz*=rot(YAW);
  float t=0.;
  for(int i=0;i<96;i++){float d=map(ro+rd*t);if(d<.002||t>90.)break;t+=d*.9;}
  vec3 p=ro+rd*t,n=nor(p);
  vec3 L=normalize(vec3(-.55,.6,.25));
  float sky=max(dot(n,L),0.);
  vec3 col=vec3(.72,.66,.58)*(.22+.4*max(n.y,0.)+.35*sky);
  // windows in the high walls
  if(abs(p.x)>6.4&&p.y>2.&&p.y<5.5){vec2 w=vec2(mod(p.z,4.)-2.,p.y-3.7);if(abs(w.x)<.6&&length(vec2(w.x,max(w.y-1.,0.)))<.6)col=glass(floor(p.z/4.)+sign(p.x)*7.)*1.6;}
  // rose window at the end
  if(p.z>53.9){vec2 r=p.xy-vec2(0.,3.);float rr=length(r);
    if(rr<3.2){float pet=.5+.5*cos(atan(r.y,r.x)*12.);col=mix(vec3(.9,.7,.3),vec3(.5,.1,.6),pet)*(1.2-rr*.25)*(1.+GLOW*2.);
      col*=step(.06,abs(fract(rr*2.)-.5)*2.);}}
  // shafts of colored light through the air
  vec3 acc=vec3(0.);
  float tm=min(t,40.);
  for(int i=0;i<28;i++){
    float st=(float(i)+hs(uv.x*91.+uv.y*317.+T))*tm/28.;
    vec3 q=ro+rd*st;
    float k=(6.4-q.x)/(-L.x);
    vec3 w=q+L*k;
    vec2 ww=vec2(mod(w.z,4.)-2.,w.y-3.7);
    if(k>0.&&abs(ww.x)<.55&&abs(ww.y)<1.4)acc+=glass(floor(w.z/4.)+7.)*.055*exp(-st*.03);
  }
  col+=acc;
  // dust
  vec2 g=uv*60.+vec2(T*.3,T*.7);col+=step(.993,hs(floor(g.x)+floor(g.y)*157.))*.25*smoothstep(.0,.4,length(acc));
  col=mix(col,vec3(.16,.13,.1),1.-exp(-t*.03));
  col*=1.-.4*length(uv);
  gl_FragColor=vec4(pow(max(col,0.),vec3(.8)),1.);
}`;
  const VOWEL = [[800, 1150, 2900], [400, 1600, 2700], [350, 600, 2400]];
  const CH = [[146.8, 220, 293.7, 370], [130.8, 196, 261.6, 329.6], [110, 164.8, 220, 277.2], [123.5, 185, 246.9, 311.1]];
  H.place('cathedral', {
    title: 'the cathedral', color: '#ffe9b0', wet: 1.6, out: 1600,
    enter() {
      s = null;
      const st = { z: 0, yaw: 0, pitch: 0, up: 0, down: 0, gone: false };
      const g = H.shader(FRAG, { scale: .45 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      H.loop(dt => {
        st.z = Math.min(46, st.z + dt * (P.down ? 3.2 : .8));
        const k = Math.min(1, dt * 2);
        st.yaw += ((.5 - P.nx) * 1.2 - st.yaw) * k; st.pitch += ((P.ny - .5) * 1.1 - st.pitch) * k;
        st.up = st.pitch < -.42 ? st.up + dt : 0;          // looking up into the vault
        st.down = st.pitch > .45 ? st.down + dt : 0;       // looking down at the floor
        if (st.up > 5) go('oracle');
        if (st.down > 5) go('under');
        const glow = H.clamp((st.z - 32) / 14, 0, 1);
        if (st.z >= 46 && !st.arrived) { st.arrived = true; H.after(3000, () => go('oracle')) }   // at the altar, the window becomes an eye
        g?.draw({ Z: st.z, YAW: st.yaw, PITCH: st.pitch, GLOW: glow });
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
      H.every(9000, () => { k = (k + 1) % CH.length; voices.forEach((o, i) => o.frequency.setTargetAtTime(CH[k][i], H.ac.currentTime + i * .4, 1.5)) });
      s = { out };
    }
  });
}
