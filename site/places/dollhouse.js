// The dollhouse: an open-fronted Victorian dollhouse in a dark nursery, lit by one lamp. Its little rooms are the rooms of this house:
// the ones you have walked through are furnished and lit, the rest sleep under dust sheets. Peer into one and it comes closer; touch it and you are there.
// The dolls are never where they were when you look back. One room is always dark, and something your size is in it. You are standing in the room you just left.
// Hold to let the night pass faster. The lamp turns off, and then you are somewhere else. The music box winds itself.
{
  let s = null;
  const FRAG = `
uniform vec3 RO,TA,LP;uniform float FOC,LAMP,HOV,HA,EYEID,EYE,GLINT,DAY,FL,FLID,MBA,OFF;
uniform vec4 RM[10];uniform vec4 D0,D1,D2,D3,YOU;uniform vec2 EYED;
float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.07;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float rbx(vec3 p,vec3 b,float r){return bx(p,b-r)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float rcone(vec3 p,float r1,float r2,float h){vec2 q=vec2(length(p.xz),p.y);float b=(r1-r2)/h,a=sqrt(1.-b*b),k=dot(q,vec2(-b,a));if(k<0.)return length(q)-r1;if(k>a*h)return length(q-vec2(0.,h))-r2;return dot(q,vec2(a,b))-r1;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// which little room a point is in: (x centre, floor height, id, attic)
vec4 cellOf(vec3 p){if(p.y>2.62)return vec4(0.,2.68,9.,1.);float cx=clamp(floor(p.x+1.5),0.,2.),cy=clamp(floor((p.y-.14)/.8),0.,2.);return vec4(cx-1.,.18+cy*.8,cx+cy*3.,0.);}
vec4 rm(float id){vec4 r=vec4(0.);for(int i=0;i<10;i++)if(float(i)==id)r=RM[i];return r;}
float gab(vec2 p,float apex,float base){return max(dot(vec2(abs(p.x),p.y-apex),vec2(.441,.897)),base-p.y);}
#define DS 1.3
vec2 doll(vec3 p,vec4 Dl,float tilt){
  vec3 q=(p-Dl.xyz)/DS;float bd=length(q-vec3(0.,.14,0.))-.17;if(bd>.04)return vec2(bd*DS,0.);
  vec2 r=vec2(rcone(q-vec3(0.,.062,0.),.066,.026,.1),9.);
  vec3 aq=vec3(abs(q.x),q.y,q.z);r=U(r,vec2(cap(aq,vec3(.03,.165,0.),vec3(.055,.095,-.014),.0105),8.));
  r=U(r,vec2(cap(q,vec3(0.,.15,0.),vec3(0.,.2,0.),.014),8.));
  vec3 hq=q-vec3(0.,.24,0.);hq.xz=rot(Dl.w)*hq.xz;hq.xy=rot(tilt)*hq.xy;
  r=U(r,vec2(length(hq)-.056,8.));
  r=U(r,vec2(length(vec2(length(q.xz)-.03,q.y-.168))-.01,18.));   // a lace collar
  float hair=max(length(hq-vec3(0.,.008,.008))-.062,min(-(hq.z+.008),.024-hq.y));
  hair=min(hair,cap(vec3(abs(hq.x),hq.y,hq.z),vec3(.048,-.005,.014),vec3(.054,-.07,.018),.013));   // ringlets
  r=U(r,vec2(hair,16.));
  return vec2(r.x*DS,r.y);
}
vec2 you(vec3 p){
  vec3 q=p-YOU.xyz;float bd=length(q-vec3(0.,.14,0.))-.17;if(bd>.04)return vec2(bd,0.);
  vec3 lq=vec3(abs(q.x),q.y,q.z);
  float d=cap(lq,vec3(.017,.0,0.),vec3(.016,.1,0.),.013);
  d=min(d,cap(q,vec3(0.,.115,0.),vec3(0.,.18,0.),.032));
  d=min(d,cap(lq,vec3(.04,.18,0.),vec3(.046,.105,.01),.01));
  d=min(d,length(q-vec3(0.,.235,0.))-.038);
  return vec2(d,10.);
}
vec2 room(vec3 p,vec4 c){
  vec3 q=p-vec3(c.x,c.y,0.);vec4 r4=rm(c.z);float sh=r4.w>0.?0.:1.;vec2 r=vec2(1e3,0.);
  if(c.z==EYEID){   // something your size has put its face to the back of this room
    float al=max(length(vec2(q.x,q.y-.36+.229))-.339,length(vec2(q.x,q.y-.36-.229))-.339);
    float zf=.29+.5*q.x*q.x+.55*(q.y-.36)*(q.y-.36)-.04*exp(-pow((q.y-.53)/.07,2.))*(1.-4.*q.x*q.x);float sk=max(max(bx(q-vec3(0.,.36,.62),vec3(.47,.36,.33)),(zf-q.z)*.8),-al);sk-=.02*smoothstep(.12,.0,abs(al-.03))*step(q.z,.4);
    r=U(r,vec2(sk,12.));r=U(r,vec2(length(q-vec3(0.,.36,.53))-.245,11.));return r;}
  float v=mod(c.z*5.+2.,4.),rr=mix(.006,.035,sh);
  float ly=c.w>.5?.42:.62;r=U(r,vec2(min(length(q-vec3(0.,ly,.42))-.017,cap(q,vec3(0.,ly,.42),vec3(0.,c.w>.5?.62:.76,.42),.002)),19.));   // a bulb on a cord
  if(c.w>.5){r=U(r,vec2(rbx(q-vec3(.12,.08,.6),vec3(.2,.08,.12),rr),7.));r=U(r,vec2(rbx(q-vec3(-.3,.1,.62),vec3(.06,.1,.06),rr+.01),7.));return r;}
  if(v<.5){r=U(r,vec2(rbx(q-vec3(-.2,.07,.62),vec3(.2,.07,.27),rr),7.));r=U(r,vec2(rbx(q-vec3(-.2,.15,.87),vec3(.21,.15,.022),rr),7.));r=U(r,vec2(rbx(q-vec3(.3,.1,.8),vec3(.08,.1,.07),rr),7.));}
  else if(v<1.5){vec3 t=q-vec3(.12,0.,.55);float tb=rbx(t-vec3(0.,.19,0.),vec3(.17,.012,.12),rr);vec3 lq=vec3(abs(t.x)-.14,t.y-.09,abs(t.z)-.09);tb=min(tb,bx(lq,vec3(.01,.09,.01)));
    r=U(r,vec2(tb-sh*.01,7.));vec3 ch=q-vec3(-.2,0.,.5);float cd=rbx(ch-vec3(0.,.11,0.),vec3(.07,.01,.07),rr);cd=min(cd,rbx(ch-vec3(0.,.22,.065),vec3(.07,.11,.008),rr));cd=min(cd,bx(vec3(abs(ch.x)-.06,ch.y-.05,abs(ch.z)-.06),vec3(.008,.05,.008)));r=U(r,vec2(cd,7.));}
  else if(v<2.5){r=U(r,vec2(rbx(q-vec3(.27,.28,.79),vec3(.14,.28,.1),rr),7.));r=U(r,vec2(rbx(q-vec3(-.22,.09,.6),vec3(.14,.09,.12),rr+.02),7.));}
  else{r=U(r,vec2(rbx(q-vec3(-.36,.31,.84),vec3(.06,.31,.05),rr),7.));r=U(r,vec2(rbx(q-vec3(.1,.1,.66),vec3(.24,.1,.12),rr+.015),7.));r=U(r,vec2(rbx(q-vec3(.1,.22,.77),vec3(.24,.1,.02),rr),7.));}
  return r;
}
float SHD=0.;
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);r=U(r,vec2(1.75-p.z,2.));
  float hb=bx(p-vec3(0.,1.8,.45),vec3(1.95,1.85,.65));
  if(hb<.1){
    float outer=bx(p-vec3(0.,1.31,.45),vec3(1.55,1.31,.49));
    vec4 c=cellOf(p);float cav=c.w>.5?max(gab(p.xy,3.34,2.68),p.z-.9):bx(p-vec3(c.x,c.y+.36,.4),vec3(.47,.36,.5));
    float hs=max(outer,-cav);
    if(c.w>.5)hs=max(max(gab(p.xy,3.5,2.6),abs(p.z-.45)-.49),-cav);
    float k=clamp(floor((p.y-.14)/.8+.5),0.,3.);hs=min(hs,rbx(p-vec3(0.,.14+k*.8,-.035),vec3(1.6,.04,.04),.01));
    hs=min(hs,rbx(p-vec3(0.,.07,.45),vec3(1.62,.07,.56),.01));
    hs=min(hs,max(abs(dot(vec2(abs(p.x),p.y-3.58),vec2(.441,.897)))-.035,max(abs(p.z-.45)-.6,2.55-p.y)));
    hs=min(hs,bx(p-vec3(.8,3.5,.6),vec3(.12,.4,.12)));
    float rs=dot(vec2(abs(p.x),p.y-3.58),vec2(.441,.897));
    r=U(r,vec2(hs,rs>-.1&&p.y>2.6&&abs(p.x)<1.9&&p.z>-.15?15.:3.));
    r=U(r,room(p,c));
  }else r=U(r,vec2(hb,3.));
  // the dolls, and you
  r=U(r,doll(p,D0,.12));r=U(r,doll(p,D1,-.2));r=U(r,doll(p,D2,.32));r=U(r,doll(p,D3,-.08));
  if(YOU.w>0.)r=U(r,you(p));
  // the lamp on its little table
  vec3 lq=p-vec3(LP.x,0.,LP.z);float lb=length(lq.xz);
  if(SHD>.5){}else if(lb<.45&&p.y<1.45){
    float tb=max(lb-.28,abs(p.y-.7)-.018);tb=min(tb,max(lb-.03,p.y-.7));tb=min(tb,max(lb-.16,abs(p.y-.01)-.01));
    tb=min(tb,max(lb-.045+.02*smoothstep(.75,.95,p.y),abs(p.y-.86)-.14));
    r=U(r,vec2(tb,14.));
    float sh=max(lb-mix(.25,.14,(p.y-.98)/.3),abs(p.y-1.13)-.15)*.8;r=U(r,vec2(sh,13.));
  }else r=U(r,vec2(length(max(vec2(lb-.3,p.y-1.3),0.)),14.));
  // the music box, on the floor
  vec3 mq=p-vec3(-1.62,0.,-.62);if(length(mq)<.45){
    float mb=rbx(mq-vec3(0.,.065,0.),vec3(.17,.065,.11),.012);mb=min(mb,rbx(mq-vec3(0.,.24,.118),vec3(.17,.11,.006),.004));
    r=U(r,vec2(mb,17.));
    vec3 bq=mq-vec3(0.,.13,0.);bq.xz=rot(MBA)*bq.xz;
    float bl=cap(bq,vec3(0.),vec3(0.,.07,0.),.005);bl=min(bl,max(length(bq.xz)-.028,abs(bq.y-.035)-.003));bl=min(bl,cap(bq,vec3(0.,.06,0.),vec3(.026,.085,0.),.003));bl=min(bl,length(bq-vec3(0.,.08,0.))-.009);
    r=U(r,vec2(bl,18.));
  }
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float shd(vec3 o,vec3 d,float mt){SHD=1.;float res=1.,t=.01+.02*hh(gl_FragCoord.xy);for(int i=0;i<40;i++){float h=map(o+d*t).x;res=min(res,8.*h/t);t+=clamp(h,.006,.15);if(res<.002||t>mt)break;}SHD=0.;return clamp(res,0.,1.);}
vec3 wallpaper(vec2 w,vec3 a,vec3 b){vec2 g=vec2(w.x*4.,w.y*3.);vec2 f=fract(g)-.5;float st=smoothstep(.04,.0,abs(fract(w.x*4.)-.5)-.44);
  float dm=abs(f.x)+abs(f.y*1.3);float mot=smoothstep(.27,.25,dm)*(1.-smoothstep(.17,.15,dm))+smoothstep(.07,.05,length(f));
  return mix(mix(a,b,mot*.6),a*.7,st*.5);}
// the nearest head, for painting faces
vec4 headOf(vec3 p,out float tilt,out float who){vec4 H=D0;tilt=.12;who=0.;float d=length(p-D0.xyz-vec3(0.,.312,0.));
  float e=length(p-D1.xyz-vec3(0.,.312,0.));if(e<d){d=e;H=D1;tilt=-.2;who=1.;}
  e=length(p-D2.xyz-vec3(0.,.312,0.));if(e<d){d=e;H=D2;tilt=.32;who=2.;}
  e=length(p-D3.xyz-vec3(0.,.312,0.));if(e<d){d=e;H=D3;tilt=-.08;who=3.;}return H;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=RO,ww=normalize(TA-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.05;vec2 hm;for(int i=0;i<140;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0005*t)break;t+=hm.x*.85;if(t>14.)break;}
  vec3 p=ro+rd*t,n=nor(p);float m=hm.y;
  vec3 alb=vec3(.5),emit=vec3(0.);float spec=.05,sp=24.;
  vec4 c=cellOf(p-n*.004);vec3 q=p-vec3(c.x,c.y,0.);vec4 r4=rm(c.z);
  bool inside=c.w>.5?(q.z>.004&&gab(p.xy,3.34,2.68)<.004):(q.z>.004&&abs(q.x)<.474&&q.y>-.004&&q.y<.724);
  float isEye=c.z==EYEID?1.:0.;float lit=r4.w;
  if(m==1.){float pl=floor(p.x/.26);float o=hh(vec2(pl,3.))*3.;float pz=p.z+o;float seg=floor(pz/1.6);
    alb=vec3(.2,.12,.075)*(.75+.35*hh(vec2(pl,seg)))*(.8+.2*fbm(vec2(p.x*30.,pz*2.)+pl));
    alb*=1.-.6*smoothstep(.012,.0,abs(fract(p.x/.26)-.5)-.48)-.5*smoothstep(.01,.0,abs(fract(pz/1.6)-.5)-.49);spec=.35;sp=40.;
    alb*=.75+.25*fbm(p.xz*1.3);}   // a floor that has been walked on for a hundred years
  else if(m==2.){
    vec3 wa=vec3(.36,.24,.23),wb=vec3(.5,.42,.34);alb=wallpaper(p.xy*.85,wa,wb)*(.8+.3*fbm(p.xy*3.));
    float ghost=step(abs(p.x-2.35),.33)*step(abs(p.y-2.1),.42);alb=mix(alb,alb*1.35+vec3(.03,.02,.0),ghost*(.8+.2*vn(p.xy*20.)));   // where a picture hung once
    alb*=1.-.3*smoothstep(.5,.8,fbm(p.xy*1.5+vec2(0.,p.y)))*smoothstep(3.,1.,p.y);   // damp
    if(p.y<.95){alb=vec3(.16,.1,.07)*(.8+.2*fbm(vec2(p.x*2.,p.y*40.)));float pn=abs(fract(p.x/.7)-.5);alb*=1.-.35*smoothstep(.43,.46,pn)*step(.12,p.y)*step(p.y,.8);}
    if(abs(p.y-.95)<.035)alb=vec3(.24,.15,.1);
    vec2 dq=vec2(p.x-3.15,p.y);if(abs(dq.x)<.42&&dq.y<2.05){alb=vec3(.13,.08,.055)*(.8+.2*fbm(vec2(dq.x*3.,dq.y*30.)));vec2 pn=abs(vec2(abs(dq.x)-.19,fract(dq.y/1.)-.5));alb*=1.-.35*smoothstep(.13,.15,max(pn.x*1.,pn.y*.4));
      if(dq.x<-.37){alb=vec3(0.);emit=vec3(.55,.62,.75)*(1.2+.3*sin(T*.7))*smoothstep(.05,.0,abs(dq.x+.395)-.012)*smoothstep(2.05,1.9,dq.y)*OFF;}}}   // the nursery door, not quite shut
  else if(m==3.){
    if(inside){
      vec3 tint=mix(vec3(.62,.55,.45),r4.rgb,.45)*(lit>0.?1.:.6);
      if(lit<=0.)tint=mix(vec3(dot(tint,vec3(.33))),tint,.3)*.8;
      if(isEye>0.)tint=vec3(.12,.1,.1);
      if(n.z<-.5){alb=wallpaper(vec2(q.x*2.3,q.y*2.3)+c.z,tint*.9,tint*1.2);
        vec2 fr=vec2(q.x-(.06-.12*mod(c.z,2.)),q.y-.45);float fo=max(abs(fr.x)-.09,abs(fr.y)-.065);   // a little picture of the place itself
        if(fo<.0&&isEye<1.){alb=vec3(.45,.33,.12);if(fo<-.012){alb=vec3(.0);emit=r4.rgb*(.2+.8*lit)*(.5+.5*fbm(fr*40.+c.z))*.35*(lit>0.?1.:.1);}}}
      else if(n.y>.5){vec2 g=vec2(q.x*12.+floor(q.z*7.)*.5,q.z*7.);alb=vec3(.36,.22,.12)*(.75+.3*hh(floor(g)))*(1.-.4*smoothstep(.46,.5,abs(fract(g.x)-.5)));
        vec2 rg=abs(q.xz-vec2(0.,.45))-vec2(.3,.25);if(max(rg.x,rg.y)<0.)alb=mix(tint*.6,vec3(.45,.1,.08),.5)*(.8+.2*step(.5,fract((q.x+q.z)*30.)))*(max(rg.x,rg.y)>-.03?.6:1.);}
      else alb=tint*vec3(1.,.97,.92)*.95;
      alb*=.85+.2*fbm(q.xy*20.+q.z*7.);
    }else{
      alb=vec3(.48,.47,.4)*(.85+.15*smoothstep(.0,.02,abs(fract(p.y*14.)-.5)-.2));   // clapboard
      if(abs(n.z)>.5&&abs(fract((p.y-.14)/.8+.5)-.5)*.8<.05)alb=vec3(.82,.77,.66);
      if(p.y<.15)alb=vec3(.28,.17,.12);
      alb*=.8+.25*fbm(p.xy*6.);spec=.15;}
  }
  else if(m==7.){alb=lit>0.?mix(vec3(.25,.13,.07),r4.rgb*.35,.15)*(.8+.2*sin(p.x*200.+fbm(p.xy*30.)*6.)):vec3(.62,.6,.56)*(.85+.15*fbm(p.xy*40.+p.z*10.));spec=lit>0.?.4:.02;}   // under the sheets, the furniture is waiting
  else if(m==8.||m==16.||m==9.){float tl,who;vec4 Hd=headOf(p,tl,who);vec3 hq=(p-Hd.xyz)/DS-vec3(0.,.24,0.);hq.xz=rot(Hd.w)*hq.xz;hq.xy=rot(tl)*hq.xy;
    if(m==8.){alb=vec3(.93,.88,.84);spec=.9;sp=60.;
      if(hq.z<0.&&length(hq)<.065){vec2 f=vec2(abs(hq.x),hq.y)/1.19;
        alb=mix(alb,vec3(.9,.55,.55),.4*smoothstep(.016,.0,length(f-vec2(.024,-.012))));
        float ey=length((f-vec2(.017,.006))*vec2(1.,1.2));if(ey<.0105)alb=ey<.008?vec3(.01):vec3(.25,.3,.45);
        if(length((hq.xy-vec2(0.,-.021))*vec2(1.,1.8))<.006)alb=vec3(.55,.08,.1);}}
    else if(m==16.){alb=who<.5?vec3(.55,.42,.22):who<1.5?vec3(.2,.11,.06):who<2.5?vec3(.03):vec3(.35,.13,.07);alb*=.75+.25*sin(atan(hq.x,hq.z)*40.);spec=.2;}
    else{alb=who<.5?vec3(.28,.34,.46):who<1.5?vec3(.72,.67,.58):who<2.5?vec3(.05,.045,.05):vec3(.42,.2,.22);alb*=.8+.2*step(.5,fract(p.y*90.));}}
  else if(m==10.){alb=p.y-YOU.y>.2?vec3(.09,.07,.06):vec3(.24,.26,.29);}
  else if(m==11.){vec3 ec=vec3(c.x,c.y+.36,.53),en=normalize(p-ec),gd=normalize(vec3(EYED.x*.55,EYED.y*.35,-1.));float ca=dot(en,gd);
    alb=vec3(.86,.8,.74)*(1.-.4*smoothstep(.6,.9,fbm(en.xy*30.))*smoothstep(.9,.3,ca));alb=mix(alb,vec3(.7,.25,.2),.25*smoothstep(.55,.0,ca)*fbm(en.xy*15.));
    float ir=smoothstep(.905,.912,ca);alb=mix(alb,vec3(.3,.38,.3)*(.6+.6*fbm(vec2(atan(en.y,en.x)*8.,ca*90.))),ir);alb=mix(alb,vec3(.0),smoothstep(.978-.01*(1.-LAMP),.982-.01*(1.-LAMP),ca));spec=2.;sp=90.;}
  else if(m==12.){alb=vec3(.52,.43,.4)*(.8+.3*fbm(q.xy*40.))*(1.-.15*fbm(q.xy*9.));spec=.3;sp=14.;
    float al=max(length(vec2(q.x,q.y-.36+.229))-.339,length(vec2(q.x,q.y-.36-.229))-.339),up=step(.36,q.y);
    alb*=1.-.5*up*smoothstep(.012,.0,abs(al-.055))-.25*smoothstep(.01,.0,abs(al-.1))*up-.3*(1.-up)*smoothstep(.01,.0,abs(al-.04));   // creases
    alb=mix(alb,vec3(.05,.03,.03),smoothstep(.022,.0,al)*up*step(.4,fract(q.x*120.+q.y*30.)));   // lashes
    float by=.57-q.x*q.x*.9+.03*q.x;alb=mix(alb,vec3(.09,.06,.05),smoothstep(.03,.0,abs(q.y-by)-.012*(1.-abs(q.x)*2.))*step(abs(q.x),.38)*(.6+.4*step(.5,fract(q.x*90.+q.y*40.))));}
  else if(m==13.){alb=vec3(.8,.62,.42);emit=vec3(1.,.62,.3)*LAMP*(1.1+.25*fbm(p.xy*vec2(30.,8.)+p.z*30.))*1.3;}
  else if(m==14.){alb=vec3(.14,.08,.05)*(.8+.2*fbm(p.xz*30.));spec=.5;if(p.y>.72&&p.y<1.)alb=vec3(.45,.33,.15),spec=1.;}
  else if(m==15.){vec2 sg=vec2(p.x*9.,dot(vec2(abs(p.x),p.y),vec2(.441,.897))*14.);sg.x+=floor(sg.y)*.5;alb=vec3(.2,.17,.18)*(.7+.4*hh(floor(sg)))*(1.-.5*smoothstep(.35,.5,length(fract(sg)-vec2(.5,1.))));}
  else if(m==17.){alb=vec3(.28,.09,.06)*(.8+.2*fbm(mod(p.xy,10.)*60.));spec=1.2;sp=70.;if(abs(p.y-.13)<.006)alb=vec3(.5,.38,.15);}
  else if(m==18.){alb=vec3(.92,.84,.84);spec=.6;}
  else if(m==19.){alb=vec3(.3);emit=lit>0.||c.z==HOV?mix(vec3(1.,.8,.55),r4.rgb,.2)*(max(lit,0.)+(c.z==HOV?HA*.6:0.)+(c.z==FLID?FL*3.:0.))*3.*OFF:vec3(0.);}
  // light: the lamp, with its soft shadows (the dark room drinks it)
  vec3 ld=LP-p;float dl=length(ld);ld/=dl;
  float lamp=LAMP*(inside&&isEye>0.?EYE:1.);
  vec3 L=vec3(1.,.64,.34)*lamp*4.2/(1.+dl*dl*.25);float dif=max(dot(n,ld),0.);
  float sh=dif>0.&&lamp>.01&&m!=13.?shd(p+n*.006,ld,dl-.05):0.;
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.03;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.18,0.,1.);
  vec3 col=alb*L*dif*sh;
  col+=spec*L*sh*pow(max(dot(reflect(rd,n),ld),0.),sp)*.7;
  col+=alb*(vec3(.035,.03,.035)+vec3(.05,.06,.09)*DAY*(.5+.5*n.x))*ao*(inside&&isEye>0.?.15+EYE:1.);
  // and the little ceiling lights of the rooms you have been in
  if(inside&&isEye<1.){float lt=lit+(c.z==HOV?HA*(.5+lit):0.)+(c.z==FLID?FL*3.:0.);lt*=OFF;
    vec3 rp=vec3(c.x,c.y+(c.w>.5?.42:.62),.42)-p;float rd2=length(rp);
    vec3 lc=mix(vec3(1.,.72,.42),r4.rgb,.35)*lt*(.92+.08*sin(T*13.+c.z*7.)*sin(T*7.3));
    col+=alb*lc*(max(dot(n,rp/rd2),0.)*2.4/(1.+rd2*rd2*7.)+.14)*ao;
    if(m==11.||m==8.)col+=lc*spec*pow(max(dot(reflect(rd,n),rp/rd2),0.),sp)*.3;}
  if(inside&&isEye>0.){vec3 el=normalize(vec3(-.35,.25,-1.));col+=alb*vec3(1.,.8,.62)*EYE*1.6*(max(dot(n,el),0.)*.8+.2)*ao;if(m==11.)col+=vec3(1.,.9,.8)*EYE*pow(max(dot(reflect(rd,n),el),0.),80.)*1.5;}   // only when the lamp stutters
  if(isEye>0.&&m==11.){vec3 gl=normalize(vec3(-.4,.5,-1.));col+=vec3(.9,.95,1.)*GLINT*.6*pow(max(dot(reflect(rd,n),gl),0.),120.);}
  // what spills out of the open front onto the nursery floor
  if(m==1.||(m==3.&&!inside)||(m>=8.&&m<=10.&&!inside)){for(int i=0;i<10;i++){vec4 rr=RM[i];if(rr.w<=0.)continue;float fi=float(i);
    vec3 cp=i==9?vec3(0.,2.9,-.02):vec3(mod(fi,3.)-1.,.48+floor(fi/3.)*.8,-.02);vec3 dd=cp-p;float d2=dot(dd,dd);
    float w=rr.w+(fi==HOV?HA:0.)+(fi==FLID?FL*3.:0.);col+=alb*mix(vec3(1.,.72,.42),rr.rgb,.35)*w*OFF*.1*max(dot(n,dd*inversesqrt(d2)),0.)*max(-dd.z*inversesqrt(d2),0.)/(1.+d2*2.);}}
  if(m==1.&&p.z<1.75){float dz=1.75-p.z;col+=(alb+.06)*vec3(.55,.62,.75)*OFF*5.*exp(-abs(p.x-2.755+dz*.45)*(3.+3./(dz+.3)))*exp(-dz*.7);}   // the hall light, through the gap
  col+=emit;
  // the lamp's halo, and dust turning in it
  float tc=dot(LP-ro,rd);if(tc>0.){float dd=length(ro+rd*tc-LP);col+=vec3(1.,.6,.3)*LAMP*.0035/(dd*dd+.002)*step(tc,t+.3);}
  float vs=0.;for(int i=0;i<12;i++){float tt=(float(i)+hh(gl_FragCoord.xy*.37+fract(T)))/12.*min(t,7.);vec3 pq=ro+rd*tt;float dd=length(pq-LP);vs+=pow(vn(pq.xy*9.+vec2(T*.05,T*.03))*vn(pq.zy*11.-T*.04),3.)/(1.+dd*dd*2.);}
  col+=vec3(1.,.75,.5)*vs*LAMP*.18;
  col*=mix(1.,.0,smoothstep(5.,11.,t));
  // grade: warm highlights, cold shadows, a little lift; old film
  col=col/(1.+col*.6);float lu=dot(col,vec3(.3,.59,.11));col=mix(col,col*vec3(.8,.92,1.12),smoothstep(.25,.0,lu)*.6);col=pow(col,vec3(.92));
  col=mix(vec3(lu),col,.88)+vec3(.006,.004,.008);
  col*=1.-.55*pow(dot(uv*vec2(.8,1.),uv*vec2(.8,1.)),1.2);
  col+=(hh(gl_FragCoord.xy+fract(T*13.)*91.)-.5)*.045;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  const hex = c => { c = (c || '#888').replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); const n = parseInt(c, 16); return isNaN(n) ? [.5, .5, .5] : [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] };
  const LINES = ['we moved while you were away', 'stay for supper', 'which one is you', 'you left a light on', 'don\u2019t look in the dark one', 'we keep your room tidy for you', 'shh. it is awake', 'you are smaller than you think', 'she was here before you', 'come and play'];
  const MEL = [[64, .5], [64, .5], [67, 1.5], [64, .5], [64, .5], [67, 1.5], [64, .5], [67, .5], [72, 1], [71, 1], [69, 1], [69, 1], [67, 2], [62, .5], [64, .5], [65, 1.5], [62, .5], [62, .5], [64, .5], [65, 1.5], [62, .5], [65, .5], [71, 1], [69, 1], [67, 1], [71, 1], [72, 3]];   // a lullaby, on a comb of steel
  H.place('dollhouse', {
    title: 'the dollhouse', color: '#e0b8c0', wet: .55, out: 1200,
    enter() {
      s = null;
      const M = H.mem, hr = new Date().getHours(), DAY = hr >= 8 && hr < 17 ? 1 : 0;
      const R = H.rng(H.hash('dollhouse' + (M.first || 0))), EYEID = Math.floor(R() * 9);   // the dark room is always the same one, for you
      const prev = (H.prevPath || '').split('/')[0] || H.motif.last() || '';   // the room you just left; or, if you came straight here, the last one you remember
      const pool = Object.keys(H.NAMES).filter(n => n !== 'dollhouse' && n !== 'nowhere'), shuf = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
      const seen = shuf(pool.filter(n => M.seen[n] && n !== prev)), unseen = shuf(pool.filter(n => !M.seen[n] && n !== prev));
      let ch = (pool.includes(prev) ? [prev] : []).concat(seen.slice(0, 6)); ch = shuf(ch.concat(unseen, seen.slice(6)).slice(0, 9));
      const rooms = [...Array(10)].map((_, i) => i === EYEID ? null : ch.shift());
      const RMa = new Float32Array(40);
      rooms.forEach((n, i) => { if (n == null) return RMa.set([0, 0, 0, -1], i * 4); const sn = M.seen[n] || 0; RMa.set([...hex(H.places[n]?.color), n === prev ? .9 : sn ? .45 + .55 * Math.min(1, Math.log(1 + sn) / Math.log(12)) : 0], i * 4) });
      const cell = i => i === 9 ? { x: 0, y: 2.68, c: [0, 2.92, .45], a: [-.72, 2.7], b: [.72, 3.25] } : { x: i % 3 - 1, y: .18 + (i / 3 | 0) * .8, c: [i % 3 - 1, .18 + (i / 3 | 0) * .8 + .36, .45], a: [i % 3 - 1.47, .18 + (i / 3 | 0) * .8], b: [i % 3 - .53, .18 + (i / 3 | 0) * .8 + .72] };
      const g = H.shader(FRAG, { scale: .55 });
      if (g) { const gl = g.gl; gl.uniform4fv(gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'RM'), RMa) }
      const st = { gone: false, t: 0, hov: -1, ha: 0, peer: null, fl: 0, flid: -1, lamp: 1, flick: 0, flickT: 9 + Math.random() * 14, flip: 0, eye: 0, glint: 0, eyeT: 0, off: 1, lampOff: 0, w: .8, nt: 0, ni: 0, boxIdle: 0, boxWait: 20, mba: 0, wT: 18 + Math.random() * 20, outT: 80 + Math.random() * 60, ro: null, ta: null, ed: [0, 0] };
      const LP = [-2.25, 1.13, -.3];
      // the camera kneels in front of the house
      const RO0 = [.35, 1.95, -5.6], TA0 = [0, 1.72, .4];
      const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const foc = () => Math.min(1.32, innerWidth / innerHeight * 1.12);
      let cam = null;
      const proj = q => { const [ro, ww, uu, vv] = cam, d = sub(q, ro), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      // dolls: where they stand, and where they are looking
      const DOLLS = [0, 1, 2].map(i => ({ room: 0, x: 0, z: .4, yaw: i === 2 ? 3.1 : 0, away: 0, looked: false, rate: i === 2 ? .04 : .35 }));
      const placeDoll = d => { const o = [...Array(10).keys()].filter(i => i !== EYEID && i !== st.hov && i !== d.room && !DOLLS.some(e => e !== d && e.room === i)); d.room = H.pick(o); d.x = (Math.random() - .5) * (d.room === 9 ? .6 : .62); d.z = .18 + Math.random() * .3; d.away = 0; d.looked = false };
      DOLLS.forEach(placeDoll);
      const out = { on: false, x: 0, z: -.45, yaw: 0, away: 0, looked: false, rate: .5, steps: 0 };   // the one that got out
      const dpos = d => d === out ? [out.x, 0, out.z] : [cell(d.room).x + d.x, cell(d.room).y, d.z];
      const youRoom = rooms.indexOf(prev), YOU = youRoom >= 0 ? [cell(youRoom).x + .12, cell(youRoom).y, .5, 1] : [0, -9, 0, 0];
      const cap = H.el('div', 'inset:auto 0 7vh 0;text-align:center;font:italic 15px/1.5 Georgia;color:#d9b0b4;opacity:0;transition:opacity 2.5s;pointer-events:none;text-shadow:0 0 10px #000;padding:0 10vw');
      const go = (p, ms) => { if (st.gone) return; st.gone = true; H.after(ms, () => H.go(p)) };
      const rect = (a, b, z = 0) => { const p1 = proj([a[0], a[1], z]), p2 = proj([b[0], b[1], z]); return [Math.min(p1[0], p2[0]), Math.min(p1[1], p2[1]), Math.max(p1[0], p2[0]), Math.max(p1[1], p2[1])] };
      const inR = (r, x, y, pad = 0) => x > r[0] - pad && x < r[2] + pad && y > r[1] - pad && y < r[3] + pad;
      const pick = (x, y) => {
        if (!cam) return null;
        for (let i = 0; i < 10; i++) { const c = cell(i); if (inR(rect(c.a, c.b), x, y)) return i }
        if (inR(rect([LP[0] - .26, .98], [LP[0] + .26, 1.3], LP[2]), x, y, 8)) return 'lamp';
        if (inR(rect([-1.81, 0], [-1.43, .36], -.62), x, y, 10)) return 'box';
        if (inR(rect([2.75, 0], [3.57, 2.05], 1.75), x, y)) return 'door';
        return null;
      };
      // inside a room you can look around before you leave: the little picture on the back wall is the way through
      const picR = i => { const c = cell(i); return rect([c.x - .2, c.y + .34], [c.x + .2, c.y + .56], .9) };
      // in the room you just left, the little picture is painted properly: its colour, its light, one thing from it, and its name underneath
      let mini = null, lab = null;
      if (youRoom >= 0) {
        mini = H.el('canvas', 'position:absolute;inset:auto;pointer-events:none;image-rendering:pixelated;opacity:0'); mini.width = 54; mini.height = 37;
        const X = mini.getContext('2d'), col = H.places[prev]?.color || '#888', dk = '#0b0806', is = (...a) => a.includes(prev), R = (x, y, w, h, c = dk) => { X.fillStyle = c; X.fillRect(x, y, w, h) };
        R(0, 0, 54, 37); const gr = X.createLinearGradient(0, 0, 0, 37); gr.addColorStop(0, col); gr.addColorStop(1, dk); X.globalAlpha = .5; R(0, 0, 54, 37, gr);
        const lg = X.createRadialGradient(39, 10, 0, 39, 10, 24); lg.addColorStop(0, '#fff6dc'); lg.addColorStop(.22, col); lg.addColorStop(1, 'rgba(0,0,0,0)'); X.globalAlpha = .95; R(0, 0, 54, 37, lg); X.globalAlpha = 1;
        R(0, 30, 54, 7);
        if (is('sea', 'pool', 'aquarium', 'well', 'laundromat', 'lighthouse')) for (let x = 0; x < 54; x++) R(x, 27 + Math.round(Math.sin(x * .55) * 1.4), 1, 4);            // water
        else if (is('kitchen', 'raincheck', 'foodcourt')) { R(13, 23, 9, 7); R(22, 25, 3, 1); R(24, 25, 1, 4); R(22, 28, 3, 1) }                                             // a cup
        else if (is('waiting', 'cinema', 'library', 'ballroom', 'cathedral', 'jisei', 'human')) { R(12, 14, 2, 16); R(12, 23, 10, 2); R(20, 23, 2, 7) }                      // a chair
        else if (is('orbit', 'aurora', 'orrery', 'snow', 'moths', 'starlings')) [[8, 6], [17, 14], [25, 5], [12, 21], [30, 19], [47, 24], [21, 9]].forEach(([x, y]) => R(x, y, 1, 1, '#fff'))   // small lights
        else if (is('payphone', 'radio', 'letters', 'machine', 'spectrum')) { R(14, 12, 8, 18); R(16, 14, 4, 3, col); R(11, 15, 2, 9) }                                      // a telephone
        else if (is('garden', 'wheat', 'fort', 'drive', 'platform')) { R(17, 20, 2, 10); X.fillStyle = dk; X.beginPath(); X.arc(18, 16, 7, 0, 7); X.fill() }               // a tree
        else { R(12, 11, 11, 19); R(21, 12, 1, 18, col); R(14, 21, 1, 2, col) }                                                                                              // a door, not quite shut
        lab = H.el('div', 'position:absolute;inset:auto;pointer-events:none;opacity:0;transform:translate(-50%,0);white-space:nowrap;font:italic 9px Georgia,serif;letter-spacing:.04em;color:#2a1c0c;background:#c9b382;padding:.08em .55em .14em;box-shadow:0 1px 2px rgba(0,0,0,.7),inset 0 0 0 1px rgba(90,60,20,.5)');
        lab.textContent = '';
      }
      const poke = i => {   // touch something in the room: the bulb swings, and whoever lives there turns to you
        st.flick = .35; s?.peek(i); const d = DOLLS.find(d => d.room === i);
        if (d) { d.yaw = H.clamp((P.x - proj(dpos(d))[0]) / innerWidth * -2.6, -1.3, 1.3); d.looked = true; d.away = 0; say(H.pick(['don\u2019t touch that', 'that\u2019s mine', 'you can stay', 'shh', 'we were playing', 'are you the new one?'])) }
        else say(H.pick(['nobody lives here yet', 'it smells of you', 'someone was just here', 'the bed is still warm', 'there is dust on everything but the chair']));
      };
      const say = t => { cap.textContent = t; cap.style.opacity = .85; clearTimeout(st.capT); st.capT = setTimeout(() => { cap.style.opacity = 0 }, 3500) };
      const wind = () => { st.w = 1; st.boxIdle = 0; st.ni = 0; st.nt = .6; s?.wind() };
      H.track(() => { stage.style.cursor = '' });
      H.on(window, 'keydown', e => { if (e.key === 'Escape') { st.inRoom = null; st.peer = null } });
      H.on(stage, 'pointerdown', e => {
        if (st.gone) return;
        const t = pick(e.clientX, e.clientY);
        if (st.inRoom != null) {   // you are kneeling at one room
          if (t === st.inRoom) {
            if (t === EYEID) { st.flid = -1; st.eye = 1; st.flick = 1.2; s?.hum(1); H.whisper('it is your size', 3000); return go(H.fresh(['mirror', 'under', 'witness']), 1500) }
            if (inR(picR(t), e.clientX, e.clientY, 10)) { st.fl = .01; st.flid = t; s?.chime(t); return go(rooms[t], 1000) }   // through the little picture
            return poke(t);
          }
          if (typeof t !== 'number') { st.inRoom = null; st.peer = null; cap.style.opacity = 0; return }   // sit back
        }
        if (t == null) return;   // anywhere else: hold, and the night goes faster
        if (t === 'box') return wind();
        if (t === 'door') {   // the first time it only opens a little wider
          if (!st.ajar) { st.ajar = 1; s?.creak(); say(H.pick(['the hall light is on', 'someone is downstairs', 'it was open when you came in'])); H.after(7000, () => { st.ajar = 0 }); return }
          st.fl = .01; st.flid = -1; s?.creak(); return go(H.fresh(['hotel', 'stairwell', 'kitchen', 'attic', 'waiting']), 1100)
        }
        if (t === 'lamp') {   // off: the dark, and you hear them moving. on again: they are not where they were. leave it off long enough and you sleep
          s?.click();
          if (!st.dark) { st.dark = 1; st.darkT = 0; H.whisper('shh', 2000); return }
          st.dark = 0; DOLLS.forEach(d => { placeDoll(d); d.yaw = 0; d.looked = true }); s?.creak(); say(H.pick(['they moved', 'all of them are looking at you', 'one of them is missing a shoe now'])); return;
        }
        if (typeof t === 'number') { st.inRoom = t; st.peer = t; st.ha = 0; s?.peek(t); if (t === EYEID) { st.eye = 1; st.flick = .8; s?.hum(.8) } }   // kneel closer
      });
      H.loop((dt, now) => {
        const k = P.down && !st.gone ? 5 : 1; st.t += dt * k;
        // what you are peering at
        const hv = st.inRoom != null ? st.inRoom : H.touch ? st.peer : pick(P.x, P.y);
        const onPic = st.inRoom != null && st.inRoom !== EYEID && !H.touch && inR(picR(st.inRoom), P.x, P.y, 10);
        if (onPic !== st.onPic) { st.onPic = onPic; if (onPic) s?.chime(st.inRoom) }
        stage.style.cursor = !st.gone && (hv != null || pick(P.x, P.y) != null) ? 'pointer' : '';
        const room = typeof hv === 'number' ? hv : -1;
        if (room !== st.hov && !st.gone) { st.hov = room; st.ha = 0; if (room >= 0) room === EYEID ? s?.hum(.5) : s?.peek(room); else s?.hum(0) }
        st.ha = Math.min(1, st.ha + dt * 1.5);
        st.eyeT = room === EYEID ? st.eyeT + dt : 0; st.glint += ((st.eyeT > 2.5 ? 1 : 0) - st.glint) * Math.min(1, dt * .8);
        // the camera leans in toward the room you are peering at
        const lean = st.hov >= 0 ? cell(st.hov).c : null, mx = (P.nx - .5) * .35, my = (P.ny - .5) * -.2;
        const tall = innerWidth < innerHeight ? -.35 : 0, RB = [RO0[0] + tall, RO0[1], RO0[2]], TB = [TA0[0] + tall, TA0[1], TA0[2]];
        const ins = st.inRoom != null, roT = lean ? (ins ? add(add(mul(RB, .22), mul(lean, .78)), [0, .02, -.55]) : add(mul(RB, .7), mul(lean, .3))) : RB, taT = lean ? (ins ? add(lean, [0, -.02, .5]) : add(mul(TB, .45), mul(lean, .55))) : TB;
        const kk = Math.min(1, dt * 1.6); st.ro = st.ro ? st.ro.map((v, i) => v + (roT[i] + (i === 0 ? mx : i === 1 ? my : 0) - v) * kk) : RO0.slice(); st.ta = st.ta ? st.ta.map((v, i) => v + (taT[i] - v) * kk) : TA0.slice();
        let ro = st.ro.slice(); if (st.hov === EYEID) ro = ro.map(v => v + (Math.random() - .5) * .004 * Math.min(1, st.eyeT));   // it trembles, a little, when you look at it
        const ww = norm(sub(st.ta, ro)), uu = norm(cross([0, 1, 0], ww)); cam = [ro, ww, uu, cross(ww, uu)];
        if (mini) {
          const c = cell(youRoom), px = c.x + .06 - .12 * (youRoom % 2), py = c.y + .45, [x0, y0] = proj([px - .078, py + .053, .9]), [x1, y1] = proj([px + .078, py - .053, .9]);
          const hid = DOLLS.some(d => { if (d.room !== youRoom) return false; const [hx, hy] = proj(add(dpos(d), [0, .4, 0])); return hx > x0 - 22 && hx < x1 + 22 && hy < y1 + 8 });   // a doll standing in front of it: the painting is behind her
          st.ma = H.clamp((st.ma || 0) + (st.inRoom === youRoom && !hid ? dt : -dt) * 1.5, 0, 1);
          const a = st.ma * H.clamp(st.lamp * st.off, 0, 1) * (1 - (st.fl || 0));
          mini.style.left = x0 + 'px'; mini.style.top = y0 + 'px'; mini.style.width = (x1 - x0) + 'px'; mini.style.height = (y1 - y0) + 'px'; mini.style.opacity = a * .92;
          lab.style.left = ((x0 + x1) / 2 + (youRoom % 2 ? -.3 : .3) * (x1 - x0)) + 'px'; lab.style.top = (y0 - (y1 - y0) * .78) + 'px'; lab.style.fontSize = Math.max(7, (y1 - y0) * .2) + 'px'; lab.style.opacity = a * .9;
        }
        // the dolls move only when you are not looking at them
        const tgt = d => { const [hx] = proj(add(dpos(d), [0, .23, 0])); return H.clamp((P.x - hx) / innerWidth * -2.6, -1.3, 1.3) };
        for (const d of DOLLS.concat(out.on ? [out] : [])) {
          const [hx, hy] = proj(add(dpos(d), [0, .15, 0])), near = (d !== out && st.hov === d.room) || Math.hypot(hx - P.x, hy - P.y) < innerHeight * .16;
          if (near) { d.away = 0; d.looked = true } else d.away += dt * k;
          d.yaw += (tgt(d) - d.yaw) * Math.min(1, dt * d.rate * (near ? .5 : 1));
          if (!near && !st.gone && (d.looked ? d.away > 2.5 && Math.random() < dt * k * .6 : d.away > 8 && Math.random() < dt * k * .025)) {
            if (d === out) { out.steps++; out.z -= .55; out.x = H.clamp(out.x + (Math.random() - .5) * .8, -1.4, 1.4); out.away = 0; out.looked = false; if (out.z < -3.3) { out.on = false; st.outT = 90 + Math.random() * 90; H.lose('doll', 'a porcelain doll that got out of the dollhouse and came toward you', 'dollhouse'); H.whisper('where did she go', 3000) } }
            else { placeDoll(d); d.yaw = tgt(d) }
            s?.creak();
          }
        }
        st.outT -= dt * k; if (st.outT < 0 && !out.on) { out.on = true; out.z = -.5; out.x = (Math.random() - .5) * 2.2; out.yaw = 0; out.away = 0; out.looked = false; st.outT = 1e9 }
        // the lamp falters, now and then, and the dark room is not empty
        st.flickT -= dt * k; if (st.flickT < 0) { st.flick = .9 + Math.random() * .9; st.flickT = 22 + Math.random() * 35 }
        if (st.flick > 0) { st.flick -= dt; if (now > st.flip) { st.flip = now + .04 + Math.random() * .12; st.lamp = Math.random() < .45 ? .06 : 1.1; s?.buzz(st.lamp) } st.eye = st.lamp > .5 ? 1 : .1 } else { st.lamp += (1 - st.lamp) * Math.min(1, dt * 6); st.eye = Math.max(0, st.eye - dt * 3) }
        st.off += ((st.dark ? .03 : 1) - st.off) * Math.min(1, dt * 5);
        if (st.dark) { st.darkT += dt * k; if (st.darkT > 4 && Math.random() < dt * .8) s?.creak(); if (st.darkT > 14 && !st.gone) { H.whisper('goodnight', 3000); go(H.fresh(['under', 'stillness', 'well', 'moths']), 1500) } }
        const lamp = st.lamp * st.off;
        if (st.fl) st.fl = Math.min(1, st.fl + dt * 1.4);
        // the music box runs down, and someone you cannot see winds it again
        st.w = Math.max(0, st.w - dt * k * .011);
        if (st.w > .03) { st.nt -= dt * (.3 + .9 * st.w) * k; if (st.nt <= 0) { const [n, len] = MEL[st.ni % MEL.length]; s?.note(440 * Math.pow(2, (n + 12 - 69) / 12) * (1 - (1 - st.w) * .035), st.w); st.ni++; st.nt += len * .42 } }
        else { st.boxIdle += dt * k; if (st.boxIdle > st.boxWait) { st.boxWait = 15 + Math.random() * 40; wind() } }
        st.mba += st.w * st.w * dt * 2.4 * k;
        // what they say, in voices too small for the room
        st.wT -= dt * k; if (st.wT < 0) { st.wT = 35 + Math.random() * 40; const line = (Math.random() < .55 && H.phrase()) || H.pick(LINES); cap.textContent = line; cap.style.opacity = .85; H.after(5000, () => { cap.style.opacity = 0 }); if (s && Math.random() < .5) H.say(line, 1.9, .55, .16); H.whisper(line, 4000) }
        // the eye follows you
        st.ed = st.ed.map((v, i) => v + ([(P.nx - .5) * 2, (.5 - P.ny) * 2][i] - v) * Math.min(1, dt * 3));
        const dv = d => d ? [...dpos(d), d.yaw] : [0, -9, 0, 0];
        g?.draw({ RO: ro, TA: st.ta, LP, FOC: foc(), LAMP: lamp, HOV: st.hov, HA: st.ha, EYEID, EYE: st.eye * st.off, GLINT: st.glint, DAY, FL: st.fl, FLID: st.flid, MBA: st.mba, OFF: st.off,
          D0: dv(DOLLS[0]), D1: dv(DOLLS[1]), D2: dv(DOLLS[2]), D3: out.on ? dv(out) : [0, -9, 0, 0], YOU, EYED: st.ed });
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 160, .7, H.gain(.035, bus)));   // the house breathing
      H.osc('sine', 49, H.gain(.012, bus)); H.osc('sine', 49.37, H.gain(.01, bus));
      let tk = 0; H.every(1000, () => { tk ^= 1; H.thud(tk ? 2600 : 2100, .04, .03) });   // a clock in the next room
      const hum = H.gain(0, bus); H.osc('sawtooth', 36.7, H.filter('lowpass', 110, 1, hum)); H.osc('sine', 73.1, H.gain(.4, hum));
      const tine = H.filter('highpass', 300, .5, H.gain(1, bus));
      H.clip('dollhouse_room', .3, true);
      s = {
        note(f, w) { const v = .035 * (.4 + .6 * w); H.blip(f, 2.2, v, 'sine', tine); H.blip(f * 2.01, .6, v * .3, 'sine', tine); H.blip(f * 5.4, .12, v * .25, 'sine', tine); H.thud(f * 4, .02, v * .2, tine) },
        wind() { for (let i = 0; i < 9; i++) H.after(i * 140 + Math.random() * 40, () => H.thud(3200 + Math.random() * 600, .03, .05)) },
        creak() { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = H.filter('bandpass', 600, 8, bus); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(45 + Math.random() * 30, t + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.025, t + .1); g.gain.linearRampToValueAtTime(0, t + .6); o.connect(g).connect(f); o.start(t); o.stop(t + .7) },
        buzz(l) { H.thud(l > .5 ? 120 : 4000, .05, .03) },
        click() { H.thud(1800, .05, .08); H.thud(240, .2, .06) },
        hum(v) { hum.gain.setTargetAtTime(v * .05, ac.currentTime, v ? .6 : .3) },
        peek(i) { H.blip(1568 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i] / 12) / 2, 1.2, .012, 'sine', tine) },
        chime(i) { [0, 4, 7, 12].forEach((n, j) => H.blip(784 * Math.pow(2, n / 12) * (1 - j * .004), 2, .025, 'sine', tine, j * .14)) },
      };
    }
  });
}
