// The platform: a station under a canopy, tracks running into the distance, the sky whatever time it really is.
// The board lists places in the house. Most trains do not stop. In one window of one carriage, someone who looks like you.
// Touch a line on the board and that train will come for you (hold to make it come sooner). When the doors open, step in.
// Also: the WAY OUT sign (touch it once and the stairs breathe up at you; again to go). And if you touch the train as it passes, whoever was in the window
// looks back; touch it again before it is gone and you catch them. The lines that go nowhere flip their status when you touch them.
{
  let s = null;
  const RO = [2.35, 2.62, -2], TA = [.15, 2.05, 30];
  const FRAG = `
uniform float FOC,TZ,TL,DOOR,VEL,NIGHT,FACE,HDZ,HDV;
uniform vec3 SKYZ,SKYH,SUNC,SUND;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  vec2 rq=vec2(abs(p.x+1.)-.72,p.y-.1);r=U(r,vec2(length(max(abs(rq)-vec2(.035,.07),0.))-.004,2.));
  r=U(r,vec2(bx(vec3(p.x+1.,p.y-.03,mod(p.z,.65)-.325),vec3(1.3,.045,.11)),3.));
  r=U(r,vec2(max(.95-p.x,p.y-1.),4.));
  r=U(r,vec2(max(p.x+3.05,p.y-1.),9.));
  r=U(r,vec2(7.4-p.x,5.));
  r=U(r,vec2(max(abs(p.y-4.45)-.09,.7-p.x),6.));
  float cz=mod(p.z+4.5,9.)-4.5;
  r=U(r,vec2(max(length(vec2(p.x-4.7,cz))-.11,p.y-4.4),7.));
  float fz=mod(p.z+9.,18.)-9.;
  r=U(r,vec2(max(length(vec2(p.x+5.2,fz))-.07,p.y-4.6),7.));
  r=U(r,vec2(bx(vec3(p.x+4.9,p.y-4.6,fz),vec3(.35,.05,.12)),11.));
  r=U(r,vec2(max(abs(p.x+9.)-.25,p.y-3.1),12.));
  r=U(r,vec2(bx(vec3(p.x-2.6,p.y-4.27,cz),vec3(.08,.05,.55)),10.));
  float pz=mod(p.z+13.5,27.)-13.5;
  r=U(r,vec2(max(length(vec2(p.x+2.7,pz))-.08,p.y-6.4),7.));
  r=U(r,vec2(bx(vec3(p.x+1.85,p.y-6.15,pz),vec3(.85,.035,.035)),7.));
  if(TL>0.){float tb=bx(p-vec3(-1.,1.98,TZ+TL*.5),vec3(.78,1.5,TL*.5))-.22;tb=max(tb,dot(p-vec3(0.,2.55,TZ-.22),vec3(0.,.8,-.6)));r=U(r,vec2(tb,8.));}
  return r;
}
vec3 nor(vec3 p,float t){vec2 e=vec2(.0006+.0004*t,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=mix(SKYH,SKYZ,pow(y,.55));
  float sd=max(dot(rd,SUND),0.);
  c+=SUNC*(smoothstep(.9994,.9997,sd)*8.+pow(sd,10.)*.35+pow(sd,2.)*.06);
  vec2 cp=rd.xz/(rd.y+.12);float cl=smoothstep(.45,.85,fbm(cp*.9+vec2(T*.006,0.)));
  vec3 cc=mix(SKYH*1.05+SUNC*.25*(.5+.5*sd),vec3(.035,.04,.07),NIGHT)*(.75+.35*fbm(cp*3.));
  c=mix(c,cc,cl*.75*smoothstep(0.,.25,rd.y));
  if(NIGHT>.01){vec2 sp=rd.xz/(rd.y+.06)*60.;vec2 si=floor(sp);float st=step(.992,h(si))*smoothstep(.35,0.,length(fract(sp)-.5));c+=vec3(.85,.9,1.)*st*NIGHT*smoothstep(.05,.3,rd.y)*(.6+.4*sin(T*2.+h(si)*40.));}
  float az=atan(rd.x,rd.z);float bi=floor(az*55.);float bh=.012+.045*h(vec2(bi,3.))*h(vec2(bi,1.))*step(abs(az+.25),.9);
  if(rd.y<bh){vec3 sk=mix(mix(SKYH,SKYZ,.3)*.55,vec3(.012,.014,.025),NIGHT);
    float lit=step(.93,h(floor(vec2(az*1200.,rd.y*700.))))*NIGHT;c=sk+vec3(1.,.72,.42)*lit*.8;}
  return c;
}
float sshadow(vec3 ro,vec3 rd){float r=1.,t=.05;for(int i=0;i<34;i++){float d=map(ro+rd*t).x;r=min(r,10.*d/t);t+=clamp(d,.05,1.2);if(t>40.||r<.01)break;}return clamp(r,0.,1.);}
void mat(vec3 p,vec3 n,float m,vec3 rd,out vec3 alb,out vec3 emit,out float spec){
  alb=vec3(.5);emit=vec3(0);spec=0.;
  if(m==1.){float g=vn(p.xz*30.)*.6+vn(p.xz*90.)*.4;alb=vec3(.36,.33,.3)*(.45+.8*g);if(abs(p.x+1.)<1.)alb*=.75;}
  else if(m==2.){alb=vec3(.3,.25,.22);if(n.y>.5){alb=vec3(.75,.76,.78);spec=1.;}}
  else if(m==3.){alb=vec3(.5,.48,.44)*(.8+.3*vn(p.xz*20.));}
  else if(m==4.||m==9.){
    float ex=m==4.?p.x-.95:-3.05-p.x;
    if(n.y>.5){alb=vec3(.62,.6,.56)*(.82+.18*vn(p.xz*6.)+.08*h(floor(p.xz*40.)));
      vec2 tl=abs(fract(p.xz*vec2(1.,.66))-.5);alb*=1.-.12*step(.48,max(tl.x,tl.y));
      if(ex<.06)alb=vec3(.88,.88,.84);
      else if(ex<.62){alb=vec3(.85,.66,.08)*(.85+.15*vn(p.xz*10.));vec2 d=fract(p.xz*16.)-.5;alb*=1.-.35*smoothstep(.22,.18,length(d));}
      spec=.15+.35*NIGHT;}
    else alb=vec3(.3,.29,.27)*(.6+.5*fbm(p.zy*vec2(1.,4.)));}
  else if(m==5.){vec2 tq=vec2(p.z/.3+.5*step(.5,fract(p.y/.15*.5)),p.y/.15);vec2 tf=abs(fract(tq)-.5);
    alb=vec3(.86,.86,.82)*(1.-.35*step(.44,max(tf.x*.95,tf.y)));spec=.4;if(p.y<1.4)alb*=vec3(.55,.75,.72);
    float pz=mod(p.z+1.5,9.)-4.5;if(abs(pz)<1.1&&abs(p.y-2.25)<.75){float pid=floor((p.z+1.5)/9.);vec3 pc=.5+.45*cos(6.28*(h(vec2(pid,2.))+vec3(0,.33,.67)));
      alb=mix(pc,vec3(.95,.92,.85),step(.5,fract((p.y+h(vec2(pid,5.)))*1.6)))*(.75+.25*fbm(p.zy*8.));spec=.1;if(abs(pz)>1.04||abs(p.y-2.25)>.69)alb=vec3(.15);}}
  else if(m==6.){alb=vec3(.2,.22,.23)*(.8+.2*step(.5,fract(p.x*4.)));}
  else if(m==7.){alb=vec3(.12,.32,.3);spec=.4;}
  else if(m==11.){alb=vec3(.12);if(n.y<-.5)emit=vec3(1.,.82,.55)*mix(.6,3.4,NIGHT);}
  else if(m==12.){vec2 bq=vec2(p.z/.24+.5*step(.5,fract(p.y/.08*.5)),p.y/.08);vec2 bf=abs(fract(bq)-.5);alb=vec3(.42,.24,.18)*(.75+.35*h(floor(bq)))*(1.-.4*step(.43,max(bf.x*.9,bf.y)));if(p.y>3.)alb=vec3(.35,.33,.3);alb*=.7+.3*smoothstep(0.,1.5,p.y);}
  else if(m==10.){alb=vec3(.1);if(n.y<-.5)emit=vec3(1.,.86,.62)*mix(.8,3.2,NIGHT);}
  else if(m==8.){
    float zr=p.z-TZ,car=floor(zr/20.),zc=zr-car*20.;
    alb=vec3(.7,.72,.76);spec=.7;
    if(abs(p.y-1.5)<.09)alb=vec3(.62,.07,.09);
    if(n.y>.6){alb=vec3(.3,.31,.33);spec=.5;}
    if(zc<.3||zc>19.7)alb*=.15;
    float bl=.015+abs(VEL)*.011;
    if(abs(n.x)>.5){
      float dc=abs(zc-5.)<abs(zc-15.)?5.:15.;float door=smoothstep(.75+bl,.75-bl,abs(zc-dc));
      float wx=mod(zc,2.);float wid=car*10.+floor(zc/2.);
      float wr=length(max(abs(vec2(wx-1.,p.y-2.45))-vec2(.7,.36),0.))-.08;float win=smoothstep(bl+.01,-bl-.01,wr)*(1.-door);alb*=1.-.75*smoothstep(.035,.0,abs(wr+.0))*(1.-door);
      float dwin=door*smoothstep(.2+bl,.2-bl,abs(abs(zc-dc)-.36))*smoothstep(2.05,2.1,p.y)*smoothstep(2.8,2.75,p.y);
      vec3 inside=vec3(1.,.86,.62)*mix(.5,1.5,NIGHT);
      // look into the carriage: far wall, ceiling strip, seat backs and people, each at its own depth
      float dx=max(-rd.x,.08);vec3 ip=p+rd*(1.3/dx),sp=p+rd*(.6/dx),cp=p+rd*(.3/dx);
      vec3 ins=inside*(.4+.75*smoothstep(2.2,2.95,ip.y));
      float fw=mod(ip.z-TZ,2.);float fwin=smoothstep(.3,.36,fw)*smoothstep(1.7,1.64,fw)*smoothstep(2.2,2.25,ip.y)*smoothstep(2.75,2.7,ip.y);
      ins=mix(ins,mix(SKYH*.9,vec3(.03,.035,.05),NIGHT),fwin*.8);
      ins+=vec3(1.,.95,.85)*smoothstep(.08,0.,abs(ip.y-2.97))*1.5;
      float sz=sp.z-TZ,si=floor(sz/1.05),sf=fract(sz/1.05)-.5;float occ=step(.45,h(vec2(si,7.)));
      vec2 pq=vec2(sf*1.05+.08*(h(vec2(si,3.))-.5),sp.y-2.33-.08*h(vec2(si,4.)));
      float body=min(length(pq)-.105,length((pq-vec2(0.,-.29))*vec2(.62,1.))-.17);
      float isFace=step(abs(floor((sz-.0)/2.)-(FACE-car*10.)),.5)*step(abs(car-floor(FACE/10.)),.5)*step(abs(sf),.5);
      float sil=smoothstep(.02+bl,-.01-bl*.5,body)*max(occ,isFace);
      vec3 pc=mix(vec3(.42,.3,.24),vec3(.25,.27,.36),h(vec2(si,9.)))*(.45+.55*smoothstep(2.1,2.55,sp.y))*(.8+.4*smoothstep(-.1,.08,pq.y-.02));pc=mix(pc,vec3(.07,.055,.05)*(.8+.4*smoothstep(-.05,.1,pq.y)),smoothstep(.01,-.01,length(pq)-.105));
      if(isFace>.5&&n.x>0.){float fm=smoothstep(.02+bl,-.01,length(pq*vec2(1.,.82))-.1);
        float eyes=smoothstep(.022+bl*.3,.008,length(vec2(abs(pq.x)-.038,pq.y-.015)));
        pc=mix(pc,vec3(.86,.7,.6)*(.75+.35*smoothstep(-.1,.1,pq.y))*(1.-.85*eyes)*(1.-.4*smoothstep(.05,.0,abs(pq.y+.06))*step(abs(pq.x),.03)),fm);}
      ins=mix(ins,pc*mix(1.,1.6,NIGHT),sil*.92);
      float sb=fract((cp.z-TZ)/1.05);float seat=step(cp.y,2.24-.05*smoothstep(.0,.15,abs(sb-.5)-.35));
      ins=mix(ins,vec3(.22,.12,.22)*(.7+.3*vn(cp.zy*40.))*(.6+.4*NIGHT),seat);
      float fr=.15+.6*pow(1.-max(dot(-rd,n),0.),3.);
      vec3 glass=mix(ins,sky(reflect(rd,n)),fr*(1.-.6*NIGHT));
      alb=mix(alb,vec3(0),max(win,dwin));emit+=glass*max(win,dwin);
      if(door>.5){alb*=.92;if(abs(abs(zc-dc)-.0)<.012)alb*=.3;}
      if(n.x>0.&&door>.5&&abs(zc-dc)<.72*DOOR&&p.y<2.95&&p.y>.6){alb=vec3(0);
        float dy=max(-rd.x,.08);vec3 q=p+rd*(1.45/dy);float fy=(.62-p.y)/min(rd.y,-.001);vec3 fq=p+rd*fy;
        vec3 room=inside*(.45+.7*smoothstep(2.2,2.95,q.y));
        float fwn=smoothstep(2.15,2.2,q.y)*smoothstep(2.8,2.75,q.y)*smoothstep(.45,.4,abs(q.z-(TZ+car*20.+dc)));
        room=mix(room,mix(SKYH,vec3(.03,.035,.05),NIGHT),fwn*.85);
        room+=vec3(1.,.95,.85)*smoothstep(.07,0.,abs(q.y-2.97))*1.4;
        if(rd.y<0.&&fy<1.45/dy){room=vec3(.16,.15,.15)*inside*(.6+.4*vn(fq.xz*10.));room*=1.-.5*smoothstep(.0,.06,abs(fract(fq.z*2.)-.5)-.44);}
        vec3 pp=p+rd*(.55/dy);room*=1.-.85*smoothstep(.03,.015,abs(pp.z-(TZ+car*20.+dc)))*step(pp.y,2.95);
        room*=1.-.45*smoothstep(.25,.0,.72*DOOR-abs(zc-dc));
        emit=room*(1.+HDV*.7*smoothstep(.9,.6,abs(p.z-HDZ)));}   // the carriage you are about to step into, a little brighter
    }
    if(n.z<-.3&&n.y>.3){alb=vec3(.02);spec=1.;emit=sky(reflect(rd,n))*.45+vec3(.02);float fr=step(abs(p.x+1.),.66)*step(p.y,3.25);alb=mix(vec3(.08),alb,fr);
      if(abs(p.x+1.)<.42&&p.y>2.98&&p.y<3.14){vec2 dq=fract(vec2(p.x*60.,p.y*60.))-.5;emit=vec3(1.,.6,.1)*1.4*step(length(dq),.32)*step(.45,h(floor(vec2(p.x*12.,p.y*30.))))+vec3(.03,.01,0.);}}
    else if(n.z<-.5){alb=vec3(.85,.66,.08)*(.85+.15*vn(p.xy*8.));if(p.y<.72)alb=vec3(.05);if(abs(p.y-1.5)<.09)alb=vec3(.62,.07,.09);
      float wy=0.;
      float hl=smoothstep(.13,.08,length(vec2(abs(p.x+1.)-.52,p.y-.95)));emit+=vec3(1.,.95,.85)*6.*hl;alb*=1.-hl;}
  }
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec3 ro=vec3(${RO.join(',')}),ta=vec3(${TA.join(',')});
  vec3 ww=normalize(ta-ro),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  float t=.02;vec2 hm=vec2(1e3,0.);for(int i=0;i<150;i++){hm=map(ro+rd*t);if(abs(hm.x)<.0006*t)break;t+=hm.x*.92;if(t>260.)break;}
  vec3 col;
  vec3 fogc=mix(SKYH,SKYZ,.08)*.92+SUNC*pow(max(dot(normalize(vec3(rd.x,.05,rd.z)),SUND),0.),6.)*.3;
  if(t>260.){col=sky(rd);}
  else{
    vec3 p=ro+rd*t,n=nor(p,t),alb,emit;float spec;mat(p,n,hm.y,rd,alb,emit,spec);
    float sh=sshadow(p+n*.03,SUND);
    vec3 L=SUNC*max(dot(n,SUND),0.)*sh*1.7;
    float und=step(.7,p.x)*step(p.y,4.35),cov=1.-.42*und;
    L+=mix(SKYH,SKYZ,.5)*(.5+.35*n.y)*cov+vec3(.03);
    L+=SUNC*.16*und*(.5+.5*max(-n.x,0.))*exp(-(p.x-1.)*.25)+SUNC*.06*max(-n.y,0.);
    float lz=floor(p.z/9.+.5)*9.;
    for(int k=-1;k<=1;k++){vec3 lp=vec3(2.6,4.18,lz+float(k)*9.);vec3 l=lp-p;float dl=length(l);l/=dl;
      L+=vec3(1.,.8,.55)*mix(.12,2.4,NIGHT)*max(dot(n,l),0.)/(1.+dl*dl*.18);
      L+=vec3(1.)*spec*mix(.1,1.,NIGHT)*pow(max(dot(n,normalize(l-rd)),0.),70.)*2./(1.+dl*dl*.1);}
    if(TL>0.&&hm.y!=8.){vec3 tp=vec3(-.2,2.45,clamp(p.z,TZ,TZ+TL));vec3 l=tp-p;float dl=length(l);
      L+=vec3(1.,.85,.6)*NIGHT*1.3*max(dot(n,l/dl),0.)/(1.+dl*dl*.5);}
    vec3 hv=normalize(SUND-rd);L+=SUNC*spec*pow(max(dot(n,hv),0.),90.)*sh*3.;
    float ao=0.;for(int j=1;j<4;j++){float s2=float(j)*.1;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.2,0.,1.);
    col=alb*L*ao+emit;
    if(spec>.5&&hm.y!=8.)col+=sky(reflect(rd,n))*.25*spec;
    col=mix(col,fogc,1.-exp(-t*.0065));
  }
  // overhead wires
  for(int k=0;k<2;k++){vec2 c=vec2(-1.,k==0?5.75:6.3);vec2 o=ro.xy-c,d=rd.xy;float ts=-dot(o,d)/dot(d,d);
    if(ts>0.&&ts<t){float dd=length(o+d*ts);float px=ts*1.6/R.y;col=mix(col,vec3(.03,.03,.035)*(1.-NIGHT*.5)+fogc*(1.-exp(-ts*.0065)),smoothstep(px+.012,.012,dd)*.85);}}
  // lamp halos, headlights
  for(int k=0;k<6;k++){vec3 lp=vec3(2.6,4.18,float(k)*9.);float d=length(cross(rd,lp-ro));float lt=dot(lp-ro,rd);if(lt>0.&&lt<t+.5)col+=vec3(1.,.8,.55)*NIGHT*.006/(d*d+.002);}
  for(int k=0;k<5;k++){vec3 lp=vec3(-4.9,4.52,float(k)*18.);float d=length(cross(rd,lp-ro));float lt=dot(lp-ro,rd);if(lt>0.&&lt<t+.5)col+=vec3(1.,.8,.55)*NIGHT*.01/(d*d+.003);}
  if(TL>0.){for(int k=0;k<2;k++){vec3 lp=vec3(-1.52+float(k)*1.04,.95,TZ-.25);float lt=dot(lp-ro,rd);if(lt>0.){float d=length(cross(rd,lp-ro))/lt;col+=vec3(1.,.95,.85)*(.0006/(d*d+.00002))*.04*(.5+NIGHT);}}}
  col=col/(1.+col*.22);col=pow(col,vec3(.9));
  col+=(h(mod(gl_FragCoord.xy,251.)+floor(fract(T*1.7)*61.))-.5)*.035;
  col*=1.-.4*dot(uv,uv);
  gl_FragColor=vec4(col,1.);
}`;
  // sky keyframes by hour: [hour, zenith, horizon, sun color*intensity, night]
  const KF = [[0, [.008, .012, .035], [.03, .04, .08], [0, 0, 0], 1], [5, [.02, .03, .07], [.08, .08, .14], [0, 0, 0], 1], [6.5, [.22, .27, .48], [1, .58, .42], [1.4, .7, .45], .25],
    [9, [.25, .45, .82], [.78, .86, .95], [2.3, 2.1, 1.85], 0], [16, [.24, .44, .82], [.8, .86, .94], [2.3, 2.05, 1.8], 0], [18.3, [.2, .2, .45], [1, .48, .22], [1.6, .65, .3], .25],
    [19.8, [.03, .04, .1], [.15, .1, .18], [0, 0, 0], .9], [24, [.008, .012, .035], [.03, .04, .08], [0, 0, 0], 1]];
  const skyAt = hr => { let i = 0; while (KF[i + 1][0] < hr) i++; const a = KF[i], b = KF[i + 1], f = (hr - a[0]) / (b[0] - a[0]), mix = (x, y) => x.map((v, k) => v + (y[k] - v) * f);
    const ang = H.clamp((hr - 6) / 12, 0, 1) * Math.PI, sd = [-Math.cos(ang) * .9, Math.max(.04, Math.sin(ang) * .85), .35 + .65 * ang / Math.PI], l = Math.hypot(...sd);
    return { z: mix(a[1], b[1]), h: mix(a[2], b[2]), c: mix(a[3], b[3]), n: a[4] + (b[4] - a[4]) * f, d: sd.map(v => v / l) } };
  const ODD = [['HOME', 'CANCELLED'], ['WHERE YOU WERE BORN', 'DELAYED 31 YEARS'], ['BACK', 'NO SERVICE'], ['YOU', 'APPROACHING'], ['THE LAST TIME YOU SAW HER', 'DEPARTED'], ['TOMORROW', 'SEE STAFF']];
  H.place('platform', {
    title: 'the platform', color: '#c8b48a', wet: .5,
    enter() {
      s = null;
      const DESTS = Object.keys(H.NAMES).filter(k => k && !['platform', 'nowhere', 'under', 'stillness', 'well'].includes(k) && H.places[k]);
      const now = new Date();
      const st = { hour: now.getHours() + now.getMinutes() / 60, next: 9, train: null, count: 0, gone: false, face: 0, saw: false };
      H.dbg = st;
      const g = H.shader(FRAG, { scale: .62 });
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const ww = norm(sub(TA, RO)), uu = norm(cross([0, 1, 0], ww)), vv = cross(ww, uu);
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.4 ? 1.2 * a / 1.4 : 1.2 };
      const proj = q => { const d = sub(q, RO), z = dot(d, ww), f = foc() / z * innerHeight; return [innerWidth / 2 + dot(d, uu) * f, innerHeight / 2 - dot(d, vv) * f, f] };
      // the departures board: crisp amber dot-matrix, hung from the canopy
      const board = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%);background:linear-gradient(#0d0c0a,#050504);border:3px solid #23211d;box-shadow:0 0 0 1px #000,0 12px 30px rgba(0,0,0,.55),inset 0 0 18px rgba(0,0,0,.9);padding:.5em .8em;font-family:"Courier New",monospace;font-weight:bold;color:#ffb22e;text-shadow:0 0 4px rgba(255,150,20,.85),0 0 12px rgba(255,120,0,.35);white-space:pre;letter-spacing:.06em;line-height:1.55');
      const rods = H.el('div', 'position:absolute;inset:auto;border-left:2px solid #2a2a28;border-right:2px solid #2a2a28;pointer-events:none');
      const way = H.el('div', 'position:absolute;inset:auto;transform:translate(-50%,-50%);background:#0b5e3a;color:#f4f4ec;font:700 12px "Helvetica Neue",Arial,sans-serif;letter-spacing:.08em;padding:.35em .7em;border-radius:2px;box-shadow:0 6px 18px rgba(0,0,0,.45),0 0 18px rgba(40,200,120,.15);white-space:nowrap;cursor:pointer');
      way.textContent = 'WAY OUT \u2193';
      way.style.transition = 'filter .4s,box-shadow .4s';
      way.onpointerenter = () => { way.style.filter = 'brightness(1.35)'; way.style.boxShadow = '0 6px 18px rgba(0,0,0,.45),0 0 30px rgba(60,230,140,.45)'; H.blip(1175, 1, .01) };
      way.onpointerleave = () => { way.style.filter = ''; way.style.boxShadow = '0 6px 18px rgba(0,0,0,.45),0 0 18px rgba(40,200,120,.15)' };
      const wayLeave = way.onpointerleave, sub2 = document.createElement('div'); sub2.style.cssText = 'font:italic 400 .78em Georgia,serif;letter-spacing:0;opacity:.85;margin-top:.35em;text-transform:none;display:none';
      sub2.textContent = H.pick(['the stairs go down further than the street', 'warm air, coming up', 'someone is walking up them, slowly']); way.appendChild(sub2);
      way.onclick = e => { e.stopPropagation(); way.onpointerenter();
        if (!H.arm('way')) { way.onpointerleave = null; sub2.style.display = 'block'; H.thud(160, 1.6, .15); H.after(9000, () => { if (st.gone) return; sub2.style.display = 'none'; way.onpointerleave = wayLeave; wayLeave() }); return }   // a draft from below, and the sign stays lit
        way.style.filter = 'brightness(1.8)'; H.after(500, () => go(H.fresh(['under', 'waiting']))) };
      const hhmm = m => { const d = new Date(Date.now() + m * 60000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
      const rows = []; let mins = 2 + (Math.random() * 4 | 0);
      const addRow = () => { const odd = Math.random() < .2; const [name, status] = odd ? H.pick(ODD) : [null, null]; const to = odd ? null : H.fresh(DESTS.filter(d => !rows.some(r => r.to === d)));
        rows.push({ at: odd ? H.motif.clock.hhmm : hhmm(mins), to, name: name || H.NAMES[to].toUpperCase(), status: status || (Math.random() < .35 ? 'ON TIME' : 'DOES NOT STOP'), stop: odd ? false : null }); mins += 4 + (Math.random() * 9 | 0) };
      while (rows.length < 4) addRow();
      if (rows.every(r => r.to)) { const [n, t] = H.pick(ODD); Object.assign(rows[3], { at: H.motif.clock.hhmm, to: null, name: n, status: t, stop: false }) }   // there is always one that goes nowhere
      rows.forEach(r => { if (r.stop === null) r.stop = r.status === 'ON TIME' });
      const render = () => {
        board.innerHTML = '';
        const hd = document.createElement('div'); hd.textContent = 'DEPARTURES           PLATFORM 1'; hd.style.cssText = 'color:#ffd27a;opacity:.75;font-size:.8em;margin-bottom:.3em'; board.appendChild(hd);
        rows.forEach((r, i) => { const d = document.createElement('div'); d.textContent = `${r.at}  ${r.name.padEnd(24).slice(0, 24)} ${r.status}`;
          if (r.to) { d.style.cursor = 'pointer'; d.style.transition = 'color .3s,text-shadow .3s'; d.onpointerenter = () => { d.style.color = '#ffd890'; d.style.textShadow = '0 0 5px rgba(255,170,40,1),0 0 18px rgba(255,130,0,.7)'; H.blip(1976, .5, .006, 'square') }; d.onpointerleave = () => { d.style.color = ''; d.style.textShadow = '' }; d.onclick = e => { e.stopPropagation(); if (st.train) return; const [x] = rows.splice(i, 1); x.stop = true; x.status = 'ON TIME'; x.at = hhmm(1); rows.unshift(x); st.next = Math.min(st.next, 5); render(); H.blip(988, .4, .04); H.blip(784, .6, .04, 'sine', H.bus, .25) } }
          else { d.style.cursor = 'pointer'; d.onclick = e => { e.stopPropagation(); if (!r.her) r.status = H.pick(['CANCELLED', 'DELAYED', 'BOARDING', 'NO SERVICE', 'GO HOME', 'YOU MISSED IT', 'ON TIME', 'SEE STAFF', 'WAIT'].filter(x => x !== r.status)); render(); for (let k = 0; k < 7; k++) H.after(k * 45, () => H.thud(3000 + Math.random() * 1500, .03, .05)) } }   // the flaps clatter, and settle on something else
          if (r.status === 'CANCELLED' || r.status === 'NO SERVICE') d.style.opacity = .55;
          board.appendChild(d) });
      };
      render();
      // after the first train that does not stop: for half a minute the board has something you sent her on it. it does not stop either
      const her = () => {
        const t = (H.motif.her(24) || '').toUpperCase().replace(/[^ -~]/g, '').trim(), r = rows.find(r => !r.to); if (!t || !r) return;
        const clatter = () => { for (let k = 0; k < 7; k++) H.after(k * 45, () => H.thud(3000 + Math.random() * 1500, .03, .05)) }, was = { name: r.name, status: r.status };
        H.after(5000, () => { if (st.gone) return; Object.assign(r, { name: t, status: 'DOES NOT STOP', her: 1 }); render(); clatter();
          H.after(28000, () => { if (st.gone) return; Object.assign(r, was, { her: 0 }); render(); clatter() }) });
      };
      const say = t => { if (s) { window.speechSynthesis?.cancel(); H.say(t, .9, .9, .5) } };
      H.track(() => window.speechSynthesis?.cancel());
      // a train: front at tz moving toward you (z decreasing); it stops with doors beside you, or it does not
      const launch = () => {
        for (let k = 0; k < rows.length && !rows[0].to; k++) rows.push(rows.shift());
        if (!rows[0].to) { rows.shift(); addRow(); render(); st.next = 3; return }
        const r = rows[0];
        const stop = r.stop;
        st.train = { tz: 230, v: stop ? -26 : -24, len: stop ? 80 : 100, stop, to: r.to, phase: 'in', dwell: 0, door: 0 };
        st.face = 1 * 10 + 4;   // car 1, window 4: the one you should not look into
        st.saw = false; st.count++;
        if (stop) { say(`the train now approaching platform one is for ${r.name.toLowerCase()}`) }
        else H.voice('platform_pass', 'the next train does not stop at this station. please stand well back from the platform edge.', .9, .9, .5);
      };
      const STOPZ = -12;
      H.on(stage, 'pointerdown', e => {
        const tr = st.train; if (!tr) return;
        const px = e.clientX, py = e.clientY;
        const dz = doorAt(px, py);
        if (dz != null && !tr.boarded) { tr.boarded = dz; tr.dwell = Math.max(tr.dwell, 17.4); H.blip(659, .3, .05); H.blip(523, .5, .05, 'sine', H.bus, .3); H.lose('boarded', `a train to ${H.NAMES[tr.to]}`, 'platform'); return H.after(1300, () => go(tr.to)) }   // you step in; the doors close behind you
        if (!tr.stop && Math.abs(tr.v) > 5) { const [x0, y0] = proj([-.2, 3.4, Math.max(tr.tz, 1)]), [, y1] = proj([-.2, .5, Math.max(tr.tz, 1)]); if (px < x0 + 40 && py > y0 && py < y1) { if (!H.arm('face' + st.count)) { H.whisper('it looked back', 3000); H.thud(110, .5, .2); return } H.lose('glimpsed', 'your own face in the window of a train that did not stop', 'platform'); return go(H.fresh(['mirror', 'witness'])) } }
      });
      // any open door that is on screen, by its world z
      const doorAt = (px, py) => { const tr = st.train; if (!tr || tr.phase !== 'dwell' || tr.door < .6) return null;
        for (let k = 0; k < tr.len / 20; k++) for (const dz of [5, 15]) { const z = tr.tz + k * 20 + dz; if (z < 1) continue;
          const [x0, y0] = proj([-.2, 2.9, z - .7]), [x1, y1] = proj([-.2, .7, z + .7]); if (px > Math.min(x0, x1) - 10 && px < Math.max(x0, x1) + 10 && py > y0 - 10 && py < y1 + 10) return z }
        return null };
      let hdz = null, hdv = 0, hon = false; H.track(() => { stage.style.cursor = '' });
      H.loop(dt => {
        const sp = P.down ? 5 : 1, k = skyAt(st.hour), tr = st.train;
        const hz = st.train?.boarded ?? (H.touch && !P.down ? null : doorAt(P.x, P.y));
        if ((hz != null) !== hon) { hon = hz != null; stage.style.cursor = hon ? 'pointer' : ''; if (hon) H.blip(1568, 1, .01) } if (hon) hdz = hz;
        hdv += ((hz != null ? (st.train?.boarded ? 2 : 1) : 0) - hdv) * Math.min(1, dt * 4);
        if (!tr) { st.next -= dt * sp; if (st.next <= 0) launch() }
        else {
          if (tr.phase === 'in') {
            if (tr.stop) { const d = tr.tz - STOPZ; tr.v = -Math.max(.4, Math.min(26, Math.sqrt(2 * 1.3 * Math.max(d, 0)))); if (d < .05) { tr.tz = STOPZ; tr.v = 0; tr.phase = 'dwell'; H.thud(70, .6, .2) } }
            else if (tr.tz + tr.len < -40) { st.train = null; st.next = 16 + Math.random() * 14; rows.push(Object.assign(rows.shift(), { at: hhmm(mins) })); mins += 7; rows[rows.length - 1].stop = Math.random() < .4; rows[rows.length - 1].status = rows[rows.length - 1].stop ? 'ON TIME' : 'DOES NOT STOP'; if (!st.saw) { st.saw = true; H.whisper('was that you?', 3500) } render(); if (!st.her) { st.her = 1; her() } }
          } else if (tr.phase === 'dwell') {
            tr.dwell += dt * sp; tr.door = H.clamp((tr.dwell - 1) / 1.5, 0, 1) * (tr.dwell < 18 ? 1 : H.clamp(1 - (tr.dwell - 18) / 1.5, 0, 1));
            if (tr.dwell > 20.5) { tr.phase = 'out'; H.blip(659, .3, .05); H.blip(523, .5, .05, 'sine', H.bus, .3) }
          } else if (tr.phase === 'out') { tr.v -= 1.6 * dt; if (tr.tz + tr.len < -40) { st.train = null; st.next = 14; rows.shift(); addRow(); render() } }
          if (st.train) tr.tz += tr.v * dt * (tr.phase === 'in' && !tr.stop ? 1 : 1);
        }
        const [bx0, by0, bf] = proj([2.9, 3.45, 10]); board.style.left = bx0 + 'px'; board.style.top = by0 + 'px'; board.style.fontSize = Math.max(7.5, .105 * bf) + 'px';
        const r0 = board.getBoundingClientRect(); const [, rtop] = proj([2.9, 4.36, 10]); rods.style.left = (r0.left + r0.width * .15) + 'px'; rods.style.width = (r0.width * .7) + 'px'; rods.style.top = rtop + 'px'; rods.style.height = Math.max(0, r0.top - rtop) + 'px';
        const [wx, wy, wf] = proj([5.4, 3.75, 4.5]); way.style.fontSize = Math.max(10, .17 * wf) + 'px'; way.style.left = Math.min(wx, innerWidth - way.offsetWidth / 2 - 10) + 'px'; way.style.top = wy + 'px';
        const T = st.train;
        g?.draw({ FOC: foc(), TZ: T ? T.tz : 0, TL: T ? T.len : 0, DOOR: T ? T.door : 0, VEL: T ? T.v : 0, NIGHT: k.n, FACE: st.face, SKYZ: k.z, SKYH: k.h, SUNC: k.c, SUND: k.d, HDZ: hdz ?? -999, HDV: hdv });
        if (s) {
          const near = T ? Math.max(0, 1 - Math.max(0, Math.min(Math.abs(T.tz - RO[2]), Math.abs(T.tz + T.len - RO[2])) * (T.tz < RO[2] && T.tz + T.len > RO[2] ? 0 : 1)) / 120) : 0;
          const loud = near * Math.min(1, Math.abs(T?.v || 0) / 20);
          s.rumble.gain.setTargetAtTime(.002 + .09 * loud, H.ac.currentTime, .1);
          s.hiss.gain.setTargetAtTime(.002 + .05 * loud * loud, H.ac.currentTime, .1);
          if (T && Math.abs(T.v) > 2 && near > .6) { s.clk = (s.clk || 0) + dt * Math.abs(T.v) / 20; if (s.clk > 1) { s.clk = 0; H.thud(95, .12, .06 * loud) } }
          if (T && !T.stop && !T.horn && T.tz < 120) { T.horn = true; H.blip(370, 1.4, .05, 'sawtooth'); H.blip(466, 1.4, .04, 'sawtooth') }
          s.buzz.gain.setTargetAtTime(.006 * k.n, H.ac.currentTime, .3);
        }
      });
    },
    sound(ac, bus) {
      H.noise(H.filter('lowpass', 500, .5, H.gain(.012, bus)));   // air, the city behind the wall
      const rumble = H.gain(.002, bus); H.noise(H.filter('lowpass', 160, 1, rumble)); H.osc('sine', 42, H.gain(.4, rumble));
      const hiss = H.gain(.002, bus); H.noise(H.filter('bandpass', 2600, 1.2, hiss));
      const buzz = H.gain(0, bus); H.osc('sawtooth', 100, H.filter('bandpass', 200, 9, buzz));
      H.clip('platform_room', .3, true);
      s = { rumble, hiss, buzz };
    }
  });
}
