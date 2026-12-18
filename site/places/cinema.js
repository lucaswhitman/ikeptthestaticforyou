// The cinema: an empty picture palace, the house lights down, a film already running. The film is you:
// every place you have walked through, in the order you walked, each with its title card. Hold to run it faster.
// Touch the screen during a shot to walk into it. Sometimes it shows a place you have not been yet.
// Sometimes, when the screen goes white between reels, there is someone sitting a few rows ahead. They are a row closer each time.
{
  let s = null;
  const FRAG = `
uniform vec3 RO,TA;uniform float HOLD,AJ,FOC,SEG,PH,CARD,KIND,FADE,BURN,WR,OCC,FLARE,EXH,SPD,LEAD;uniform vec3 SC,FC,OCCP;
uniform sampler2D TX;
float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float rbx(vec3 p,vec3 b,float r){return bx(p,b-r)-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float fy(float z){return max(0.,(11.5-z)*.13);}
const vec3 SCN=vec3(0.,3.6,13.95);const vec2 SH=vec2(3.36,2.45);const vec3 PJ=vec3(0.,5.6,-2.9);
// ---------- the film ----------
float TF;
float ink(vec2 u){return texture2D(TX,vec2(u.x,(1.-u.y)*.7305)).r;}
float figure(vec2 q,vec2 at,float s){q=(q-at)/s;float d=length(q-vec2(0.,.62))-.13;d=min(d,max(abs(q.x)-.16+q.y*.08,abs(q.y-.25)-.3));return smoothstep(.02,-.02,d);}   // someone, standing very still
float shot(vec2 u){
  vec2 q=(u-.5)*vec2(1.37,1.);float k=KIND,ph=PH,l=0.;
  if(k<.5){float hz=-.08+.02*sin(q.x*3.+1.);l=mix(.55,.95,smoothstep(.5,-.1,q.y))*step(hz,q.y);l+=.6*exp(-length(q-vec2(.25-ph*.1,.12))*9.);
    float land=(.12+.25*fbm(vec2(q.x*4.+ph*.3,q.y*6.)))*smoothstep(hz+.01,hz-.4,q.y);l=q.y<hz?land:l;
    if(WR>.5)l=mix(l,.03,figure(q,vec2(.18,hz-.01),.12)*smoothstep(.3,.6,ph));}
  else if(k<1.5){float d=max(abs(q.x)/.68,abs(q.y)/.5);float z=.1/max(d,.01);float lamp=pow(.5+.5*cos((z-ph*1.2)*9.42),6.);
    l=(.06+.9*lamp)*exp(-z*.35)*(.7+.3*fbm(q*14.+floor(z*1.5)));l*=1.-.6*smoothstep(.02,.0,abs(abs(q.x)/.68-abs(q.y)/.5));   // a corridor, its lamps going past
    float door=step(abs(q.x),.03)*step(abs(q.y+.015),.05);l=mix(l,.95,door);if(WR>.5)l=mix(l,.0,figure(q,vec2(0.,-.06),.055)*smoothstep(.4,.7,ph));}
  else if(k<2.5){l=.06+.05*fbm(q*3.+ph);for(int i=0;i<3;i++){float fi=float(i);vec2 g=q*(6.+fi*5.)+vec2(sin(ph*2.+fi)*.5,ph*(2.+fi));vec2 id=floor(g);vec2 f=fract(g)-.5-(vec2(hh(id+fi),hh(id+fi+9.))-.5)*.6;
    l+=step(.55,hh(id*1.7+fi))*smoothstep(.12-fi*.03,.0,length(f))*(.9-fi*.2);}}
  else if(k<3.5){vec2 w=q*7.;float c=0.;for(int i=0;i<4;i++){float fi=float(i);w+=vec2(sin(w.y*1.3+ph*3.+fi),cos(w.x*1.1-ph*2.5+fi*2.))*.5;c+=1./(1.+60.*abs(sin(w.x+w.y*.7)));}
    l=.12+.25*c*smoothstep(-.5,.4,q.y)+.15*smoothstep(.0,.5,q.y);}
  else if(k<4.5){vec2 wq=q-vec2(.1,.05);float win=step(abs(wq.x),.2)*step(abs(wq.y),.26);float bars=step(.012,abs(wq.x))*step(.012,abs(wq.y));
    float cur=smoothstep(.05,.0,wq.x+.2-.1*fbm(vec2(wq.y*4.,ph*2.)));l=.05+.85*win*bars*(1.-.85*cur)*(.8+.2*fbm(wq*8.+ph));l+=.1*exp(-abs(wq.y+.4)*8.)*step(abs(wq.x),.4)*win;
    l+=.12*smoothstep(.6,.0,length(q-vec2(.1,-.3)))*.5;if(WR>.5)l=mix(l,.02,figure(q,vec2(.1,-.2),.16)*step(.55,ph));}
  else{float r=length(q),a=atan(q.y,q.x);float open=1.-pow(max(0.,sin(ph*2.6-.5)),30.);   // an eye, which blinks once
    float lm=smoothstep(.0,.015,.3*open-(abs(q.y)+q.x*q.x*1.1));float ir=(.4+.45*(.5+.5*sin(a*36.+fbm(q*25.)*4.)))*(1.-.5*smoothstep(.1,.17,r));
    l=mix(.72-r*.9,ir,1.-smoothstep(.16,.17,r));l=mix(l,.02,1.-smoothstep(.045,.055+.015*sin(ph*4.),r));l+=.6*(1.-smoothstep(.0,.018,length(q-vec2(.05,.06))));
    l=l*lm+.04*(1.-lm)*fbm(q*6.);}
  return clamp(l,0.,1.2);
}
vec3 film(vec2 u){
  u+=vec2(vn(vec2(TF*3.,1.))-.5,vn(vec2(1.,TF*2.))-.5)*.006;   // gate weave
  vec3 c;
  if(SEG<.5){float a=atan(u.x-.5,u.y-.5)/6.2832+.5;vec2 q=(u-.5)*vec2(1.37,1.);float r=length(q);   // the leader counting down
    c=vec3(.55)*(1.-.35*step(a,fract(LEAD)))*(1.-.6*smoothstep(.006,.0,abs(r-.36)))*(1.-.6*smoothstep(.006,.0,abs(r-.3)))*(1.-.5*smoothstep(.004,.0,min(abs(q.x),abs(q.y))));c*=1.-.85*ink(u);}
  else if(SEG<1.5){c=vec3(1.)*(.9+.1*vn(u*8.+TF*7.));}   // clear leader: nothing on it but the light
  else if(SEG<2.5){float l=shot(u);vec3 sep=vec3(1.,.93,.8)*l;c=mix(sep,SC*l*1.5,.5)+vec3(.12,.02,.0)*l*l;   // tinted, the way they used to dip the prints
    c=c*FADE;c=mix(c,vec3(.93,.89,.78)*ink(u),CARD);}
  else if(SEG>3.5){float l=ink(u);c=vec3(1.,.94,.82)*pow(l,1.15)*1.12+vec3(.03,.0,-.02)*l;}   // a real print: silver, a little warm, as the projector sees it
  else c=vec3(.0);
  float fl=1.+.08*(hh(vec2(TF,3.))-.5);c*=fl;
  vec2 g=floor(u*vec2(240.,175.));float sp=step(.9993,hh(g+TF*37.));c=mix(c,vec3(hh(g+TF)<.5?0.:1.),sp);   // dust on the print
  float sx=hh(vec2(floor(TF*3.),7.));c*=1.-.5*smoothstep(.0015,.0,abs(u.x-sx))*step(.6,hh(vec2(floor(TF*3.),8.)));   // a scratch, running a few frames
  c+=.5*smoothstep(.0012,.0,abs(u.x-fract(sx*7.3)))*step(.85,hh(vec2(floor(TF*2.),9.)));
  vec2 bq=(u-vec2(.92,.88))*vec2(1.37,1.);float br=length(bq)-.032-.008*vn(vec2(atan(bq.y,bq.x)*3.,TF));c=mix(c,vec3(1.,.95,.75)*1.2,BURN*smoothstep(.004,-.004,br));c=mix(c,vec3(.15,.08,.02),BURN*smoothstep(.006,.0,abs(br))*0.8);   // cue mark: the reel is ending
  c*=1.-.6*pow(length((u-.5)*vec2(1.2,1.5)),2.5);
  c=mix(c,vec3(1.,.97,.9)*1.6,FLARE);
  return c;
}
// ---------- the house ----------
float SHD=0.;
vec2 map(vec3 p){
  vec2 r=vec2(-bx(p-vec3(0.,4.6,5.7),vec3(8.,4.6,8.6)),1.);
  r=U(r,vec2((p.y-fy(p.z)*step(p.z,12.4))*.95,2.));
  r=U(r,vec2(bx(p-vec3(0.,.55,13.3),vec3(6.,.55,1.)),3.));   // the apron of the stage
  r=U(r,vec2(bx(p-vec3(SCN.xy,SCN.z+.03),vec3(SH,.02)),4.));
  // seats
  if(SHD<.5){
  float rz=clamp(floor(p.z+.5),1.,10.),lz=p.z-rz,ly=p.y-fy(rz);float cx=(floor(p.x/.62)+.5)*.62,lx=p.x-cx;
  float sb=rbx(vec3(lx,ly-.78,lz+.22+(ly-.78)*.12),vec3(.27,.37,.06),.05);
  sb=min(sb,rbx(vec3(lx,ly-.52,lz-.02),vec3(.25,.19,.05),.045));   // the seats have all folded themselves up
  float ax=p.x-floor(p.x/.62+.5)*.62;float ar=min(rbx(vec3(ax,ly-.62,lz-.02),vec3(.035,.03,.24),.02),bx(vec3(ax,ly-.3,lz+.06),vec3(.025,.3,.1)));
  float blk=max(abs(p.x)-3.75,abs(p.z-5.5)-5.4);
  r=U(r,vec2(max(sb,blk),6.));r=U(r,vec2(max(ar,blk),7.));
  if(OCC>0.){vec3 o=p-OCCP;float f=length((o-vec3(0.,1.27,.02))*vec3(1.,.9,1.))-.115;f=min(f,rbx(o-vec3(0.,.92,.0),vec3(.23,.22,.11),.1));f=min(f,length((o-vec3(0.,1.04,.0))*vec3(1.,1.,1.))-.06);r=U(r,vec2(f,9.));}   // someone
  }
  // curtains: folds gathered at either side, a swagged valance
  float ax2=abs(p.x);float gather=smoothstep(3.4,5.8,ax2);
  float cz=13.75-(.06+.18*gather)*(.5+.5*sin(ax2*(7.+gather*4.)+sin(p.y*.6)*1.5))-.02*sin(p.y*3.+ax2);
  float cu=max(max(p.z-14.3,cz-p.z)*.6,max(3.45-ax2,ax2-6.2));cu=max(cu,p.y-7.6);
  float vz=13.5-.12*(.5+.5*sin(p.x*5.))-.1*smoothstep(7.,6.,p.y);float vb=6.75+.35*abs(sin(p.x*.9))-.0;
  float va=max(max(p.z-14.3,vz-p.z)*.6,max(vb-p.y,max(p.y-7.8,ax2-6.2)));
  r=U(r,vec2(min(cu,va),5.));
  // the gilt proscenium
  float pr=max(bx(p-vec3(0.,4.,14.05),vec3(6.7,4.,.3)),-bx(p-vec3(0.,3.95,14.),vec3(6.2,3.85,1.)));pr=max(pr,-(bx(p-vec3(7.15,1.1,14.3),vec3(.48,1.12,.5))));
  r=U(r,vec2(pr,8.));
  r=U(r,vec2(bx(p-vec3(7.15,2.55,14.25),vec3(.36,.13,.06)),10.));   // EXIT
  r=U(r,vec2(bx(p-vec3(7.15,1.1,14.42),vec3(.46,1.1,.05)),11.));   // the side door
  {float rz=clamp(floor(p.z+.25),1.,10.);r=U(r,vec2(bx(vec3(abs(p.x)-3.9,p.y-fy(rz+.25)-.12,p.z-rz-.5),vec3(.05,.035,.035)),13.));}   // aisle lamps
  for(int i=0;i<3;i++){float z=2.+float(i)*4.;vec3 q=vec3(abs(p.x)-7.85,p.y-4.2,p.z-z);r=U(r,vec2(length(q*vec3(1.6,1.,1.))-.25,12.));}   // sconces, turned down low
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.002,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float shd(vec3 o,vec3 d,float mt){SHD=1.;float res=1.,t=.05+.1*hh(gl_FragCoord.xy);for(int i=0;i<20;i++){float h=map(o+d*t).x;res=min(res,6.*h/t);t+=clamp(h,.05,.8);if(res<.01||t>mt)break;}SHD=0.;return clamp(res,0.,1.);}
// in the beam: where on the film this bit of air is
vec2 beamUV(vec3 q){vec3 d=q-PJ;float k=(SCN.z-PJ.z)/d.z;vec2 h=PJ.xy+d.xy*k;return (h-SCN.xy)/(2.*SH)+.5;}
void main(){
  TF=floor(T*24./(1.+HOLD*30.))/24.;
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=RO,ww=normalize(TA-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.05;vec2 hm;for(int i=0;i<120;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0008*t)break;t+=hm.x*.9;if(t>40.)break;}
  vec3 p=ro+rd*t,n=nor(p);float m=hm.y;
  {float ts=(SCN.z-ro.z)/rd.z;vec3 ps=ro+rd*ts;if(ts>0.&&t>ts-.4&&abs(ps.x-SCN.x)<SH.x&&abs(ps.y-SCN.y)<SH.y){t=ts;p=ps;n=vec3(0.,0.,-1.);m=4.;}else if(m==4.)m=1.;}   // the screen's edges are exact too
  vec3 alb=vec3(.1),emit=vec3(0.);float sheen=0.,spec=.0;
  if(m==1.){alb=vec3(.07,.08,.075);float fl=abs(fract((abs(n.x)>.5?p.z:p.x)*1.6)-.5);alb*=.8+.35*smoothstep(.1,.3,fl);if(p.y<1.2+fy(p.z)*0.)alb*=.7;alb*=.8+.3*fbm(p.zy*2.);
    if(p.y>8.)alb=vec3(.05,.045,.04)*(.7+.6*step(.5,fract(p.x*.5)*fract(p.z*.5)*4.));spec=.1;}
  else if(m==2.){vec2 c=p.xz*3.;alb=vec3(.16,.03,.04)*(.7+.3*step(.5,fract(c.x+.5*floor(c.y))))*(.8+.3*fbm(p.xz*8.));if(abs(p.x)>3.8)alb=vec3(.2,.06,.05)*(.8+.2*fbm(p.xz*12.));}
  else if(m==3.){alb=vec3(.12,.07,.04)*(.8+.2*sin(p.x*20.+fbm(p.xy*6.)*5.));spec=.4;}
  else if(m==4.){p=ro+rd*((SCN.z-ro.z)/rd.z);vec2 u=(p.xy-SCN.xy)/(2.*SH)+.5;   // the screen is a plane: find it exactly, so the picture never stair-steps
    emit=film(u)*1.5*(.95+.05*step(.3,fract(u.x*300.)*fract(u.y*220.)));alb=vec3(.0);}
  else if(m==5.){alb=vec3(.42,.035,.05)*(.75+.25*fbm(vec2(p.x*30.,p.y*2.)));sheen=1.;}
  else if(m==6.){alb=vec3(.36,.04,.05)*(.8+.25*fbm(p.xy*40.+p.z*13.));sheen=1.2;}
  else if(m==7.){alb=vec3(.08,.05,.03);spec=.5;}
  else if(m==8.){alb=vec3(.55,.4,.16)*(.7+.3*fbm(p.xy*10.))*(.7+.3*smoothstep(.0,.2,abs(fract(p.y*2.+p.x*.0)-.5)));spec=1.;}
  else if(m==9.){alb=vec3(.012,.01,.01);sheen=.4;}
  else if(m==10.){vec2 u=vec2((p.x-6.79)/.72,1.-(p.y-2.42)/.26);float e=texture2D(TX,vec2(u.x*.5,.78+u.y*.195)).r;alb=vec3(.0);emit=mix(vec3(.05,.6,.25),vec3(.7,1.,.75),e)*(1.4+EXH*1.5)*(.92+.08*sin(T*60.)*step(.97,hh(vec2(floor(T*8.),1.))));}
  else if(m==11.){alb=vec3(.06,.05,.04);if(abs(p.y-1.)<.04)alb=vec3(.4,.38,.34),spec=1.;}
  else if(m==12.){alb=vec3(.8,.6,.35);emit=vec3(1.,.6,.3)*.25;}
  else if(m==13.){alb=vec3(.1);emit=vec3(1.,.55,.25)*1.5;}
  // the screen is the only real light in here
  vec3 lp=SCN+vec3(clamp(p.x,-SH.x,SH.x)*.6,clamp(p.y-SCN.y,-SH.y,SH.y)*.5,0.);vec3 ld=lp-p;float dl=length(ld);ld/=dl;
  float em=max(ld.z,0.);float dif=max(dot(n,ld),0.);if(sheen>0.)dif=pow(max(dot(n,ld)*.6+.4,0.),1.5);   // velvet wraps the light around itself
  float sh=(m!=4.&&dif>0.)?shd(p+n*.02,ld,dl-.3):1.;
  float ao=0.;for(int j=1;j<5;j++){float s2=float(j)*.12;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.15,0.,1.);
  vec3 L=FC*(dif*em*sh*9./(1.+dl*dl*.04));
  for(int i=0;i<3;i++){float z=2.+float(i)*4.;vec3 a=vec3(sign(p.x)*7.6,4.2,z)-p;float da=length(a);L+=vec3(1.,.6,.3)*.45*max(dot(n,a/da),0.)/(1.+da*da*.6);L+=vec3(1.,.55,.25)*.4*exp(-abs(p.y-4.7)*1.1)*exp(-abs(p.z-z)*1.1)*step(7.7,abs(p.x));}
  vec3 ex=vec3(7.15,2.55,14.1)-p;float de=length(ex);L+=vec3(.1,.9,.35)*(.25+EXH*.4)*max(dot(n,ex/de),0.)/(1.+de*de*1.2);
  vec3 lb=vec3(6.9,1.,14.)-p;float dlb=length(lb);L+=vec3(1.,.78,.5)*AJ*5.*(.3+.7*max(dot(n,lb/dlb),0.))/(1.+dlb*dlb*.3);   // the exit door ajar: the lobby's light on the carpet
  L+=vec3(.035,.03,.04)+FC*(.7+.5*max(n.y,0.)+.35*max(-n.z,0.));   // what the screen throws back off everything
  for(int i=0;i<10;i++){vec3 a=vec3(sign(p.x)*3.9,fy(float(i)+1.25)+.12,float(i)+1.5)-p;float da=dot(a,a);L+=vec3(1.,.55,.25)*.22/(da*5.+.06)*(.5+.5*max(dot(n,a*inversesqrt(da)),0.));}   // the little lamps along the aisle
  vec3 col=alb*L*ao+emit;
  col+=alb*sheen*FC*pow(1.-abs(dot(n,-rd)),2.)*2.2*(.5+.5*sh);   // velvet catches light at its edges
  col+=spec*FC*sh*pow(max(dot(reflect(rd,n),ld),0.),20.)*.4;
  // the beam, full of dust
  float vs=0.;vec3 vcol=vec3(0.);float tm=min(t,16.);
  for(int i=0;i<26;i++){float tt=(float(i)+hh(gl_FragCoord.xy+fract(T*3.)*17.))/26.*tm;vec3 q=ro+rd*tt;vec2 b=beamUV(q);
    if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.&&q.z>PJ.z){float dens=pow(fbm(q.xy*.9+q.z*.3+vec2(T*.04,T*.015)),2.)*2.2;vec3 mq=q*22.+vec3(T*.15,sin(T*.3+q.z)*.2,T*.05);vec3 mc=fract(mq)-.5;float sp=step(.985,hh(floor(mq.xy)+floor(mq.z)*7.31))*smoothstep(.22,.0,length(mc))*6.;   // motes turning in the light
    float conc=clamp(pow((SCN.z-PJ.z)/max(q.z-PJ.z,.5),.7),1.,4.);vcol+=(FC+vec3(.07,.065,.055))*(.25+dens+sp)*conc*(1.-.4*length(b-.5));}}
  col+=vcol/26.*tm*.2*(m==4.?.2:1.)*(1.-.5*smoothstep(-.1,.4,dot(rd,normalize(SCN-PJ))-.9));   // the cone reads from the side; looking down it, the picture stays clean
  col+=vec3(.1,.9,.35)*(.008+EXH*.01)/(1e-3+length(cross(rd,vec3(7.15,2.55,14.2)-ro))*length(cross(rd,vec3(7.15,2.55,14.2)-ro)))*.06;   // the sign's own halo
  {vec3 c=cross(rd,vec3(6.95,1.1,14.1)-ro);col+=vec3(1.,.8,.55)*AJ*.0025/(1e-3+dot(c,c));}
  if(m!=4.){vec3 sh2=ro+rd*((SCN.z-ro.z)/rd.z);float sd=length(max(abs(sh2.xy-SCN.xy)-SH,0.));col+=FC*.35*exp(-sd*2.2)*step(0.,rd.z);}   // halation: the screen is brighter than the eye can hold
  // grade
  col*=1.35;col=col/(1.+col*.45);float lu=dot(col,vec3(.3,.59,.11));col=mix(col,col*vec3(.82,.95,1.15),smoothstep(.2,.0,lu)*.5);col=pow(col,vec3(.95));
  col*=1.-.55*pow(dot(uv*vec2(.75,1.),uv*vec2(.75,1.)),1.1);
  col+=(hh(gl_FragCoord.xy+fract(TF*7.3)*113.)-.5)*.05;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  const hex = c => { c = (c || '#888').replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); const n = parseInt(c, 16); return isNaN(n) ? [.6, .6, .6] : [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] };
  // what each place looks like, if it were only a few seconds of old film
  const KINDS = { garden: 0, wheat: 0, drive: 0, lighthouse: 0, '': 0, sea: 3, pool: 3, well: 3, aquarium: 3, under: 3, rooms: 1, hotel: 1, stairwell: 1, platform: 1, elevator: 1, library: 1, index: 1, snow: 2, orbit: 2, moths: 2, starlings: 2, aurora: 2, radio: 2, kitchen: 4, attic: 4, fort: 4, laundromat: 4, waiting: 4, showroom: 4, payphone: 4, ballroom: 4, letters: 4, oracle: 5, mirror: 5, witness: 5, human: 5, fever: 5, sigil: 5, orrery: 5 };
  const kindOf = n => n in KINDS ? KINDS[n] : H.hash(n) % 6;
  const BRIGHT = [.62, .32, .2, .34, .3, .3];   // roughly how much light each kind of shot throws into the room
  const CARD = 2.4, IMG = 5.2, SHOT = CARD + IMG;
  H.place('cinema', {
    title: 'the cinema', color: '#d8c8a0', wet: .9, out: 1200,
    enter() {
      s = null;
      const M = H.mem, pool = Object.keys(H.NAMES).filter(n => n !== 'cinema' && n !== 'nowhere');
      // the reels: the order you walked in, the cinema taken out, repeats folded
      let walk = (M.trail || []).filter(([n]) => n in H.NAMES && n !== 'cinema').filter((e, i, a) => !i || a[i - 1][0] !== e[0]).slice(-24).map(([n, t]) => ({ n, t, seen: true }));
      if (!walk.length) walk = Object.keys(M.seen).filter(n => n in H.NAMES && n !== 'cinema').map(n => ({ n, t: 0, seen: true }));
      if (!walk.length) walk = [{ n: '', t: Date.now(), seen: true }];
      const unseen = pool.filter(n => !M.seen[n]);
      const shots = []; walk.forEach((w, i) => { shots.push(w); if (unseen.length && i % 5 === 3) shots.push({ n: H.pick(unseen), t: 0, seen: false }) });   // a few frames of somewhere you have not been
      shots.forEach(sh => { sh.kind = kindOf(sh.n); sh.wr = Math.random() < .22; sh.col = hex(H.places[sh.n]?.color); const mx = Math.max(...sh.col); sh.col = mx < .15 ? [.85, .85, .9] : sh.col.map(v => v / mx) });   // a black place still shows up on film
      // the timeline: (white, leader, four shots) per reel; the first reel opens with a card, the last closes with one that refuses to end
      const segs = []; let reel = 0;
      for (let i = 0; i < shots.length; i += 4) {
        reel++; segs.push({ k: 'white', d: 1.3, reel }, { k: 'lead', d: 4.2 });
        if (i === 0) segs.push({ k: 'card', d: 4.5, title: 'A PICTURE OF', sub: 'everywhere you have been', small: 'in the order you walked' });
        shots.slice(i, i + 4).forEach((sh, j, a) => segs.push({ k: 'shot', d: SHOT, sh, last: j === a.length - 1 }));
      }
      segs.push({ k: 'card', d: 4, title: 'NOT THE END', sub: '', small: '' }, { k: 'black', d: 1.6 });
      // some nights the projectionist forgot you were coming, and the old reel is still running (Méliès, 1902; public domain)
      const hr = new Date().getHours(), real = Math.random() < (hr >= 22 || hr < 5 ? .5 : .33);
      let vid = null;
      if (real) {
        vid = document.createElement('video'); vid.src = 'film/moon.mp4'; vid.muted = true; vid.playsInline = true; vid.loop = true; vid.preload = 'auto';
        vid.addEventListener('loadedmetadata', () => { vid.currentTime = Math.random() < .3 ? 0 : Math.random() * vid.duration * .85 }, { once: true });
        vid.addEventListener('error', () => { if (st.seg?.k === 'reel') st.t = 1e9 });   // no print tonight: the projector moves on to you
        vid.play().catch(() => {}); H.track(() => { vid.pause(); vid.removeAttribute('src'); vid.load() });
        segs.unshift({ k: 'reel', d: 240 + Math.random() * 180 }, { k: 'white', d: 1.3, reel: 1 });
      }
      // the title cards are set in a small press, by hand
      const tc = document.createElement('canvas'); tc.width = tc.height = 1024; const X = tc.getContext('2d');
      const g = H.shader(FRAG, { scale: .6 });
      let tex = null;
      if (g) { const gl = g.gl; tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)) }
      const upload = () => { if (g) g.gl.texImage2D(g.gl.TEXTURE_2D, 0, g.gl.RGBA, g.gl.RGBA, g.gl.UNSIGNED_BYTE, tc) };
      const exitSign = () => { X.fillStyle = '#000'; X.fillRect(0, 798, 512, 202); X.fillStyle = '#fff'; X.font = 'bold 150px "Helvetica Neue", Arial, sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('EXIT', 256, 905) };
      const frame = () => { X.fillStyle = '#000'; X.fillRect(0, 0, 1024, 748) };
      const spaced = (t, x, y, sp, wrong) => {   // letter by letter; sometimes one of them is set wrong
        const w = [...t].reduce((a, c) => a + X.measureText(c).width + sp, -sp); let cx = x - w / 2;
        [...t].forEach((c, i) => { const cw = X.measureText(c).width; X.save(); X.translate(cx + cw / 2, y + (Math.random() - .5) * 3); if (i === wrong) { X.scale(-1, 1); X.rotate(.05) } X.fillText(c, 0, 0); X.restore(); cx += cw + sp });
      };
      const drawCard = (title, sub, small, alt) => {
        frame(); X.strokeStyle = '#fff'; X.lineWidth = 3; X.strokeRect(70, 60, 884, 628); X.lineWidth = 1.2; X.strokeRect(86, 76, 852, 596);
        [[86, 76], [938, 76], [86, 672], [938, 672]].forEach(([x, y]) => { X.beginPath(); X.arc(x, y, 16, 0, 7); X.stroke(); X.beginPath(); X.arc(x, y, 6, 0, 7); X.fill() });   // little ornaments in the corners
        X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle';
        const T = (alt || title).toUpperCase(); let fs = 88; X.font = `500 ${fs}px Didot, "Bodoni 72", Georgia, serif`; while (X.measureText(T).width + T.length * 14 > 760 && fs > 40) { fs -= 4; X.font = `500 ${fs}px Didot, "Bodoni 72", Georgia, serif` }
        spaced(T, 512, sub ? 330 : 374, 14, !alt && Math.random() < .3 ? (Math.random() * T.length | 0) : -1);
        X.fillRect(392, sub ? 395 : 440, 240, 1.5);
        if (sub) { X.font = 'italic 40px Georgia, serif'; X.fillText(sub, 512, 452) }
        if (small) { X.font = '22px Georgia, serif'; spaced(small.toUpperCase(), 512, 600, 6, -1) }
        upload();
      };
      const drawLead = n => { frame(); X.fillStyle = '#fff'; X.font = 'bold 300px "Helvetica Neue", Arial, sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(n), 512, 390); upload() };
      exitSign(); frame(); upload();
      // the camera: a seat near the back, a little off centre
      const RO0 = [.45, 3.35, -.4], TA0 = [0, 3.05, 14];
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const foc = () => Math.min(1.05, innerWidth / innerHeight * .92);
      let cam = null;
      const proj = q => { const [ro, ww, uu, vv] = cam, d = sub(q, ro), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f] };
      const rect = (a, b, z) => { const p1 = proj([a[0], a[1], z]), p2 = proj([b[0], b[1], z]); return [Math.min(p1[0], p2[0]), Math.min(p1[1], p2[1]), Math.max(p1[0], p2[0]), Math.max(p1[1], p2[1])] };
      const inR = (r, x, y, pad = 0) => x > r[0] - pad && x < r[2] + pad && y > r[1] - pad && y < r[3] + pad;
      const st = { gone: false, i: -1, t: 0, seg: null, look: [0, 0], fl: 0, exh: 0, occ: 0, occRow: 8 + Math.random() * 2 | 0, occX: (Math.random() < .5 ? -1 : 1) * (.31 + .62 * (Math.random() * 3 | 0)), occN: 0, lastLead: -1, alt: 0, card: -1, fc: [0, 0, 0] };
      const go = (p, ms) => { if (st.gone) return; st.gone = true; H.after(ms, () => H.go(p)) };
      const pick = (x, y) => {
        if (!cam) return null;
        if (inR(rect([6.67, 0], [7.63, 2.72], 14.3), x, y, 6)) return 'exit';
        if (inR(rect([-3.36, 1.15], [3.36, 6.05], 13.95), x, y)) return 'screen';
        return null;
      };
      const next = () => {
        st.i = (st.i + 1) % segs.length; st.t = 0; const sg = st.seg = segs[st.i]; st.card = -1;
        if (sg.k === 'white') { st.occ = 0; if (sg.reel > 1 && (st.occN > 0 || Math.random() < .6)) { st.occ = 1; st.occN++; st.occRow = Math.max(2, st.occRow - 1) } s?.clunk() }   // someone has come in during the change of reels
        if (sg.k === 'card') { drawCard(sg.title, sg.sub, sg.small); s?.piano(0) }
        if (sg.k === 'shot') { const sh = sg.sh; drawCard(H.NAMES[sh.n] || sh.n, sh.seen ? (sh.t ? H.ago(sh.t) : 'once') : 'not yet', 'reel ' + Math.ceil((shots.indexOf(sh) + 1) / 4)); s?.piano(H.hash(sh.n) % 5); s?.score(sh) }
        if (sg.k === 'lead') st.lastLead = -1;
        if (sg.k === 'reel') vid?.play().catch(() => {}); else vid?.pause();
      };
      next();
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.gone) return; const t = pick(e.clientX, e.clientY);
        if (t !== 'exit' && !(t === 'screen' && (st.seg.k === 'reel' || st.seg.k === 'shot'))) { if (st.hold > 0 || st.ajar > 0) { H.disarm(); st.hold = st.ajar = 0 } return }
        if (!H.arm(t)) {   // the first touch only stops things: the frame holds and the projector slows; or the exit door opens a crack onto the lobby
          if (t === 'exit') { st.ajar = 9; s?.door(); H.whisper('the lobby lights are on', 2500) }
          else { st.hold = 9; s?.whirr(); H.whisper(st.seg.k === 'reel' ? 'the moon' : H.NAMES[st.seg.sh.n] || '', 2500) }
          return;
        }
        st.hold = 0;
        if (t === 'exit') { st.exh = 2; s?.door(); return go(H.fresh(['foodcourt', 'platform', 'drive', 'waiting', 'hotel', 'payphone']), 1000) }
        if (t === 'screen' && st.seg.k === 'reel') { st.fl = .01; s?.flare(); H.whisper('the moon', 2500); return go(H.fresh(['orbit', 'aurora', 'lighthouse', 'nowhere/the-moon']), 1100) }   // step into the film: it only goes one place
        if (t === 'screen' && st.seg.k === 'shot') { st.fl = .01; s?.flare(); H.whisper(H.NAMES[st.seg.sh.n] || '', 2500); return go(st.seg.sh.n, 1100) }
      });
      H.loop((dt, now) => {
        const hv = H.touch ? null : pick(P.x, P.y); st.hold = Math.max(0, (st.hold || 0) - dt); st.ajar = Math.max(0, (st.ajar || 0) - dt);
        const ff = st.hold > 0 && !st.fl ? 0 : P.down && !hv && !st.gone ? 5 : 1;   // hold to run the film faster
        stage.style.cursor = !st.gone && (hv === 'exit' || (hv === 'screen' && (st.seg.k === 'shot' || st.seg.k === 'reel'))) ? 'pointer' : '';
        st.exh += ((hv === 'exit' || st.ajar > 0 ? 1 + (st.ajar > 0 ? .4 : 0) : 0) - st.exh) * Math.min(1, dt * 4);
        if (hv !== st.hv) { st.hv = hv; if (hv === 'exit') s?.buzz(); if (hv === 'screen' && st.seg.k === 'shot') s?.whirr() }
        s?.speed(ff || .25);
        st.t += dt * ff; const sg = st.seg; if (st.t > sg.d) next();
        const seg = st.seg, t = st.t;
        let SEG = 3, PH = 0, CARDv = 0, FADE = 0, BURN = 0, LEAD = 0, KIND = 0, WR = 0, SC = [1, 1, 1], b = 0;
        if (seg.k === 'reel') { SEG = 4; b = .55; if (vid) { vid.playbackRate = ff > 1 ? 4 : 1; if (!ff !== vid.paused) ff ? vid.play().catch(() => {}) : vid.pause(); if (vid.readyState >= 2) { X.fillStyle = '#000'; X.fillRect(0, 0, 1024, 748); X.drawImage(vid, 13, 0, 998, 748); upload() } } }
        else if (seg.k === 'white') { SEG = 1; b = 1.25 }
        else if (seg.k === 'lead') { SEG = 0; const n = 8 - Math.floor(t / .7); LEAD = t / .7; if (n !== st.lastLead && n >= 3) { st.lastLead = n; drawLead(n); s?.tick() } if (n < 3 && st.lastLead !== 0) { st.lastLead = 0; frame(); upload(); s?.pop() } b = .5 }
        else if (seg.k === 'card') { SEG = 2; CARDv = H.clamp(Math.min(t / .4, (seg.d - t) / .4), 0, 1); b = .3 * CARDv }
        else if (seg.k === 'shot') {
          const sh = seg.sh; SEG = 2; KIND = sh.kind; WR = sh.wr ? 1 : 0; SC = sh.col;
          CARDv = t < CARD ? H.clamp(Math.min(t / .3, (CARD - t) / .3), 0, 1) : 0; PH = Math.max(0, t - CARD) / IMG;
          FADE = t > CARD ? H.clamp(Math.min((t - CARD) / .6, (SHOT - t) / .4), 0, 1) : 0;
          // one frame, sometimes, of a title that isn't this one
          if (t < CARD && t > .8 && !st.alt && Math.random() < dt * .25) { st.alt = 1; drawCard(H.NAMES[H.pick(pool)] || '', '', '', H.NAMES[H.pick(pool)]); H.after(70, () => { const s2 = st.seg.sh; if (s2) drawCard(H.NAMES[s2.n] || s2.n, s2.seen ? (s2.t ? H.ago(s2.t) : 'once') : 'not yet', '') }) }
          if (t < .1) st.alt = 0;
          if (seg.last && ((t > SHOT - 2.3 && t < SHOT - 2.1) || (t > SHOT - .55 && t < SHOT - .35))) BURN = 1;
          b = CARDv * .3 + FADE * BRIGHT[KIND] * 1.3;
        }
        if (st.fl) { st.fl = Math.min(1, st.fl + dt * 1.6); b += st.fl * 1.5 }
        const flick = 1 + .06 * Math.sin(now * (ff ? 150 : 6)) * Math.sin(now * (ff ? 37 : 1.5));
        const tint = SEG === 2 && seg.k === 'shot' && FADE > 0 ? SC.map(v => .5 + .5 * v) : [1, .93, .82];
        const fc = tint.map(v => v * Math.max(b, .12) * flick * .42); st.fc = st.fc.map((v, i) => v + (fc[i] - v) * Math.min(1, dt * 12));
        // where you are looking: a little, toward the pointer
        st.look = st.look.map((v, i) => v + ([(P.nx - .5) * 3.2, (.5 - P.ny) * 1.6][i] - v) * Math.min(1, dt * 2));
        const ro = RO0, ta = [TA0[0] + st.look[0] + (innerWidth < innerHeight ? 1.6 : 0), TA0[1] + st.look[1], TA0[2]], ww = norm(sub(ta, ro)), uu = norm(cross([0, 1, 0], ww)); cam = [ro, ww, uu, cross(ww, uu)];
        const occP = [st.occX, (11.5 - st.occRow) * .13, st.occRow];
        if (g) { g.gl.activeTexture(g.gl.TEXTURE0); g.gl.bindTexture(g.gl.TEXTURE_2D, tex) }
        g?.draw({ AJ: st.aj = (st.aj || 0) + ((st.ajar > 0 ? 1 : 0) - (st.aj || 0)) * Math.min(1, dt * 3), HOLD: ff ? 0 : 1, RO: ro, TA: ta, FOC: foc(), SEG, PH, CARD: CARDv, KIND, FADE, BURN, WR, OCC: st.occ, OCCP: occP, FLARE: st.fl, EXH: st.exh, SPD: ff, LEAD, SC, FC: st.fc });
      });
    },
    sound(ac, bus) {
      // the projector, behind you: a motor, and the shutter chattering at twenty-four frames a second
      const pj = H.gain(.5, bus), clat = H.osc('sawtooth', 24, H.filter('bandpass', 2400, 3, H.gain(.05, pj))), motor = H.osc('sine', 118, H.gain(.012, pj));
      H.noise(H.filter('highpass', 3500, .7, H.gain(.012, bus)));   // the hiss of the optical track
      H.noise(H.filter('lowpass', 140, .7, H.gain(.03, bus)));     // the room
      const mus = H.filter('lowpass', 1300, .7, H.gain(1, bus)), chord = [0, 1, 2].map(i => { const g = H.gain(0, mus); return [H.osc('triangle', 220, g), g] });
      H.clip('cinema_room', .3, true);
      let lastSp = 1;
      s = {
        speed(k) { if (k === lastSp) return; lastSp = k; clat.frequency.setTargetAtTime(24 * k, ac.currentTime, .3); motor.frequency.setTargetAtTime(118 * (1 + (k - 1) * .3), ac.currentTime, .3) },
        score(sh) { const root = 110 * Math.pow(2, (H.hash(sh.n) % 7) / 12), iv = sh.seen ? [0, 7, 15] : [0, 6, 13]; chord.forEach(([o, g], i) => { o.frequency.setTargetAtTime(root * Math.pow(2, iv[i] / 12) * (1 + (Math.random() - .5) * .006), ac.currentTime, .4); g.gain.setTargetAtTime(.012, ac.currentTime + CARD, .8); g.gain.setTargetAtTime(0, ac.currentTime + SHOT - .6, .3) }) },
        piano(n) { const f = 220 * Math.pow(2, [0, 3, 5, 7, 10][n] / 12); [1, 2, 3.01, 4.02].forEach((h, i) => H.blip(f * h * 2, 2.4 / (i + 1), .03 / (i + 1.5), 'sine', mus)); H.blip(f * 1.006 * 2, 2, .012, 'sine', mus) },   // a slightly out-of-tune upright, somewhere down front
        clunk() { H.thud(90, .5, .3); H.thud(1200, .08, .08) },
        tick() { H.blip(1000, .05, .02, 'sine') },
        pop() { H.blip(1000, .042, .05, 'sine') },   // the two-pop
        buzz() { H.blip(120, .4, .015, 'sawtooth') },
        whirr() { H.thud(2400, .3, .03) },
        door() { H.thud(140, .6, .2); H.thud(600, .2, .06) },
        flare() { H.thud(3000, .5, .06); H.blip(1567, 1.5, .02) },
      };
    }
  });
}
