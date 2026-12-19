// The payphone: the shoulder of a highway at night, a phone under a sodium light, ringing for whoever stops.
// Come close and it rings louder. Pick it up: someone is on the line, and they know a little too much about you.
// Dial the letters of a place to go there. The coin return is never empty. Walk on down the shoulder, or out into the field.
{
  let s = null;
  const PH = [.55, 0, 3], LP = [.55, 6.22, 7.5];
  const FRAG = `
uniform vec3 RO,TA,CARP;uniform float FOC,CL,OFF,RING,HV,KEY,KFL,FLK,CARD,CARI,FLT,CRT,SIGN,HLD;
const vec3 PH=vec3(${PH.map(v => v.toFixed(2)).join(',')}),LP=vec3(${LP.map(v => v.toFixed(2)).join(',')}),FLP=vec3(26.,.9,72.);
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float b2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float el(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
float sg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float gh(vec2 xz){float x=xz.x;return x<2.4?0.:-.28*smoothstep(2.4,3.,x)*(1.-smoothstep(3.4,4.4,x))+.08*smoothstep(3.5,6.,x)*(fbm(xz*.5)-.3);}
// the phone, in its own coordinates (open side toward you)
vec2 phone(vec3 c){
  vec2 r=vec2(bx(c-vec3(0.,.5,.04),vec3(.045,.5,.045)),8.);
  r=U(r,vec2(max(bx(c-vec3(0.,1.37,0.),vec3(.26,.37,.17))-.01,-bx(c-vec3(0.,1.37,-.09),vec3(.235,.345,.2))),9.));
  r=U(r,vec2(bx(c-vec3(0.,1.86,0.),vec3(.27,.1,.15))-.012,10.));
  r=U(r,vec2(bx(c-vec3(.05,1.36,.08),vec3(.135,.25,.07))-.008,11.));
  vec2 kc=c.xy-vec2(.08,1.345),id=clamp(floor(kc/.042+.5),vec2(-1.,-3.),vec2(1.,0.)),lc=kc-id*.042;
  r=U(r,vec2(bx(vec3(lc,c.z-.008),vec3(.014,.012,.01))-.004,12.));
  r=U(r,vec2(bx(c-vec3(.08,1.165,.006),vec3(.034,.024,.012))-.004,13.));
  r=U(r,vec2(bx(c-vec3(-.16,1.43+.012*OFF,.05),vec3(.022,.008,.05))-.004,13.));
  vec3 cb=vec3(-.1,1.18,.02);
  if(OFF<.5){vec3 h=c-vec3(.0025*sin(T*140.)*RING,0.,0.);
    r=U(r,vec2(min(sg(h,vec3(-.16,1.22,.0),vec3(-.16,1.5,.0))-.022,min(el(h-vec3(-.16,1.51,-.012),vec3(.04,.05,.032)),el(h-vec3(-.16,1.2,-.012),vec3(.038,.045,.03)))),14.));
    r=U(r,vec2(min(sg(c,cb,vec3(-.13,1.,-.01)),sg(c,vec3(-.13,1.,-.01),vec3(-.16,1.17,-.01)))-.01,15.));
  } else r=U(r,vec2(min(sg(c,cb,vec3(-.07,.93,-.25)),sg(c,vec3(-.07,.93,-.25),vec3(.02,1.12,-.75)))-.01,15.));
  return r;
}
float NOG=0.;
vec2 map(vec3 p){
  vec2 r=vec2(NOG>0.?1e3:p.y-gh(p.xz),1.);
  float gz=mod(p.z,2.)-1.;
  if(p.x<-1.4&&p.x>-2.){r=U(r,vec2(bx(vec3(p.x+1.72,p.y-.36,gz),vec3(.05,.36,.05)),3.));
    r=U(r,vec2(bx(vec3(p.x+1.79+.012*sin(p.y*42.),p.y-.6,0.),vec3(.025,.13,1e3))*.8,4.));}
  // the streetlight, and the ones after it, all the way down
  float zz=p.z>30.?mod(p.z-7.5+19.,38.)-19.:p.z-7.5;vec3 q=vec3(p.x-1.75,p.y,zz);
  r=U(r,vec2(max(length(q.xz)-(.1-.008*p.y),p.y-6.5),5.));
  r=U(r,vec2(sg(p,vec3(1.75,6.4,p.z-zz),vec3(.75,6.54,p.z-zz))-.045,5.));
  r=U(r,vec2(el(vec3(p.x-.55,p.y-6.48,zz),vec3(.42,.1,.2)),6.));
  r=U(r,vec2(el(vec3(p.x-.55,p.y-6.39,zz),vec3(.32,.05,.15)),7.));
  // telephone poles out in the field
  vec3 tq=vec3(p.x-7.5,p.y,mod(p.z+9.,30.)-15.);if(p.z>-6.){r=U(r,vec2(max(length(tq.xz)-.13,p.y-9.),16.));r=U(r,vec2(bx(tq-vec3(0.,8.4,0.),vec3(1.1,.06,.07)),16.));}
  vec3 c=p-PH;if(length(c-vec3(0.,1.1,0.))<1.3)r=U(r,phone(c));
  return r;
}
vec3 nor(vec3 p,float e){vec2 k=vec2(e,0);return normalize(vec3(map(p+k.xyy).x-map(p-k.xyy).x,map(p+k.yxy).x-map(p-k.yxy).x,map(p+k.yyx).x-map(p-k.yyx).x));}
float shad(vec3 p,vec3 l,float tm){NOG=1.;float s=1.,t=.03;for(int i=0;i<28;i++){float h=map(p+l*t).x;s=min(s,8.*h/t);t+=clamp(h,.03,.8);if(t>tm||s<.01)break;}NOG=0.;return clamp(s,0.,1.);}
vec3 sky(vec3 d){
  float e=d.y,az=atan(d.x,d.z);
  vec3 c=mix(vec3(.1,.055,.03),vec3(.008,.011,.024),smoothstep(-.02,.25,e));
  float cl=fbm(vec2(az*3.,e*9.)+vec2(T*.004,0.));c+=vec3(.12,.06,.03)*pow(cl,2.2)*smoothstep(.5,0.,e)*1.4;
  c+=vec3(.6,.65,.8)*step(.998,h2(floor(d.xy/max(d.z,.1)*300.)))*smoothstep(.05,.3,e)*(1.-cl)*.5;
  float tl=.012+.018*fbm(vec2(az*28.,1.))*smoothstep(-.4,.4,d.x)+.006*n2(vec2(az*180.,2.));
  c=mix(c,vec3(.006,.006,.01),smoothstep(.0015,-.0015,e-tl));
  return c;}
// a car's lights
vec3 carL(vec3 p,vec3 n,float sh){
  if(CARI<.001)return vec3(0.);vec3 l=CARP-p;float d=length(l);l/=d;
  vec3 dir=normalize(vec3(0.,-.07,CARD<0.?-1.:1.));float cone=pow(max(dot(-l,dir),0.),CARD<0.?5.:40.);
  return (CARD<0.?vec3(1.,.93,.8)*90.:vec3(1.,.9,.75)*20.)*CARI*cone*max(dot(n,l),0.)/(d*d+2.)*sh;}
vec3 sodium(vec3 p,vec3 L,float k){vec3 l=L-p;float d=length(l);l/=d;return vec3(1.,.5,.15)*k*pow(max(l.y,0.),1.5)/(d*d+1.)*4.;}
// a reflection of a point light in wet asphalt: tall, broken, the way they really are
float streak(vec3 R,vec3 p,vec3 L,float rough){vec3 l=normalize(L-p);vec2 a=normalize(R.xz),b=normalize(l.xz);float hd=length(a-b),vd=R.y-l.y;
  return exp(-hd*hd*(900./rough)-vd*vd*(40./rough));}
float IDX;
vec3 shade(vec3 p,vec3 rd,float t,vec2 hm,bool prim){
  float m=hm.y;vec3 n=nor(p,m>7.?.0008:.004);
  vec3 alb=vec3(.3),em=vec3(0.);float gl=0.,mt=0.;
  vec3 c=p-PH;
  if(m==1.){
    float x=p.x;
    if(x<-9.6){float g=fbm(p.xz*3.);alb=mix(vec3(.03,.035,.018),vec3(.07,.065,.04),g);gl=.08;}
    else if(x<-1.95){alb=vec3(.032,.032,.036)*(.7+.6*n2(p.xz*30.))*(.85+.3*fbm(p.xz*.5));gl=.55;
      float ln=smoothstep(.01,.0,abs(x+2.18)-.06)+smoothstep(.01,.0,abs(x+5.82)-.06)*step(mod(p.z,12.),4.5);
      vec3 lc=abs(x+5.82)<.2?vec3(.75,.55,.12):vec3(.8);alb=mix(alb,lc*(.55+.45*n2(p.xz*40.)),ln*.9);
      if(abs(x+5.82)<.2)alb=mix(alb,vec3(.8,.6,.1),smoothstep(.01,.0,abs(x+5.98)-.05));}
    else if(x<2.4){alb=vec3(.055,.052,.05)*(.6+.8*n2(p.xz*24.))*(.8+.4*fbm(p.xz*.8));gl=.35;
      float ck=abs(n2(p.xz*1.3+vec2(n2(p.xz*4.)*.6))-.5);alb*=.6+.4*smoothstep(.0,.03,ck);
      alb=mix(alb,vec3(.09,.08,.07)*(.5+n2(p.xz*60.)),smoothstep(1.7,2.4,x));}
    else{float g=fbm(p.xz*3.);alb=mix(vec3(.03,.035,.018),vec3(.075,.07,.04),g)*(.6+.8*n2(p.xz*40.+p.zx*3.));gl=.08;}
    float pd=smoothstep(.56,.6,fbm(p.xz*.55+3.))*step(x,2.3)*step(-1.9,x);gl=mix(gl,.97,pd);alb*=1.-pd*.7;alb*=1.4;
  }
  else if(m==3.||m==4.){alb=vec3(.32,.33,.34)*(.75+.35*n2(p.zy*vec2(2.,30.)));mt=.6;if(m==4.)alb*=.85+.3*smoothstep(-.5,.5,sin(p.y*42.));}
  else if(m==5.){alb=vec3(.18,.18,.17)*(.8+.3*n2(p.xy*20.));}
  else if(m==6.){alb=vec3(.2,.2,.21);mt=.4;}
  else if(m==7.){em=vec3(1.,.62,.25)*12.*FLK;alb=vec3(0.);}
  else if(m==8.){alb=vec3(.06,.08,.07)*(.7+.5*n2(c.xy*60.));mt=.2;}
  else if(m==9.){alb=vec3(.42,.43,.45)*(.85+.25*n2(vec2(c.x*400.,c.y*6.)))*(1.-.25*smoothstep(.55,.75,n2(c.xy*14.)));mt=.85;}
  else if(m==10.){alb=vec3(.3);if(c.z<-.14){vec2 s=c.xy-vec2(0.,1.86);
      float ring=abs(length(s)-.055)-.009,bell=max(length(s*vec2(1.,1.3)-vec2(0.,.0))-.032,-s.y-.022);
      float txt=step(.42,h2(floor(vec2(s.x*90.,s.y*60.))))*step(.09,abs(s.x))*step(abs(s.x),.22)*step(abs(s.y),.028)*step(.25,fract(s.x*45.));
      vec3 face=vec3(.82,.88,1.)*1.6;face=mix(face,vec3(.05,.22,.75)*1.3,max(step(ring,0.),max(step(bell,0.),txt)));
      face=mix(face,vec3(.05,.2,.7),step(.08,abs(s.y)));em=face*SIGN*(1.+(HV==1.?.5+HLD:0.));alb=vec3(0.);}}
  else if(m==11.){alb=vec3(.05,.05,.055);mt=.7;
    vec2 s=c.xy;float cs=b2(s-vec2(.15,1.52),vec2(.004,.022));alb*=.2+.8*smoothstep(0.,.002,cs);
    float card=b2(s-vec2(.06,1.47),vec2(.075,.045));if(card<0.){alb=vec3(.72,.7,.62)*(.85+.15*n2(s*200.));alb*=1.-.5*step(.6,fract(s.y*180.))*step(abs(s.x-.06),.06)*step(.2,h2(floor(s*vec2(40.,180.))));mt=0.;}
    }
  else if(m==12.){vec2 kc=c.xy-vec2(.08,1.345),id=clamp(floor(kc/.042+.5),vec2(-1.,-3.),vec2(1.,0.));IDX=(id.x+1.)-id.y*3.;
    alb=vec3(.55,.56,.58);mt=.9;if(KEY==IDX)em=vec3(1.,.85,.6)*(.15+KFL*1.2);}
  else if(m==13.){alb=vec3(.5,.5,.52);mt=.9;if(c.z<-.002&&abs(c.y-1.158)<.012&&abs(c.x-.08)<.024){alb=vec3(.01);if(CRT>0.)em=vec3(1.,.85,.5)*pow(max(0.,1.-length((c.xy-vec2(.088,1.153))*vec2(1.,2.))*120.),2.)*(1.+sin(T*3.))*CRT*2.;}if(HV==3.)em+=vec3(.15,.12,.08);}
  else if(m==14.){alb=vec3(.02);mt=.5;}
  else if(m==15.){alb=vec3(.4,.41,.43)*(.6+.4*sin((c.y+c.z+c.x)*700.));mt=.9;}
  else if(m==16.){alb=vec3(.05,.04,.03);}
  // light
  vec3 lv=LP-p;float ld=length(lv);lv/=ld;
  float sh=prim&&m!=7.?shad(p+n*.01,lv,ld-.4):1.;
  vec3 L=sodium(p,LP,60.*FLK)*max(dot(n,lv),0.)*sh;
  for(int k=1;k<6;k++){vec3 fl=vec3(.55,6.22,7.5+38.*float(k));vec3 l2=normalize(fl-p);L+=sodium(p,fl,26.)*max(dot(n,l2),0.);}
  float csh=1.;if(prim&&CARI>.01){vec3 cl=CARP-p;float cd=length(cl);csh=shad(p+n*.01,cl/cd,cd-.5);}
  L+=carL(p,n,csh);
  vec3 sl=PH+vec3(0.,1.7,-.05)-p;float sd=length(sl);sl/=sd;   // the hood light, a tired fluorescent
  float hood=step(.0,PH.z+.18-p.z+.5)*smoothstep(-.2,.6,sl.y);L+=vec3(.85,.95,1.)*.35*SIGN/(sd*sd+.02)*max(dot(n,sl),0.)*hood;
  vec3 sg2=PH+vec3(0.,1.86,-.4)-p;float sgd=length(sg2);L+=vec3(.6,.7,1.)*.35*SIGN/(sgd*sgd+.1)*max(dot(n,sg2/sgd),0.);
  L+=vec3(.018,.02,.032)*(.6+.4*n.y)+vec3(.03,.017,.008)*max(-n.y,0.)*.4;
  float ao=0.;for(int j=1;j<4;j++){float s2=float(j)*.05;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.25,0.,1.);
  vec3 col=alb*L*ao*(1.-mt*.5)+em;
  // speculars: metals and plastic catch the lights; wet ground mirrors them
  vec3 R=reflect(rd,n);
  if(mt>0.)col+=alb*mt*(vec3(.55,.3,.1)*smoothstep(-.1,.9,R.y)*.5+vec3(.06,.07,.1)*smoothstep(.2,-.6,R.y))*(1.-.6*CL*0.);
  if(m!=1.){float sp=pow(max(dot(R,lv),0.),40.)*sh;col+=mix(vec3(.04),alb,mt)*(sodium(p,LP,60.*FLK)*sp*4.+vec3(.8,.9,1.)*pow(max(dot(R,sl),0.),30.)*SIGN*.4/(sd*sd+.05)+carL(p,R,csh)*.5);}
  else{
    vec3 nn=normalize(n+vec3(n2(p.xz*9.)-.5,0.,n2(p.zx*9.+4.)-.5)*(1.-gl)*.25);R=reflect(rd,nn);
    float fr=.03+.97*pow(1.-max(dot(-rd,nn),0.),5.),rough=mix(1.,.04,gl*gl);
    vec3 rc=sky(R)*.4;
    rc+=vec3(1.,.55,.18)*FLK*(streak(R,p,LP+vec3(0.,.1,0.),rough)*6.);
    for(int k=1;k<6;k++)rc+=vec3(1.,.55,.18)*streak(R,p,vec3(.55,6.35,7.5+38.*float(k)),rough)*4.;
    if(CARI>0.)rc+=(CARD<0.?vec3(1.,.93,.8):vec3(1.,.08,.04))*CARI*(streak(R,p,CARP+vec3(.75,0.,0.),rough)+streak(R,p,CARP-vec3(.75,0.,0.),rough))*(CARD<0.?8.:2.);
    rc+=vec3(.7,.8,1.)*SIGN*streak(R,p,PH+vec3(0.,1.86,-.15),rough)*2.;
    if(FLT>0.)rc+=vec3(1.,.7,.35)*FLT*streak(R,p,FLP,rough)*.8;
    col+=rc*fr*gl*1.4;
  }
  return col;
}
// light in wet air: the lamp's cone, the car's beams
vec3 airglow(vec3 ro,vec3 rd,float t,vec3 L,vec3 col,float k,float cone){vec3 oc=L-ro;float tc=dot(oc,rd);vec3 cp=ro+rd*clamp(tc,0.,t);float h=max(length(L-cp),.05);
  float a=(atan((t-tc)/h)-atan(-tc/h))/h;float cf=cone>0.?smoothstep(.0,.8,(L.y-cp.y)/max(length(L-cp),.01)):1.;return col*a*k*mix(1.,cf,cone);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ww=normalize(TA-RO),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu),ro=RO;
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.01;vec2 hm=vec2(1e3,0.);
  for(int i=0;i<150;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0004*t)break;t+=hm.x*.85;if(t>300.)break;}
  vec3 col;
  if(t>300.){col=sky(rd);t=300.;}
  else{vec3 p=ro+rd*t;col=shade(p,rd,t,hm,true);
    // a puddle is a mirror: march the reflection once
    if(hm.y==1.&&p.x<2.3&&p.x>-1.9&&CL<.5){float pd=smoothstep(.56,.6,fbm(p.xz*.55+3.));if(pd>.01){vec3 r2=reflect(rd,vec3(0.,1.,0.)),o2=p+vec3(0.,.01,0.);float t2=.02;vec2 h2m;
      for(int i=0;i<60;i++){h2m=map(o2+r2*t2);if(h2m.x<.002*t2)break;t2+=h2m.x;if(t2>60.)break;}
      if(t2<60.&&h2m.y!=1.){vec3 q=o2+r2*t2;vec3 rc=shade(q,r2,t2,h2m,false);col=mix(col,rc*.8,pd*.85);}}}
    col=mix(col,vec3(.03,.018,.012),1.-exp(-t*.006));
    // mist lying in the field
    col+=vec3(.05,.04,.035)*(HV==2.?2.2:1.)*smoothstep(2.,30.,p.x)*exp(-max(p.y,0.)*1.5)*(1.-exp(-t*.04))*(.6+.6*n2(p.xz*.08+T*.02));}
  vec3 lg=airglow(ro,rd,t,LP+vec3(0.,.05,0.),vec3(1.,.5,.15),.09*FLK,1.);col+=lg;
  for(int k=1;k<6;k++)col+=airglow(ro,rd,t,vec3(.55,6.3,7.5+38.*float(k)),vec3(1.,.5,.15),HV==5.?.12:.06,1.);
  col+=airglow(ro,rd,t,PH+vec3(0.,1.86,-.2),vec3(.55,.65,1.),.006*SIGN*(1.+(HV==1.?1.5+HLD*3.:0.)),0.);
  if(CARI>0.){vec3 a=CARP+vec3(.75,0.,0.),b=CARP-vec3(.75,0.,0.);vec3 cc=CARD<0.?vec3(1.,.93,.82):vec3(1.,.07,.03);float k=CARD<0.?.06:.015;
    col+=(airglow(ro,rd,t,a,cc,k,0.)+airglow(ro,rd,t,b,cc,k,0.))*CARI;
    for(int j=0;j<2;j++){vec3 hp=j==0?a:b;vec3 oc=hp-ro;float tc=dot(oc,rd);if(tc>0.&&tc<t+.5){vec3 dv=(oc-rd*tc)/tc;float d=length(dv),dy=dot(dv,vv),dx=dot(dv,uu);
      col+=cc*CARI*(exp(-d*d/(CARD<0.?.00002:.000004))*(CARD<0.?4.:1.5)+(CARD<0.?exp(-dy*dy/.000004)*exp(-abs(dx)*9.)*.35:0.));}}}
  if(FLT>0.){vec3 oc=FLP-ro;float tc=dot(oc,rd),d=length(oc-rd*tc)/tc;col+=vec3(1.,.72,.38)*exp(-d*d/.000004)*FLT*(.75+.25*sin(T*1.3))*(HV==4.?1.6:.9);}
  if(FLT>0.)col+=airglow(ro,rd,t,FLP,vec3(1.,.68,.32),.008*FLT*(.7+.3*sin(T*1.3))*(1.+(HV==4.?2.:0.)),0.);
  // the moths
  for(int i=0;i<22;i++){float fi=float(i);vec3 mp=LP+vec3(sin(T*(1.3+fi*.17)+fi)*.8+sin(T*3.1+fi*2.)*.15,-.3-1.6*fract(fi*.37)+sin(T*(1.7+fi*.1)+fi*4.)*.3,cos(T*(1.1+fi*.13)+fi*1.7)*.8);
    vec3 oc=mp-ro;float tc=dot(oc,rd);if(tc>0.&&tc<t){float d=length(oc-rd*tc)/tc;col+=vec3(1.,.8,.5)*exp(-d*d/.0000016)*.7*FLK;}}
  // a drizzle you only see in the light
  float dz=step(.985,h2(floor(vec2(uv.x*300.,uv.y*28.+T*30.+h2(vec2(floor(uv.x*300.),3.))*30.))));
  col+=vec3(1.,.6,.25)*dz*smoothstep(.15,.6,lg.r)*.12*(1.-CL);
  col*=1.25;col=col/(1.+col*.7);col=pow(col,vec3(.9,.92,.95));
  col=mix(col,col*vec3(.8,.9,1.15),smoothstep(.25,.0,dot(col,vec3(.33))));
  col+=(h2(gl_FragCoord.xy+fract(T*7.31)*vec2(131.,71.))-.5)*.04;
  col*=1.-.5*dot(uv,uv);
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  // what the voice says. recorded as payphone_<n>; the browser's own voice if the recording is missing
  const LINES = ['oh. you picked up.', 'i didn\u2019t think anyone still answered these.', 'i\u2019ve been calling this number every night. you\u2019re the first one who answered.',
    'i\u2019m on the other side of the field. can you see my light?', 'don\u2019t hang up yet. just\u2026 stay on the line a while.', 'it\u2019s raining here too. i can hear it on your end.',
    'are you warm enough? it\u2019s late to be standing by a road.', 'will you tell someone something for me? tell them it wasn\u2019t their fault.', 'tell them i kept the static. they\u2019ll know what it means.',
    'when the next car goes by, close your eyes. that\u2019s when i\u2019m closest.', 'you don\u2019t need a number. just spell the place you want to go.', '\u2026sorry. i just wanted to hear someone there.',
    'i have to go. someone else is waiting for this phone.', 'go home a different way tonight.'];
  const OPEN = [0, 1, 2, 11], MID = [3, 5, 6, 7, 8, 9, 13], SHUT = [12, 4];
  const T9 = { a: 2, b: 2, c: 2, d: 3, e: 3, f: 3, g: 4, h: 4, i: 4, j: 5, k: 5, l: 5, m: 6, n: 6, o: 6, p: 7, q: 7, r: 7, s: 7, t: 8, u: 8, v: 8, w: 9, x: 9, y: 9, z: 9 };
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'], LET = ['', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz', '', '+', ''];
  const DTMF = [[697, 1209], [697, 1336], [697, 1477], [770, 1209], [770, 1336], [770, 1477], [852, 1209], [852, 1336], [852, 1477], [941, 1209], [941, 1336], [941, 1477]];
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  H.place('payphone', {
    title: 'the payphone', color: '#ffb040', wet: .35, out: 1100,
    enter() {
      s = null;
      const M = H.mem;
      const g = H.shader(FRAG, { scale: .55 });
      const dial = {}; Object.keys(H.places).concat(['home']).forEach(p => { if (p && p !== 'nowhere') dial[[...p].map(c => T9[c] || '').join('')] ??= p === 'home' ? '' : p });
      const st = { gone: false, t: 0, cl: 0, off: 0, ring: 0, ringT: .8, rings: 0, call: null, dialed: '', dialT: 0, tone: null, key: -1, kfl: 0, flk: 1, sign: 1, car: null, carT: 4, fl: 0, crt: 1, coin: null, hv: 0, hld: 0, mine: 0 };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b) => a.map((v, i) => v + b[i]);
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
      let RO, TA, uu, vv, ww, F;
      const cam = () => {
        const a = innerWidth / innerHeight, k = st.cl * st.cl * (3 - 2 * st.cl), zf = Math.max(1, .62 / a);
        const far = [-.3 + Math.sin(st.t * .07) * .05, 1.55, -2.4], farT = [.05 + (P.nx - .5) * (H.touch ? 0 : .8), 1.95 - (P.ny - .5) * (H.touch ? 0 : .4), 6];
        RO = mix(far, add(PH, [.03, 1.33, -.85 * zf]), k); TA = mix(farT, add(PH, [.03, 1.3, 0]), k);
        F = (a < 1.1 ? Math.max(.62, a * .95) : 1.05) * (1 + k * .2);
        ww = norm(sub(TA, RO)); uu = norm(cross([0, 1, 0], ww)); vv = cross(ww, uu);
      };
      cam();
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = F / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f, z] };
      const ray = (px, py) => { const u = (px - innerWidth / 2) / innerHeight, v = -(py - innerHeight / 2) / innerHeight; return norm([0, 1, 2].map(i => u * uu[i] + v * vv[i] + F * ww[i])) };
      const inRect = (x, y, a, b) => x > Math.min(a[0], b[0]) && x < Math.max(a[0], b[0]) && y > Math.min(a[1], b[1]) && y < Math.max(a[1], b[1]);
      const keyAt = (k) => add(PH, [.08 + ((k % 3) - 1) * .042, 1.345 - Math.floor(k / 3) * .042, 0]);
      // what is under the finger
      const what = (x, y) => {
        if (st.cl > .5) {
          for (let k = 0; k < 12; k++) { const c = proj(keyAt(k)), r = .025 / c[2] * F * innerHeight; if (Math.hypot(x - c[0], y - c[1]) < r) return { k: 'key', i: k } }
          if (inRect(x, y, proj(add(PH, [.035, 1.135, 0])), proj(add(PH, [.125, 1.195, 0])))) return { k: 'coin' };
          if (inRect(x, y, proj(add(PH, [-.26, .98, -.17])), proj(add(PH, [.26, 1.76, -.17])))) return { k: 'face' };
          return { k: 'away' };
        }
        if (inRect(x, y, proj(add(PH, [-.45, .3, -.17])), proj(add(PH, [.45, 2.1, -.17])))) return { k: 'phone' };
        if (st.fl > .5) { const c = proj([26, .9, 72]); if (Math.hypot(x - c[0], y - c[1]) < 28) return { k: 'light' } }
        const r = ray(x, y); if (r[1] >= -.003) return null;
        const t = -RO[1] / r[1], q = add(RO, r.map(v => v * t));
        if (q[0] > 3) return { k: 'field' };
        if (q[2] > 26 && q[0] > -9) return { k: 'walk' };
        return null;
      };
      // the caption: what is said, what is dialled, what is found
      const cap = H.el('div', 'inset:auto 6vw 13vh 6vw;text-align:center;font:italic 16px/1.6 Georgia;color:rgba(255,214,160,.85);text-shadow:0 0 10px #000,0 0 3px #000;pointer-events:none;transition:opacity 1.2s;opacity:0');
      const hang = H.el('div', 'inset:auto 0 5vh 0;margin:auto;width:9em;text-align:center;font:12px Georgia;letter-spacing:.25em;color:rgba(255,220,180,0);transition:color 1s;cursor:pointer;padding:10px 0;pointer-events:none');
      hang.textContent = 'hang up';
      const labels = H.canvas2d(); labels.c.style.pointerEvents = 'none';
      let capT = 0; const say = (t, hold = 4) => { cap.textContent = t; cap.style.opacity = 1; capT = hold };
      const line = (i, after) => {   // a recorded line, or a silent one you read
        const txt = typeof i === 'number' ? LINES[i] : i;
        say(txt, 3 + txt.length * .06);
        if (typeof i === 'number') st.au = H.clip('payphone_' + i, .9, false); else H.blip(180, 1.6, .012, 'sine');   // a line with no recording is only read, under a breath on the wire: never the browser's robot voice
        if (i === 3) st.fl = Math.max(st.fl, .01);
        return 1.6 + txt.length * .072;
      };
      // who is calling, and what they know
      const known = () => {
        const out = [], a = H.away(), tr = (M.trail || []).map(x => x[0]).filter(n => n && n !== 'payphone' && n in H.NAMES).pop(), ph = H.phrase();
        out.push(!M.prev ? 'you\u2019ve never been here before. i\u2019d know.' : a < 3600e3 ? 'you were only gone a little while. i waited by the phone.' : `you were gone ${H.ago(M.prev).replace(' ago', '')}. i counted every one.`);
        if (tr) out.push(`you were in ${H.NAMES[tr]} before this. i can hear it on you.`);
        if (ph) out.push(`you wrote, \u201c${ph}\u201d. i keep it by the phone.`);
        if (M.visits > 2) out.push(`this is the ${ord(M.visits)} time you\u2019ve come back. i always know it\u2019s you.`);
        return out;
      };
      const script = () => {
        const n = M.calls = (M.calls || 0) + 1; H.save();
        if (n > 2 && Math.random() < .16) { st.mine = 1; return ['(the voice on the line is yours)', 'hello?', '\u2026hello? is someone there?', 'i can hear you breathing.'] }
        const hl = n > 1 && Math.random() < .15 && H.motif.her(60);   // rarely it is not a person at all: it is her voicemail, and you have been here before
        if (hl) { st.mine = 1; return ['(it is a recording.)', 'hi! you\u2019ve reached me. i can\u2019t get to the phone, things are so crazy right now. leave a message and i\u2019ll call you back. promise!', '(a tone. you have already left this one.)', `(\u201c${hl}\u201d)`] }
        st.mine = 0;
        const r = H.rng(H.hash('call' + n + (M.first || 0))), k = known(), mids = MID.slice().sort(() => r() - .5);
        const sc = [OPEN[(n - 1) % OPEN.length], H.pick(k, r), mids[0]];
        if (r() < .5) sc.push(mids[1]);
        if (!M.dialed) sc.push(10);
        sc.push(H.pick(SHUT, r));
        return sc;
      };
      const pickup = () => {
        st.off = 1; s?.pickup();
        if (st.ring > 0) { st.ring = 0; st.call = { lines: script(), i: 0, wait: 1.2 } }
        else { st.call = null; s?.dialTone(1) }
        hang.style.color = 'rgba(255,220,180,.55)'; hang.style.pointerEvents = 'auto';
      };
      const hangup = () => {
        if (!st.off) return; const had = st.call || st.mine;
        st.off = 0; st.call = null; st.dialed = ''; st.tone = null; s?.hangup(); s?.hold(0); window.speechSynthesis?.cancel(); st.au?.pause(); hang.style.color = 'rgba(255,220,180,0)'; hang.style.pointerEvents = 'none'; cap.style.opacity = 0;
        // sometimes it rings again before you have taken your hand away
        if (had && Math.random() < .35) { st.ringT = 1.2; st.again = 1 }
      };
      const connect = (to, label) => { st.tone = 'connect'; s?.dialTone(0); s?.ringback(); say(label, 5); H.after(3800, () => go(to)) };
      const press = k => {
        if (!st.off || st.tone === 'connect') return;
        st.key = k; st.kfl = 1; s?.dtmf(k); s?.dialTone(0); s?.hold(0);
        if (st.call) { st.call = null; window.speechSynthesis?.cancel(); st.au?.pause() }   // you interrupted them
        st.dialed += KEYS[k]; M.dialed = (M.dialed || 0) + 1; st.dialT = 0; say(st.dialed.split('').join(' '), 8);
        if (dial[st.dialed] != null && !Object.keys(dial).some(d => d !== st.dialed && d.startsWith(st.dialed))) st.dialT = 1.4;
      };
      const settle = () => {   // the number is finished: where does it ring?
        const d = st.dialed; if (!d) return;
        if (dial[d] != null) return connect(dial[d], `ringing ${H.NAMES[dial[d]] || 'home'}\u2026`);
        if (d === '0') { line('operator. where would you like to go?'); st.dialed = ''; H.after(6500, () => { if (st.off && !st.dialed && !st.call && st.tone !== 'connect') { say('(please hold.)', 4); s?.hold(1) } }); return }
        if (d === '411') return connect('index', 'information\u2026');
        if (d.length < 3) return;
        st.tone = 'connect'; s?.sit(); say('the number you have dialed is not in service.', 5);
        H.after(1400, () => H.say('the number you have dialed is not in service. please hang up, and try again.', .9, .95, .5));
        H.after(5200, () => go('nowhere/' + d));
      };
      const coin = () => {
        if (!st.crt) return say('the coin return is empty now. it will not be, next time.', 4);
        st.crt = 0; s?.coin();
        const l = (M.lost || []).filter(x => x.t && x.t.length < 90), it = l.length && Math.random() < .7 ? H.pick(l) : null;
        const found = it ? `in the coin return, folded small: \u201c${it.t}\u201d. you left it in ${H.NAMES[it.f] || 'somewhere'}.` : H.pick(['in the coin return: a dime from 1964, still warm, as if someone had just held it.', 'in the coin return: a ticket stub for a train that does not stop here.', 'in the coin return: a moth, folded like a note.', 'in the coin return: a small brass key, room 4, a hotel with only one corridor.', 'in the coin return: a baby tooth.']);
        say(found, 9); H.lose('found', found.replace(/^in the coin return[:,]\s*/, ''), 'payphone');
      };
      H.track(() => { stage.style.cursor = ''; window.speechSynthesis?.cancel() });
      hang.onclick = e => { e.stopPropagation(); hangup() };
      H.on(stage, 'pointerdown', e => {
        const w = what(e.clientX, e.clientY); st.down = w;
        if (!w) return;
        if (w.k === 'phone') { st.hld = 1; return pickup() }
        if (w.k === 'key') return press(w.i);
        if (w.k === 'coin') return coin();
        if (w.k === 'away') return hangup();
        if ((w.k === 'field' || w.k === 'walk' || w.k === 'light') && !H.arm(w.k)) {   // the first step away: gravel under you, and behind you the phone starts to ring
          st.hld = 1; H.thud(900, .25, .08); H.after(420, () => H.thud(760, .25, .07));
          if (!st.off && !(st.ring > 0)) { st.ring = .001; st.again = 1 }
          say(w.k === 'light' ? 'it blinked back at you.' : w.k === 'walk' ? 'the shoulder goes on a long way in the dark.' : 'the grass is wet to the knee. the phone is ringing.', 3.5);
          return;
        }
        if (w.k === 'field' || w.k === 'walk' || w.k === 'light') { st.leave = w.k; st.hld = 1; if (s) H.blip(w.k === 'walk' ? 330 : 247, 2, .03); H.after(1200, () => go(w.k === 'walk' ? H.fresh(['drive', 'platform', 'raincheck']) : w.k === 'light' ? H.fresh(['lighthouse', 'wheat']) : H.fresh(['wheat', 'starlings', 'aurora', 'nowhere/field']))) }
      });
      H.on(window, 'keydown', e => {
        if (!st.off) return; const k = KEYS.indexOf(e.key);
        if (k >= 0) press(k); else if (e.key === 'Escape' || e.key === 'Backspace') hangup();
      });
      H.loop((dt, now) => {
        const fast = P.down && (!st.down || st.down.k === 'face') ? 4 : 1; st.t += dt;
        // the phone, ringing for no one; it rings again a little while after it gives up
        if (!st.off) {
          if (st.ring > 0) { st.ring += dt * fast; if (st.ring > 6 * (st.again ? 3 : 5)) { st.ring = 0; st.again = 0; st.ringT = 18 + Math.random() * 25 } }
          else { st.ringT -= dt * fast; if (st.ringT <= 0) st.ring = .001 }
        }
        const ringing = st.ring > 0 && (st.ring % 6) < 2;
        // the call
        if (st.call) { const c = st.call; c.wait -= dt * fast; if (c.wait <= 0) { if (c.i < c.lines.length) { const l = c.lines[c.i++]; c.wait = typeof l === 'string' && l.startsWith('(') ? (say(l, 3), 2.5) : line(l) } else { st.call = null; st.mine = 0; s?.click(); H.after(900, () => { if (!st.off || st.dialed) return; if (Math.random() < .2) { say('(they did not hang up. they put you on hold.)', 5); s?.hold(1) } else s?.dialTone(1) }) } } }
        if (st.dialed && st.tone !== 'connect') { st.dialT += dt; if (st.dialT > 2.6) { settle(); if (st.tone !== 'connect') st.dialT = -99 } }
        st.cl = H.clamp(st.cl + (st.off ? dt * .9 : -dt * 1.2), 0, 1); cam();
        // a car, now and then, from far off: the wash of its lights, the hiss of it going by
        st.carT -= dt * fast;
        if (!st.car && st.carT <= 0) { const toward = Math.random() < .6; st.car = { x: toward ? -4.1 : -7.6, z: toward ? 420 : -30, d: toward ? -1 : 1, v: 24 + Math.random() * 12 } }
        if (st.car) { const c = st.car; c.z += c.d * c.v * dt * fast; if (c.z < -60 || c.z > 450) { st.car = null; st.carT = 5 + Math.random() * 14 } }
        const car = st.car, cari = car ? H.clamp((car.d < 0 ? (450 - car.z) : (car.z + 60)) / 40, 0, 1) * H.clamp((car.d < 0 ? car.z + 60 : 450 - car.z) / 30, 0, 1) : 0;
        // the lamp, buzzing; once in a while it nearly goes out
        st.flk = Math.random() < dt * .25 ? .2 + Math.random() * .4 : st.flk + (1 - st.flk) * Math.min(1, dt * 6);
        if (st.flk < .7 && s && Math.random() < .3) s.crackle();
        st.sign = .85 + .15 * Math.sin(now * 37) * Math.sin(now * 13) * (Math.random() < .02 ? 3 : 1);
        if (st.fl > 0) st.fl = Math.min(1, st.fl + dt * .3);
        st.kfl = Math.max(0, st.kfl - dt * 2.5);
        // what is under the pointer
        const w = what(P.x, P.y), hv = w ? { phone: 1, coin: 3, field: 2, walk: 5, light: 4 }[w.k] || 0 : 0;
        if (hv !== st.hv && hv && s) H.blip(hv === 1 ? 1760 : hv === 3 ? 2637 : 220, 1.2, .012);
        st.hv = hv; stage.style.cursor = w && w.k !== 'face' && w.k !== 'away' ? 'pointer' : '';
        if (st.cl > .5 && w?.k === 'key' && st.kfl < .3 && st.key !== w.i) st.key = w.i;
        st.hld = Math.max(0, st.hld - dt);
        const pp = proj(add(PH, [0, 1.35, 0])), prox = H.clamp(1 - Math.hypot(P.x - pp[0], P.y - pp[1]) / (innerHeight * .6), 0, 1);
        if (s) { s.ring(ringing && !st.off ? .025 + .12 * prox * prox + (hv === 1 ? .05 : 0) : 0); s.line(st.off); if (car) s.car(car, RO); else s.car(null) }
        if (capT > 0 && (capT -= dt) <= 0) cap.style.opacity = 0;
        // the letters on the keys, painted on in the close view
        const X = labels.x, d = labels.dpr; X.clearRect(0, 0, labels.w, labels.h);
        if (st.cl > .6) {
          X.save(); X.scale(d, d); X.globalAlpha = (st.cl - .6) / .4; X.textAlign = 'center'; X.textBaseline = 'middle';
          for (let k = 0; k < 12; k++) { const c = proj(add(keyAt(k), [0, 0, -.01])), sz = .011 / c[2] * F * innerHeight; X.fillStyle = k === st.key ? 'rgba(30,22,14,.95)' : 'rgba(12,12,16,.8)'; X.font = `600 ${sz}px Helvetica,Arial,sans-serif`; X.fillText(KEYS[k], c[0], c[1] - sz * .15); if (LET[k]) { X.font = `${sz * .42}px Helvetica,Arial,sans-serif`; X.fillText(LET[k].toUpperCase(), c[0], c[1] + sz * .62) } }
          X.restore();
        }
        g?.draw({ RO, TA, CARP: car ? [car.x, .68, car.z] : [0, 0, 0], FOC: F, CL: st.cl, OFF: st.off, RING: ringing && !st.off ? 1 : 0, HV: hv, KEY: st.key, KFL: st.kfl, FLK: st.flk, CARD: car ? car.d : 0, CARI: cari, FLT: st.fl, CRT: st.crt, SIGN: st.sign, HLD: st.hld });
      });
    },
    sound(ac, bus) {
      const tone = (fs, vol, dest = bus) => { const gg = H.gain(0, dest); fs.forEach(f => H.osc('sine', f, gg)); gg.v = vol; return gg };
      const set = (gg, on, tc = .01) => gg.gain.setTargetAtTime(on ? gg.v : 0, ac.currentTime, tc);
      H.noise(H.filter('lowpass', 160, .6, H.gain(.05, bus)));   // the highway, far off, always
      H.osc('sawtooth', 120, H.filter('bandpass', 240, 9, H.gain(.012, bus)));   // the lamp
      H.clip('payphone_room', .3, true);
      H.every(900, () => { if (Math.random() < .7) for (let i = 0; i < 3; i++) H.blip(4300 + Math.random() * 200, .035, .003, 'sine', bus, i * .07) });   // crickets in the field
      // the bell: struck twenty times a second
      const bell = H.gain(0, H.filter('bandpass', 1600, .7, bus)), am = H.gain(.5, bell);
      [[1180, .5], [1615, .35], [2390, .22], [3120, .1]].forEach(([f, v]) => H.osc('sine', f, H.gain(v, am)));
      H.osc('square', 20, H.gain(.5, am.gain));
      // the line
      const hiss = H.gain(0, bus); H.noise(H.filter('bandpass', 1700, .6, hiss));
      const dt = tone([350, 440], .03), rb = tone([440, 480], .025);
      // a car: tyres on wet road and an engine, bent by its own speed
      const tyre = H.gain(0, bus), tf = H.filter('bandpass', 900, .5, tyre); H.noise(tf);
      const eng = H.gain(0, H.filter('lowpass', 380, 1, bus)), eo = H.osc('sawtooth', 70, eng);
      s = {
        ring: v => bell.gain.setTargetAtTime(v, ac.currentTime, .015),
        line: on => hiss.gain.setTargetAtTime(on ? .008 : 0, ac.currentTime, .05),
        dialTone: on => set(dt, on),
        pickup() { H.thud(180, .12, .3); H.thud(2400, .03, .08) },
        hangup() { H.thud(140, .2, .35); H.thud(1800, .04, .1); set(dt, 0); set(rb, 0) },
        click() { H.thud(2000, .02, .08) },
        dtmf(k) { const t = ac.currentTime, gg = ac.createGain(); gg.gain.setValueAtTime(.035, t); gg.gain.setValueAtTime(0, t + .17); gg.connect(bus); DTMF[k].forEach(f => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(gg); o.start(t); o.stop(t + .2) }) },
        ringback() { for (let i = 0; i < 2; i++) { rb.gain.setValueAtTime(rb.v, ac.currentTime + .4 + i * 3); rb.gain.setValueAtTime(0, ac.currentTime + 2.4 + i * 3) } },
        sit() { [[913.8, 0], [1370.6, .28], [1776.7, .56]].forEach(([f, w]) => H.blip(f, .3, .03, 'sine', bus, w)) },
        coin() { [0, .09, .2].forEach((w, i) => H.blip(3200 + i * 450, .4, .02, 'triangle', bus, w)) },
        crackle() { H.thud(3000, .03, .02) },
        hold(on) { if (on && !this.hm) this.hm = H.motif.waltz(H.filter('bandpass', 1500, 1.4, bus), { vol: 1.1, bar: 0, wrong: .3 }); if (!on && this.hm) { this.hm.stop(); this.hm = null } },   // hold music: a waltz you know, down a telephone
        car(c, ro) {
          if (!c) { tyre.gain.setTargetAtTime(0, ac.currentTime, .3); eng.gain.setTargetAtTime(0, ac.currentTime, .3); return }
          const dx = c.x - ro[0], dz = c.z - ro[2], d = Math.hypot(dx, dz, 1), vr = -c.d * c.v * dz / d, dop = 340 / (340 - vr);
          tyre.gain.setTargetAtTime(Math.min(.4, 6 / (d * d * .2 + 6) * .35), ac.currentTime, .05); tf.frequency.setTargetAtTime(700 * dop, ac.currentTime, .05);
          eng.gain.setTargetAtTime(Math.min(.12, 4 / (d * d * .2 + 4) * .1), ac.currentTime, .05); eo.frequency.setTargetAtTime(62 * dop, ac.currentTime, .05);
        },
      };
    }
  });
}
