// The rain check: a table for two by a café window at night, in the rain. The other chair is empty. Their coffee has a heart in it, untouched.
// Your phone is on the table: they are so sorry, it has been a crazy week. Your messages are delivered, never read. Sometimes they are typing, and then they are not.
// The clock runs too fast while you sit. The café empties around you, the lights go down, a chair goes up on a table. It is raining inside your cup.
// The receipt says RAIN CHECK and remembers every evening you waited. The waiter knows you now.
{
  let s = null;
  const FRAG = `
uniform vec4 WIN;uniform vec3 CA,CB,CK;uniform vec2 CH,NT;
uniform float DX,F,LT,PPL,STM,PRES,RAIN,STIR,RIPT,DAY,OPEN,CUP,MONEY,DK,TM,TRX,HOV,BEL;
uniform sampler2D FG;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
float sgd(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float b2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float ell(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
float fill(float d,float w){return smoothstep(w,-w,d);}
// rain on the glass (after BigWings' Heartfelt)
vec3 N13(float p){vec3 p3=fract(vec3(p)*vec3(.1031,.11369,.13787));p3+=dot(p3,p3.yzx+19.19);return fract(vec3((p3.x+p3.y)*p3.z,(p3.x+p3.z)*p3.y,(p3.y+p3.z)*p3.x));}
float N1(float t){return fract(sin(t*12345.564)*7658.76);}
float saw(float b,float t){return smoothstep(0.,b,t)*smoothstep(1.,b,t);}
vec2 layer(vec2 uv,float t){
  vec2 UV=uv;uv.y+=t*.75;vec2 a=vec2(6.,1.),grid=a*2.,id=floor(uv*grid);
  uv.y+=N1(id.x);id=floor(uv*grid);vec3 n=N13(id.x*35.2+id.y*2376.1);vec2 st=fract(uv*grid)-vec2(.5,0.);
  float x=n.x-.5,y=UV.y*20.;x+=sin(y+sin(y))*(.5-abs(x))*(n.z-.5);x*=.7;
  y=(saw(.85,fract(t+n.z))-.5)*.9+.5;
  float drop=smoothstep(.4,0.,length((st-vec2(x,y))*a.yx));
  float r=sqrt(smoothstep(1.,y,st.y)),cd=abs(st.x-x),tr=smoothstep(.23*r,.15*r*r,cd),front=smoothstep(-.02,.02,st.y-y);tr*=front*r*r;
  float yy=fract(UV.y*10.)+(st.y-.5);float dl=smoothstep(.3,0.,length(st-vec2(x,yy)));
  return vec2(drop+dl*r*front,tr);
}
float stat(vec2 uv,float t){uv*=40.;vec2 id=floor(uv);uv=fract(uv)-.5;vec3 n=N13(id.x*107.45+id.y*3543.654);return smoothstep(.3,0.,length(uv-(n.xy-.5)*.7))*fract(n.z*10.)*saw(.025,fract(t+n.z));}
vec2 drops(vec2 uv,float t){vec2 m1=layer(uv,t),m2=layer(uv*1.85,t)*.75;return vec2(smoothstep(.3,1.,stat(uv,t)*1.3+stat(uv*.62+5.3,t*.6+.4)*1.1+m1.x+m2.x),max(m1.y,m2.y));}   // runners, and small still beads between them
// a light seen through wet glass: a disc the size of how out of focus it is
vec3 bok(vec2 q,vec2 c,float r,vec3 col,float b){float R0=r+b*.04,d=length(q-c);
  return col*(smoothstep(R0,R0*.82-.001,d)*(.75+.25*smoothstep(R0*.3,R0,d))*pow(r/R0,1.1)+.0018*r/(d*d+.0003)*(1.-b*.5));}
// the street outside: the building across the way, lamps, a neon sign, cars, all wet
vec3 street(vec2 q,float b){
  float s=.002+b*.03;
  vec3 c=mix(vec3(.02,.024,.045),vec3(.06,.045,.055),smoothstep(.45,.1,q.y));
  if(DAY>.01)c=mix(c,mix(vec3(.62,.63,.66),vec3(.4,.43,.5),q.y*2.)*(.86+.3*fbm(q*vec2(2.5,6.)+vec2(T*.006,0.))),DAY);   // a low sky, moving
  float bi=floor((q.x+5.)/.34),roof=.25+.14*h2(vec2(bi,7.));
  float fac=smoothstep(s,-s,q.y-roof);
  float bf=fract((q.x+5.)/.34);
  vec3 fc=mix(vec3(.02,.017,.02),vec3(.25,.24,.24)*(.62+.6*h2(vec2(bi,3.)))*mix(vec3(1.08,.93,.84),vec3(.86,.95,1.06),h2(vec2(bi,17.)))*(1.-.3*smoothstep(.04+b*.1,.0,min(bf,1.-bf))),DAY);   // by day each front is its own brick, its own stone
  vec2 wg=vec2((q.x+5.)/.04,(q.y-.04)/.05),wi=floor(wg),wf=fract(wg)-.5;
  float wr=length(max(abs(wf)-vec2(.2,.26)*(1.-b*.85),0.)),sg=.03+b*.32,win=exp(-wr*wr/(sg*sg))*(1.-b*.45)*smoothstep(.05,.08,q.y)*smoothstep(roof-.01,roof-.04,q.y);
  float lit=step(.62+F*.25,h2(wi+bi*3.1));
  vec3 wc=mix(vec3(1.,.64,.34),vec3(.55,.72,1.),step(.82,h2(wi*1.7)))*(.35+.3*h2(wi.yx))*lit*(1.-DAY*.75);
  fc=mix(fc,fc*.6+wc+vec3(.04,.045,.05)*DAY,win);
  if(DAY>.01){float sb=.003+b*.02,bx=(bf-.5)*.34,k=h2(vec2(bi,11.));   // by day: shop windows lit against the grey, an awning over each
    fc=mix(fc,vec3(.85,.66,.42)*(.45+.4*h2(vec2(bi,13.))),fill(b2(vec2(bx,q.y-.046),vec2(.07+.06*h2(vec2(bi,19.)),.03)),sb)*DAY*.8*step(.2,h2(vec2(bi,23.))));
    vec3 awc=k<.35?vec3(.5,.14,.11):k<.7?vec3(.13,.3,.24):vec3(.62,.5,.24);
    fc=mix(fc,awc*(.75+.25*step(.5,fract(q.x*70.))),fill(b2(vec2(bx,q.y-.09),vec2(.09+.06*h2(vec2(bi,19.)),.011)),sb)*DAY*.9*step(.45,h2(vec2(bi,29.))));}
  c=mix(c,fc,fac);
  c+=vec3(1.,.55,.25)*.07*exp(-pow((q.y-.035)/(.02+b*.03),2.))*(1.-DAY*.6)*(1.-F*.5);
  float road=smoothstep(s,-s,q.y);
  c=mix(c,mix(vec3(.012,.012,.02),vec3(.27,.28,.31),DAY),road);
  if(DAY>.01){float sb=.003+b*.02;
    c+=road*DAY*(vec3(.2,.21,.23)*n2(vec2(q.x*26.,q.y*5.))-.06);   // the wet road holds the sky in long smears
    for(int k=0;k<2;k++){float fk=float(k),ph=fract(T*(.05+.025*fk)+fk*.5),x=(ph*3.-1.5)*(fk<.5?1.:-1.);   // the cars have bodies by day
      float cb=min(b2(q-vec2(x,.004),vec2(.07,.014))-.006,b2(q-vec2(x-.008*(fk<.5?1.:-1.),.03),vec2(.036,.008))-.008);
      c=mix(c,(fk<.5?vec3(.1,.12,.16):vec3(.2,.07,.06)),fill(cb,sb)*DAY*.9);}
    for(int k=0;k<3;k++){float fk=float(k),dir=fk==1.?-1.:1.,ph=fract(T*(.009+.004*fk)+fk*.41+.2),x=(ph*3.8-1.9)*dir;   // people going past under umbrellas, none of them her
      vec2 u=q-vec2(x,-.014+.0015*sin(T*(5.+fk)+fk));
      float um=max(length(u-vec2(0.,.047))-.026,.051-u.y),bd=b2(u-vec2(0.,.025),vec2(.0065,.027));
      vec3 uc=fk<.5?vec3(.56,.1,.08):fk<1.5?vec3(.07,.08,.1):vec3(.72,.6,.22);
      c=mix(c,vec3(.07,.07,.08),fill(bd,sb)*DAY*.85);c=mix(c,uc,fill(um,sb)*DAY*.92);
      c=mix(c,c*.55+uc*.2,road*exp(-abs(u.x)*110.)*DAY*.6);}}
  vec3 L=vec3(0.);
  for(int k=0;k<5;k++){float x=-1.2+float(k)*.62+.05*sin(float(k)*4.);vec3 lc=vec3(1.,.56,.22)*(1.-DAY*.85);
    L+=bok(q,vec2(x,.215),.009,lc*5.,b);L+=lc*road*exp(-abs(q.x-x)*(70.-b*55.))*exp(q.y*12.)*.35;
    if(DAY>.01)c=mix(c,vec3(.06,.07,.07),DAY*.85*max(fill(abs(q.x-x)-.0022,.002+b*.012)*step(-.005,q.y)*step(q.y,.215),fill(b2(q-vec2(x+.012,.217),vec2(.014,.004)),.002+b*.012)));}   // the lamp posts, unlit
  float fl=step(.08,fract(sin(floor(T*7.)*91.7)*43.1));
  float nd=b2(q-vec2(.3,.085),vec2(.06,.006));vec3 nc=vec3(1.,.22,.5)*fl*(1.-DAY*.5);
  L+=nc*(fill(nd,.002+b*.03)*.9+.0008/(max(nd,0.)*max(nd,0.)+.0006)*.12);
  L+=nc*road*exp(-pow(max(abs(q.x-.3)-.05,0.)*(40.-b*30.),2.))*.25;
  float nd2=b2(q-vec2(-.62,.06),vec2(.008,.035));L+=vec3(.3,.85,1.)*(fill(nd2,.002+b*.03)*.7+.0004/(max(nd2,0.)*max(nd2,0.)+.0004)*.12)*(1.-DAY*.6);
  vec3 tc=mix(vec3(1.,.14,.06),vec3(.2,1.,.5),step(.5,fract(T/22.)));
  L+=bok(q,vec2(-.28,.13),.005,tc*2.5,b)+tc*road*exp(-abs(q.x+.28)*(60.-b*40.))*.18;
  for(int k=0;k<2;k++){float fk=float(k),ph=fract(T*(.05+.025*fk)+fk*.5),x=(ph*3.-1.5)*(fk<.5?1.:-1.);
    float vis=smoothstep(0.,.1,ph)*smoothstep(1.,.9,ph);vec3 cc=fk<.5?vec3(1.,.93,.8)*2.5:vec3(1.,.1,.05)*1.6;
    L+=(bok(q,vec2(x-.035,-.012),.005,cc,b)+bok(q,vec2(x+.035,-.012),.005,cc,b))*vis;
    L+=cc*road*exp(-abs(q.x-x)*(22.-b*15.))*.1*vis;}
  // rain falling in the street light
  float cx=floor(q.x*300.);L+=vec3(.7,.6,.5)*step(.993,h2(vec2(cx,floor(q.y*18.+T*22.+h2(vec2(cx,1.))*30.))))*.12*(1.-b)*(1.-DAY*.5);
  return c+L;
}
vec2 LPp;
vec3 lightAt(vec2 p){vec2 d=p-LPp;return vec3(1.,.78,.55)*LT*(.48+1.2/(1.+dot(d,d)*7.))*(1.-DK*.88)+vec3(.5,.55,.62)*DAY*.75+vec3(.05,.065,.1)*(1.-DAY)*.7;}
float heart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;vec2 k=.5*vec2(max(p.x+p.y,0.));return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-k,p-k)))*sign(p.x-p.y);}
// a cup on a saucer: yours, or theirs
void cup(inout vec3 col,vec2 p,vec3 C,float mine,float hov){
  vec2 q=(p-C.xy)/C.z;float px=.006/C.z;vec3 li=lightAt(p);const float HB=.95,SY=-.93;   // body height; the saucer's centre
  col*=1.-.5*fill(ell(q-vec2(.16,SY-.12),vec2(1.75,.68)),.45);col*=1.-.4*fill(ell(q-vec2(.05,SY-.06),vec2(1.5,.56)),.08);   // shadow on the marble
  vec3 por=vec3(1.,.97,.9)*1.7*(1.+hov*.15);vec3 ink=vec3(.1,.07,.05)*li;
  float se=ell(q-vec2(0.,SY-.07),vec2(1.45,.55));   // the saucer's edge, its thickness
  col=mix(col,por*li*.42,fill(se,px));
  float sa=ell(q-vec2(0.,SY),vec2(1.48,.58));
  col=mix(col,ink,fill(sa-px,px)*.55);
  if(sa<px){vec3 sc=por*(.72+.28*smoothstep(-.6,.2,q.y-SY));float wl=ell(q-vec2(0.,SY+.01),vec2(.98,.37));
    sc*=1.-.22*fill(wl,.08)*smoothstep(-.4,.2,q.y-SY);   // the well, shaded on its far side
    sc*=1.-.35*fill(ell(q-vec2(.1,SY-.02),vec2(.8,.3)),.2);   // the cup's own shadow in it
    sc+=.3*smoothstep(.06,.0,abs(ell(q-vec2(0.,SY+.015),vec2(1.4,.52))))*step(SY,q.y);
    col=mix(col,sc*li,fill(sa,px));}
  if(mine>.5){float sp=min(sgd(q,vec2(.8,SY-.24),vec2(1.35,SY-.1))-.035,ell(q-vec2(.66,SY-.28),vec2(.15,.07)));
    col=mix(col,vec3(.55,.55,.58)*li*(.7+.6*smoothstep(.03,-.03,sgd(q,vec2(.8,SY-.22),vec2(1.35,SY-.08))-.01)),fill(sp,px));
    if(MONEY>0.){for(int i=0;i<3;i++){float fi=float(i);vec2 cq=q-vec2(-1.6+fi*.28,SY-.4-.07*fi);float cd=ell(cq,vec2(.15,.065));
      col=mix(col,mix(vec3(.75,.6,.3),vec3(.7,.7,.72),step(1.,fi))*li*(.7+.5*smoothstep(.0,.06,cq.y)),fill(cd,px)*MONEY);}
      float bd=b2(vec2(q.x+1.3,q.y-SY+.72)+vec2(.0,q.x*.08),vec2(.45,.13));col=mix(col,vec3(.5,.56,.46)*li*(.85+.15*n2(q*30.)),fill(bd,px)*MONEY);}
  }
  // the handle, then the body
  vec2 hq=q-vec2(.98,-.4);float hd=abs(ell(hq,vec2(.34,.3)))-.085;if(q.x<.82)hd=1.;
  col=mix(col,ink,fill(hd-px,px)*.55);col=mix(col,por*li*(.55+.4*smoothstep(-.2,.25,hq.y)),fill(hd,px));
  float t=clamp(-q.y/HB,0.,1.),w=mix(1.,.64,pow(t,1.7));
  float bd=max(abs(q.x)-w,max(q.y,-q.y-HB));bd=min(bd,ell(q-vec2(0.,-HB),vec2(.64,.26)));
  col=mix(col,ink,fill(bd-px,px)*.55);
  if(bd<px){float u=clamp(q.x/w,-1.,1.),cyl=sqrt(max(1.-u*u,0.));
    vec3 bc=por*(.28+.62*pow(cyl,.8))*(1.-.3*t);   // round, lit from the lamp above
    bc*=.8+.2*smoothstep(-.6,.6,u);
    bc+=.5*smoothstep(.07,.0,abs(u-.42))*(1.-t*.6)+.18*smoothstep(.12,.0,abs(u+.75))*(1.-DAY)*vec3(.6,.7,1.);   // the lamp; the window behind
    bc*=1.-.45*smoothstep(.72,1.,t);   // where it meets the saucer
    bc=bc*li+vec3(.05,.06,.09)*(1.-DAY)*smoothstep(.0,-.8,u);
    col=mix(col,bc,fill(bd,px));}
  // the rim, and what is inside
  float ro=ell(q,vec2(1.,.42));
  col=mix(col,ink,fill(ro-px,px)*.55);
  if(ro<px){col=mix(col,por*li*1.15+vec3(.12,.1,.08)*LT*smoothstep(.0,.4,q.y),fill(ro,px));
    float ri=ell(q,vec2(.9,.36));
    if(ri<px){float lvl=mine>.5?.16:.05;vec3 wallc=por*li*mix(.45,.8,smoothstep(-.3,.3,q.x));
      if(mine>.5)wallc=mix(wallc,vec3(.4,.25,.15)*li,.6*smoothstep(.02,.0,abs(ell(q-vec2(0.,-.06),vec2(.88,.34)))));
      vec3 ic=wallc;
      vec2 lq=q-vec2(0.,-lvl);float ld=ell(lq,vec2(.86,.33));
      if(ld<px){vec2 e=lq/vec2(.86,.33);float le=length(e);
        vec3 cc=vec3(.09,.045,.022);
        if(mine>.5){float an=atan(e.y,e.x),sw=.5+.5*sin(an*2.+le*9.-STIR);cc=mix(cc,vec3(.34,.2,.1),sw*smoothstep(.95,.3,le)*.5);
          float rip=0.;
          for(int k=0;k<6;k++){float kk=float(k),tt=T*(.5+RAIN*1.6)+kk*.37,id=floor(tt),ag=fract(tt);
            vec2 rp=(vec2(h2(vec2(id,kk)),h2(vec2(kk,id+3.)))-.5)*1.3;float dd=length(e-rp);
            rip+=sin((dd-ag*.5)*55.)*exp(-pow((dd-ag*.45)*8.,2.))*(1.-ag)*step(length(rp),.85);}
          float dd=length(e);rip+=sin((dd-RIPT*.7)*45.)*exp(-pow((dd-RIPT*.7)*7.,2.))*exp(-RIPT*1.3)*2.;
          cc+=vec3(.3,.33,.42)*rip*.22*(1.+(1.-DAY)*.5);
          cc+=vec3(.22,.25,.32)*(1.-DAY*.4)*smoothstep(.1,.6,e.y)*fill(abs(e.x+.1)-.45,.15)*(1.+rip*.6)*.6;
        }else{
          cc=mix(cc,vec3(.5,.3,.15),smoothstep(.62,1.,le)*.8);
          float hf=heart((e-vec2(0.,-.55))*vec2(1.25,1.15)*(1.-F*.12));
          cc=mix(cc,vec3(.88,.76,.6),fill(hf,.03+F*.14)*(1.-F*.35)*(.85+.15*n2(e*20.)));
          cc+=vec3(.18,.2,.26)*(1.-DAY*.4)*smoothstep(.2,.7,e.y)*fill(abs(e.x+.1)-.45,.15)*.4;
        }
        ic=mix(ic,cc*mix(vec3(1.),li,.6),fill(ld,px));}
      col=mix(col,ic,fill(ri,px));}}
}
void main(){
  vec2 fc=gl_FragCoord.xy,p=(fc-.5*R)/R.y;
  vec2 pw=p+.0022*vec2(n2(p*vec2(80.,22.))-.5,n2(p*vec2(22.,80.)+3.)-.5);   // brush
  LPp=vec2(CH.x+.04,.42);
  vec3 col;
  vec2 par=(M-.5)*vec2(.025,.012);
  float xr=DX-.035,xm=(WIN.x+xr)*.5;
  bool inWin=pw.x>WIN.x&&pw.x<xr&&pw.y>WIN.z&&pw.y<WIN.w,inDoor=pw.x>DX&&pw.x<WIN.y&&pw.y>-.145&&pw.y<WIN.w;
  // the wall, warm plaster above, dark wood below
  vec3 wall=vec3(.3,.19,.12)*(.85+.25*fbm(pw*vec2(9.,5.)))*(1.-.15*fbm(pw*40.));
  if(pw.y<WIN.z-.014){wall=vec3(.1,.055,.032)*(.8+.3*fbm(vec2(pw.x*4.,pw.y*60.)));wall*=1.-.4*smoothstep(.43,.47,abs(fract(pw.x*7.)-.5));}
  col=wall*lightAt(pw);
  const float FLY=-.165;
  if(pw.y<FLY){float z=1./(.06-pw.y);vec2 fq=vec2(pw.x*z*1.6,z*2.);   // the floor: old boards, going away from you
    float bdx=fract(fq.x*2.);vec3 fl=vec3(.11,.06,.035)*(.7+.35*fbm(vec2(fq.x*2.,fq.y*14.)+floor(fq.x*2.)*7.))*(1.-.5*smoothstep(.45,.5,abs(bdx-.5)));
    fl*=lightAt(pw);fl+=vec3(1.,.72,.45)*LT*(1.-DK)*.05*exp(-pow((pw.x-LPp.x)*3.,2.));
    fl+=(vec3(.08,.09,.13)*(1.-DAY)+vec3(.16,.17,.19)*DAY)*smoothstep(.3,.0,FLY-pw.y)*step(WIN.x,pw.x)*step(pw.x,WIN.y)*.5;   // the window on the varnish
    fl+=vec3(.25,.3,.4)*OPEN*.35*smoothstep(.12,.0,abs(pw.x-(DX+WIN.y)*.5)-(WIN.y-DX)*.3)*smoothstep(.25,.0,FLY-pw.y);   // the street, under the door
    fl*=1.-.6*fill(ell(pw-vec2(NT.x+.015,-.205),vec2(.15,.022)),.03);   // under the next table
    fl*=1.-.5*fill(ell(pw-vec2(CH.x+.01,-.2),vec2(.2,.03)),.05);   // under their chair
    col=fl;}
  bool inDr=pw.x>DX&&pw.x<WIN.y;
  float bb=b2(pw-vec2(0.,FLY+.011),vec2(9.,.011));   // the skirting board
  if(!inDr){col=mix(col,vec3(.07,.04,.025)*lightAt(pw)*(.8+.5*smoothstep(.006,.011,pw.y-FLY)),fill(bb,.0012));col*=1.-.35*smoothstep(.01,.0,pw.y-FLY-.022)*step(FLY+.022,pw.y)*smoothstep(.03,.0,pw.y-FLY-.022);}
  if(inWin||inDoor){
    float t=T*.18;vec2 gp=p*.85;
    vec2 c=drops(gp,t);vec2 e=vec2(.0012,0.);
    vec2 n=vec2(drops(gp+e,t).x-c.x,drops(gp+e.yx,t).x-c.x);
    vec2 fu=vec2((p.x-WIN.x)/(xr-WIN.x),(p.y-WIN.z)/(WIN.w-WIN.z));
    float fog=inWin?texture2D(FG,fu).r:mix(.7,.15,OPEN)*smoothstep(WIN.w,-.1,p.y);
    float bl=mix(.18,1.,fog)*(1.-.55*DAY),bead=c.x;bl=mix(bl,.06,c.y*.85);   // where a drop has run, the glass is clear
    vec3 sc=street(p+par+n*1.3*(1.-bead),bl);
    vec2 gr=n/.0012;float gl=length(gr)+1e-4;vec2 gd=gr/gl;
    // each bead is a lens: the whole blurred street again, upside down and small and sharp
    if(bead>.02){vec3 mini=street(p+par+gd*min(gl*.0045,.3),min(bl+.25,.8));sc=mix(sc,mini*1.7+sc*.25+vec3(.012,.012,.016),smoothstep(.04,.3,bead));}
    // the room behind you, reflected: lamps going out one by one, people leaving
    vec3 rf=vec3(0.);
    for(int i=0;i<6;i++){float fi=float(i),on=i==0?1.:1.-smoothstep(.08+fi*.13,.12+fi*.13,F);
      vec2 lp=vec2(mix(WIN.x,WIN.y,(fi+.5)/6.)+.04*sin(fi*3.),.3-.025*mod(fi,2.));
      rf+=vec3(1.,.62,.3)*on*.0007/(dot(p-lp,p-lp)+.0005);}
    for(int i=0;i<5;i++){float fi=float(i),here=smoothstep(fi/5.,fi/5.+.1,PPL);
      vec2 hp=vec2(mix(WIN.x,WIN.y,(fi+.5)/5.)+.05*sin(fi*5.),.04+.03*sin(fi*2.));
      float hd=ell(p-hp-vec2(0.,.085),vec2(.027,.034)),bd=ell(p-hp,vec2(.075,.065));
      rf=mix(rf,rf*.4,fill(min(hd,bd),.012)*here*.8);rf+=vec3(1.,.62,.32)*.09*fill(hd+.006,.01)*here*smoothstep(-.02,.03,p.x-hp.x);}
    vec2 rq=p-vec2(CH.x+.02,.0);float rh=ell(rq-vec2(0.,.15),vec2(.04,.05)),rb=ell(rq,vec2(.1,.11));
    rf+=vec3(1.,.7,.45)*.13*PRES*fill(min(rh,rb),.03);   // in the glass, someone is sitting with you
    sc+=rf*LT*(1.-DK*.85)*(.65-.45*DAY);
    vec3 fogc=vec3(.12,.085,.06)*LT*(1.-DK*.8)+vec3(.42,.44,.47)*DAY+sc*.3;
    float haze=fog*(1.-c.x)*(1.-c.y*.9);
    sc=mix(sc,fogc,haze*(.6-.28*DAY))+vec3(.5,.45,.4)*haze*step(.985,h2(floor(p*500.)))*.08;
    sc*=1.-.6*smoothstep(.0,.1,bead)*smoothstep(.5,.14,bead);   // a thin dark rim
    vec3 glc=vec3(1.,.82,.6)*LT*(1.-DK*.8)+vec3(.85,.9,1.)*DAY;
    sc+=glc*(pow(max(dot(gd,vec2(.6,-.8)),0.),9.)*smoothstep(.2,.5,bead)*smoothstep(1.,.7,bead)*1.1   // the lamp, caught on its shoulder
      +pow(max(dot(gd,vec2(-.6,.8)),0.),3.)*smoothstep(.1,.35,bead)*smoothstep(.85,.4,bead)*.16);   // and a crescent of it pooled on the far side
    sc=mix(sc,sc*vec3(.82,.92,1.15)+vec3(.0,.01,.03),OPEN*.5);
    col=sc;
  }
  // frames: painted wood, the colour of a bottle in the dark
  vec3 frc=vec3(.05,.08,.06);
  float fr=1e3;
  fr=min(fr,b2(pw-vec2(WIN.x,(WIN.z+WIN.w)*.5+.01),vec2(.014,(WIN.w-WIN.z)*.5+.02)));
  fr=min(fr,b2(pw-vec2(xm,(WIN.z+WIN.w)*.5),vec2(.007,(WIN.w-WIN.z)*.5)));
  fr=min(fr,b2(pw-vec2((WIN.x+xr)*.5,WIN.w-.075),vec2((xr-WIN.x)*.5,.006)));
  fr=min(fr,b2(pw-vec2((xr+DX)*.5,(WIN.z+WIN.w)*.5),vec2((DX-xr)*.5+.008,(WIN.w-WIN.z)*.5+.02)));
  fr=min(fr,b2(pw-vec2((WIN.x+WIN.y)*.5,WIN.w+.004),vec2((WIN.y-WIN.x)*.5+.014,.014)));
  float dfr=b2(pw-vec2((DX+WIN.y)*.5,(WIN.w-.16)*.5),vec2((WIN.y-DX)*.5,(WIN.w+.16)*.5));
  fr=min(fr,max(dfr,-b2(pw-vec2((DX+WIN.y)*.5,(WIN.w-.16)*.5),vec2((WIN.y-DX)*.5-.022,(WIN.w+.16)*.5-.022))));
  fr=min(fr,b2(pw-vec2((DX+WIN.y)*.5,.0),vec2((WIN.y-DX)*.5,.006)));
  vec3 fcol=frc*lightAt(pw)*(.9+.3*fbm(pw*vec2(6.,60.)))+vec3(.05,.04,.03)*HOV*step(3.5,HOV)*step(HOV,4.5)*step(DX,pw.x);
  col=mix(col,fcol,fill(fr,.0015));
  col=mix(col,vec3(.6,.45,.25)*lightAt(pw)*.6,fill(b2(pw-vec2((DX+WIN.y)*.5,.0),vec2((WIN.y-DX)*.32,.0035)),.0015)*step(DX,pw.x));   // the brass push-bar
  // the sill
  float sl=b2(pw-vec2((WIN.x+xr)*.5,WIN.z-.008),vec2((xr-WIN.x)*.5+.03,.009));
  col=mix(col,vec3(.2,.12,.07)*lightAt(pw)*(1.+.6*smoothstep(-.01,.008,pw.y-WIN.z)),fill(sl,.0015));
  // the bell over the door
  vec2 bq=pw-vec2(DX+.04,WIN.w-.03);float ba=sin(T*14.)*BEL*.5;bq=mat2(cos(ba),-sin(ba),sin(ba),cos(ba))*bq;
  float bel=min(ell(bq-vec2(0.,-.012),vec2(.012,.014)),b2(bq-vec2(0.,-.022),vec2(.016,.003)));
  col=mix(col,vec3(.75,.55,.25)*lightAt(pw)*(.6+.8*smoothstep(-.01,.01,bq.x+.004))+vec3(.3,.2,.1)*BEL,fill(bel,.0015));
  // the clock, which is fast
  vec2 cq=pw-CK.xy;float cr=CK.z,cd=length(cq);
  col*=1.-.4*fill(length(cq+vec2(-.004,.006))-cr*1.08,.01);
  if(cd<cr*1.1){vec3 face=vec3(.86,.82,.7)*(.9+.1*fbm(cq*200.));
    float a=atan(cq.x,cq.y),k=fract(a/6.2832*12.+.5)-.5;face=mix(face,vec3(.08),fill(abs(k)*cd*.52-.0011,.0008)*step(cr*.76,cd)*step(cd,cr*.9));
    float ah=TM/720.*6.2832,am=TM/60.*6.2832,as=T*5.;
    vec2 dh=vec2(sin(ah),cos(ah)),dm=vec2(sin(am),cos(am)),ds=vec2(sin(as),cos(as));
    face=mix(face,vec3(.05),fill(sgd(cq,-dh*cr*.1,dh*cr*.5)-cr*.045,.0012));
    face=mix(face,vec3(.05),fill(sgd(cq,-dm*cr*.1,dm*cr*.78)-cr*.03,.0012));
    face=mix(face,vec3(.6,.08,.05),fill(sgd(cq,-ds*cr*.15,ds*cr*.85)-cr*.012,.001));
    face=mix(face,vec3(.4,.3,.15),fill(abs(cd-cr)-cr*.07,.0015));
    col=mix(col,face*lightAt(pw)*(1.+HOV*step(4.5,HOV)*.25),fill(cd-cr*1.07,.0015));}
  // the next table, where a chair goes up when you are not looking
  vec2 nq=(pw-vec2(NT.x,NT.y))/1.6;   // a table is wider than a chair
  float nt=min(min(ell(nq,vec2(.1,.018)),b2(nq-vec2(0.,-.04),vec2(.008,.04))),ell(nq-vec2(0.,-.08),vec2(.045,.01)));   // top, stem, foot on the boards
  vec3 dark=vec3(.035,.022,.018)*lightAt(pw)*2.;
  col=mix(col,dark+vec3(.42,.4,.36)*lightAt(pw)*smoothstep(-.012,.0,nq.y)*fill(ell(nq,vec2(.1,.018)),.002),fill(nt,.0015));
  if(CUP>0.){vec2 uq=nq-vec2(0.,.018);float ch=ell(uq,vec2(.075,.012));
    for(int i=0;i<4;i++){float fi=float(i),x=(fi<2.?-1.:1.)*(.06-.02*mod(fi,2.));ch=min(ch,sgd(uq,vec2(x,.0),vec2(x*1.25,.17))-.0035);}
    ch=min(ch,abs(ell(uq-vec2(.0,-.02),vec2(.065,.07)))-.004+step(-.02,uq.y));
    col=mix(col,dark*.6+vec3(.3,.18,.1)*LT*(1.-DK*.7)*smoothstep(.0,-.05,uq.x)*smoothstep(-.02,.1,uq.y),fill(ch,.0015)*CUP);}
  // their chair
  float CSC=1.25+.15*step(1.,R.x/R.y);vec2 c=(pw-vec2(CH.x,-.12))/CSC;   // their chair, at the size of a chair
  float hoop=abs(ell(c-vec2(0.,CH.y+.12-.115),vec2(.1,.1)))-.008;hoop=c.y<CH.y+.12-.115?1.:hoop;
  float ihp=abs(ell(c-vec2(0.,CH.y+.12-.13),vec2(.066,.068)))-.006;ihp=c.y<CH.y+.12-.13?1.:ihp;
  float posts=min(b2(vec2(abs(c.x)-.1,c.y-(CH.y+.12-.115)*.5),vec2(.008,(CH.y+.12-.115)*.5)),b2(vec2(abs(c.x)-.066,c.y-(CH.y+.12-.13+.03)*.5),vec2(.006,(CH.y+.12-.13-.03)*.5)));
  float rail=b2(c-vec2(0.,.03),vec2(.1,.005));
  float chd=min(min(hoop,ihp),min(posts,rail));
  float seat=ell(c-vec2(0.,-.03),vec2(.13,.022));
  chd=min(chd,b2(vec2(abs(c.x)-.1,c.y+.06),vec2(.008,.06)));   // the back legs, down behind the table
  col*=1.-.35*fill(min(chd,seat)-.012,.03)*step(.0,pw.y-FLY);   // its shadow on the wall
  vec3 wood=vec3(.14,.07,.035)*lightAt(pw)*(.7+.4*n2(pw*vec2(20.,200.)));
  col=mix(col,wood*.7,fill(seat,.0015));
  col=mix(col,wood+vec3(.25,.15,.08)*LT*(1.-DK)*fill(abs(chd+.005)-.0015,.0015)*smoothstep(-.1,.2,c.y),fill(chd,.0015));
  col+=vec3(.05,.03,.02)*HOV*step(2.5,HOV)*step(HOV,3.5)*fill(min(chd,seat),.01);
  // someone, nearly
  float ph=ell(c-vec2(0.,.275),vec2(.042,.052)),pb=ell(c-vec2(0.,.13),vec2(.11,.13));
  float pr=smoothstep(.04,-.03,min(ph,pb))*PRES*(.75+.25*n2(pw*25.+T*.3));
  col=mix(col,col*.6+vec3(.5,.32,.18)*LT,pr*.35)+vec3(1.,.7,.42)*pr*.12;
  // the table: marble, and the lamp's pool of light on it
  vec2 tq=pw-vec2(0.,-.5);float td=ell(tq,vec2(TRX,.38));
  float rim=ell(tq+vec2(0.,.02),vec2(TRX,.38));
  if(min(td,rim)<.002){
    vec2 mq=vec2(pw.x*1.4,(pw.y+.5)*3.2);float v=fbm(mq*2.5+fbm(mq*1.5)*2.5);
    float vein=smoothstep(.016,.0,abs(v-.5)-.002)*.55+smoothstep(.05,.0,abs(fbm(mq*5.+3.)-.5))*.18;
    vec3 mc=vec3(.5,.48,.45)*(.9+.1*fbm(mq*14.))-vec3(.2,.2,.19)*vein;
    vec3 tc=mc*lightAt(pw);
    tc+=vec3(1.,.72,.45)*LT*(1.-DK)*.4*exp(-dot((pw-vec2(LPp.x,-.25))*vec2(1.,1.8),(pw-vec2(LPp.x,-.25))*vec2(1.,1.8))*7.);tc*=.6+.4*smoothstep(-.62,-.22,pw.y);
    tc+=(vec3(.05,.06,.1)*(1.-DAY)+vec3(.22,.23,.25)*DAY)*smoothstep(-.32,-.12,pw.y)*.9;   // the window, in the marble
    vec3 rc=vec3(.35,.25,.12)*lightAt(pw)*(.6+.4*smoothstep(-.2,.2,pw.x));
    col=mix(col,rc,fill(rim,.0015));
    col=mix(col,tc,fill(td,.0015));}
  // the cups
  cup(col,pw,CB,0.,HOV==2.?1.:0.);
  cup(col,pw,CA,1.,HOV==1.?1.:0.);
  // steam (until it stops) and the rain that falls only into your cup
  vec2 sq=(p-CA.xy)/CA.z;
  if(sq.y>0.&&sq.y<5.&&abs(sq.x)<2.){float sy=sq.y,sx=sq.x+sin(sy*1.3-T*.7)*.12*sy+OPEN*sy*.35;
    float wisp=smoothstep(.5,.78,fbm(vec2(sx*1.5,sy*.6-T*.4)))*exp(-sy*.55)*smoothstep(1.1,.1,abs(sx))*smoothstep(.1,.5,sy);
    col+=vec3(.8,.76,.7)*wisp*STM*.6*(.4+.6*LT);
    float cx=floor(sq.x*9.),sp=h2(vec2(cx,5.)),yy=fract(sq.y*.22+T*(1.1+sp)+sp*7.);
    col+=vec3(.6,.66,.78)*smoothstep(.15,.0,abs(fract(sq.x*9.)-.5))*smoothstep(.8,1.,yy)*step(abs(sq.x),.75)*step(.5,sp)*smoothstep(3.,.3,sy)*RAIN*.3;}
  // the lamp above you
  vec2 lq=pw-LPp;
  col=mix(col,vec3(.006),fill(b2(lq-vec2(0.,.06),vec2(.0012,.05)),.001));
  float shd=max(ell(lq,vec2(.075,.05)),-lq.y);
  col=mix(col,vec3(.04,.14,.08)*(.5+.6*smoothstep(-.06,.06,lq.x))*(.4+LT)+vec3(.5,.4,.15)*fill(abs(lq.y)-.004,.002),fill(shd,.0015));
  col+=vec3(1.,.72,.4)*LT*(1.-DK*.9)*(.0016/(dot(lq+vec2(0.,.006),lq+vec2(0.,.006))*vec2(1.,4.).y+.0016)*step(lq.y,.0)*.4+.03/(1.+dot(lq,lq)*50.));
  // grade: like film, a little sad
  col*=1.12;col=col/(1.+col*.55);
  float lu=dot(col,vec3(.3,.59,.11));
  col=mix(col,col*vec3(.78,.9,1.12),smoothstep(.22,.0,lu)*.55);col=mix(vec3(lu),col,.9);
  col=pow(col,vec3(.93,.95,1.));
  col*=.93+.1*n2(fc*vec2(.7,.25));
  col*=1.-.6*pow(dot(p*vec2(.75,1.),p*vec2(.75,1.)),1.15);
  col+=(h2(fc+fract(T*13.)*91.)-.5)*.05;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  const VM = ['hey, it\u2019s me, can\u2019t talk right now, leave a\u2014', 'hi! sorry, i\u2019m slammed this week. leave me a message and i\u2019ll call you back, promise.', 'hey, you\u2019ve reached me. i\u2019m probably running around somewhere. leave a message?', 'hey, it\u2019s me. i\u2019ll call you back. i always call you back.'];
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const fmt = m => { m = ((Math.floor(m) % 1440) + 1440) % 1440; const h = m / 60 | 0; return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' am' : ' pm') };
  const dur = min => { min = Math.round(min); return min < 60 ? min + ' min' : (min / 60 | 0) + ' h ' + (min % 60) + ' min' };
  const dstr = t => { const d = new Date(t); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  H.place('raincheck', {
    title: 'rain check', color: '#d0a060', wet: .3, out: 1400, noStill: true,
    enter() {
      s = null;
      const M = H.mem;
      M.rcWait = M.rcWait || 0; M.rcVisits = M.rcVisits || []; M.rcThread = M.rcThread || [];
      const back = M.rcVisits.length;
      const vis = { at: Date.now(), w: 0 }; M.rcVisits.push(vis); if (M.rcVisits.length > 40) M.rcVisits.shift(); H.save();
      const hr = new Date().getHours(), DAY0 = hr >= 8 && hr < 17 ? 1 : 0;
      const BASE = DAY0 ? 15 * 60 : 19 * 60 + 30, START = BASE + 14;   // when you were meant to meet; when you sat down
      const who = 'her';   // always her
      const g = H.shader(FRAG, { scale: .6 });
      // the fog on the glass, which you can write in, and which comes back
      const fc = document.createElement('canvas'), base = document.createElement('canvas'); fc.width = base.width = 160; fc.height = base.height = 100;
      const fx = fc.getContext('2d'), bx = base.getContext('2d'), gr = bx.createLinearGradient(0, 0, 0, 100);
      gr.addColorStop(0, '#8a8a8a'); gr.addColorStop(.5, '#c4c4c4'); gr.addColorStop(1, '#f4f4f4'); bx.fillStyle = gr; bx.fillRect(0, 0, 160, 100); fx.drawImage(base, 0, 0);
      let gl = null;
      if (g) { gl = g.gl; const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE) }
      // where everything is, in units of screen height from the centre
      let L;
      const sx = x => innerWidth / 2 + x * innerHeight, sy = y => innerHeight / 2 - y * innerHeight;
      const ux = px => (px - innerWidth / 2) / innerHeight, uy = py => (innerHeight / 2 - py) / innerHeight;
      const st = { gone: false, w: 0, extra: 0, said: {}, open: 0, op: 0, bel: 0, rain: .25, ripT: 9, stir: 0, pres: 0, look: 0, cool: 0, cup: 0, money: 0, dk: 0, hov: 0, glowT: 40 + Math.random() * 40, dotsT: 0, hearted: false, call: null, saved: Date.now() };
      // ---- the page: caption, the gilt word on the glass, the phone, the receipt ----
      H.el('style').textContent = `
#stage>.rc{position:absolute;inset:auto}
#stage>.rc-ph{left:50%;bottom:3vh}
#stage>.rc-rc{left:50%;top:50%}
#stage>.rc-cap{left:0;right:0;top:7vh;text-align:center;font:italic 16px/1.5 Georgia,serif;color:rgba(255,222,180,.9);text-shadow:0 0 12px #000,0 0 3px #000;pointer-events:none;transition:opacity 1.6s;opacity:0;padding:0 8vw}
.rc-gilt{font:italic 600 1px Georgia,serif;transform:translate(-50%,-50%) scaleX(-1);background:linear-gradient(180deg,#f3d58a,#a8772c 55%,#f0cf7c);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:.5;pointer-events:none;letter-spacing:.06em;white-space:nowrap}
.rc-mini{width:8.5vmin;height:17vmin;border-radius:1.3vmin;background:linear-gradient(155deg,#1b1c22,#060607 40%,#0b0b0e);border:1px solid #2a2a2c;box-shadow:0 10px 18px rgba(0,0,0,.65),0 0 0 2px #111;transform:translate(-50%,-50%) perspective(70vmin) rotateX(56deg) rotate(-13deg);cursor:pointer;overflow:hidden;z-index:3}
.rc-mini i{position:absolute;inset:3px;border-radius:6px;background:radial-gradient(120% 80% at 50% 20%,#283a5c,#0b1020);opacity:.18;transition:opacity 1.2s}
.rc-mini b{position:absolute;left:0;right:0;top:16px;text-align:center;font:600 11px -apple-system,Helvetica,sans-serif;color:#dde;opacity:.0;transition:opacity 1.2s}
.rc-mini u{position:absolute;left:6px;right:6px;top:40px;height:16px;border-radius:4px;background:rgba(255,255,255,.22);opacity:0;transition:opacity 1.2s}
.rc-mini.on i{opacity:.95}.rc-mini.on b,.rc-mini.on u{opacity:1}
.rc-ph{width:min(340px,90vw);height:min(600px,80vh);transform:translate(-50%,30px) scale(.96);opacity:0;pointer-events:none;transition:opacity .5s,transform .5s;background:#0c0c0e;border-radius:30px;border:7px solid #030303;box-shadow:0 30px 80px rgba(0,0,0,.8),0 0 0 1px #2b2b2e;display:flex;flex-direction:column;font:14px/1.35 -apple-system,'Helvetica Neue',Helvetica,sans-serif;color:#e9e5de;overflow:hidden;z-index:6}
.rc-ph.up{opacity:1;pointer-events:auto;transform:translate(-50%,0) scale(1)}
.rc-hd{display:flex;align-items:center;padding:16px 14px 10px;border-bottom:1px solid #1d1d20;gap:10px}
.rc-av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#6b5a4a,#3a3036);display:flex;align-items:center;justify-content:center;font-size:13px;color:#f3e7d6}
.rc-nm{flex:1;font-weight:600;font-size:15px;line-height:30px;position:relative}.rc-nm small{position:absolute;left:0;top:24px;line-height:1.2;white-space:nowrap;font-weight:400;font-size:11px;color:#8a8580}
.rc-bt{background:none;border:0;color:#7fa7d8;font:13px -apple-system,Helvetica,sans-serif;padding:8px 6px;cursor:pointer}
.rc-th{flex:1;overflow-y:auto;padding:10px 12px;touch-action:pan-y;-webkit-overflow-scrolling:touch}
.rc-st{text-align:center;font-size:11px;color:#77726c;margin:14px 0 6px}
.rc-m{max-width:76%;padding:8px 12px;border-radius:18px;margin:3px 0;word-wrap:break-word;white-space:pre-wrap}
.rc-m.t{background:#26252a;border-bottom-left-radius:5px}
.rc-m.y{background:#365f93;margin-left:auto;border-bottom-right-radius:5px;color:#f3f6fb}
.rc-m.big{font-size:34px;background:none;padding:2px 4px}
.rc-dl{text-align:right;font-size:11px;color:#77726c;margin:2px 4px 4px}
.rc-dots{display:inline-flex;gap:4px;padding:12px 14px}.rc-dots span{width:7px;height:7px;border-radius:50%;background:#8d8a86;animation:rcd 1.3s infinite}
.rc-dots span:nth-child(2){animation-delay:.18s}.rc-dots span:nth-child(3){animation-delay:.36s}
@keyframes rcd{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.rc-wr{font:italic 12px Georgia,serif;color:#c9a978;padding:6px 16px 0;cursor:pointer;display:none}
.rc-in{display:flex;gap:8px;padding:8px 10px 14px;align-items:flex-end}
.rc-in textarea{flex:1;resize:none;height:20px;max-height:90px;border-radius:18px;border:1px solid #2c2c30;background:#141417;color:#eee;padding:8px 12px;font:14px/1.35 -apple-system,Helvetica,sans-serif;outline:none;-webkit-user-select:text;user-select:text;touch-action:pan-y}
.rc-in button{width:34px;height:34px;border-radius:50%;border:0;background:#365f93;color:#fff;font:600 17px sans-serif;cursor:pointer;flex:none}
.rc-call{position:absolute;inset:0;background:linear-gradient(#1b1a20,#0a0a0c);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px}
.rc-call.on{display:flex}.rc-call h2{font:300 28px -apple-system,Helvetica,sans-serif;margin:0}.rc-call p{margin:0;color:#9a958f;font-size:13px;min-height:4.2em;max-width:240px}
.rc-call button{margin-top:28px;width:62px;height:62px;border-radius:50%;border:0;background:#b8322a;color:#fff;font:13px sans-serif;cursor:pointer}
.rc-slip{width:7.5vmin;height:14vmin;transform:translate(-50%,-50%) perspective(70vmin) rotateX(56deg) rotate(9deg);background:linear-gradient(#efe9dd,#ddd5c5);box-shadow:0 6px 12px rgba(0,0,0,.55);cursor:pointer;font:700 1.05vmin 'Courier New',monospace;color:#4a443c;text-align:center;padding-top:1.6vmin;box-sizing:border-box;letter-spacing:.05em;z-index:3}
.rc-rc{width:min(300px,84vw);max-height:84vh;overflow-y:auto;touch-action:pan-y;transform:translate(-50%,-46%) rotate(-1.2deg);opacity:0;pointer-events:none;transition:opacity .5s,transform .5s;background:linear-gradient(90deg,rgba(0,0,0,.03),transparent 8%,transparent 92%,rgba(0,0,0,.04)),#f1ece2;color:#2c2823;font:12.5px/1.5 'Courier New',Courier,monospace;padding:22px 20px 18px;box-shadow:0 24px 70px rgba(0,0,0,.8);z-index:6;-webkit-user-select:text;user-select:text}
.rc-rc.up{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) rotate(-1.2deg)}
.rc-rc h3{font:700 22px 'Courier New',monospace;letter-spacing:.2em;text-align:center;margin:6px 0}
.rc-rc .r{display:flex;justify-content:space-between;gap:8px}.rc-rc .c{text-align:center}.rc-rc hr{border:0;border-top:1px dashed #8a8276;margin:8px 0}
.rc-rc button{display:block;width:100%;margin-top:12px;background:none;border:1px solid #6c645a;color:#2c2823;font:12px 'Courier New',monospace;padding:9px;cursor:pointer;letter-spacing:.06em}
`;
      const cap = H.el('div'); cap.className = 'rc rc-cap';
      let capT = 0; const say = (t, hold = 5) => { cap.textContent = t; cap.style.opacity = 1; capT = hold };
      const gilt = H.el('div'); gilt.className = 'rc rc-gilt'; gilt.textContent = 'caf\u00e9 \u00b7 open late';
      const mini = H.el('div'); mini.className = 'rc rc-mini'; mini.innerHTML = '<i></i><b></b><u></u>';
      const slip = H.el('div'); slip.className = 'rc rc-slip'; slip.textContent = 'RAIN CHECK';
      const ph = H.el('div'); ph.className = 'rc rc-ph';
      ph.innerHTML = `<div class="rc-hd"><div class="rc-av">${esc(who[0])}</div><div class="rc-nm">${esc(who)}<small>&nbsp;</small></div><button class="rc-bt" data-k="call">call</button><button class="rc-bt" data-k="down">put it down</button></div><div class="rc-th"></div><div class="rc-wr"></div><div class="rc-in"><textarea rows="1" placeholder="message"></textarea><button data-k="send">\u2191</button></div><div class="rc-call"><h2>${esc(who)}</h2><p></p><button data-k="end">end</button></div>`;
      const th = ph.querySelector('.rc-th'), ta = ph.querySelector('textarea'), wr = ph.querySelector('.rc-wr'), callEl = ph.querySelector('.rc-call'), callP = callEl.querySelector('p'), sub = ph.querySelector('.rc-nm small');
      const rc = H.el('div'); rc.className = 'rc rc-rc';
      const place = () => {
        const A = innerWidth / innerHeight, wide = A >= 1;
        L = wide ? { WIN: [-A / 2 + .12, A / 2 - .03, -.05, .36], DX: A / 2 - .28, CK: [-A / 2 + .2, .435, .042], CH: [-.07, .15], CB: [-.12, -.17, .036], CA: [.19, -.33, .068], NT: [-A / 2 + .3, -.08], TRX: Math.max(.78, A * .56), PH: [-.33, -.33], SL: [.4, -.3] }
          : { WIN: [-A / 2 + .03, A / 2 + .25, -.05, .34], DX: A / 2 - .085, CK: [-A / 2 + .075, .43, .04], CH: [-.03, .15], CB: [-.07, -.175, .03], CA: [.1, -.31, .055], NT: [-A / 2 + .07, -.08], TRX: .52, PH: [-.13, -.41], SL: [.165, -.445] };
        mini.style.left = sx(L.PH[0]) + 'px'; mini.style.top = sy(L.PH[1]) + 'px';
        slip.style.left = sx(L.SL[0]) + 'px'; slip.style.top = sy(L.SL[1]) + 'px';
        const gx = (L.WIN[0] + L.DX - .035) / 2, gw = L.DX - .035 - L.WIN[0];
        gilt.style.left = sx(gx) + 'px'; gilt.style.top = sy(L.WIN[3] - .038) + 'px'; gilt.style.fontSize = Math.min(gw * innerHeight / 9, innerHeight * .042) + 'px';
      };
      place(); H.on(window, 'resize', place);
      // ---- the thread ----
      const first = M.rcVisits[0].at, d0 = new Date(first); d0.setHours(0, 0, 0, 0);
      const at = (days, min) => d0.getTime() - days * 864e5 + min * 6e4;
      const SEED = [[1, 'i miss you. are you free at all this week?', at(23, 1310)], [0, 'omg yes. i miss you too!! let me check \ud83e\udd79', at(23, 1372)],
        [1, 'thursday?', at(16, 1100)], [0, 'so sorry, crazy week', at(15, 1415)], [0, 'next week for sure?', at(15, 1416)],
        [1, 'tomorrow, ' + fmt(BASE).replace(':00', '') + '? the caf\u00e9 on the corner. window table', at(1, 1240)], [0, 'yes!! \u2764\ufe0f', at(1, 1395)],
        [0, 'running late, start without me', at(0, BASE - 32)], [1, 'no rush. i got us the window table :)', at(0, BASE - 4)], [0, 'can we rain check? \ud83d\ude4f', at(0, BASE + 11)]];
      const msgs = SEED.map(([me, t, a]) => ({ me, t, at: a })).concat(M.rcThread);
      let lastAt = 0, lastDl = null;
      const stamp = a => { const d = new Date(a), today = new Date().toDateString() === d.toDateString(); return (today ? 'today' : dstr(a)) + ' ' + fmt(d.getHours() * 60 + d.getMinutes()) };
      const addMsg = m => {
        if (m.at - lastAt > 3600e3) { const e = document.createElement('div'); e.className = 'rc-st'; e.textContent = stamp(m.at); th.appendChild(e) }
        lastAt = m.at;
        const e = document.createElement('div'); e.className = 'rc-m ' + (m.me ? 'y' : 't') + (/^\p{Extended_Pictographic}\ufe0f?$/u.test(m.t) ? ' big' : ''); e.textContent = m.t; th.appendChild(e);
        if (m.me) { lastDl?.remove(); lastDl = document.createElement('div'); lastDl.className = 'rc-dl'; lastDl.textContent = 'delivered'; th.appendChild(lastDl) }
        return e;
      };
      msgs.forEach(addMsg);
      const dots = document.createElement('div'); dots.className = 'rc-m t rc-dots'; dots.innerHTML = '<span></span><span></span><span></span>';
      const scroll = () => { th.scrollTop = th.scrollHeight };
      const setDots = on => { if (on) { th.appendChild(dots); sub.textContent = 'typing\u2026' } else { dots.remove(); sub.innerHTML = '&nbsp;' } scroll() };
      // ---- the receipt: every evening you waited, itemised ----
      const buildReceipt = () => {
        const rows = M.rcVisits.map(v => `<div>${dstr(v.at)} \u00b7 table 4</div><div class="r"><span>1 flat white</span><span>4.50</span></div><div class="r"><span>1 flat white</span><span>4.50</span></div><div class="r"><span>&nbsp; (not touched)</span><span></span></div><div class="r"><span>&nbsp; waited</span><span>${dur(v === vis ? st.w : v.w)}</span></div><br>`).join('');
        const tot = M.rcWait / 1000 + (Date.now() - st.saved) / 1000;
        rc.innerHTML = `<div class="c">CAF\u00c9 ON THE CORNER<br>open late \u00b7 rain or shine</div><hr><h3>RAIN CHECK</h3><div class="c">for two \u00b7 one present</div><hr>${rows}<hr>
<div class="r"><span>evenings</span><span>${M.rcVisits.length}</span></div><div class="r"><span>total waited</span><span>${dur(tot)}</span></div><div class="r"><span>owed</span><span>one evening</span></div><div class="r"><span>due</span><span>next week, for sure</span></div><hr>
<div class="c">valid any night it rains.<br>not transferable. no refunds.<br>thank you for waiting.</div><button data-k="pay">${st.money ? 'stand up' : 'leave the money on the table'}</button>`;
      };
      // ---- calling ----
      const vmLine = () => { const n = M.rcCalls = (M.rcCalls || 0) + 1; H.save(); return n === 1 ? 0 : (n - 1) % 4 };
      const startCall = () => {
        callEl.classList.add('on'); callP.textContent = 'calling\u2026';
        const full = (M.rcCalls || 0) >= 6 && Math.random() < .5, rings = full ? 1 : 2 + (Math.random() * 3 | 0);
        st.call = { t: 0, rings, stage: 'ring', full };
      };
      const endCall = () => { if (!st.call) return; st.call = null; s?.ring(0); window.speechSynthesis?.cancel(); st.vm?.pause(); callEl.classList.remove('on'); H.thud(1800, .04, .05) };
      // ---- sending ----
      const send = () => {
        const t = ta.value.trim(); if (!t) return; ta.value = ''; ta.style.height = '20px'; wr.style.display = 'none'; H.disarm();
        const m = { me: 1, t: t.slice(0, 500), at: Date.now() }; M.rcThread.push(m); if (M.rcThread.length > 60) M.rcThread.shift(); H.save();
        addMsg(m); scroll(); s?.whoosh();
        if (!st.hearted && Math.random() < .06) { st.hearted = true; st.reply = { t: 3 + Math.random() * 4, dots: 0 } }
        else if (!st.hearted && Math.random() < .5) st.dotsT = -(2 + Math.random() * 4);
      };
      const lift = up => { ph.classList.toggle('up', up); st.up = up; if (up) { scroll(); mini.classList.remove('on') } else { endCall(); ta.blur() } };
      ph.addEventListener('pointerdown', e => e.stopPropagation());
      rc.addEventListener('pointerdown', e => e.stopPropagation());
      ph.onclick = e => {
        const k = e.target.dataset?.k;
        if (k === 'down') lift(false); else if (k === 'send') send(); else if (k === 'call') startCall(); else if (k === 'end') endCall();
      };
      ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } };
      ta.oninput = () => { H.after(0, scroll); ta.style.height = '20px'; ta.style.height = Math.min(90, ta.scrollHeight - 16) + 'px'; const long = ta.value.trim().length >= 140; if (long && wr.style.display !== 'block') { wr.style.display = 'block'; wr.textContent = 'this is too long for a text.' } else if (!long) wr.style.display = 'none' };
      wr.onclick = () => {   // first touch: you think about paper. second: you go and find some
        if (!H.arm('write')) { wr.textContent = 'write it properly \u2192'; say('(on paper, then. by hand. the address is still the same.)', 5); s?.blip(); return }
        H.lose('unsent', 'a text you did not send: \u201c' + ta.value.trim().slice(0, 80) + '\u2026\u201d', 'raincheck'); leave('letters', 900);
      };
      mini.onpointerdown = e => { e.stopPropagation(); if (st.call) return; lift(true); s?.tap() };
      slip.onpointerdown = e => { e.stopPropagation(); buildReceipt(); rc.classList.add('up'); st.rcUp = 1; s?.paper(); rc.scrollTop = 0 };
      rc.onclick = e => {
        if (e.target.dataset?.k !== 'pay') return;
        if (!H.arm('pay')) {
          if (!st.money) { st.money = 1; s?.coins(); say(H.pick(['you leave the money under the saucer. you could still stay a little.', 'you pay for both. you always pay for both.'])) }
          else say('you could still stay a little.', 4);
          e.target.textContent = 'stand up'; return;
        }
        rc.classList.remove('up'); s?.chair(); say(H.pick(['you push your chair in. theirs is already in.', 'you stand up. the chair across from you stays where it is.']), 4);
        leave(H.fresh(['kitchen', 'stillness']), 2600);
      };
      // ---- leaving ----
      const saveWait = () => { const n = Date.now(); M.rcWait += n - st.saved; st.saved = n; vis.w = st.w; H.save() };
      H.track(() => { saveWait(); stage.style.cursor = ''; window.speechSynthesis?.cancel() });
      H.every(5000, saveWait);
      const leave = (to, ms) => { if (st.gone) return; st.gone = true; H.after(ms, () => H.go(to)) };
      // ---- what is where ----
      const hit = (px, py) => {
        if (!L) return null; const x = ux(px), y = uy(py);
        const inC = c => Math.hypot((x - c[0]) / (c[2] * 1.65), (y - c[1] + .5 * c[2]) / (c[2] * 1.25)) < 1;
        if (inC(L.CA)) return 'cup'; if (inC(L.CB)) return 'theirs';
        if (Math.hypot(x - L.CK[0], y - L.CK[1]) < L.CK[2] * 1.5) return 'clock';
        if (x > L.DX && x < L.WIN[1] && y > -.14 && y < L.WIN[3]) return 'door';
        const cs = innerWidth >= innerHeight ? 1.4 : 1.25; if (Math.abs(x - L.CH[0]) < .12 * cs && y > -.12 && y < -.12 + (L.CH[1] + .16) * cs) return 'chair';
        if (x > L.WIN[0] && x < L.DX - .035 && y > L.WIN[2] && y < L.WIN[3]) return 'glass';
        return null;
      };
      const fogXY = (px, py) => [(ux(px) - L.WIN[0]) / (L.DX - .035 - L.WIN[0]) * 160, (1 - (uy(py) - L.WIN[2]) / (L.WIN[3] - L.WIN[2])) * 100];
      const wipe = (a, b) => { fx.lineCap = 'round'; for (const [w, al] of [[9, .35], [5, .8]]) { fx.strokeStyle = `rgba(0,0,0,${al})`; fx.lineWidth = w; fx.beginPath(); fx.moveTo(...a); fx.lineTo(...b); fx.stroke() } };
      const reach = () => { if (st.pres > .25) say(H.pick(['no one.', 'the chair is cold.', 'almost.', 'you reached for it anyway.']), 3); st.pres *= .3; st.cool = 8; st.look = 0 };
      H.on(stage, 'pointerdown', e => {
        if (st.gone) return;
        if (st.up) return lift(false);
        if (st.rcUp) { rc.classList.remove('up'); st.rcUp = 0; return }
        const k = hit(e.clientX, e.clientY); st.drag = null;
        if (k === 'cup') {
          st.ripT = 0; st.rain = Math.min(1.4, st.rain + .45); s?.clink(.03);
          st.drag = { k, a: Math.atan2((uy(e.clientY) - L.CA[1]) / .42, ux(e.clientX) - L.CA[0]) };
          if (!st.said.cup) { st.said.cup = 1; H.after(1400, () => say('it is raining in your cup.', 4)) }
        } else if (k === 'theirs') { s?.clink(.012); say(back ? H.pick(['the rim is clean. it always is.', 'still full. still waiting.', 'the heart is coming apart, slowly.']) : H.pick(['still full.', 'it was never warm.', 'the heart is coming apart, slowly.']), 4) }
        else if (k === 'clock') { st.extra = Math.min(120, st.extra + 15); s?.tick(1); say(H.pick(['it\u2019s later than you think.', 'the clock is fast. or you are slow.', 'another quarter of an hour, just like that.']), 3.5) }
        else if (k === 'door') {
          if (!H.arm('door')) { st.open = 1; st.bel = 1; s?.bell(); say(H.pick(['cold air. the street smells of rain.', 'the bell. for a second you thought it was them.', 'the rain is louder with the door open.']), 4); H.after(9000, () => { if (!st.gone) { st.open = 0; s?.shut() } }); return }
          s?.bell(); st.bel = 1; leave(H.fresh(['payphone', 'drive', 'wheat', 'platform']), 1100);
        }
        else if (k === 'chair') reach();
        else if (k === 'glass') { const f = fogXY(e.clientX, e.clientY); st.drag = { k, last: f, t: 0, moved: 0, breath: 0 } }
      });
      H.on(window, 'pointermove', e => {
        const d = st.drag; if (!d || !P.down) return;
        if (d.k === 'glass') { const f = fogXY(e.clientX, e.clientY); d.moved += Math.hypot(f[0] - d.last[0], f[1] - d.last[1]); if (d.moved > 3) { wipe(d.last, f); if (Math.random() < .25) s?.squeak() } d.last = f }
        if (d.k === 'cup') { const a = Math.atan2((uy(e.clientY) - L.CA[1]) / .42, ux(e.clientX) - L.CA[0]); let da = a - d.a; da = Math.atan2(Math.sin(da), Math.cos(da)); d.a = a; st.stir += da * 1.5; if (Math.abs(da) > .05 && Math.random() < .3) s?.stir() }
        if (Math.abs(ux(e.clientX) - L.CH[0]) < .14 && P.speed > 30 && st.pres > .25) reach();
      });
      H.on(window, 'pointerup', () => { st.drag = null; s?.breath(0) });
      // ---- the evening goes on without them ----
      const greet = back ? H.pick(['the usual table?', 'two cups, like always?', 'oh, it\u2019s you. your table\u2019s free.']) : 'table for two? i\u2019ll bring two cups.';
      H.after(1600, () => say('\u2014 ' + greet, 5));
      const WAITER = [[.3, 'can i get you anything else, while you wait?'], [.62, 'i\u2019ll leave theirs. just in case.'], [.9, 'we\u2019re closing up soon. no rush.']];
      H.loop((dt, now) => {
        st.w += dt;
        const tm = START + st.w + st.extra, el = tm - START, F = H.clamp(el / 240, 0, 1);
        for (const [f, t] of WAITER) if (F >= f && !st.said[f]) { st.said[f] = 1; say('\u2014 ' + t, 5) }
        if (el > 300 && !st.said.close) { st.said.close = 1; say('\u2014 we\u2019re closing. you can stay till the rain stops, if you like. it won\u2019t.', 7); leave(H.fresh(['under', 'nowhere']), 8000) }
        st.dk = H.clamp((el - 250) / 50, 0, 1);
        const dayE = DAY0 * (1 - H.clamp((tm - 17 * 60) / 120, 0, 1)), LT = 1 - .5 * F;
        st.cup = F > .55 ? Math.min(1, st.cup + dt * .6) : st.cup;
        if (F > .55 && !st.said.cup2) { st.said.cup2 = 1; s?.chair() }
        st.rain += (.25 - st.rain) * Math.min(1, dt * .25); st.ripT += dt;
        st.bel = Math.max(0, st.bel - dt * .7); st.op += (st.open - st.op) * Math.min(1, dt * 2.5);
        // their chair: look at it long enough and someone is nearly there
        const k = st.drag ? null : hit(P.x, P.y);
        const look = H.touch ? H.idle > 5 : k === 'chair' && P.speed < 8;
        st.look = look ? st.look + dt : 0; st.cool -= dt;
        const tgt = st.cool > 0 ? 0 : st.look > 1.6 ? .8 + .2 * Math.sin(now * .7) : 0;
        st.pres += (tgt - st.pres) * Math.min(1, dt * (tgt > st.pres ? .35 : 3));
        // breath on the glass, if you press and hold still
        const d = st.drag;
        if (d?.k === 'glass') { d.t += dt; if (d.moved < 4 && d.t > .35) { if (!d.breath) { d.breath = 1; s?.breath(1) } const [x, y] = d.last, rg = fx.createRadialGradient(x, y, 0, x, y, 22); rg.addColorStop(0, `rgba(255,255,255,${dt * 1.6})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); fx.fillStyle = rg; fx.fillRect(x - 22, y - 22, 44, 44) } }
        fx.globalAlpha = Math.min(1, dt * .025); fx.drawImage(base, 0, 0); fx.globalAlpha = 1;
        if (gl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fc);
        // the phone: typing, not typing; lighting up for nothing
        if (st.dotsT < 0) { st.dotsT += dt; if (st.dotsT >= 0) { st.dotsT = 2 + Math.random() * 5; setDots(true); if (!st.up) mini.classList.add('on') } }
        else if (st.dotsT > 0) { st.dotsT -= dt; if (st.dotsT <= 0) { st.dotsT = 0; setDots(false); if (!st.up) mini.classList.remove('on') } }
        if (st.reply) { const r = st.reply; r.t -= dt; if (r.t < 0 && !r.dots) { r.dots = 1; r.t = 2.5; setDots(true) } else if (r.t < 0) { setDots(false); st.reply = null; const m = { me: 0, t: '\u2764\ufe0f', at: Date.now() }; M.rcThread.push(m); H.save(); addMsg(m); scroll(); s?.buzz(); if (!st.up) { mini.classList.add('on'); mini.querySelector('b').textContent = '\u2764\ufe0f'; say('(your phone lights up.)', 3) } } }
        st.glowT -= dt;
        if (st.glowT < 0 && !st.up && !st.dotsT && !st.reply) {
          st.glowT = 50 + Math.random() * 60; s?.buzz(); mini.classList.add('on'); mini.querySelector('b').textContent = fmt(tm);
          say('(' + H.pick(['your phone lights up. it is only the weather: rain, until late.', 'your phone lights up. battery low.', `your phone lights up. calendar: coffee w/ ${who}, ${fmt(BASE)}.`, 'your phone lights up. photos: on this day, two years ago.', `your phone lights up. ${who} is typing\u2026 no.`]) + ')', 5);
          H.after(4000, () => { if (!st.dotsT) mini.classList.remove('on') });
        }
        if (!mini.classList.contains('on')) mini.querySelector('b').textContent = fmt(tm);
        // a call: it rings, and then it is their voice, but not them
        if (st.call) {
          const c = st.call; c.t += dt;
          if (c.stage === 'ring') { s?.ring(c.t % 4 < 2 ? 1 : 0); if (c.t > c.rings * 4 - 1.6) { s?.ring(0); c.stage = 'vm'; c.t = 0;
            if (c.full) { callP.textContent = 'the mailbox is full.'; c.stage = 'done' }
            else { const i = vmLine(); callP.textContent = '\u201c' + VM[i] + '\u201d'; st.vm = H.voice('raincheck_vm_' + i, VM[i], 1.15, 1.08, .8); c.len = 1.2 + VM[i].length * .065 } } }
          else if (c.stage === 'vm' && c.t > c.len) { c.stage = 'rec'; c.t = 0; s?.beep() }
          else if (c.stage === 'rec') { callP.textContent = 'recording\u2026 0:' + String(c.t | 0).padStart(2, '0') + '\n\n(say something.)'; if (c.t > 30) { callP.textContent = 'the mailbox is full.'; c.stage = 'done'; c.t = 0 } }
          else if (c.stage === 'done' && c.t > 3) endCall();
        }
        if (capT > 0 && (capT -= dt) <= 0) cap.style.opacity = 0;
        // what is under the pointer
        const hv = st.gone || H.touch ? 0 : { cup: 1, theirs: 2, chair: 3, door: 4, clock: 5 }[k] || 0;
        if (hv !== st.hov && hv) s?.hover(hv); st.hov = hv;
        stage.style.cursor = st.drag?.k === 'glass' ? 'crosshair' : hv ? 'pointer' : k === 'glass' ? 'crosshair' : '';
        if (s) s.set(1 - H.clamp(F / .85, 0, 1), st.op, st.dk);
        g?.draw({ WIN: L.WIN, DX: L.DX, CA: L.CA, CB: L.CB, CK: L.CK, CH: L.CH, NT: L.NT, TRX: L.TRX, F, LT, PPL: 1 - H.clamp(F / .85, 0, 1), STM: 1 - H.clamp((F - .04) / .3, 0, 1), PRES: st.pres, RAIN: st.rain, STIR: st.stir, RIPT: st.ripT, DAY: dayE, OPEN: st.op, CUP: st.cup, MONEY: st.money, DK: st.dk, TM: tm, HOV: hv, BEL: st.bel });
      });
    },
    sound(ac, bus) {
      const rain = H.gain(.045, bus); H.noise(H.filter('lowpass', 6500, .5, H.filter('highpass', 1100, .5, rain)));   // rain on the glass
      const low = H.gain(.035, bus); H.noise(H.filter('lowpass', 300, .6, low));
      const street = H.gain(0, bus); H.noise(H.filter('bandpass', 650, .5, street));   // the street, when the door is open
      const mur = H.gain(.05, bus);   // the café, talking quietly, thinning out
      for (let i = 0; i < 4; i++) { const v = H.gain(.35, H.filter('bandpass', 340 + i * 160, 3, mur)); H.noise(v); H.osc('sine', 2.3 + i * .8 + Math.random(), H.gain(.25, v.gain)); H.osc('sine', .11 + i * .05, H.gain(.3, v.gain)) }
      H.osc('sine', 60, H.gain(.004, bus)); H.osc('sine', 120, H.gain(.002, bus));   // a fridge under the counter
      const rb = H.gain(0, bus); H.osc('sine', 440, rb); H.osc('sine', 480, rb);
      const room = H.clip('raincheck_room', .25, true);
      let ppl = 1, op = 0;
      H.every(90, () => { if (Math.random() < .3 + op * .4) H.thud(2500 + Math.random() * 4500, .02, .004 + Math.random() * .009) });   // drops on the glass
      H.every(500, () => H.thud(3300, .015, .006));   // the clock, which is fast
      H.every(2100, () => { if (Math.random() < ppl * .45) { const f = 2600 + Math.random() * 1400; H.blip(f, .4, .006 * ppl, 'sine'); H.blip(f * 1.48, .2, .003 * ppl, 'sine') } });   // other people's cups
      H.every(9000, () => { if (Math.random() < ppl * .5) H.thud(5000, 1.6, .012 * ppl) });   // the milk steamer, far off
      s = {
        set(p, o, dk) { ppl = p; op = o; const t = ac.currentTime; mur.gain.setTargetAtTime(.05 * p * p, t, .5); rain.gain.setTargetAtTime(.045 + o * .06, t, .3); low.gain.setTargetAtTime(.035 + o * .04, t, .3); street.gain.setTargetAtTime(o * .05, t, .3); if (room) room.volume = .25 * (.3 + .7 * p) * (1 - dk * .5) },
        clink(v) { const f = 3000 + Math.random() * 400; H.blip(f, .7, v, 'sine'); H.blip(f * 2.76, .25, v * .4, 'sine'); H.thud(4200, .03, v * .8) },
        stir() { H.thud(3600 + Math.random() * 900, .04, .012); H.blip(2900 + Math.random() * 300, .15, .004, 'sine') },
        tap() { H.thud(900, .05, .05) },
        paper() { H.thud(2800, .12, .03); H.thud(1500, .2, .02) },
        coins() { [0, .07, .16, .22].forEach((w, i) => H.blip(4200 + i * 380 + Math.random() * 200, .35, .02, 'triangle', bus, w)) },
        chair() { H.thud(220, .25, .08); H.after(180, () => H.thud(160, .3, .06)) },
        bell() { [0, .11, .24].forEach((w, j) => [2093, 2637, 3322, 4186].forEach((f, i) => H.blip(f * (1 + j * .004), 1.6, .022 / (i + 1) / (j + 1), 'sine', bus, w))) },
        shut() { H.thud(140, .35, .1) },
        breath(on) { if (!on) return; const t = ac.currentTime, b = ac.createBufferSource(), f = H.filter('bandpass', 800, .6), gg = ac.createGain(); b.buffer = H.noiseBuf; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.08, t + .5); gg.gain.linearRampToValueAtTime(0, t + 1.6); b.connect(f).connect(gg).connect(bus); b.start(t, Math.random()); b.stop(t + 1.7) },
        squeak() { H.blip(1400 + Math.random() * 500, .06, .004, 'triangle') },
        ring(on) { rb.gain.setTargetAtTime(on ? .02 : 0, ac.currentTime, .01) },
        beep() { H.blip(1000, .5, .03, 'sine') },
        whoosh() { const t = ac.currentTime, o = ac.createOscillator(), gg = ac.createGain(); o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + .18); gg.gain.setValueAtTime(.02, t); gg.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(gg).connect(bus); o.start(t); o.stop(t + .3) },
        buzz() { H.thud(160, .25, .07); H.after(330, () => H.thud(160, .25, .07)) },
        blip() { H.blip(660, 1.2, .01) },
        tick() { H.thud(3000, .05, .05) },
        hover(i) { H.blip([0, 2637, 2349, 330, 1760, 3136][i], 1, .006) },
      };
    }
  });
}
