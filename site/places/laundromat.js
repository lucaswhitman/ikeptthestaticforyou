// The laundromat: noon light through the front windows, a wall of machines, every drum turning at its own speed.
// Stay, and they slowly fall into step until they are one machine (hold to hurry it). One dryer holds clothes you remember.
// At night: buzzing tubes, black glass, and someone's shadow on the floor by the bench with no one there to cast it.
// Exits: the remembered dryer, the bulletin board, the front door, and the moment they all turn as one. Each answers the first touch; the second goes.
// Any other machine takes a coin: it lurches into a spin and you see whose laundry it is.
{
  let s = null;
  const RO = [2.1, 1.5, -.55], TA = [-1.35, 1.12, 5.6];
  const FRAG = `
uniform float FOC,SYNC,NIGHT,FL,HOV,HB,HD;uniform vec2 KK;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.07+3.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
const vec3 SL=normalize(vec3(-1.,.45,-.38));
float colid(float x){return clamp(floor((x+3.12)/.78),0.,7.);}
vec2 furn(vec3 p){
  vec2 r=vec2(1e3,0.);
  r=U(r,vec2(bx(p-vec3(0,.96,5.68),vec3(3.12,.96,.36))-.01,5.));
  float id=colid(p.x),cy=p.y<.99?.5:1.46;vec3 q=p-vec3(-2.73+id*.78,cy,5.3);
  r=U(r,vec2(length(vec2(length(q.xy)-.25,q.z))-.028,6.));
  r=U(r,vec2(bx(p-vec3(.9,.86,2.9),vec3(1.1,.022,.42))-.004,7.));
  r=U(r,vec2(bx(vec3(abs(p.x-.9)-1.02,p.y-.42,abs(p.z-2.9)-.36),vec3(.018,.42,.018)),8.));
  r=U(r,vec2(bx(p-vec3(.45,1.02,2.88),vec3(.3,.14,.21))-.035,9.));
  r=U(r,vec2(bx(p-vec3(-3.6,.46,2.6),vec3(.24,.035,1.05))-.012,10.));
  r=U(r,vec2(bx(vec3(p.x+3.6,p.y-.22,abs(p.z-2.6)-.9),vec3(.17,.22,.025)),8.));
  return r;
}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);r=U(r,vec2(3.1-p.y,2.));r=U(r,vec2(4.+p.x,3.));r=U(r,vec2(4.-p.x,4.));r=U(r,vec2(6.06-p.z,4.));r=U(r,vec2(p.z+1.6,4.));
  return U(r,furn(p));
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// the front windows: glass from y .5 to 2.7, z .1 to 4.2, two mullions and a transom; the door beyond
float winM(vec2 yz){
  float w=smoothstep(.0,.025,yz.x-.5)*smoothstep(.0,.025,2.7-yz.x)*smoothstep(.0,.025,yz.y-.1)*smoothstep(.0,.025,4.2-yz.y);
  w*=smoothstep(.025,.04,abs(yz.y-1.47))*smoothstep(.025,.04,abs(yz.y-2.84))*smoothstep(.02,.035,abs(yz.x-2.2));
  return w;
}
float doorM(vec2 yz){return smoothstep(.0,.02,.31-abs(yz.y-4.78))*smoothstep(.0,.02,2.25-yz.x)*smoothstep(.0,.02,yz.x-.08)*smoothstep(.03,.045,abs(yz.x-1.05));}
float sunlit(vec3 p){float t=(-4.-p.x)/SL.x;vec3 q=p+SL*t;return winM(q.yz)+doorM(q.yz)*(.9+HD*.5);}
float sshadow(vec3 ro,vec3 rd,float tmax){float r=1.,t=.04;for(int i=0;i<26;i++){float d=furn(ro+rd*t).x;r=min(r,8.*d/t);t+=clamp(d,.03,.45);if(t>tmax||r<.01)break;}return clamp(r,0.,1.);}
vec3 outside(vec3 p,vec3 rd){
  vec3 sky=mix(vec3(1.,.98,.94)*3.,vec3(.5,.68,.95)*1.6,smoothstep(.05,.5,rd.y));
  vec3 nsky=mix(vec3(.06,.07,.13),vec3(.01,.012,.03),smoothstep(.05,.5,rd.y));
  vec3 c=mix(sky,nsky,NIGHT);
  float k=(-30.-p.x)/rd.x;vec3 e=p+rd*k;
  if(e.y<5.2+2.6*step(.5,fract(e.z*.045+.2))){
    vec2 g=vec2(e.z*.42,e.y*.5);vec2 gi=floor(g),gf=fract(g);
    vec3 fac=mix(vec3(.62,.58,.52),vec3(.5,.42,.38),step(.5,fract(e.z*.06)))*(.9+.1*vn(e.yz*vec2(3.,9.)));
    fac*=mix(1.15,.05,NIGHT);
    float win=smoothstep(.22,.26,gf.x)*smoothstep(.78,.74,gf.x)*smoothstep(.18,.22,gf.y)*smoothstep(.82,.78,gf.y)*step(1.2,e.y);
    vec3 wc=mix(mix(vec3(.2,.26,.34),vec3(.9,.95,1.)*1.6,step(.85,h(gi))),vec3(1.,.72,.38)*1.5*step(.6,h(gi)),NIGHT);
    c=mix(fac,wc,win);
    float aw=smoothstep(.2,0.,abs(e.y-3.))*step(e.y,3.);c=mix(c,mix(vec3(.18,.32,.42)*1.1,vec3(.02,.03,.04),NIGHT),aw*step(.4,fract(e.z*.11)));
    c=mix(c,sky*.85,.3*(1.-NIGHT));
  }
  float kt=(-11.-p.x)/rd.x;vec3 tr=p+rd*kt;
  float can=fbm(tr.yz*vec2(1.3,1.)+vec2(0.,T*.05))+.55-length((tr.yz-vec2(4.3,8.))*vec2(.36,.28));
  float trunk=step(abs(tr.z-8.4+.05*tr.y),.16)*step(tr.y,3.4);
  float tm=max(smoothstep(.5,.56,can),trunk);
  vec3 tc=mix(vec3(.16,.24,.12)*(.6+.9*fbm(tr.yz*4.)),vec3(.18,.14,.1)*.8,trunk*(1.-smoothstep(.5,.56,can)));
  tc+=vec3(.9,1.,.6)*.35*smoothstep(.62,.9,fbm(tr.yz*5.+1.))*(1.-trunk)*(1.-NIGHT);
  c=mix(c,tc*mix(1.,.04,NIGHT),tm);
  float kg=-p.y/rd.y;if(rd.y<0.&&kg<k){vec3 g2=p+rd*kg;float curb=step(-7.5,g2.x);
    c=mix(mix(vec3(.75,.72,.66)*2.,vec3(.05,.05,.06),NIGHT),mix(vec3(.3,.3,.32)*1.6,vec3(.025,.025,.03),NIGHT),1.-curb);
    float shd=smoothstep(.45,.6,fbm((g2.xz+vec2(2.,0.))*vec2(.9,1.)))*step(-14.,g2.x)*step(g2.x,-6.)*step(abs(g2.z-1.4),3.);c*=1.-.5*shd*(1.-NIGHT);
    c+=NIGHT*vec3(1.,.55,.2)*.6*exp(-length(g2.xz-vec2(-9.,2.5))*.35);}
  c+=NIGHT*vec3(1.,.6,.25)*2.2*exp(-length(cross(rd,normalize(vec3(-9.,4.6,2.5)-p)))*60.);
  return c;
}
vec3 drum(vec2 q,float id,float row,float mem){
  float rr=length(q)/.215;
  float sp=1.2+h(vec2(id,row))*2.6;if(h(vec2(id,row+3.))<.25)sp=0.;
  float ang=mix(T*sp+h(vec2(id,row+7.))*6.28,T*3.1,SYNC);
  if(mem>.5)ang=mix(-T*.5,T*3.1,SYNC);
  if(abs(id+row*8.-KK.x)<.1)ang+=KK.y;   // the one you fed a coin
  vec2 rq=rot(ang)*(q/.215);
  vec3 c=vec3(.05,.055,.06)*(1.-.6*rr*rr);
  vec2 pg=rq*9.;float holes=smoothstep(.3,.22,length(fract(pg)-.5));c*=1.-.6*holes;
  c+=vec3(.15)*smoothstep(.06,0.,abs(fract(atan(rq.y,rq.x)/1.047)-.5)-.44)*(1.-rr);
  float pile=-.05+.22*sin(ang*1.)*step(.1,sp+mem+SYNC);
  float cl=smoothstep(.06,-.04,q.y/.215-pile+.35*fbm(rq*2.+id)-.2);
  float f=fbm(rq*3.2+id*7.+row*3.);
  vec3 c1=.5+.45*cos(6.28*(h(vec2(id,row+11.))+vec3(0,.33,.67)));
  vec3 c2=.5+.45*cos(6.28*(h(vec2(id,row+13.))+vec3(0,.33,.67)));
  vec3 cloth=mix(c1,c2,smoothstep(.35,.65,f))*(.35+.65*smoothstep(.2,.8,f));
  vec3 sweater=mix(vec3(.62,.12,.1),vec3(.85,.8,.68),step(.5,fract(rq.y*4.+.3*fbm(rq*3.))))*(.4+.6*f);
  cloth=mix(vec3(dot(cloth,vec3(.33))),cloth,.62)*.8;
  cloth=mix(cloth,sweater,max(mem,smoothstep(.55,.95,SYNC)));
  c=mix(c,cloth,cl*.95);
  if(row<.5){float wl=-.12+.03*sin(T*3.+q.x*30.+id);float wq=q.y/.215;
    c=mix(c,c*vec3(.55,.7,.8)+vec3(.02,.04,.06),step(wq,wl));
    float foam=smoothstep(.12,0.,abs(wq-wl))*smoothstep(.4,.7,vn(rq*14.+T));c=mix(c,vec3(.92,.95,.98),foam*.85);
    c=mix(c,vec3(.85,.9,.95),smoothstep(.5,.8,vn(q*60.+id))*smoothstep(.6,1.,rr)*.5);}
  if(mem>.5)c+=vec3(1.,.55,.2)*(.35+.25*HOV)*(1.-rr*rr);
  return c;
}
void mat(vec3 p,vec3 n,float m,vec3 rd,out vec3 alb,out vec3 emit,out float spec){
  alb=vec3(.6);emit=vec3(0);spec=0.;
  if(m==1.){vec2 g=floor(p.xz/.5);float ch=mod(g.x+g.y,2.);alb=mix(vec3(.74,.71,.62),vec3(.36,.52,.5),ch);
    alb*=.88+.12*h(floor(p.xz*90.))+.06*vn(p.xz*3.);vec2 f=abs(fract(p.xz/.5)-.5);alb*=1.-.3*smoothstep(.485,.5,max(f.x,f.y));spec=.35;
    float sb=length(vec2(p.x+3.45,(p.z-2.45)*.85))-.2;
    sb=min(sb,length(vec2(p.x+3.44,p.z-2.12))-.08);
    vec2 a=vec2(-3.35,2.5),b=vec2(-2.72,2.55);vec2 pa=p.xz-a,ba=b-a;sb=min(sb,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.075);
    a=vec2(-3.35,2.72);b=vec2(-2.75,2.8);pa=p.xz-a;ba=b-a;sb=min(sb,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.075);
    alb*=1.-mix(.08,.62,NIGHT)*smoothstep(.08,-.08,sb);}
  else if(m==2.){vec2 g=abs(fract(p.xz/.6)-.5);alb=vec3(.82,.8,.76)*(1.-.35*step(.47,max(g.x,g.y)))*(.9+.1*h(floor(p.xz*50.)));
    vec2 pz=vec2(abs(p.x)-1.6,p.z);float k=step(p.x,0.);
    for(int i=0;i<2;i++){float zc=i==0?1.4:3.9;if(abs(pz.x)<.5&&abs(pz.y-zc)<.28){float fl=(i==1&&p.x>0.)?FL:1.;emit=vec3(.92,1.,.93)*mix(1.6,2.6,NIGHT)*fl*(.9+.1*step(.5,fract(p.x*7.)));}}}
  else if(m==3.){alb=vec3(.84,.8,.7)*(.92+.08*vn(p.yz*9.));if(p.y<.5)alb=vec3(.3,.48,.46);
    float w=winM(p.yz),d=doorM(p.yz);
    if(w+d>.01){emit=outside(p,rd)*(w+d*(1.+HD*.7));   // the door's glass leans brighter when you come to italb*=1.-(w+d);spec=.0;
      // at night the glass is a mirror: the room, the lights, and someone on the bench who is not on the bench
      vec2 q=vec2(p.z-3.45,p.y);float fig=length(q-vec2(0.,1.36))-.105;
      fig=min(fig,bx(vec3(q-vec2(0.,.98),0.),vec3(.15,.26,1.))-.05);
      fig=min(fig,bx(vec3(q-vec2(.26,.62),0.),vec3(.3,.07,1.))-.04);
      fig=min(fig,length(q-vec2(0.,1.2))-.06);
      vec3 rf=vec3(.035,.04,.04)+vec3(.9,1.,.95)*.5*smoothstep(.3,0.,abs(p.y-2.35))*step(.5,fract(p.z*.4+.2));
      rf=mix(rf,vec3(.26,.24,.22)*(.8+.2*vn(q*20.)),smoothstep(.05,-.04,fig)*.7*(.75+.25*sin(T*.7)));
      emit+=rf*NIGHT*w;}
    if(abs(p.z-4.78)<.4&&p.y<2.35&&w+d<.5){alb=vec3(.55,.57,.6);spec=.4;}
    if(abs(p.z-4.55)<.03&&abs(p.y-1.05)<.035)alb=vec3(.85);}
  else if(m==4.){alb=vec3(.86,.83,.72)*(.92+.08*vn(p.xy*7.+p.z));if(p.y<.5&&p.z<5.9)alb=vec3(.3,.48,.46);
    if(p.z>6.&&abs(p.y-2.45)<.19&&p.x<1.5&&p.x>-2.9){alb=vec3(.62,.1,.08);}
    if(p.z>6.&&p.x>1.75&&p.x<3.05&&abs(p.y-2.42)<.36){alb=vec3(.55,.38,.22)*(.8+.3*vn(p.xy*40.));
      vec2 c=vec2((p.x-1.75)/1.3,(p.y-2.06)/.72);for(int i=0;i<6;i++){float fi=float(i);vec2 o=vec2(.1+.16*fi+.04*h(vec2(fi,1.)),.2+.5*h(vec2(fi,2.))+HB*.014*sin(T*9.+fi*2.3));vec2 d=abs(c-o)-vec2(.065,.16+.06*h(vec2(fi,4.)));
        if(max(d.x,d.y)<0.){alb=mix(vec3(.95,.93,.85),.5+.45*cos(6.28*(h(vec2(fi,5.))+vec3(0,.33,.67))),step(.6,h(vec2(fi,6.))))*(.9+.1*vn(p.xy*90.));if(c.y-o.y<-.1&&fract((c.x-o.x)*40.)<.2)alb*=.7;alb*=1.+HB*.3;}}}}
  else if(m==5.){alb=vec3(.88,.88,.85);spec=.5;
    float id=colid(p.x),row=step(.99,p.y);float lx=p.x-(-2.73+id*.78),ly=p.y-(row>.5?1.46:.5);
    if(n.z<-.5){
      alb*=1.-.6*smoothstep(.375,.39,abs(lx));alb*=1.-.6*smoothstep(.015,0.,abs(p.y-.995));
      float cp=row>.5?1.8:.86;if(abs(p.y-cp-.06)<.065){alb=vec3(.18,.19,.2);spec=.2;
        if(abs(lx-.2)<.06&&abs(p.y-cp-.06)<.025){float dg=step(.5,h(vec2(floor(lx*80.),floor(T*.5+id))));emit=vec3(1.,.15,.05)*(1.2*dg+.15);}
        if(abs(lx+.22)<.05&&abs(p.y-cp-.06)<.035)alb=vec3(.6,.62,.64);}
      float rr=length(vec2(lx,ly));float mem=step(abs(id-5.),.1)*row;
      if(rr<.222){alb=vec3(0);spec=0.;emit=drum(vec2(lx,ly),id,row,mem)*mix(1.,.7,NIGHT);
        float hl=smoothstep(.03,0.,abs(length(vec2(lx+.06,ly-.07))-.14))*smoothstep(-.1,.1,ly-lx);emit+=vec3(.9,.95,1.)*hl*.35;
        emit+=outside(p,reflect(rd,vec3(0,0,-1)))*.04*(1.-NIGHT);}}}
  else if(m==6.){alb=vec3(.25);spec=1.;}
  else if(m==7.){alb=vec3(.82,.8,.74);spec=.3;if(p.y>.87&&abs(p.x-1.35)<.42&&abs(p.z-2.85)<.25){float f=fbm(p.xz*9.);alb=mix(vec3(.85,.82,.78),vec3(.42,.5,.62),smoothstep(.5,.6,f))*(.7+.3*fbm(p.xz*25.));}}
  else if(m==8.){alb=vec3(.55,.56,.58);spec=.6;}
  else if(m==9.){alb=vec3(.25,.45,.72);if(p.y>1.12){float f=fbm(p.xz*7.+3.);alb=mix(vec3(.9,.88,.84),vec3(.62,.36,.38),smoothstep(.45,.55,f))*(.55+.45*fbm(p.xz*20.));}else{vec2 w=fract(vec2(p.x+p.z,p.y)*24.);alb*=1.-.5*step(.6,w.x)*step(.4,w.y);}}
  else if(m==10.){alb=vec3(.74,.35,.18)*(.85+.15*vn(p.xz*20.));spec=.3;if(NIGHT>.5&&abs(p.z-2.4)<.28)alb*=.85;}
}
vec3 light(vec3 p,vec3 n,vec3 rd,vec3 alb,float spec){
  vec3 L=vec3(0);
  float sl=sunlit(p)*(1.-NIGHT);
  if(sl>.001)L+=vec3(1.,.9,.72)*7.5*max(dot(n,SL),0.)*sl*sshadow(p+n*.02,SL,9.);
  float wf=(1.-.9*NIGHT)*exp(-(p.x+4.)*.22);
  L+=vec3(.75,.85,1.)*(.25+.55*max(-n.x,0.)+.2*max(n.y,0.))*wf*.9;
  float fi=mix(.7,1.55,NIGHT);
  for(int k=0;k<4;k++){float fk=float(k);vec3 lp=vec3(fk<2.?-1.6:1.6,3.,mod(fk,2.)<.5?1.4:3.9);vec3 l=lp-p;float dl=length(l);l/=dl;
    float fl=k==3?FL:1.;
    float sh=sshadow(p+n*.02,l,dl-.2);
    L+=vec3(.93,1.,.95)*fi*fl*2.3*max(dot(n,l),0.)*sh/(1.+dl*dl*.3);
    vec3 hv=normalize(l-rd);L+=vec3(1.)*spec*fi*fl*pow(max(dot(n,hv),0.),60.)*.8*sh;}
  if(sl>.001){vec3 hv=normalize(SL-rd);L+=vec3(1.,.92,.8)*spec*pow(max(dot(n,hv),0.),80.)*sl*4.;}
  L+=vec3(.9,.75,.6)*(.14+.1*max(-n.y,0.))*(1.-NIGHT)+vec3(.04,.05,.05);
  return alb*L;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')})+vec3(sin(T*.23)*.02,sin(T*.41)*.01,0.),ta=vec3(${TA.join(',')});
  vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.01;vec2 hm;for(int i=0;i<120;i++){hm=map(ro+rd*t);if(hm.x<.0008*t)break;t+=hm.x*.95;if(t>25.)break;}
  vec3 p=ro+rd*t,n=nor(p),alb,emit;float spec;mat(p,n,hm.y,rd,alb,emit,spec);
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.07;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.16,0.,1.);
  vec3 col=light(p,n,rd,alb,spec)*ao+emit;
  if(hm.y==1.){
    vec3 r=reflect(rd,n);float t2=.05;vec2 h2;for(int i=0;i<44;i++){h2=map(p+r*t2);if(h2.x<.002*t2)break;t2+=h2.x;if(t2>14.)break;}
    vec3 p2=p+r*t2,n2=nor(p2),a2,e2;float s2;mat(p2,n2,h2.y,r,a2,e2,s2);
    vec3 rc=a2*(vec3(.6)*mix(.7,1.4,NIGHT)+sunlit(p2)*(1.-NIGHT)*2.)+e2;
    col+=rc*.14*(1.-.5*vn(p.xz*4.));
  }
  float vol=0.;float tm=min(t,14.);
  for(int i=0;i<26;i++){float sx=(float(i)+h(mod(gl_FragCoord.xy,251.)+floor(fract(T)*61.)))/26.*tm;vec3 sp=ro+rd*sx;vol+=sunlit(sp)*(.55+.9*vn(sp.yz*2.+sp.x+T*.05));}
  vol/=26.;col+=vec3(1.,.88,.68)*vol*tm*.1*(1.-NIGHT)*(.6+1.2*pow(max(dot(rd,SL),0.),3.));
  vec3 dp=ro+rd*min(t,5.);float mote=step(.985,h(floor(dp.yz*60.+vec2(T*.3,0.))))*sunlit(dp)*(1.-NIGHT);col+=vec3(1.,.9,.7)*mote*.5;
  col=mix(col,vec3(.02,.025,.03)*NIGHT+vec3(.5,.48,.45)*(1.-NIGHT)*.1,1.-exp(-t*.02));
  col*=mix(vec3(1.03,1.,.94),vec3(.9,1.02,.96),NIGHT);
  col=col/(1.+col*.28);col=pow(col,vec3(.88));
  col+=(h(mod(gl_FragCoord.xy,251.)+floor(fract(T*1.3)*61.))-.5)*.035;
  col*=1.-.42*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('laundromat', {
    title: 'the laundromat', color: '#d8e2dc', wet: .45,
    enter() {
      s = null;
      const hr = new Date().getHours() + new Date().getMinutes() / 60;
      const st = { t: 0, night: hr < 6 || hr > 20 ? 1 : hr < 7 ? 7 - hr : hr > 19 ? hr - 19 : 0, fl: 1, flT: 0, hov: 0, card: false, gone: false, sync: 0, full: 0 };
      H.dbg = st;
      const g = H.shader(FRAG, { scale: .7 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.4 ? 1.15 * a / 1.4 : 1.15 };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f, f] };
      const sign = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%);font:600 12px Futura,"Century Gothic","Avenir Next",sans-serif;letter-spacing:.42em;color:rgba(255,236,214,.86);white-space:nowrap;pointer-events:none;text-shadow:0 0 1px rgba(0,0,0,.4)');
      sign.textContent = 'WASH \u00b7 DRY \u00b7 FOLD';
      const card = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-100%);padding:9px 14px;background:rgba(246,240,228,.95);color:#2a2018;font:italic 15px Georgia;box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;transition:opacity .8s;white-space:nowrap;cursor:pointer;pointer-events:none');
      const ph = H.phrase();
      card.textContent = ph && Math.random() < .4 ? `in the pocket, a note: \u201c${ph.length > 40 ? ph.slice(0, 40) + '\u2026' : ph}\u201d` : H.pick(['a sweater you outgrew. it is still warm.', 'your coat from that winter. it smells like the car.', 'the blanket from the couch. still warm.']);
      card.onclick = e => { e.stopPropagation(); go(H.fresh(['attic', 'kitchen', 'letters'])) };
      const inRect = (px, py, a, b, pad = 6) => { const [x0, y0] = proj(a), [x1, y1] = proj(b); return px > Math.min(x0, x1) - pad && px < Math.max(x0, x1) + pad && py > Math.min(y0, y1) - pad && py < Math.max(y0, y1) + pad };
      const DRYER = [1.17, 1.46, 5.3];
      const cap = H.el('div', 'inset:auto 0 7vh 0;text-align:center;font:italic 15px/1.5 Georgia;color:#f4ece0;opacity:0;transition:opacity 1.5s;pointer-events:none;text-shadow:0 0 6px #000,0 0 14px #000;padding:0 10vw');
      const say = t => { cap.textContent = t; cap.style.opacity = .9; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 4500) };
      // every other machine: put a coin in and it lurches round, and you see whose wash it is
      const mach = (px, py) => { for (let i = 0; i < 16; i++) { if (i === 13) continue; const [x, y, f] = proj([-2.73 + (i % 8) * .78, i > 7 ? 1.46 : .5, 5.3]); if (Math.hypot(px - x, py - y) < .23 * f) return i } return -1 };
      const WASH = ['a wedding dress, inside out', 'a child\u2019s raincoat with a name on the tag', 'hospital sheets', 'one sock, over and over', 'a uniform with the name cut off', 'your socks. you would know them anywhere', 'nothing. it is just turning', 'a coat that is still wearing someone', 'the curtains from a house that was sold', 'a little water. a little hair.'];
      st.kk = [-9, 0, 0];
      const thing = H.motif.thing('laundromat'), pin = thing && stage.appendChild(H.motif.sprite(thing));
      H.on(stage, 'pointerdown', e => {
        const px = e.clientX, py = e.clientY;
        if (e.target === card) return;
        const [dx, dy, df] = proj(DRYER); if (Math.hypot(px - dx, py - dy) < .3 * df) {
          if (H.arm('dryer')) { st.pick = 'dryer'; H.thud(140, .4, .3); return H.after(700, () => go(H.fresh(['attic', 'kitchen', 'letters']))) }   // reach in
          st.card = true; card.style.opacity = 1; card.style.pointerEvents = 'auto'; H.thud(140, .4, .3); H.blip(330, 2.5, .02); H.lose('found', 'clothes you remember, warm in a dryer', 'laundromat'); return }   // the door swings open: the warmth breathes out
        const mi = mach(px, py); if (mi >= 0 && !st.pick) { H.disarm(); st.open = null; if (st.kk[0] !== mi) st.kk = [mi, 0, 0]; st.kk[2] += 16; H.blip(3136, .25, .02, 'triangle'); H.blip(2637, .4, .015, 'triangle', H.bus, .12); H.thud(70, .8, .25); return say(mi === 10 ? ((H.mem.seen.laundromat || 0) > 1 ? 'the same clothes as last time. still warm. nobody has come for them.' : 'someone else\u2019s. dry, and still warm. nobody has come for them.') : H.pick(WASH)) }
        const t = what(px, py); if (st.pick) return; if (!t) { st.open = null; H.disarm(); return }
        if (!H.arm(t)) {   // first touch: it answers. the second goes through
          st.open = t; const me = st.openN = (st.openN || 0) + 1; H.after(9000, () => { if (st.openN === me) st.open = null });
          if (t === 'board') { H.thud(2400, .12, .08); say(thing && !st.told ? (st.told = 1, `FOUND: ${H.motif.OBJ[thing]}. pinned here until someone comes for it.`) : H.pick(['LOST: grey cat. answers to nothing.', 'ROOM FOR RENT. NO QUESTIONS.', 'has anyone seen my mother. she was here on tuesday.', 'FOUND: one glove. still warm.', 'piano lessons \u2014 ask for no one', 'if this is your sweater, it misses you'])) }
          else { H.blip(2093, 1.6, .025); H.blip(2637, 1.2, .012, 'sine', H.bus, .08); say(st.night > .5 ? 'the bell over the door. outside it is very dark, and warm.' : 'the bell over the door. outside the street is white with noon.') }
          return;
        }
        st.pick = t; H.after(700, () => go(t === 'board' ? 'lost' : st.night > .5 ? H.fresh(['drive', 'orbit']) : H.fresh(['garden', 'sea'])));
        if (t === 'board') H.thud(2400, .12, .08); else { H.thud(300, .3, .15); H.blip(2093, 1.6, .02) }   // a pin; the bell over the door
      });
      // what the hand is near: the remembered dryer, the board of notes, the front door
      const what = (px, py) => { const [dx, dy, df] = proj(DRYER); return Math.hypot(px - dx, py - dy) < .3 * df ? 'dryer' : inRect(px, py, [1.75, 2.78, 6.06], [3.05, 2.06, 6.06]) ? 'board' : inRect(px, py, [-4, 2.3, 4.45], [-4, 0, 5.11]) ? 'door' : null };
      let near = null; st.hb = 0; st.hd = 0; H.track(() => { stage.style.cursor = '' });
      H.loop(dt => {
        st.t += dt * (P.down ? 5 : 1);
        st.sync = H.clamp((st.t - 20) / 90, 0, 1); st.sync = st.sync * st.sync * (3 - 2 * st.sync);
        if (st.sync > .5 && !st.half) { st.half = true; H.whisper('they are all turning together now', 4000) }
        if (st.sync >= 1) { st.full += dt; if (st.full > 4) { H.lose('one', 'every machine turning as one', 'laundromat'); go(H.fresh(['machine', 'spectrum', 'fever'])) } }
        if (st.night > .3) { if (st.flT > 0) { st.flT -= dt; st.fl = Math.random() < .5 ? .1 : .7 } else { st.fl = Math.min(1, st.fl + dt * 6); if (Math.random() < dt * .35) st.flT = .04 + Math.random() * .4 } } else st.fl = 1;
        const [dx, dy, df] = proj(DRYER), hm = H.touch && !P.down ? -1 : mach(P.x, P.y), w = st.pick || (H.touch && !P.down ? null : what(P.x, P.y) || (hm >= 0 ? 'm' + hm : null));
        if (w !== near) { near = w; stage.style.cursor = w ? 'pointer' : ''; if (w) H.blip(w === 'dryer' ? 660 : w === 'board' ? 1760 : w === 'door' ? 1320 : 330 + hm * 40, 1.2, .012) }
        const ease = (v, on, k = 1) => v + ((on ? k : 0) - v) * Math.min(1, dt * 5);
        st.hov = ease(st.hov, w === 'dryer' || st.card, w === 'dryer' ? 1.6 : 1); st.hb = ease(st.hb, w === 'board' || st.open === 'board', st.pick || st.open === 'board' ? 3 : 1); st.hd = ease(st.hd, w === 'door' || st.open === 'door', st.pick ? 4 : st.open === 'door' ? 2.5 : 1);
        st.kk[1] += st.kk[2] * dt; st.kk[2] *= Math.pow(.35, dt);
        if (pin) { const [bx, by, bf] = proj([1.95, 2.6, 6.05]); pin.style.left = bx + 'px'; pin.style.top = by + 'px'; pin.style.width = pin.style.height = (.3 * bf) + 'px'; pin.style.filter = `brightness(${(.92 - .5 * st.night) * (.6 + .4 * st.fl)}) saturate(.85)` }
        if (st.card) { card.style.left = dx + 'px'; card.style.top = (dy - .3 * df) + 'px' }
        const [sx, sy, sf] = proj([-.7, 2.45, 6.06]); sign.style.left = sx + 'px'; sign.style.top = sy + 'px'; sign.style.fontSize = (.17 * sf) + 'px'; { const [ax, ay] = proj([-1.7, 2.45, 6.06]), [bx, by] = proj([.3, 2.45, 6.06]); sign.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(by - ay, bx - ax)}rad)` }   // the lettering lies along the wall, not along the screen
        g?.draw({ FOC: foc(), SYNC: st.sync, NIGHT: st.night, FL: st.fl, HOV: st.hov, HB: st.hb, HD: st.hd, KK: [st.kk[0], st.kk[1]] });
        if (s) {
          s.hum.gain.setTargetAtTime(.012 + .02 * st.fl * st.night, H.ac.currentTime, .02);
          // drums: each tumbles to its own beat until the beats agree
          for (const d of s.drums) { const a = (1 - st.sync) * (st.t * d.sp + d.ph) + st.sync * st.t * 3.1, k = Math.floor(a / Math.PI); if (k !== d.k) { d.k = k; H.thud(55 + d.f * 30, .35, .05 + .1 * st.sync) } }
        }
      });
    },
    sound(ac, bus) {
      const hum = H.gain(.02, bus); H.osc('sawtooth', 120, H.filter('bandpass', 240, 8, hum));
      H.osc('sine', 49, H.gain(.02, bus)); H.osc('sine', 51.3, H.gain(.015, bus));
      H.noise(H.filter('bandpass', 700, .5, H.gain(.012, bus)));
      H.clip('laundromat_room', .3, true);
      s = { hum, drums: [...Array(8)].map(() => ({ sp: 1.2 + Math.random() * 2.6, ph: Math.random() * 6, f: Math.random(), k: 0 })) };
    }
  });
}
