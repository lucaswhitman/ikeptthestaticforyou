// The room that doesn't remember you. Every other room in the house keeps something of you. This one keeps nothing.
// Two chairs pulled out as if two people just stood up, a lamp still warm, two cups, a page stopped in the middle of a word, a window, a door.
// Move the chairs, slide the page, tip the lamp, open the window, finish the sentence. Look away long enough and it is all as it was.
// Leave and come back: the lamp is warm, the cup is steaming, and it does not believe you have met. It touches no memory at all.
{
  let s = null;
  const TY = .764, TZ = 1.55, LC = [.3, 1.13, 1.76], LB = [.37, 1.85], WX = -.85, DXC = 1.25, CUPA = [.4, 1.37], CUPB = [-.42, 1.68], PWH = .15, PHH = .105;
  const FRAG = `
uniform vec3 RO,WW,LA;uniform vec2 SH;uniform vec4 C1,C2,PG;uniform vec2 SM;uniform float FOC,OPEN,GUST,DR,LT;uniform sampler2D PT;
const float TY=${TY},TZ=${TZ},WX=${WX},DXC=${DXC};const vec3 LC=vec3(${LC});const vec2 LB=vec2(${LB}),CUPA=vec2(${CUPA}),CUPB=vec2(${CUPB}),PH=vec2(${PWH},${PHH});
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float b2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float cy(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 loc(vec3 p,vec4 c){vec2 d=p.xz-c.xy;return vec3(c.z*d.x+c.w*d.y,p.y,-c.w*d.x+c.z*d.y);}
float chair(vec3 q){
  float bd=bx(q-vec3(0.,.47,-.04),vec3(.25,.5,.3));if(bd>.2)return bd;
  float d=bx(q-vec3(0.,.445,0.),vec3(.2,.011,.195))-.009;
  vec3 a=vec3(abs(q.x)-.175,q.y,q.z);float ln=max(q.y-.44,0.)*.14;
  d=min(d,bx(a-vec3(0.,.215,.165),vec3(.016,.215,.016))-.003);
  d=min(d,bx(a-vec3(0.,.47,-.175-ln),vec3(.016,.47,.017))-.003);
  d=min(d,bx(q-vec3(0.,.875,-.177-ln),vec3(.19,.048,.01))-.006);
  d=min(d,bx(q-vec3(0.,.66,-.177-ln),vec3(.175,.02,.008))-.003);
  d=min(d,bx(vec3(a.x,q.y-.17,q.z+.005),vec3(.008,.011,.165)));
  d=min(d,bx(q-vec3(0.,.27,.165),vec3(.175,.011,.008)));
  return d*.9;}
float table(vec3 p){vec3 q=p-vec3(0.,0.,TZ);
  float d=bx(q-vec3(0.,.742,0.),vec3(.62,.016,.4))-.006;
  d=min(d,bx(vec3(abs(q.x)-.55,q.y-.36,abs(q.z)-.33),vec3(.025,.36,.025))-.003);
  d=min(d,max(bx(q-vec3(0.,.675,0.),vec3(.565,.05,.345)),-bx(q-vec3(0.,.64,0.),vec3(.547,.1,.327))));
  return d;}
float cup(vec3 p,vec2 c,vec2 hd){vec3 q=p-vec3(c.x,TY+.04,c.y);float d=cy(q,.033,.037)-.004;
  vec2 h=q.xz-hd*.04;d=min(d,length(vec2(length(vec2(dot(h,hd),q.y))-.021,dot(h,vec2(-hd.y,hd.x))))-.0055);return d;}
vec2 furnm(vec3 p){
  vec2 r=vec2(table(p),4.);
  r=U(r,vec2(min(chair(loc(p,C1)),chair(loc(p,C2))),5.));
  r=U(r,vec2(min(cup(p,CUPA,vec2(.8,-.6)),cup(p,CUPB,vec2(-.6,-.8))),9.));
  return r;}
float furn(vec3 p){return furnm(p).x;}
vec2 lampd(vec3 p){
  float b=length(p-vec3(LC.x,.98,LC.z))-.42;if(b>.15)return vec2(b,7.);
  float d=cy(p-vec3(LB.x,TY+.008,LB.y),.078,.008)-.004;
  d=min(d,seg(p,vec3(LB.x,TY+.01,LB.y),LC)-.0075);d=min(d,length(p-LC)-.021);
  vec3 v=p-LC;float h=dot(v,LA),r=length(v-LA*h);
  float hd=max(r-(.034+.55*h),abs(h-.085)-.075)*.85-.004;
  return U(vec2(d,7.),vec2(hd,8.));}
vec2 windo(vec3 p){
  vec3 q=p-vec3(WX,1.5,2.7);
  float b=bx(q-vec3(-.05,.05,-.25),vec3(.85,.9,.55));if(b>.12)return vec2(b,10.);
  float trim=max(bx(q-vec3(0.,0.,-.01),vec3(.575,.625,.016)),-bx(q,vec3(.5,.55,.3)));
  trim=min(trim,bx(q-vec3(0.,-.57,-.032),vec3(.61,.017,.045))-.004);
  vec2 r=vec2(trim,10.);
  vec3 u=q-vec3(0.,.275,.11);
  float fr=max(bx(u,vec3(.5,.275,.016)),-bx(u,vec3(.455,.232,.1)));fr=min(fr,bx(u,vec3(.011,.275,.011)));
  r=U(r,vec2(fr,10.));r=U(r,vec2(bx(u,vec3(.46,.24,.003)),11.));
  vec3 l=q-vec3(0.,-.275+OPEN*.47,.076);
  fr=max(bx(l,vec3(.5,.275,.016)),-bx(l,vec3(.455,.232,.1)));fr=min(fr,bx(l,vec3(.011,.275,.011)));
  r=U(r,vec2(fr,10.));r=U(r,vec2(bx(l,vec3(.46,.24,.003)),11.));
  vec3 c=q-vec3(-.1,.69,-.115);
  r=U(r,vec2(min(length(vec3(max(abs(c.x)-.72,0.),c.yz))-.009,length(vec3(abs(c.x)-.73,c.yz))-.02),7.));
  float h=clamp((.685-q.y)/1.45,0.,1.),bl=(OPEN*(.1+.05*sin(T*1.1+q.y*2.3)+.03*sin(T*2.7+q.y*5.))+GUST*.3*(.7+.3*sin(T*5.+q.y*4.)))*h*h;
  float xs=q.x-bl*.55,zc=-.115-.017*sin(xs*50.+sin(q.y*2.5)*.9)*(.45+.55*h)-bl;
  float cu=max(abs(q.z-zc)-.007,max(abs(xs+.4)-.25,max(q.y-.685,-.765-q.y)))-.004;
  return U(r,vec2(cu*.55,12.));}
vec3 dloc(vec3 p){float a=DR*.62,c=cos(a),s=sin(a);vec2 d=p.xz-vec2(DXC+.4,2.715);return vec3(-c*d.x-s*d.y,p.y,s*d.x-c*d.y);}
vec2 door(vec3 p){
  float b=bx(p-vec3(DXC,1.05,2.4),vec3(.55,1.1,.5));if(b>.12)return vec2(b,13.);
  vec3 q=dloc(p);
  vec2 r=vec2(bx(q-vec3(.4,1.005,0.),vec3(.394,.995,.019)),13.);
  r=U(r,vec2(min(length(q-vec3(.72,1.,.058))-.027,cy((q-vec3(.72,1.,.03)).xzy,.01,.02)),14.));
  r=U(r,vec2(max(bx(p-vec3(DXC,1.03,2.69),vec3(.475,1.065,.016)),-bx(p-vec3(DXC,1.,2.7),vec3(.4,1.02,.3))),10.));
  return r;}
vec2 map(vec3 p){
  float hole=min(bx(p-vec3(WX,1.5,2.9),vec3(.5,.55,.4)),bx(p-vec3(DXC,1.,2.9),vec3(.4,1.02,.4)));
  vec2 r=vec2(p.y,1.);
  r=U(r,vec2(max(2.7-p.z,-hole),3.));r=U(r,vec2(1.9-abs(p.x),3.));r=U(r,vec2(p.z+3.4,3.));r=U(r,vec2(2.62-p.y,2.));
  r=U(r,vec2(3.05-p.z,15.));
  return U(U(r,furnm(p)),U(lampd(p),U(windo(p),door(p))));}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// outside: not day, not night. it leans one way and then the other and never arrives
vec3 view(vec3 rd){
  vec2 w=rd.xy/max(rd.z,.3);float k=.5+.5*sin(T*.045);
  float f=fbm(vec2(w.x*2.2+T*.012,w.y*5.-T*.004));
  vec3 lo=mix(vec3(.98,.74,.6),vec3(.66,.7,.82),k),hi=mix(vec3(.47,.47,.62),vec3(.3,.36,.55),k);
  vec3 c=mix(lo,hi,smoothstep(-.14,.1,w.y+(f-.5)*.12))*(.8+.35*f);
  c+=vec3(.22,.2,.18)*exp(-pow((w.y+.085)*16.,2.));
  vec2 g=vec2(w.x*13.,w.y*46.),gi=floor(g);float tw=h2(gi);   // lights, far off. or not lights
  c+=vec3(1.,.9,.7)*step(.9,tw)*smoothstep(.3,.0,length(fract(g)-.5))*smoothstep(.035,.0,abs(w.y+.1))*.3*(.6+.4*sin(T*.8+tw*40.));
  return c;}
vec3 lp,oc;
vec3 steam(vec2 uv,vec3 cp,float amt,float t,vec3 ww,vec3 uu,vec3 vv){
  vec3 d=cp-RO;float z=dot(d,ww);if(z<.05||t<length(d)-.08)return vec3(0.);
  float sc=.034*FOC/z;vec2 q=(uv-vec2(dot(d,uu),dot(d,vv))*FOC/z)/sc;
  if(q.y<0.||q.y>9.||abs(q.x)>3.)return vec3(0.);
  float sx=q.x+sin(q.y*1.1-T*.6)*.13*q.y-(OPEN*.12+GUST*.3)*q.y;
  float w=smoothstep(.42,.8,fbm(vec2(sx*1.3,q.y*.5-T*.33)+cp.xz*9.))*exp(-q.y*.36)*smoothstep(1.3,.1,abs(sx))*smoothstep(.0,.6,q.y);
  return vec3(.9,.84,.74)*w*amt;}
vec3 shade(vec3 p,float t,float m,vec3 rd){
  vec3 n=nor(p),alb=vec3(.5),emit=vec3(0.);float spec=.1,gloss=16.;
  vec2 pd0=p.xz-PG.xy,pq=vec2(PG.z*pd0.x+PG.w*pd0.y,-PG.w*pd0.x+PG.z*pd0.y);
  float ink=1.-texture2D(PT,pq/(2.*PH)+.5).r;
  if(m==1.){
    float bi=floor(p.x/.13),bf=fract(p.x/.13),off=h2(vec2(bi,3.))*4.,bz=(p.z+off)/1.4;
    alb=vec3(.33,.2,.115)*(.7+.45*h2(vec2(bi,floor(bz))))*(.78+.4*fbm(vec2(p.x*50.,p.z*4.+bi*9.)));
    alb*=1.-.55*smoothstep(.45,.5,abs(bf-.5))-.4*smoothstep(.485,.5,abs(fract(bz)-.5));spec=.35;gloss=26.;
    vec2 rq=p.xz-vec2(0.,TZ-.08);float rg=b2(rq,vec2(1.02,.7))-.05;
    if(rg<.004){float e=-rg;vec3 rc=vec3(.4,.12,.09);
      vec2 dq=abs(fract(rq*3.2+.5)-.5);rc=mix(rc,vec3(.52,.36,.2),smoothstep(.03,.0,abs(dq.x+dq.y-.3)-.02)*smoothstep(.2,.24,e)*.7);
      rc=mix(rc,vec3(.1,.13,.2),smoothstep(.02,.0,abs(length(rq*vec2(.7,1.))-.3)-.03)*.6);
      rc=mix(rc,vec3(.62,.54,.4),smoothstep(.008,.0,abs(e-.1)-.022));rc=mix(rc,vec3(.1,.13,.22),smoothstep(.006,.0,abs(e-.17)-.01));
      rc*=(.62+.55*fbm(rq*5.))*(.9+.14*n2(p.xz*220.));
      alb=mix(alb,rc,smoothstep(.004,-.002,rg));spec=mix(spec,.02,smoothstep(.004,-.002,rg));}
    else alb*=1.-.35*smoothstep(.035,.0,rg);
  }else if(m==2.){alb=vec3(.66,.63,.55)*(.88+.14*fbm(p.xz*2.));
  }else if(m==3.){
    float back=step(.5,abs(n.z)),u=mix(p.z,p.x,back);
    float sx=fract(u/.22),str=smoothstep(.2,.24,abs(sx-.5));
    alb=mix(vec3(.6,.6,.5),vec3(.47,.51,.45),str);
    vec2 mq=vec2((sx-.5)*.22,(fract(p.y/.3+floor(u/.22)*.5)-.5)*.3);
    alb=mix(alb,vec3(.4,.38,.31),smoothstep(.004,.0,abs(length(mq*vec2(1.,.55))-.016)-.003)*.5);
    alb=mix(alb,vec3(.42,.36,.3),smoothstep(.006,.0,length(mq)-.004)*.5);
    alb*=(.8+.34*fbm(vec2(u*1.3,p.y*1.1)+3.))*(1.-.3*smoothstep(1.5,2.6,p.y))*(1.-.12*fbm(vec2(u*9.,p.y*2.)));
    if(back>.5&&p.z>2.6&&abs(p.z-2.7)<.01){   // where a picture was, the paper has not faded. the nail is still there
      float gd=b2(p.xy-vec2(.3,1.66),vec2(.19,.25));alb=mix(alb,alb*vec3(.7,.78,.74),smoothstep(.008,-.004,gd))*(1.-.2*smoothstep(.008,.0,abs(gd)));
      alb*=1.-.75*smoothstep(.008,.004,length(p.xy-vec2(.3,1.98)))-.2*smoothstep(.02,.0,seg(vec3(p.xy,0.),vec3(.3,1.98,0.),vec3(.315,1.95,0.)));}
    if(p.y>2.17&&p.y<2.215){alb=vec3(.6,.57,.48)*(.75+.5*smoothstep(2.17,2.215,p.y));}else alb*=1.-.3*smoothstep(2.14,2.17,p.y)*step(p.y,2.17);
    if(p.y<.135){alb=vec3(.64,.6,.5)*(.85+.15*fbm(vec2(u*3.,p.y*50.)))*(.8+.4*smoothstep(.09,.13,p.y));spec=.35;gloss=30.;}else alb*=1.-.35*smoothstep(.17,.135,p.y);
    if(p.z>2.705&&abs(n.z)<.5)alb=vec3(.66,.63,.54);
  }else if(m==4.){
    alb=vec3(.37,.2,.1)*(.72+.45*fbm(vec2(p.x*5.,p.z*70.)+fbm(p.xz*3.)*2.));spec=.6;gloss=46.;
    if(n.y>.9&&p.y>TY-.01){
      alb*=1.+.22*smoothstep(.004,.0,abs(length(p.xz-CUPB-vec2(.09,-.06))-.034)-.0015);   // the ring a cup has left, from standing in the same place
      vec2 so=normalize(p.xz-lp.xz+1e-4)*.006,d2=pd0-so;
      alb*=1.-.5*smoothstep(.012,-.003,b2(vec2(PG.z*d2.x+PG.w*d2.y,-PG.w*d2.x+PG.z*d2.y),PH));
      float pd=b2(pq,PH),aw=.0012*t/FOC,k=smoothstep(aw,-aw,pd);
      vec3 pc=vec3(.9,.87,.78)*(.93+.09*fbm(pq*90.))*(1.-.07*smoothstep(.003,.0,abs(pq.x-.004)))*(1.-.2*smoothstep(.004,.0,-pd));
      pc=mix(pc,vec3(.06,.07,.16),ink*.92);
      alb=mix(alb,pc,k);spec=mix(spec,.05,k);}
  }else if(m==5.){alb=vec3(.4,.25,.13)*(.72+.45*fbm(vec2(p.x*30.+p.z*30.,p.y*5.)));spec=.4;gloss=22.;
  }else if(m==7.){alb=vec3(.5,.36,.16);spec=1.3;gloss=36.;emit=vec3(.1,.065,.03)*LT*pow(1.-max(dot(n,-rd),0.),2.);
  }else if(m==8.){float h=dot(p-LC,LA);
    if(h>.152){float r=length(p-LC-LA*h);alb=vec3(0.);emit=vec3(1.,.76,.46)*LT*(.9+3.5*smoothstep(.075,.0,r));}
    else{alb=vec3(.1,.3,.2);spec=1.;gloss=50.;emit=vec3(.5,.3,.12)*LT*(.05*pow(1.-max(dot(n,-rd),0.),2.)+.3*smoothstep(.11,.156,h));}
  }else if(m==9.){vec2 cc=length(p.xz-CUPA)<length(p.xz-CUPB)?CUPA:CUPB;float r=length(p.xz-cc);
    alb=vec3(.84,.82,.75);spec=.7;gloss=60.;
    if(abs(p.y-TY-.064)<.0035&&r>.03)alb=vec3(.2,.3,.46);
    if(p.y>TY+.077&&r<.036){alb=mix(vec3(.26,.12,.04),vec3(.8,.78,.7),smoothstep(.028,.031,r))*(1.-.5*smoothstep(.02,.029,r)*step(r,.029));spec=1.;gloss=90.;}
  }else if(m==10.){alb=vec3(.72,.69,.6)*(.86+.16*fbm(p.xy*vec2(9.,34.)+p.z*20.));spec=.4;gloss=30.;
  }else if(m==11.){alb=vec3(.015);spec=1.6;gloss=140.;
    vec3 lm=vec3(lp.x,lp.y,2.*p.z-lp.z);
    emit=view(rd)*.8+vec3(.05,.05,.06)*(.4+fbm(p.xy*6.))+vec3(1.,.7,.4)*LT*.5*smoothstep(.9992,.99996,dot(rd,normalize(lm-RO)));
  }else if(m==12.){alb=vec3(.8,.77,.69);spec=0.;emit=oc*(.22+.12*OPEN)*(.5+.5*abs(n.z))*smoothstep(.72,.95,p.y)*step(WX-.5,p.x);
  }else if(m==13.){vec3 q=dloc(p);alb=vec3(.66,.62,.51)*(.86+.16*fbm(vec2(q.x*6.,p.y*36.)));spec=.4;gloss=26.;
    if(abs(q.z)>.015){float px=abs(q.x-.4)-.19,pd=min(b2(vec2(px,p.y-1.42),vec2(.125,.44)),b2(vec2(px,p.y-.5),vec2(.125,.3)));
      alb*=1.-.4*smoothstep(.012,.0,abs(pd))-.07*step(pd,0.);alb*=1.+.14*smoothstep(.022,.008,abs(pd+.015));}
  }else if(m==14.){alb=vec3(.55,.4,.17);spec=1.6;gloss=40.;emit=vec3(.06,.04,.02);
  }else{alb=vec3(0.);
    if(p.x<0.)emit=view(rd)*1.08;
    else emit=vec3(.5,.3,.14)*(.1+.5*exp(-pow((p.y-1.25)*1.1,2.)))*(.5+.5*smoothstep(DXC+.4,DXC-.4,p.x));}
  // the lamp: one warm cone, and what the table gives back of it
  vec3 l=lp-p;float dl=length(l);l/=dl;
  float sh=1.,st=.03;
  for(int j=0;j<36;j++){float d=furn(p+n*.012+l*st);sh=min(sh,10.*d/st);st+=clamp(d,.012,.14);if(st>dl-.06||sh<.01)break;}
  sh=smoothstep(0.,1.,clamp(sh,0.,1.));
  float spot=smoothstep(.2,.85,dot(-l,LA));spot*=spot;
  vec3 lc=vec3(1.,.69,.39)*LT*6.5;float att=1./(1.+dl*dl*1.5);
  vec3 L=lc*max(dot(n,l),0.)*sh*spot*att;
  vec3 spc=lc*pow(max(dot(n,normalize(l-rd)),0.),gloss)*spec*sh*spot*att*.6;
  float tb=min((lp.y-TY)/max(-LA.y,.3),1.5);vec3 bl=lp+LA*tb+vec3(0.,.06,0.)-p;float bd=length(bl);
  L+=vec3(1.,.6,.33)*LT*.95*max(dot(n,bl/bd)*.75+.25,0.)/(1.+bd*bd*1.1);
  vec3 wl=vec3(WX,1.5,2.6)-p;float wd=length(wl);wl/=wd;
  L+=oc*(.5+.5*OPEN)*max(dot(n,wl)*.8+.2,0.)*max(wl.z,0.)*1.3/(1.+wd*wd*.32);
  vec3 wdir=normalize(vec3(-.04,1.45,1.));float sw=(2.7-p.z)/wdir.z,pen=.02+.035*sw;vec2 wq=(p+wdir*sw).xy-vec2(WX,1.5);
  float wm=smoothstep(pen,-pen,b2(wq,vec2(.455,.5)))*step(p.z,2.69)*step(.01,dot(n,wdir));
  if(wm>.01&&m<10.5){
    wm*=1.-.022/(.022+pen)*smoothstep(.011+pen,0.,abs(wq.x))-.08/(.08+pen)*smoothstep(.04+pen,0.,abs(wq.y-OPEN*.2));
    wm*=mix(1.,.42,smoothstep(-.13+pen,-.13-pen,wq.x))*(1.+.35*OPEN*smoothstep(pen,-pen,wq.y));
    float s2=1.,q2=.03;for(int j=0;j<26;j++){float d=furn(p+n*.012+wdir*q2);s2=min(s2,7.*d/q2);q2+=clamp(d,.015,.16);if(q2>2.2||s2<.01)break;}
    L+=oc*wm*smoothstep(0.,1.,clamp(s2,0.,1.))*dot(n,wdir)*(1.8+.8*OPEN);}
  vec3 hl=vec3(DXC-.25,1.1,2.62)-p;float hd=length(hl);
  L+=vec3(1.,.58,.28)*DR*.7*max(dot(n,hl/hd),0.)/(1.+hd*hd*1.6);
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.055;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.22,0.,1.);
  return alb*(L+vec3(.05,.047,.055))*ao+spc+emit;}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y+SH;
  vec3 ww=WW,uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  lp=LC+LA*.12;oc=mix(vec3(.8,.62,.56),vec3(.5,.56,.74),.5+.5*sin(T*.045));
  // march; and remember the nearest thing the ray only just missed, so its edge can be soft
  float px=1./(R.y*FOC),t=.02,oh=1e9,pt=0.,pm=0.,et=0.,ea=0.,em=0.;vec2 hm=vec2(1.,0.);
  for(int i=0;i<140;i++){hm=map(RO+rd*t);float th=px*t;
    if(hm.x<th*.5)break;
    if(hm.x>oh&&oh<th*1.5){float a=1.-(oh-th*.5)/th;if(a>ea){ea=a;et=pt;em=pm;}}
    oh=hm.x;pt=t;pm=hm.y;t+=hm.x;if(t>12.)break;}
  vec3 col=shade(RO+rd*t,t,hm.y,rd);
  if(ea>.03)col=mix(col,shade(RO+rd*et,et,em,rd),clamp(ea,0.,1.));
  vec3 L=col;
  // the lamp in the eye; the cups, still warm
  vec3 gd=lp+LA*.04-RO;float gz=dot(gd,ww);
  if(gz>.05&&t>length(gd)-.2){float face=max(dot(LA,normalize(-gd)),0.);col+=vec3(1.,.7,.4)*LT*(.004+.05*face*face)/(length(uv-vec2(dot(gd,uu),dot(gd,vv))*FOC/gz)+.03);}
  col+=(steam(uv,vec3(CUPA.x,TY+.08,CUPA.y),SM.x,t,ww,uu,vv)+steam(uv,vec3(CUPB.x,TY+.08,CUPB.y),SM.y,t,ww,uu,vv))*(.16+L*.5+oc*.14);
  col=col/(1.+col*.55);
  float lu=dot(col,vec3(.3,.59,.11));
  col=mix(col,col*vec3(.86,.93,1.1),smoothstep(.2,.0,lu)*.5);col=mix(vec3(lu),col,.92);
  col=pow(col,vec3(.9,.92,.95));
  vec2 vu=uv-SH;col*=1.-.42*pow(dot(vu*vec2(.7,1.),vu*vec2(.7,1.)),1.1);
  col+=(h2(gl_FragCoord.xy+fract(T*7.)*91.)-.5)*.035;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  // what the page already says, every time, as if for the first time
  const SAID = ['I don\u2019t believe we\u2019ve met.', 'Sit, please. It\u2019s still warm.', 'I was only writing down,', 'so that this time I would rem'];
  const FONT = "50px 'Bradley Hand','Segoe Script','Lucida Handwriting','Snell Roundhand','Apple Chancery',cursive";
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // where a ray meets a box that stands on the floor, turned by (cos,sin). Infinity if it does not
  const rayBox = (ro, rd, c, hf, cs = 1, sn = 0) => {
    const dx = ro[0] - c[0], dz = ro[2] - c[2], o = [cs * dx + sn * dz, ro[1] - c[1], -sn * dx + cs * dz], d = [cs * rd[0] + sn * rd[2], rd[1], -sn * rd[0] + cs * rd[2]];
    let t0 = 0, t1 = 1e9;
    for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (Math.abs(o[i]) > hf[i]) return Infinity; continue } let a = (-hf[i] - o[i]) / d[i], b = (hf[i] - o[i]) / d[i]; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return Infinity }
    return t0;
  };
  H.place('stranger', {
    title: 'have we met?', color: '#c9a878', wet: .3, ownKeys: true,
    enter() {
      s = null;
      const g = H.shader(FRAG, { scale: devicePixelRatio > 1.4 ? .7 : 1 }), clamp = H.clamp;
      const mk = (x, z, a) => ({ x, z, a, hx: x, hz: z, ha: a, tx: x, tz: z, t: 99 });   // where it is, where it belongs, where the hand wants it, how long since it was touched
      const c1 = mk(.72, .9, .55), c2 = mk(-1.03, 1.68, -1.2), pg = mk(.0, 1.41, -.07);
      const lamp = { x: -.8, z: -.9, hx: -.8, hz: -.9, tx: -.8, tz: -.9, vx: 0, vz: 0, t: 99 };
      const st = { t: 0, gone: false, drag: null, lean: 0, le: 0, open: 0, op: 0, gust: 0, winT: 99, door: 0, dr: 0, dv: 0, dtok: 0, sm: [.3, .8], tk: 0, nextTick: 1.7, nTick: 0, exit: null, ex: 0, idle: 0, fadeT: 0, par: [0, 0] };
      const tickR = H.rng(41), hand = H.rng(7), P0 = [P.nx, P.ny];
      // ---- the page: its sentence, and whatever you add, which will not stay ----
      const pc = document.createElement('canvas'), base = document.createElement('canvas'); pc.width = pc.height = base.width = base.height = 1024;
      const px = pc.getContext('2d'), bx = base.getContext('2d'), LH = 70, Y0 = 122, XL = 86, XR = 940;
      for (const c of [px, bx]) { c.setTransform(1, 0, 0, 1024 / 717, 0, 0); c.font = FONT; c.textBaseline = 'alphabetic' }
      const glyph = (c, ch, x, y, rot, a) => { c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.fillStyle = '#000'; c.fillText(ch, 0, 0); c.restore() };
      bx.fillStyle = '#fff'; bx.fillRect(0, 0, 1024, 717);
      let endX = XL;
      SAID.forEach((ln, i) => { let x = XL + hand() * 14; for (const ch of ln) { glyph(bx, ch, x, Y0 + i * LH + (hand() - .5) * 4, (hand() - .5) * .07, .86 + hand() * .14); x += bx.measureText(ch).width + (hand() - .5) * 1.2 } endX = x });
      const cur = { x: endX, ln: 3 }, mine = [];   // the pen; the letters that are yours
      let dirty = true, inkT = 0, lastKey = 0, prev = '';
      const newline = () => { cur.ln++; cur.x = XL + hand() * 12; if (cur.ln > 8) { cur.ln = 3; cur.x = endX } for (const m of mine) if (m.ln === cur.ln && !m.die) m.die = st.t - 1.6 };   // the page is only so big: your first words go to make room for your last
      const write = ch => {
        lastKey = st.t; st.fadeT = 0;
        if (ch === '\n' || ch === '\r') return newline();
        const w = px.measureText(ch).width;
        if (ch === ' ' && cur.x > XR - 150) return newline();
        if (cur.x + w > XR) newline();
        mine.push({ ch, x: cur.x, y: Y0 + cur.ln * LH + (hand() - .5) * 4, ln: cur.ln, rot: (hand() - .5) * .07, a: .86 + hand() * .14, born: st.t, die: 0, w });
        cur.x += w + (hand() - .5) * 1.2; dirty = true; if (ch !== ' ') s?.pen();
      };
      const erase = () => { lastKey = st.t; const m = mine[mine.length - 1]; if (!m || m.die) return; mine.pop(); cur.x = m.x; cur.ln = m.ln; dirty = true; s?.pen() };
      const ink = () => {
        px.setTransform(1, 0, 0, 1, 0, 0); px.drawImage(base, 0, 0); px.setTransform(1, 0, 0, 1024 / 717, 0, 0); dirty = false;
        for (let i = mine.length - 1; i >= 0; i--) {
          const m = mine[i], a = clamp((st.t - m.born) / .22, 0, 1) * (m.die ? 1 - clamp((st.t - m.die) / 2.6, 0, 1) : 1);
          if (m.die && a <= 0) { mine.splice(i, 1); continue }
          if (a < 1 || m.die) dirty = true;
          glyph(px, m.ch, m.x, m.y, m.rot, a * m.a);
        }
        if (!mine.length) { cur.x = endX; cur.ln = 3 }
        if (gl) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, pc); gl.generateMipmap(gl.TEXTURE_2D) }
      };
      let gl = null;
      if (g) {
        gl = g.gl; const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      }
      // a place for the keys to land, so a phone will bring its keyboard
      const ta = H.el('textarea', 'position:fixed;inset:auto;left:0;top:30%;width:2px;height:2px;opacity:0;border:0;padding:0;margin:0;resize:none;outline:none;font-size:16px;pointer-events:none;background:transparent;color:transparent;caret-color:transparent');
      ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off'); ta.setAttribute('autocomplete', 'off'); ta.spellcheck = false; ta.tabIndex = -1; ta.setAttribute('aria-label', 'the page');
      ta.addEventListener('input', () => {
        const v = ta.value; let i = 0; while (i < prev.length && i < v.length && prev[i] === v[i]) i++;
        for (let k = prev.length; k > i; k--) erase();
        for (const ch of v.slice(i)) write(ch);
        prev = v; if (!st.lean) leanIn();
      });
      ta.addEventListener('blur', () => { ta.value = prev = '' });
      // ---- the eye ----
      const cm = { ro: [0, 0, 0], ww: [0, 0, 1], uu: [1, 0, 0], vv: [0, 1, 0], foc: 1, sh: [0, 0] };
      const camera = () => {
        const a = innerWidth / innerHeight, tall = clamp((1.15 - a) / .5, 0, 1), foc = Math.min(1.35, 1.3 * a);
        let ro = mix3([.15 + st.par[0] * .16, 1.62 - st.par[1] * .07, -2.3], [.08, 2.02, -2.15], tall), ta3 = mix3([0, .9, 1.5], [.08, .84, 1.5], tall);
        let e0 = 0;
        if (st.le > .001) {   // leaning over the page
          const e = e0 = st.le * st.le * (3 - 2 * st.le), d = clamp(.3 * foc / (a * clamp(.86 - (a - .5) * .45, .46, .86)), .3, .8), up = H.touch || a < 1 ? .24 : .0;
          ro = mix3(ro, [pg.x, TY + d * .86, pg.z - d * .5], e); ta3 = mix3(ta3, [pg.x, TY, pg.z + .01 - up * d], e);
        }
        if (st.ex > .001) { const e = st.ex * st.ex; ro = mix3(ro, st.exit, e * .3); ta3 = mix3(ta3, st.exit, e * .7) }
        const dz = Math.max(.5, ta3[2] - ro[2]), k = 1 - e0;
        cm.ro = ro; cm.foc = foc; cm.sh = [(ta3[0] - ro[0]) / dz * foc * k, (ta3[1] - ro[1]) / dz * foc * k];
        cm.ww = norm(mix3([0, 0, 1], norm(sub(ta3, ro)), e0)); cm.uu = norm(cross([0, 1, 0], cm.ww)); cm.vv = cross(cm.ww, cm.uu);
      };
      const proj = q => { const d = sub(q, cm.ro), z = dot(d, cm.ww), f = cm.foc / z * innerHeight; return [innerWidth / 2 + dot(d, cm.uu) * f - cm.sh[0] * innerHeight, innerHeight / 2 - dot(d, cm.vv) * f + cm.sh[1] * innerHeight, z] };
      const ray = (px_, py_) => { const x = (px_ - innerWidth / 2) / innerHeight + cm.sh[0], y = (innerHeight / 2 - py_) / innerHeight + cm.sh[1]; return norm([0, 1, 2].map(i => cm.uu[i] * x + cm.vv[i] * y + cm.ww[i] * cm.foc)) };
      const lampAxis = () => norm([lamp.x, -1, lamp.z]);
      // what is under the hand: the nearest thing the ray meets
      const pick = (px_, py_) => {
        const ro = cm.ro, rd = ray(px_, py_); let best = { k: null, t: 1e9 };
        const tryT = (k, t) => { if (t < best.t) best = { k, t } };
        for (const [k, c] of [['c1', c1], ['c2', c2]]) {
          const cs = Math.cos(c.a), sn = Math.sin(c.a);
          tryT(k, rayBox(ro, rd, [c.x, .235, c.z], [.21, .235, .2], cs, sn));
          tryT(k, rayBox(ro, rd, [c.x + sn * .22, .7, c.z - cs * .22], [.21, .25, .045], cs, sn));
        }
        tryT('table', rayBox(ro, rd, [0, .7, TZ], [.63, .062, .41]));
        tryT('page', rayBox(ro, rd, [pg.x, TY + .004, pg.z], [PWH, .006, PHH], Math.cos(pg.a), Math.sin(pg.a)));
        tryT('cupA', rayBox(ro, rd, [CUPA[0], TY + .045, CUPA[1]], [.06, .05, .06])); tryT('cupB', rayBox(ro, rd, [CUPB[0], TY + .045, CUPB[1]], [.06, .05, .06]));
        const la = lampAxis(), hc = [LC[0] + la[0] * .08, LC[1] + la[1] * .08, LC[2] + la[2] * .08];
        tryT('lamp', rayBox(ro, rd, hc, [.12, .12, .12])); tryT('lamp', rayBox(ro, rd, [(LB[0] + LC[0]) / 2, (TY + LC[1]) / 2, (LB[1] + LC[2]) / 2], [.07, .19, .07]));
        tryT('win', rayBox(ro, rd, [WX, 1.5, 2.74], [.5, .55, .06]));
        tryT('door', rayBox(ro, rd, [DXC, 1, 2.72], [.4, 1.01, .04]));
        best.pt = [ro[0] + rd[0] * best.t, ro[1] + rd[1] * best.t, ro[2] + rd[2] * best.t]; best.rd = rd;
        if (best.k === 'table') best.k = null;
        return best;
      };
      const onPlane = (px_, py_, y) => { const rd = ray(px_, py_), t = (y - cm.ro[1]) / rd[1]; return rd[1] < -.02 && t > 0 && t < 9 ? [cm.ro[0] + rd[0] * t, cm.ro[2] + rd[2] * t] : null };
      // a chair cannot go through the table, or the other chair, or the walls
      const keep = (o, x, z) => {
        x = clamp(x, -1.55, 1.55); z = clamp(z, .9, 2.05);
        const qx = x, qz = z - TZ, ex = .62 + .17, ez = .4 + .17;
        if (Math.abs(qx) < ex && Math.abs(qz) < ez) { if (ex - Math.abs(qx) < ez - Math.abs(qz)) x = (qx < 0 ? -1 : 1) * ex; else z = TZ + (qz < 0 ? -1 : 1) * ez }
        const ot = o === c1 ? c2 : c1, d = Math.hypot(x - ot.x, z - ot.z); if (d < .52 && d > 0) { x = ot.x + (x - ot.x) / d * .52; z = ot.z + (z - ot.z) / d * .52 }
        return [x, z];
      };
      const leanIn = () => { if (st.lean || st.gone) return; st.lean = 1; s?.lean() };
      const leanOut = () => { if (!st.lean) return; st.lean = 0; ta.blur(); s?.lean() };
      const leave = (list, at, ms) => { if (st.gone) return; st.gone = true; st.exit = at; leanOut(); H.after(ms, () => H.go(H.fresh(list))) };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.gone) return;
        const h = pick(e.clientX, e.clientY), k = h.k; st.drag = null;
        if (st.lean) { if (k === 'page') st.drag = { k: 'page', still: true, moved: 0, x: e.clientX, y: e.clientY }; else leanOut(); return }
        if (k === 'c1' || k === 'c2') { const o = k === 'c1' ? c1 : c2; st.drag = { k, o, y: clamp(h.pt[1], .1, .9), gx: h.pt[0] - o.x, gz: h.pt[2] - o.z }; o.t = 0 }
        else if (k === 'page') { st.drag = { k, o: pg, y: TY, gx: h.pt[0] - pg.x, gz: h.pt[2] - pg.z, moved: 0, x: e.clientX, y0: e.clientY }; pg.t = 0 }
        else if (k === 'lamp') { st.drag = { k, x: e.clientX, y: e.clientY, x0: lamp.tx, z0: lamp.tz }; lamp.t = 0; s?.spring() }
        else if (k === 'cupA' || k === 'cupB') { const i = k === 'cupA' ? 0 : 1; st.sm[i] = Math.min(2.2, st.sm[i] + .9); s?.cup(i) }
        else if (k === 'win') {
          st.winT = 0;
          if (st.op < .5) { st.open = 1; st.gust = .6; s?.sash(1); H.disarm(); H.arm('win') }   // the first touch lets the air in
          else if (h.pt[1] > 1.56) { st.open = 0; s?.sash(0); H.disarm() }
          else if (!H.arm('win')) { st.gust = 1; s?.gust() }
          else { st.gust = 1.6; s?.gust(); leave(['dusk', 'garden', 'snow', 'starlings'], [WX, 1.35, 2.7], 900) }
        } else if (k === 'door') {
          if (!H.arm('door')) { st.door = 1; s?.creak(); const tok = ++st.dtok; H.after(9000, () => { if (!st.gone && tok === st.dtok) { st.door = 0; H.after(900, () => s?.latch()) } }) }
          else { st.door = 1.9; st.dtok++; s?.creak(); leave(['hotel', 'stairwell', 'rooms', 'kitchen', 'waiting'], [DXC, 1.3, 2.7], 800) }
        } else H.disarm();
      });
      H.on(window, 'pointermove', e => {
        const d = st.drag; if (!d) return;
        if (d.k === 'lamp') {
          let x = d.x0 + (e.clientX - d.x) / innerHeight * 3.4, z = d.z0 + (d.y - e.clientY) / innerHeight * 3.4;
          const dx = x - lamp.hx, dz = z - lamp.hz, r = Math.hypot(dx, dz); if (r > .95) { x = lamp.hx + dx / r * .95; z = lamp.hz + dz / r * .95 }
          lamp.tx = x; lamp.tz = z; lamp.t = 0;
        } else if (d.still) d.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
        else {
          const q = onPlane(e.clientX, e.clientY, d.y); if (!q) return; const o = d.o; o.t = 0;
          if (d.k === 'page') { d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y0)); if (d.moved < 6) return; o.tx = clamp(q[0] - d.gx, -.44, .44); o.tz = clamp(q[1] - d.gz, TZ - .27, TZ + .27) }
          else [o.tx, o.tz] = keep(o, q[0] - d.gx, q[1] - d.gz);
        }
      });
      const up = () => {
        const d = st.drag; st.drag = null; if (!d) return;
        if (d.k === 'page' && d.moved < 6) { leanIn(); ta.focus({ preventScroll: true }) }
        if (d.k === 'lamp') s?.spring();
      };
      H.on(window, 'pointerup', up); H.on(window, 'pointercancel', () => { st.drag = null });
      H.on(window, 'keydown', e => {
        if (st.gone) return;
        if (e.key === 'Escape') return leanOut();
        if (e.target !== ta && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { leanIn(); ta.focus({ preventScroll: true }) }
      });
      // has the hand strayed far enough from a thing that it can put itself back?
      const watched = (o3, o) => { if (st.drag && st.drag.o === o) return true; if (H.touch) return false; const [x, y, z] = proj(o3); return z > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight && Math.hypot(P.x - x, P.y - y) < Math.min(innerWidth, innerHeight) * .24 };
      const settle = (o, dt, held, o3, rate) => {
        o.t += dt;
        const k = Math.min(1, dt * rate), ox = o.x, oz = o.z; o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k;
        const dx = o.x - ox, dz = o.z - oz;
        if (held) o.a = clamp(o.a + clamp((held.gx * dz - held.gz * dx) * (o === pg ? 14 : 5), -.12, .12), o.ha - (o === pg ? .7 : 1.5), o.ha + (o === pg ? .7 : 1.5));
        else if (o.t > 16 && !watched(o3, o) && (Math.abs(o.tx - o.hx) + Math.abs(o.tz - o.hz) + Math.abs(o.a - o.ha) > .0005)) {   // nobody is looking. it goes back to where it always is
          const r = 1 - Math.exp(-dt * .9); o.tx += (o.hx - o.tx) * r; o.tz += (o.hz - o.tz) * r; o.a += (o.ha - o.a) * r;
          if (Math.abs(o.tx - o.hx) + Math.abs(o.tz - o.hz) + Math.abs(o.a - o.ha) < .002) { o.tx = o.x = o.hx; o.tz = o.z = o.hz; o.a = o.ha }
          return 0;
        }
        return Math.hypot(dx, dz) / Math.max(dt, .001);
      };
      camera();
      H.loop(dt => {
        st.t += dt;
        // the lamp, ticking as it cools. it has only just been left
        if (st.t >= st.nextTick) { st.tk = 1; st.nTick++; st.nextTick += Math.min(13, 1.6 + st.nTick * .4) + tickR() * 2.4; s?.tick() }
        st.tk = Math.max(0, st.tk - dt * 8);
        const LT = (1 - .12 * (1 - Math.exp(-st.t / 70))) * (1 - .06 * st.tk);
        const d = st.drag;
        const v1 = settle(c1, dt, d?.o === c1 && d, [c1.x, .5, c1.z], 12), v2 = settle(c2, dt, d?.o === c2 && d, [c2.x, .5, c2.z], 12), v3 = settle(pg, dt, d?.o === pg && d, [pg.x, TY, pg.z], 18);
        if (st.lean) pg.t = 0;
        s?.move(d && (d.o === c1 || d.o === c2) ? Math.max(v1, v2) : 0, d?.o === pg ? v3 : 0);
        // the lamp's head on its stiff joint: it gives, and trembles, and holds
        lamp.t += dt;
        if (!d || d.k !== 'lamp') { if (lamp.t > 16 && !watched(LC, lamp)) { const r = 1 - Math.exp(-dt * .7); lamp.tx += (lamp.hx - lamp.tx) * r; lamp.tz += (lamp.hz - lamp.tz) * r } }
        for (let n = Math.ceil(dt / .012), h = dt / n, i = 0; i < n; i++) { lamp.vx += ((lamp.tx - lamp.x) * 90 - lamp.vx * 8) * h; lamp.x += lamp.vx * h; lamp.vz += ((lamp.tz - lamp.z) * 90 - lamp.vz * 8) * h; lamp.z += lamp.vz * h }
        // the window, the door
        st.winT += dt; if (st.open && st.winT > 45 && !st.gone && !(H._arm && H._arm.k === 'win') && !watched([WX, 1.5, 2.7], st)) st.open = 0;
        st.op += (st.open - st.op) * Math.min(1, dt * 3.2); st.gust = Math.max(0, st.gust - dt * (st.gone ? 0 : .22));
        for (let n = Math.ceil(dt / .012), h = dt / n, i = 0; i < n; i++) { st.dv += ((st.door - st.dr) * 22 - st.dv * 7) * h; st.dr += st.dv * h }
        st.sm[0] += (.3 - st.sm[0]) * Math.min(1, dt * .35); st.sm[1] += (.8 - st.sm[1]) * Math.min(1, dt * .35);
        // your writing does not stay. from the first word forward
        if (mine.length && st.t - lastKey > 14) { st.fadeT -= dt; if (st.fadeT <= 0) { st.fadeT = .34; const m = mine.find(m => !m.die); if (m) { m.die = st.t; dirty = true } } }
        inkT -= dt; if (dirty && inkT <= 0) { inkT = .045; ink() }
        // the eye
        st.le += clamp(st.lean - st.le, -dt * .9, dt * .9); st.ex += ((st.exit ? 1 : 0) - st.ex) * Math.min(1, dt * 1.4);
        if (!H.touch) { st.par[0] += (P.nx - P0[0] - st.par[0]) * Math.min(1, dt * 2.5); st.par[1] += (P.ny - P0[1] - st.par[1]) * Math.min(1, dt * 2.5) }
        camera();
        const k = st.gone || H.touch ? null : pick(P.x, P.y).k;
        stage.style.cursor = d && !d.still ? 'grabbing' : st.lean ? (k === 'page' ? 'text' : '') : k ? 'pointer' : '';
        s?.set(st.op, st.gust, LT);
        const ch = c => [c.x, c.z, Math.cos(c.a), Math.sin(c.a)];
        g?.draw({ RO: cm.ro, WW: cm.ww, SH: cm.sh, FOC: cm.foc, LA: lampAxis(), C1: ch(c1), C2: ch(c2), PG: ch(pg), SM: st.sm, OPEN: st.op, GUST: st.gust, DR: st.dr, LT });
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 170, .7, H.gain(.05, bus)));   // the room, which is only a room
      const hum = H.gain(.004, bus); H.osc('sine', 100, hum); H.osc('sine', 200.3, H.gain(.35, hum));   // the filament
      // the window: air, and whatever is out there
      const air = H.gain(0, bus), wob = H.gain(.7, air), af = H.filter('bandpass', 430, .45, wob); H.noise(af); H.lfo(.13, 130, af.frequency); H.lfo(.21, .3, wob.gain);
      const far = H.gain(0, bus), ff = H.filter('lowpass', 420, .6, far); [146.8, 147.5, 220.4, 277.9].forEach((f, i) => H.osc('sine', f, H.gain(i < 2 ? .5 : .22, ff)));
      let op = 0;
      H.sometimes(5000, 13000, () => { if (op > .5) H.tone(H.pick([587.3, 660, 880, 440]) * (1 + Math.random() * .004), .006, 2.5, 7, 'sine', far) });   // a bell, or a buoy, or a gate
      const scr = H.gain(0, bus), chat = H.gain(.6, scr); H.noise(H.filter('bandpass', 250, 1.6, chat)); H.noise(H.filter('bandpass', 900, 3, H.gain(.25, chat))); H.lfo(27, .4, chat.gain);
      const sl = H.gain(0, bus); H.noise(H.filter('highpass', 2600, .5, sl));
      s = {
        set(o, gu, lt) { op = o; const t = ac.currentTime; air.gain.setTargetAtTime(o * .075 + gu * .09, t, .25); far.gain.setTargetAtTime(o * .5, t, .8); hum.gain.setTargetAtTime(.004 * lt, t, .5) },
        move(v, pv) { const t = ac.currentTime; scr.gain.setTargetAtTime(H.clamp(v * .14, 0, .12), t, .05); sl.gain.setTargetAtTime(H.clamp(pv * .1, 0, .02), t, .04) },
        tick() { const f = 2900 + Math.random() * 900; H.blip(f, .1, .012, 'triangle'); H.blip(f * 2.41, .05, .005, 'sine'); H.thud(5200, .015, .02) },
        pen() { H.thud(2200 + Math.random() * 1800, .05 + Math.random() * .03, .016) },
        lean() { H.hush(700, .6, .02, .25, .9) },
        cup(i) { const f = 2700 + i * 240 + Math.random() * 200; H.blip(f, .7, .02, 'sine'); H.blip(f * 2.76, .25, .008, 'sine'); H.thud(4200, .03, .016) },
        spring() { H.blip(1500 + Math.random() * 500, .07, .005, 'triangle'); H.thud(700, .05, .02) },
        sash(upw) { H.thud(190, .5, .1); H.thud(90, .4, .08, bus, .05); H.after(420, () => H.thud(upw ? 240 : 130, .12, .09)) },
        gust() { H.hush(520, .5, .06, .5, 2.4); H.hush(1400, .7, .015, .7, 2) },
        creak() { const t = ac.currentTime, o = ac.createOscillator(), f = H.filter('bandpass', 900, 5), gg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(96, t + .5); o.frequency.linearRampToValueAtTime(70, t + .9); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.05, t + .15); gg.gain.linearRampToValueAtTime(0, t + .95); o.connect(f).connect(gg).connect(bus); o.start(t); o.stop(t + 1); H.thud(1700, .03, .04) },
        latch() { H.thud(150, .3, .1); H.thud(1900, .03, .03, bus, .04) },
      };
    }
  });
}
