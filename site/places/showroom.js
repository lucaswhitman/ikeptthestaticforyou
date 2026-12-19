// The showroom: an electronics store that closed years ago and never turned anything off. A wall of old sets, every one tuned to somewhere else in the house.
// Hover a set and it warms to you; press it and you go through the glass. One of them is a camera behind you. One is tuned to a place that isn't there.
{
  let s = null;
  const NC = 11, NR = 4, CW = .74, CHH = .6, BASE = .3, ZF = -.25;
  // the scene goes to a texture first; one small pass then lays it on the canvas with every pixel sharing a little with its neighbours,
  // which folds the four jittered rays of each 2x2 block into one soft edge. (the same few lines live in each raymarched room: core.js is not this room's to change)
  const soften = g => {
    const gl = g.gl, pr = gl.getParameter(gl.CURRENT_PROGRAM), tex = gl.createTexture(), fb = gl.createFramebuffer(), bp = gl.createProgram(); let w = 0, h = 0;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(bp, o) };
    sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
    sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D S;uniform vec2 px;void main(){vec2 u=gl_FragCoord.xy*px,o=px*0.;gl_FragColor=(texture2D(S,u+o)+texture2D(S,u-o)+texture2D(S,u+vec2(o.x,-o.y))+texture2D(S,u+vec2(-o.x,o.y)))*.25;}');
    gl.bindAttribLocation(bp, 0, 'p'); gl.linkProgram(bp); const pxL = gl.getUniformLocation(bp, 'px'), sL = gl.getUniformLocation(bp, 'S');
    return u => {
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tex);   // a unit of its own, so a room's own textures stay where they were put
      if (w !== g.c.width || h !== g.c.height) {
        w = g.c.width; h = g.c.height; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.LINEAR); for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); g.draw(u); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(bp); gl.uniform1i(sL, 7); gl.uniform2f(pxL, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pr);
    };
  };
  const FRAG = `
uniform vec3 RO,TA;uniform float FOC,DAY,HI,HJ,HA,TUN,FLR,CARZ,CARA,SLF,BLINK,SLX,SURF;uniform sampler2D TX;
#define CW ${CW.toFixed(2)}
#define CH ${CHH.toFixed(2)}
#define BASE ${BASE.toFixed(2)}
#define ZF ${ZF.toFixed(2)}
#define WX 4.9
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 lin(vec3 c){return c*c;}
vec4 tch(vec2 c){return texture2D(TX,vec2((c.x+5.5)/11.,(c.y+.5)/8.));}
vec4 tge(vec2 c){return texture2D(TX,vec2((c.x+5.5)/11.,(c.y+4.5)/8.));}
// a set's body: half-size, center, style (0 black, 1 wood console, 2 silver, 3 beige)
void dims(vec2 c,out vec3 hs,out vec3 ct,out float sty){vec4 g=tge(c);hs=vec3(CW*.5*(.72+.24*g.r),CH*.5*(.68+.28*g.g),.21);ct=vec3(c.x*CW+(g.b-.5)*.04,BASE+c.y*CH+.013+hs.y,ZF+.1*g.b+hs.z);sty=floor(g.a*3.+.5);}
float tvd(vec3 p,vec2 c){vec3 hs,ct;float s;dims(c,hs,ct,s);return bx(p-ct,hs-.025)-.025;}
// how brightly a set is burning right now: each breathes on its own, the one you're near burns hotter
float gain(vec2 c){float hv=HA*step(abs(c.x-HI)+abs(c.y-HJ),.1);return (.8+.2*sin(T*(1.3+fract(c.x*.37+c.y*.61)*2.)+c.y*5.+c.x))*(1.+hv*.7+hv*TUN*.7+hv*FLR*4.)*(1.+SURF*.3*sin(T*40.+c.x*9.+c.y*4.));}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  r=U(r,vec2(min(min(3.2-p.y,.6-p.z),min(p.x+4.9,p.z+7.5)),2.));
  r=U(r,vec2(WX-p.x,3.));
  float cx=clamp(floor(p.x/CW+.5),-5.,5.),cy=clamp(floor((p.y-BASE)/CH),0.,3.),nx=clamp(cx+(p.x>cx*CW?1.:-1.),-5.,5.);
  r=U(r,vec2(min(tvd(p,vec2(cx,cy)),tvd(p,vec2(nx,cy))),4.));
  float sy=p.y-BASE,by=sy-clamp(floor(sy/CH+.5),0.,4.)*CH;
  float sh=bx(vec3(p.x,by,p.z-.15),vec3(4.11,.012,.42));
  sh=min(sh,bx(p-vec3(0.,BASE*.5,.15),vec3(4.11,BASE*.5,.42)));
  sh=min(sh,bx(vec3(abs(p.x)-4.13,p.y-1.4,p.z-.15),vec3(.022,1.4,.42)));
  return U(r,vec2(sh,5.));
}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
// the little pictures: each a suggestion of a place, in its own colour
vec3 motif(float m,vec2 q,float t,vec3 c,float sd){
  vec2 a=q*vec2(1.3,1.);float n=h(floor(q*vec2(64.,48.))*.37+fract(t*9.1)*7.3);vec3 s=vec3(0);
  if(m<.5){s=vec3(n)*.75*(.85+.15*sin(q.y*30.+t*40.));}
  else if(m<1.5){float y=q.y-.05;s=mix(c*.25,c*1.1,exp(-max(y,0.)*3.5));s+=c*smoothstep(.12,.1,length(a-vec2(.35,.5)))*.8;
    if(y<0.){float w=sin(a.x*14.+t*1.5+sin(y*40.-t)*1.5)*sin(a.x*5.-t*.7+y*25.);s=c*.08*(1.+y)+c*.45*pow(max(w,0.),5.)*exp(y*2.)+c*.9*exp(-abs(a.x-.35)*7.)*pow(max(w,0.),2.)*exp(y*1.5);}}
  else if(m<2.5){s=c*.14*(1.-q.y*.4);for(int l=0;l<2;l++){float fl=float(l);vec2 g=a*(5.+fl*5.)+vec2(sin(t*.3+fl)*.6,t*(.7+fl*.5));vec2 id=floor(g),f=fract(g)-.5,o=vec2(h(id),h(id+3.1))-.5;s+=vec3(.95)*smoothstep(.14-fl*.05,0.,length(f-o*.6))*(.7-fl*.25);}}
  else if(m<3.5){float op=1.-smoothstep(.93,.97,fract(t*.12+sd))*smoothstep(1.,.97,fract(t*.12+sd));float lid=.52*op*(1.-a.x*a.x/.85);s=c*.05;
    vec2 lk=vec2(sin(t*.4+sd*6.)*.2,cos(t*.3)*.05);
    if(abs(a.y)<lid){float ir=length(a-lk);s=vec3(.75,.72,.68)*(1.-a.x*a.x*.5);if(ir<.3)s=c*(.5+.5*sin(atan(a.y-lk.y,a.x-lk.x)*24.))*(.4+ir*2.);if(ir<.12)s=vec3(.0);s+=smoothstep(.05,.02,length(a-lk-vec2(.07,.07)))*.9;}}
  else if(m<4.5){s=c*.06+c*1.3*smoothstep(.12,.0,length(a))+c*.2*exp(-length(a)*3.);for(int k=1;k<4;k++){float rk=float(k)*.27,an=t*(.9/float(k))+sd*6.;vec2 e=vec2(a.x,a.y*2.4);s+=c*.35*smoothstep(.015,.0,abs(length(e)-rk));s+=vec3(1.,.95,.85)*smoothstep(.05,.02,length(e-rk*vec2(cos(an),sin(an))));}}
  else if(m<5.5){float k=a.x*3.+t*.3,st=floor(k);s=mix(c*.06,c*(.35+.5*fract(k)),step(a.y,(st-floor(t*.3))*.3-.4+fract(t*.3)*.3*0.-a.x*.0));s*=.6+.4*smoothstep(-1.,1.,a.y);s+=c*.5*smoothstep(.02,.0,abs(a.y-(a.x*.9+.35)));}
  else if(m<6.5){vec2 b=a-vec2(0.,-.05);float d=max(abs(b.x),abs(b.y)*1.4),z=.2/max(d,.03);bool wl=abs(b.x)>abs(b.y)*1.4;float w=fract(z*.45-t*.05);
    s=c*.7*exp(-z*.55)*(wl?(.7+.3*step(.12,abs(w-.5))+1.2*smoothstep(.06,.0,abs(w-.45))*step(abs(b.y)*z,.9)):b.y>0.?.35+.8*smoothstep(.1,0.,abs(fract(z*.45+.25-t*.05)-.5))*step(abs(b.x*z),.25):.45);
    vec2 dr=b*vec2(1.9,1.);s=mix(s,c*1.4+.15,smoothstep(.1,.09,max(abs(dr.x),abs(dr.y+.03))));s+=c*.25*exp(-length(b)*5.);}
  else if(m<7.5){vec2 p=a;p.y+=.55;float fn=vn(vec2(p.x*4.,p.y*3.-t*3.))*.6+vn(vec2(p.x*9.,p.y*7.-t*5.))*.3;float fs=length(vec2(p.x*2.4,(p.y-.4)*.8))+fn*.35*max(p.y,0.)-.38;
    s=c*.06+c*1.2*smoothstep(.12,-.05,fs)+vec3(1.,.9,.6)*smoothstep(.0,-.2,fs)*.8+c*.25*exp(-max(fs,0.)*4.);}
  else if(m<8.5){float x=a.x+.2*sin(a.y*2.+t*.4)+.1*sin(a.y*5.-t*.7);float b=pow(.5+.5*sin(x*9.+vn(vec2(x*3.,t*.2))*4.),3.)*smoothstep(-1.,.3,q.y)*smoothstep(1.1,.2,q.y);s=c*.06+c*b*1.2;}
  else if(m<9.5){s=c*.05+c*.12*exp(-abs(a.y-a.x*.4)*4.);vec2 g=a*9.;vec2 id=floor(g),f=fract(g)-.5;float b=h(id);if(b>.6)s+=vec3(.95,.92,1.)*smoothstep(.12,.0,length(f-(vec2(h(id+1.),h(id+2.))-.5)*.6))*(.5+.5*sin(t*3.+b*40.));}
  else if(m<10.5){float row=floor((q.y+t*.04)*8.);vec2 g=vec2(a.x*6.+row*1.7,row);float on=step(.35,h(floor(g)))*step(abs(fract((q.y+t*.04)*8.)-.5),.18)*step(abs(a.x),1.05);s=c*.5*(1.-.2*q.y)*(1.-on*.8);if(fract(t)<.5&&abs(row-floor((-.6+t*.04)*8.))<.5&&abs(a.x-.4)<.04)s=vec3(.0);}
  else if(m<11.5){float r=length(a);s=c*(.3+.7*step(.5,fract(.35/max(r,.01)+t*.15+atan(a.y,a.x)*.0)))*smoothstep(.05,.7,r)*(.4+r)+c*.08;}
  else if(m<12.5){s=vec3(.015,.02,.02);vec2 g=vec2((a.x+1.16)/.21,q.y/.15);vec2 id=floor(g),f=fract(g);   // a camera somewhere behind you, looking at the sets, and at you
    if(id.x>=0.&&id.x<11.&&id.y>=0.&&id.y<4.){vec3 cc=.5+.5*cos(6.28*(h(id)+vec3(0.,.33,.67)));s=mix(vec3(.03),cc*(.6+.3*sin(t*2.+h(id)*9.)),step(max(abs(f.x-.5),abs(f.y-.5)*1.1),.38));}
    if(q.y<0.)s+=vec3(.3,.32,.36)*exp(q.y*2.)*(.5+.5*vn(vec2(a.x*14.,q.y*2.)));
    vec2 fp=a-vec2(SLX,-.75);float fig=min(length(fp-vec2(0.,.42))-.2,length(max(abs(fp-vec2(0.,-.25))-vec2(.3,.3),0.))-.17);
    s=mix(s,vec3(.004),smoothstep(.012,-.012,fig));s+=vec3(.4,.45,.55)*smoothstep(.03,0.,abs(fig))*.35*step(-.15,fp.y);
    s=mix(vec3(dot(s,vec3(.3,.5,.2))),s,.3)*vec3(.9,1.06,.95);s+=vec3(.8)*step(max(abs(a.x+1.),abs(q.y-.82)),.04)*step(.5,fract(t*.8));}
  else if(m<13.5){s=mix(c*.6,c*.12,smoothstep(-.4,1.,q.y));for(int k=0;k<3;k++){float fk=float(k);float x=a.x*(5.+fk*3.)+fk*.37;float sw=sin(t*.8+floor(x)*1.7)*.15*(q.y+1.)*(q.y+1.);float d=abs(fract(x+sw)-.5);float top=-.1+.5*h(vec2(floor(x),fk))-fk*.2;s=mix(s,c*.04*(1.+fk),smoothstep(.06,.03,d)*step(q.y,top));s=mix(s,c*.04,smoothstep(.12,.06,length(vec2(d*1.2,q.y-top)))*.9);}}
  else if(m<14.5){float r=length(a);float an=atan(a.y,a.x)+t*2.5*(1.+.3*sin(t*.3));s=vec3(.08)+vec3(.15)*step(r,.85);if(r<.72)s=c*.2+c*.8*smoothstep(.3,.7,vn(vec2(an*2.,r*5.)+t*.2))*(1.-r);s+=vec3(.7)*smoothstep(.03,0.,abs(r-.78))*.7;}
  else{float hz=-.1;s=c*.4*exp(-max(q.y-hz,0.)*4.);if(q.y<hz){float z=.3/(hz-q.y+.02);float x=a.x*z;s=vec3(.02)+vec3(.9,.85,.6)*step(abs(x),.04)*step(.5,fract(z*.6+t*2.))*exp(-z*.05)+vec3(.3)*smoothstep(.06,.0,abs(abs(x)-1.2))*exp(-z*.1);}s+=vec3(1.,.95,.8)*exp(-length(a-vec2(.15,-.06))*25.)*.6;}
  return s;
}
// one set's glass: the picture, bent by the tube, ruled with scanlines, rolled by a slow bar
vec3 screen(vec2 c,vec2 q,float t,float dist,out float inside){
  vec4 ch=tch(c);float m=floor(ch.a*255./16.+.01);float st=mod(ch.a*255.,16.)/15.;
  float hv=HA*step(abs(c.x-HI)+abs(c.y-HJ),.1);q.y+=hv*.012*sin(T*53.)*(1.-FLR)*(1.-TUN);
  vec2 u=q*(1.+.08*dot(q,q));inside=step(max(abs(u.x),abs(u.y)),1.);
  float sd=h(c+.3);vec3 col=motif(m,u,T+sd*30.,lin(ch.rgb)*1.3,sd);
  float nz=h(floor(u*vec2(80.,60.))*.31+fract(T*11.3)*4.1);col=mix(col,vec3(nz)*.6,clamp(st*.8+SURF*.5,0.,.9));
  col*=1.-.28*smoothstep(.3,0.,abs(fract(u.y*.45-T*.11+sd)-.5));
  col*=1.-.3*smoothstep(4.,1.2,dist)*(.5+.5*sin(u.y*150.));
  col*=1.-.6*pow(max(abs(u.x),abs(u.y)),6.);
  col=mix(col,vec3(1.,.97,.92)*1.5,hv*FLR);
  return col*gain(c)*inside;
}
// the screens light the room: every set nearby is a soft window of its own colour
vec3 spill(vec3 p,vec3 n,float iso){
  vec3 acc=vec3(0);float cx=floor(p.x/CW+.5);
  for(int dx=-2;dx<=2;dx++)for(int j=0;j<4;j++){
    vec2 c=vec2(cx+float(dx),float(j));if(abs(c.x)>5.)continue;
    vec4 ch=tch(c);vec3 lp=vec3(c.x*CW,BASE+(c.y+.5)*CH,ZF-.05);vec3 l=lp-p;float d2=dot(l,l);l*=inversesqrt(d2);
    acc+=lin(ch.rgb)*gain(c)*mix(max(dot(n,l),0.),.25,iso)*max(l.z,0.)/(d2+.08);}
  return acc*.16;
}
vec3 street(vec3 ro,vec3 rd){
  float nt=1.-DAY;vec3 bg=mix(vec3(.004,.006,.014),vec3(.1,.11,.125),DAY)*(1.+max(rd.y,0.)*2.);
  // across the road: a dark building with a few windows somebody left on
  if(rd.x>0.){float s=(17.-ro.x)/rd.x;vec3 q=ro+rd*s;vec2 w=vec2(q.z/1.3,(q.y-.6)/2.4);vec2 id=floor(w),f=fract(w);
    float win=step(abs(f.x-.5),.2)*step(abs(f.y-.55),.2)*step(.6,q.y);vec3 fc=mix(vec3(.008,.009,.012),vec3(.06,.065,.07),DAY);
    float tvw=step(.97,h(id+2.3));fc+=win*(step(.88,h(id+.5))*vec3(1.,.6,.28)*.08*nt*(.7+.3*h(id+9.))+tvw*vec3(.3,.45,.9)*.1*(.7+.3*sin(T*7.+id.x))+vec3(.004,.005,.007)+vec3(.02)*DAY);
    bg=mix(bg,fc,step(q.y,9.+4.*h(vec2(floor(q.z/7.),1.))));}
  vec3 LS=vec3(12.,4.4,-1.5);
  // the street, wet: everything above it is in it again, smeared long
  if(rd.y<0.){float s=(-.25-ro.y)/rd.y;vec3 q=ro+rd*s;if(q.x<16.5){bg=mix(vec3(.006,.006,.008),vec3(.05,.052,.055),DAY)*(.8+.4*vn(q.xz*.7));
    vec3 tl=LS-q;bg+=vec3(1.,.45,.12)*.9*nt*SLF*exp(-abs(q.z-LS.z)*1.3)*exp(-abs(q.x-LS.x)*.25)*(.6+.4*vn(q.xz*vec2(3.,.5)));
    bg+=vec3(1.,.95,.8)*CARA*exp(-abs(q.z-CARZ)*.8)*exp(-abs(q.x-12.)*.3)*.6;
    if(q.x<6.)bg=mix(bg,vec3(.02,.02,.022)*(1.+DAY*3.),.7);}}
  vec3 L=normalize(LS-ro);float a=max(dot(rd,L),0.);
  bg+=vec3(1.,.5,.16)*(pow(a,1200.)*7.+pow(a,90.)*.35+pow(a,10.)*.04)*nt*SLF;
  vec3 tl=normalize(vec3(30.,2.6,6.)-ro);float tc=fract(T/24.);vec3 tcol=tc<.45?vec3(.1,1.,.4):tc<.55?vec3(1.,.7,.1):vec3(1.,.1,.05);float ta=max(dot(rd,tl),0.);bg+=tcol*(pow(ta,8000.)*1.2+pow(ta,900.)*.03);
  vec3 cl=normalize(vec3(12.,.8,CARZ)-ro);bg+=vec3(1.,.95,.85)*CARA*(pow(max(dot(rd,cl),0.),1500.)*8.+pow(max(dot(rd,cl),0.),30.)*.4);
  return bg;
}
// what lands inside through the window: the streetlamp and, now and then, headlights, both shadowed by the frames and the running rain
vec3 winLight(vec3 p,vec3 n,vec3 L,vec3 col){
  vec3 d=L-p;float s=(WX-p.x)/d.x;if(s<=0.||s>=1.)return vec3(0);vec3 w=p+d*s;
  if(w.y<.12||w.y>2.85||w.z<-7.2||w.z>.3)return vec3(0);
  float mk=smoothstep(.02,.05,abs(mod(w.z+8.1,1.8)-.9))*smoothstep(.02,.04,abs(w.y-2.2));
  float rn=.75+.5*vn(vec2(w.z*22.,w.y*1.5+T*1.2))-.3*smoothstep(.6,.8,vn(vec2(w.z*40.,w.y*8.+T*.6)));
  return col*mk*rn*max(dot(n,normalize(d)),0.)/dot(d,d);
}
// rain on the glass: beads that hold a lens of the street, and runners that slide down and leave a trail
vec3 drops(vec2 g){
  vec2 uv=g*16.;vec2 id=floor(uv),f=fract(uv)-.5;vec2 o=(vec2(h(id),h(id+7.7))-.5)*.6;float r=.06+.16*h(id+3.3)*step(.35,h(id+9.1));vec2 d=f-o;float m=smoothstep(r,r*.6,length(d));
  vec2 u2=g*vec2(5.,1.);float cid=floor(u2.x);float sp=.25+.6*h(vec2(cid,1.));float y=fract(-g.y*.35+T*sp*.18+h(vec2(cid,2.)));
  float x=fract(u2.x)-.5+.12*sin(g.y*7.+cid);float dr=length(vec2(x*5.,(y-.5)*28.))*.9;float m2=smoothstep(.32,.18,length(vec2(x*5.,(y-.02)*14.)));
  float trail=smoothstep(.05,.0,abs(x))*step(y,.0)*0.;float tr=smoothstep(.06,.02,abs(x))*smoothstep(.0,.25,y)*smoothstep(.6,.1,y)*step(.5,h(vec2(cid,floor(g.y*30.))));
  return vec3((d*m*3.+vec2(x,0.)*m2*2.),clamp(m+m2+tr*.4,0.,1.));
}
void main(){
  float pk=floor(h(vec2(floor(T*60.),3.))*4.);vec2 pq=mod(floor(gl_FragCoord.xy)+vec2(pk,floor(pk*.5)),2.);   // four rays to every 2x2 block, each at its own place inside its pixel, dealt again every frame: the canvas blur and the eye fold them into one soft edge
  vec2 fc=gl_FragCoord.xy;   // one ray through the middle of each pixel: crisp, as it was
  vec2 uv=(fc-.5*R)/R.y;
  vec3 ww=normalize(TA-RO),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww),ro=RO;
  float t=0.;vec2 hm;
  for(int i=0;i<96;i++){hm=map(ro+rd*t);if(hm.x<.0007*t+.0004||t>16.)break;t+=hm.x*.85;}
  vec3 p=ro+rd*t,n=nor(p),alb=vec3(.05),emit=vec3(0);float m=hm.y,spec=0.;
  vec3 SL=vec3(4.45,2.92,.48);
  if(m==4.){
    vec2 c=vec2(clamp(floor(p.x/CW+.5),-5.,5.),clamp(floor((p.y-BASE)/CH),0.,3.));vec2 c2=vec2(clamp(c.x+(p.x>c.x*CW?1.:-1.),-5.,5.),c.y);if(tvd(p,c2)<tvd(p,c))c=c2;
    vec3 hs,ct;float sty;dims(c,hs,ct,sty);vec3 lp=p-ct;
    alb=sty<.5?vec3(.03):sty<1.5?vec3(.16,.08,.04)*(.7+.5*vn(vec2(lp.x*3.,lp.y*60.+sin(lp.x*20.)))):sty<2.5?vec3(.22,.22,.23):vec3(.32,.29,.24);spec=sty<.5?.5:.3;
    if(n.z<-.6){
      vec2 sc=vec2(0.),sh=hs.xy*vec2(.84,.78);if(sty==1.){sc=vec2(-hs.x*.17,0.);sh=vec2(hs.x*.66,hs.y*.76);}else if(sty==2.){sc=vec2(0.,hs.y*.1);sh=hs.xy*vec2(.84,.68);}
      vec2 q=(lp.xy-sc)/sh;float rd2=length(max(abs(q)-.82,0.))-.18;
      vec4 ch=tch(c);float g=gain(c);
      if(rd2<0.){float ins;vec3 e=screen(c,q,T,t,ins);alb=vec3(.012);spec=1.;emit=e+lin(ch.rgb)*.02*g;
        emit+=vec3(.5,.55,.6)*.06*pow(max(1.-length(q-vec2(-.45,.5)),0.),4.);}
      else{emit=lin(ch.rgb)*g*(.1*exp(-rd2*25.)+.03*exp(-rd2*6.));alb*=1.-.6*smoothstep(.08,0.,rd2);
        if(sty==1.&&lp.x>hs.x*.55){float kn=min(length(lp.xy-vec2(hs.x*.75,hs.y*.35)),length(lp.xy-vec2(hs.x*.75,hs.y*.05)));alb=mix(alb*.6*(.7+.3*sin(lp.y*300.)),vec3(.55,.5,.4),smoothstep(.024,.02,kn));if(lp.y<-hs.y*.2)alb*=.5+.5*step(.5,fract(lp.y*90.));}
        if(sty==2.&&lp.y<-hs.y*.7){alb=vec3(.14)+vec3(.3)*step(.7,fract(lp.x*28.))*step(abs(lp.y+hs.y*.84),.02);emit+=vec3(1.,.1,.05)*smoothstep(.01,.0,length(lp.xy-vec2(hs.x*.8,-hs.y*.85)))*1.5;}}
    }
  }else if(m==5.){alb=vec3(.035,.036,.04);spec=.4;if(p.y<BASE+.01&&n.z<-.5)alb=vec3(.05,.045,.04);}
  else if(m==1.){vec2 c=floor(p.xz/.5);alb=mix(vec3(.11,.11,.1),vec3(.06,.07,.065),mod(c.x+c.y,2.))*(.7+.4*vn(p.xz*4.))*(.85+.3*vn(p.xz*31.));spec=1.;}
  else if(m==2.){alb=vec3(.07,.075,.08)*(.85+.25*vn(p.xy*3.+p.z));
    if(p.z>.55){vec2 pq=vec2(p.x,p.y);float ghost=step(abs(pq.x+2.4),.55)*step(abs(pq.y-2.95),.2)+step(abs(pq.x-1.9),.7)*step(abs(pq.y-2.93),.16);alb*=1.+ghost*.35;}   // pale squares where the posters were
    if(p.y>3.19){vec2 tl=fract(p.xz/vec2(.6,.6));alb=vec3(.08)*(1.-.5*step(.96,max(tl.x,tl.y)));if(floor(p.x/.6)==2.&&floor(p.z/.6)==-4.)alb=vec3(.0);}}
  else if(m==3.){bool gl=p.y>.12&&p.y<2.85&&p.z>-7.2&&p.z<.3;float mk=gl?smoothstep(.02,.03,abs(mod(p.z+8.1,1.8)-.9))*smoothstep(.02,.03,abs(p.y-2.2)):0.;
    alb=vec3(.03);spec=.2;
    if(mk>.5){vec3 dp=drops(vec2(p.z,p.y)*.42);vec3 r2=normalize(rd+vec3(0.,dp.y,dp.x)*.5);float fog=.6+.4*vn(vec2(p.z*1.5,p.y*2.));emit=mix(street(p,rd)*fog,street(p,r2)*.9,dp.z*.85);alb=vec3(0.);spec=0.;
      emit+=vec3(1.,.55,.25)*dp.z*.04*SLF*(1.-DAY);}}
  vec3 L=vec3(.004,.005,.007)*(1.+DAY*4.);
  L+=spill(p+n*.01,n,0.);
  L+=winLight(p,n,vec3(12.,4.4,-1.5),vec3(1.,.5,.18)*70.*SLF*(1.-DAY*.8));
  L+=winLight(p,n,vec3(12.,.8,CARZ),vec3(1.,.95,.85)*90.*CARA);
  L+=winLight(p,n,vec3(14.,6.,-2.),vec3(.6,.65,.75)*30.*DAY);
  vec3 sl=SL-p;float sd=dot(sl,sl);L+=vec3(.55,.9,.75)*.5*SLF*max(dot(n,sl*inversesqrt(sd)),0.)/(sd+.2);
  float ao=0.;for(int j=1;j<4;j++){float s2=float(j)*.1;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.22,0.,1.);
  vec3 col=alb*L*ao+emit;
  if(spec>0.&&m!=3.){
    vec3 nn=n;if(m==1.){float pud=smoothstep(.35,.7,vn(p.xz*.9+3.));nn=normalize(n+vec3((vn(p.xz*14.)-.5)*.05,0.,(vn(p.xz*vec2(14.,2.))-.5)*.4)*(1.-pud*.85));spec*=.35+.65*pud;}
    vec3 r=reflect(rd,nn);float fr=.04+.96*pow(1.-max(dot(-rd,nn),0.),5.);vec3 rc=vec3(0);
    if(r.z>0.){float s3=(ZF-.03-p.z)/r.z;vec3 q=p+r*s3;float cx=floor(q.x/CW+.5),cy=floor((q.y-BASE)/CH);
      if(abs(cx)<=5.&&cy>=0.&&cy<=3.){vec2 cc=vec2(cx,cy);vec2 l=vec2(q.x-cx*CW,q.y-BASE-(cy+.5)*CH);float bl=.02+s3*.03*(m==1.?1.:.3);rc+=lin(tch(cc).rgb)*gain(cc)*smoothstep(bl,-bl,max(abs(l.x)-.26,abs(l.y)-.2))*.7;}}
    if(r.x>0.){float s3=(WX-p.x)/r.x;vec3 q=p+r*s3;if(q.y>.12&&q.y<2.85&&q.z>-7.2&&q.z<.3)rc+=street(q,r)*.7;}
    col+=rc*fr*spec*ao;}
  // dust in the air, lit by the wall of sets
  vec3 acc=vec3(0);float tm=min(t,9.);for(int i=0;i<3;i++){float sp=(float(i)+.5+h(uv*vec2(3.1,7.3)+fract(T)*vec2(1.7,2.3))-.5)*tm/3.;acc+=spill(ro+rd*sp,vec3(0),1.);}
  col+=acc*tm/3.*.05;
  // the security bulb's halo and the camera's red eye
  vec3 so=SL-ro;float sa=dot(so,rd);if(sa>0.&&sa<t+.1){float pd=length(so-rd*sa);col+=vec3(.55,.9,.75)*SLF*(exp(-pd*60.)*1.5+exp(-pd*7.)*.05);}
  vec3 LE=vec3(3.4,3.14,-2.2)-ro;float la=dot(LE,rd);if(la>0.&&la<t+.1){float pd=length(LE-rd*la);col+=vec3(1.,.08,.03)*BLINK*(exp(-pd*400.)*3.+exp(-pd*40.)*.12);}
  col=mix(col,vec3(.006,.007,.012),1.-exp(-t*.03));
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  col=pow(col,vec3(.4545));
  col=mix(col,col*vec3(.92,1.,1.08),smoothstep(.4,0.,dot(col,vec3(.33))));
  col+=(h(uv*vec2(13.1,17.7)+fract(T*7.)*vec2(3.3,5.1))-.5)*.035;
  col*=1.-.4*dot(uv*vec2(.8,1.),uv*vec2(.8,1.));
  gl_FragColor=vec4(col,1.);
}`;
  // what each place looks like at a glance on a small dying tube
  const MOT = { radio: 0, nowhere: 0, sea: 1, pool: 1, aquarium: 1, lighthouse: 1, stillness: 1, snow: 2, starlings: 2, oracle: 3, mirror: 3, human: 3, orrery: 4, sigil: 4, stairwell: 5, elevator: 5, '': 6, rooms: 6, hotel: 6, waiting: 6, platform: 6, attic: 6, dollhouse: 6, foodcourt: 6, cinema: 6, fever: 7, kitchen: 7, fort: 7, moths: 7, payphone: 7, aurora: 8, spectrum: 8, cathedral: 8, ballroom: 8, witness: 9, orbit: 9, index: 10, letters: 10, library: 10, jisei: 10, lost: 10, machine: 10, well: 11, under: 11, garden: 13, wheat: 13, laundromat: 14, drive: 15 };
  const TAGS = ['$49.99', '$89', '$12.50', 'AS IS', '$0.99', 'SOLD', 'NO RETURNS', '$199.95', 'DEMO', '$5', 'FINAL SALE', '$24', '\u00bd OFF', 'DO NOT TOUCH', '$65', 'hers', 'still warm', '$\u221e'];
  H.place('showroom', {
    title: 'the showroom', color: '#9fd0ff', wet: .5, out: 1200,
    enter() {
      s = null;
      const SC = devicePixelRatio < 1.5 && !H.touch ? .6 : .5;   // one-to-one screens show every stair-step: give them more pixels
      const g = H.shader(FRAG, { scale: SC });
      if (!g) return;
      const soft = g && soften(g);
      const ov = H.canvas2d(), ox = ov.x; ov.c.style.pointerEvents = 'none';
      const gl = g.gl, TX = new Uint8Array(NC * 8 * 4), r0 = H.rng(H.hash('showroom' + (H.mem.seen.showroom || 0)));
      const cv = document.createElement('canvas').getContext('2d');
      const rgb = c => { cv.fillStyle = '#000'; cv.fillStyle = c || '#888'; const h = cv.fillStyle; return h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : [136, 136, 136] };
      // the sets themselves: sizes and kinds, fixed for this visit
      for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) { const o = ((j + NR) * NC + i) * 4; TX[o] = r0() * 255 | 0; TX[o + 1] = r0() * 255 | 0; TX[o + 2] = r0() * 255 | 0; TX[o + 3] = [0, 85, 170, 255][r0() * 4 | 0] }
      const dims = (i, j) => { const o = ((j + NR) * NC + i) * 4, a = TX[o] / 255, b = TX[o + 1] / 255, c = TX[o + 2] / 255, sty = Math.floor(TX[o + 3] / 255 * 3 + .5); const hs = [CW * .5 * (.72 + .24 * a), CHH * .5 * (.68 + .28 * b), .21]; const ct = [(i - 5) * CW + (c - .5) * .04, BASE + j * CHH + .013 + hs[1], ZF + .1 * c + hs[2]]; let sc = [0, 0], sh = [hs[0] * .84, hs[1] * .78]; if (sty === 1) { sc = [-hs[0] * .17, 0]; sh = [hs[0] * .66, hs[1] * .76] } else if (sty === 2) { sc = [0, hs[1] * .1]; sh = [hs[0] * .84, hs[1] * .68] } return { hs, ct, sty, sc: [ct[0] + sc[0], ct[1] + sc[1], ct[2] - hs[2] - .002], sh } };
      const D = []; for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) D.push(dims(i, j));
      // tuning: lean hard toward the places this visitor has never been
      const pool = Object.keys(H.places).filter(n => n !== 'showroom' && n !== 'nowhere'); let bag = [];
      const draw1 = () => { if (!bag.length) bag = pool.slice(); const n = H.fresh(bag); bag.splice(bag.indexOf(n), 1); return n };
      const cells = D.map(() => { const n = draw1(); return { name: n, path: n } });
      const ghost = 'channel ' + H.word(), selfI = (2 + r0() * 7 | 0) + NC * (1 + (r0() * 2 | 0));
      let fakeI = r0() * cells.length | 0; if (fakeI === selfI) fakeI = (fakeI + 3) % cells.length;
      cells[selfI] = { name: 'showroom', path: 'showroom', self: 1 }; cells[fakeI] = { name: ghost, path: 'nowhere/' + ghost.split(' ')[1], fake: 1 };
      const prev = (H.prevPath || '').split('/')[0]; if (prev in H.places && prev !== 'showroom') { const k = cells.findIndex((c, i) => i !== selfI && i !== fakeI && c.name !== prev); cells[k === -1 ? 0 : k] = { name: prev, path: prev, back: 1 } }   // one set is still tuned to where you were
      const tags = D.map((d, i) => r0() < .55 ? (i === fakeI ? 'not for sale' : TAGS[r0() * TAGS.length | 0]) : null);
      tags[(selfI + 1) % D.length] = 'held \u00b7 ' + H.ago(H.mem.first || Date.now());
      let same = null;
      const upload = () => {
        cells.forEach((c, k) => { const o = k * 4, cc = same || c, m = cc.self ? 12 : cc.fake ? 0 : (MOT[cc.name] ?? 6), [R, G, B] = cc.self ? [90, 110, 150] : cc.fake ? [150, 150, 160] : rgb(H.places[cc.name]?.color); TX[o] = R; TX[o + 1] = G; TX[o + 2] = B; TX[o + 3] = m * 16 + Math.min(15, c.st || (cc.fake ? 15 : 1)) });
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NC, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, TX);
      };
      const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      upload();
      // a set changes its own channel: a burst of snow, then somewhere else
      const osd = {};
      const retune = (k, n) => { const c = cells[k]; if (c.self || c.fake || k === st.tv) return; const nm = n || draw1(); c.st = 15; upload(); osd[k] = performance.now(); s?.chan(); setTimeout(() => { if (cells[k] !== c) return; Object.assign(c, { name: nm, path: nm, back: 0, st: 1 }); upload() }, 260 + Math.random() * 300) };
      H.every(7000, () => { if (Math.random() < .7 && !st.go) retune(Math.random() * cells.length | 0) });
      // now and then every set shows the same thing, for a moment
      const sameAll = () => { H.after(45000 + Math.random() * 70000, sameAll); if (st.go) return; same = Math.random() < .5 ? cells[selfI] : { name: draw1() }; same.path = same.path || same.name; upload(); s?.chan(); H.after(2600, () => { same = null; upload() }) };
      H.after(25000 + Math.random() * 30000, sameAll);
      const st = { yaw: 0, pitch: 0, drag: 0, zoom: 0, go: null, carz: -14, cara: 0, slf: 1, surf: 0 };
      const hr = new Date().getHours() + new Date().getMinutes() / 60, day = H.clamp(1 - Math.abs(hr - 13) / 5, 0, 1) * .6;
      const narrow = () => innerWidth / innerHeight < .9;
      const camBase = () => { const nw = narrow(), bx = (nw ? Math.sin(performance.now() / 11000) * 2.6 : 0) + st.drag; const ro = nw ? [bx * .5 + .2, 1.2, -4.4] : [-1.6 + st.yaw * .5, 1.25, -3.7], ta = nw ? [bx + .3, 1.45, 0] : [1.3 + st.yaw * 2.8, 1.3 + st.pitch * .6, 0]; return [ro, ta, nw ? .75 : 1.0] };
      let cam = camBase();
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a); return a.map(v => v / l) };
      const proj = q => { const [ro, ta, F] = cam, w = nrm(sub(ta, ro)), u = nrm(cr([0, 1, 0], w)), v = cr(w, u), d = sub(q, ro), z = dot(d, w), f = F / z * innerHeight; return [innerWidth / 2 + dot(d, u) * f, innerHeight / 2 - dot(d, v) * f, z] };
      const rect = d => { const a = proj([d.sc[0] - d.sh[0], d.sc[1] + d.sh[1], d.sc[2]]), b = proj([d.sc[0] + d.sh[0], d.sc[1] - d.sh[1], d.sc[2]]); return [a[0], a[1], b[0], b[1], a[2]] };
      const hit = (x, y) => { let k = -1; D.forEach((d, i) => { const [x0, y0, x1, y1, z] = rect(d); if (z > .3 && x > x0 - 4 && x < x1 + 4 && y > y0 - 4 && y < y1 + 4) k = i }); return k };
      const hv = { k: -1, a: 0, fl: 0 };
      H.track(() => { stage.style.cursor = '' });
      let pressAt = 0, px0 = 0, py0 = 0, d0 = 0;
      H.on(stage, 'pointerdown', e => { pressAt = performance.now(); px0 = e.clientX; py0 = e.clientY; d0 = st.drag });
      H.on(stage, 'pointermove', e => { if (P.down && H.touch && pressAt) st.drag = H.clamp(d0 - (e.clientX - px0) / innerWidth * 5, -3, 3) });
      H.on(stage, 'pointerup', e => {
        const quick = performance.now() - pressAt < 400 && Math.hypot(e.clientX - px0, e.clientY - py0) < 14; pressAt = 0;
        if (!quick || st.go) return; const k = hit(e.clientX, e.clientY); if (k < 0) { H.disarm(); untune(); return }
        if (!H.arm('tv' + k)) return tuneIn(k);   // the first touch only turns it up: the picture steadies, and you can hear where it is
        const c = same || cells[k]; hv.k = k; hv.a = 1; hv.fl = .001; st.go = { k, path: c.path, from: cam.map(v => Array.isArray(v) ? v.slice() : v) };
        s?.thunk(); if (c.self) H.lose('saw', 'you saw yourself on a television in the showroom', 'showroom');
      });
      // a set you have touched: the snow clears, the hold steadies, and its sound comes up out of the speaker
      let tvA = null;
      const untune = () => { if (st.tv == null) return; st.tv = null; tvA?.pause(); tvA = null };
      const tuneIn = k => { untune(); const c = same || cells[k]; st.tv = k; st.tvT = 9; c.st = 1; upload(); s?.near(k); s?.chan(); if (!c.fake) tvA = H.clip((c.self ? 'showroom' : c.name) + '_room', .35, true); if (c.fake) H.whisper('there is nobody on this channel', 2500) };
      const hint = H.el('div', 'position:absolute;inset:auto 0 5vh 0;text-align:center;font:italic 12px Georgia;color:rgba(190,210,230,0);transition:color 2s;pointer-events:none');
      hint.textContent = ''; H.after(3000, () => hint.style.color = 'rgba(190,210,230,.32)'); H.after(11000, () => hint.style.color = 'rgba(190,210,230,0)');
      // headlights, sometimes, sweeping the room through the rain
      const car = () => { H.after(14000 + Math.random() * 30000, car); if (st.cara > 0) return; st.carz = -16; st.cara = 1; s?.car() };
      H.after(6000, car);
      const ease = x => x * x * (3 - 2 * x);
      const plane = (A, B, C, wm, hm, f) => { const dd = ov.dpr; ox.save(); ox.setTransform((B[0] - A[0]) * dd / (wm * 1000), (B[1] - A[1]) * dd / (wm * 1000), (C[0] - A[0]) * dd / (hm * 1000), (C[1] - A[1]) * dd / (hm * 1000), A[0] * dd, A[1] * dd); f(); ox.restore() };   // draw in millimetres on a little patch of the world
      let clockT = 0;
      H.loop((dt, now) => {
        const held = P.down && pressAt && performance.now() - pressAt > 400 && Math.hypot(P.x - px0, P.y - py0) < 14 && !st.go;
        st.surf += ((held ? 1 : 0) - st.surf) * Math.min(1, dt * 4);
        if (held && Math.random() < dt * 9) retune(Math.random() * cells.length | 0);   // holding flips the channels, faster than anyone should
        if (!H.touch) { st.yaw += ((P.nx - .5) - st.yaw) * Math.min(1, dt * 1.5); st.pitch += ((.5 - P.ny) - st.pitch) * Math.min(1, dt * 1.5) }
        if (st.cara > 0) { st.carz += dt * 9; if (st.carz > 10) st.cara = 0 }
        st.slf = (hr > 0 && hr < 5 && Math.random() < .02) ? .3 : st.slf + (1 - st.slf) * dt * 6;   // late at night the streetlamp stutters
        cam = camBase();
        if (st.go) {   // through the glass
          st.zoom = Math.min(1, st.zoom + dt / 1.5); const d = D[st.go.k], z = ease(st.zoom), F = cam[2], dist = d.sh[1] * F * 1.6;
          const tro = [d.sc[0], d.sc[1], d.sc[2] - dist * (1 - z * .9)], tta = [d.sc[0], d.sc[1], d.sc[2] + 1];
          cam = [cam[0].map((v, i) => v + (tro[i] - v) * z), cam[1].map((v, i) => v + (tta[i] - v) * z), F];
          if (st.zoom >= 1 && !st.gone) { st.gone = 1; H.go(st.go.path, true) }
        }
        // what the hand is near
        if (st.tv != null && !st.go && (st.tvT -= dt) <= 0) untune();
        const k0 = st.go ? st.go.k : (H.touch && !P.down) ? -1 : hit(P.x, P.y), k = k0 < 0 && st.tv != null ? st.tv : k0;
        if (k !== hv.k && !st.go) { hv.k = k; hv.a = 0; if (k >= 0) s?.near(k) }
        if (!st.go) stage.style.cursor = k >= 0 ? 'pointer' : '';
        hv.a = Math.min(1, hv.a + dt * 2.5); if (hv.fl) hv.fl = Math.min(1, hv.fl + dt * 1.2);
        const self = D[selfI], sp = proj(self.sc), slx = H.clamp((P.x - sp[0]) / innerWidth * 1.5, -.6, .6);
        st.slx = (st.slx ?? 0) + (slx - (st.slx ?? 0)) * Math.min(1, dt * .7);   // the little figure is you, but a beat behind
        const hk = hv.k >= 0 ? hv.k : 0;
        soft({ RO: cam[0], TA: cam[1], FOC: cam[2], DAY: day, HI: (hk % NC) - 5, HJ: Math.floor(hk / NC), HA: hv.k >= 0 ? hv.a : 0, TUN: st.tv != null && hv.k === st.tv ? 1 : 0, FLR: hv.fl, CARZ: st.carz, CARA: st.cara, SLF: st.slf, BLINK: (now % 2.2) < .12 ? 1 : .05, SLX: st.slx, SURF: st.surf });
        if (s) { s.hum.gain.setTargetAtTime(hv.k >= 0 ? (st.tv === hv.k ? .1 : .05) * hv.a : 0, H.ac.currentTime, .15); s.hiss.gain.setTargetAtTime(.004 + st.surf * .05 + (hv.k >= 0 ? .01 : 0) + hv.fl * .1, H.ac.currentTime, .1) }
        // paper and glass: price tags, the name in the snow, the channel number, the clock that was never set
        const W = ov.w, Hh = ov.h, dd = ov.dpr; ox.clearRect(0, 0, W, Hh); ox.textAlign = 'center'; ox.textBaseline = 'middle';
        D.forEach((d, i) => {
          const [x0, y0, x1, y1, z] = rect(d); if (z < .4 || x1 < -50 || x0 > innerWidth + 50) return; const sz = (y1 - y0), fade = H.clamp(1.6 - z * .12, 0, 1);
          const c = cells[i], unseen = !c.self && !c.fake && !H.mem.seen[c.name];
          const tag = unseen && !tags[i] ? 'NEW' : tags[i];
          if (tag) {   // a paper tag stuck to the shelf lip under each set, curling a little
            const tw = .05 + tag.length * .022, tx = d.ct[0] + d.hs[0] * .5 - tw / 2, ty = BASE + Math.floor(i / NC) * CHH + .006, A = proj([tx, ty, -.275]), B = proj([tx + tw, ty, -.275]), C = proj([tx, ty - .065, -.275]);
            if (A[2] > .4) { const [R, G2, B2] = rgb(H.places[c.name]?.color || '#9fd0ff'), f2 = H.clamp(1.4 - A[2] * .12, 0, 1); plane(A, B, C, tw, .065, () => { ox.rotate((i % 5 - 2) * .02); ox.fillStyle = `rgba(${80 + R * .2 | 0},${74 + G2 * .2 | 0},${66 + B2 * .2 | 0},${.5 * f2})`; ox.fillRect(0, 0, tw * 1000, 65); ox.font = '40px "Courier New", monospace'; ox.fillStyle = tag === 'NEW' ? `rgba(160,28,22,${.85 * f2})` : `rgba(22,18,14,${.8 * f2})`; ox.fillText(tag, tw * 500, 34) }) }
          }
          const showName = i === hv.k && hv.a > .05, osdT = osd[i] ? (performance.now() - osd[i]) / 1000 : 9;
          if (showName) { const name = (same && !same.self) ? H.NAMES[same.name] : c.self ? 'the showroom' : c.fake ? c.name : (H.NAMES[c.name] ?? c.name); ox.font = `italic ${Math.max(9, sz * .11) * dd}px Georgia`; ox.fillStyle = `rgba(235,240,255,${(st.tv === i ? .55 : .16 + .1 * Math.random()) * hv.a * (1 - hv.fl)})`; ox.fillText(name, ((x0 + x1) / 2 + (Math.random() - .5) * 2) * dd, ((y0 + y1) / 2 + sz * .28) * dd) }
          if (osdT < 1.6 && !c.self) { ox.font = `bold ${Math.max(7, sz * .1) * dd}px "Courier New", monospace`; ox.textAlign = 'left'; ox.fillStyle = `rgba(120,255,140,${.55 * (1 - osdT / 1.6)})`; ox.fillText('CH ' + String((i * 7 + (osd[i] / 1000 | 0)) % 99 + 2).padStart(2, '0'), (x0 + sz * .12) * dd, (y0 + sz * .14) * dd); ox.textAlign = 'center' }
        });
        // the banner along the plinth, and the clock that blinks there
        const ban = st.zoom > 0 || Math.random() > .003 ? 'EVERYTHING MUST GO' : 'EVERYONE MUST GO', bw = .078, bx0 = -.5 - ban.length * bw / 2;
        const strip = [[bx0 - .08, .265], [bx0 + ban.length * bw + .08, .25], [bx0 + ban.length * bw + .08, .045], [bx0 - .08, .035]].map(([x, y]) => proj([x, y, -.273]));
        if (strip.every(q => q[2] > .4)) { ox.beginPath(); strip.forEach((q, i) => ox[i ? 'lineTo' : 'moveTo'](q[0] * dd, q[1] * dd)); ox.fillStyle = 'rgba(120,112,98,.16)'; ox.fill() }
        ox.fillStyle = 'rgba(95,16,12,.6)';
        [...ban].forEach((ch, k) => { const x = bx0 + (k + .5) * bw, A = proj([x - bw / 2, .24, -.272]), B = proj([x + bw / 2, .24, -.272]), C = proj([x - bw / 2, .06, -.272]); if (A[2] < .4) return; plane(A, B, C, bw, .18, () => { ox.font = 'bold 150px Impact, "Arial Narrow", sans-serif'; ox.fillText(ch, bw * 500, 95, bw * 1000) }) });
        clockT += dt; const v0 = proj([-3.4, .17, -.272]);
        if (v0[2] > .4 && (clockT % 1.2) < .75) { const d0 = new Date(), sz = 70 / v0[2], lie = (clockT % 40) > 37; const tm = lie ? new Date(H.mem.first || Date.now()) : d0; ox.font = `${sz * dd}px "Courier New", monospace`; ox.fillStyle = 'rgba(90,255,150,.5)'; ox.shadowColor = 'rgba(90,255,150,.8)'; ox.shadowBlur = 8 * dd; ox.fillText(hr < 1 ? '12:00' : String(tm.getHours()).padStart(2, '0') + ':' + String(tm.getMinutes()).padStart(2, '0'), v0[0] * dd, v0[1] * dd); ox.shadowBlur = 0 }
      });
    },
    sound(ac, bus) {   // rain on plate glass, the mains, forty tubes whining at the edge of hearing
      const rain = H.gain(.05, bus); H.noise(H.filter('bandpass', 2600, .4, rain)); H.noise(H.filter('lowpass', 400, .7, H.gain(.6, rain)));
      const mains = H.gain(.012, bus); [60, 120, 180].forEach((f, i) => H.osc('sine', f, H.gain([1, .5, .25][i], mains)));
      H.osc('sine', 15734, H.gain(.0015, bus));
      const hum = H.gain(0, bus), ho = H.osc('triangle', 110, H.filter('lowpass', 900, 1, hum)); H.osc('sine', 3.3, H.gain(4, ho.frequency));
      const hiss = H.gain(.004, bus); H.noise(H.filter('bandpass', 5000, .7, hiss));
      H.every(260, () => { if (Math.random() < .5) H.thud(3000 + Math.random() * 3000, .03, .02) });   // drops striking the window
      H.clip('showroom_room', .3, true);
      s = {
        hum, hiss,
        near: k => { ho.frequency.setTargetAtTime(73.4 * Math.pow(2, (k * 5 % 12) / 12), ac.currentTime, .05); H.blip(1760 + k * 13, .25, .008) },
        chan: () => { H.thud(2400, .06, .05); H.blip(90, .08, .03, 'square') },
        thunk: () => { const o = ac.createOscillator(), gg = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2); gg.gain.setValueAtTime(.25, t); gg.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(gg).connect(bus); o.start(t); o.stop(t + 1.5); H.thud(300, 1.2, .1) },   // the degauss
        car: () => { const n = H.ac.createBufferSource(), f = H.filter('bandpass', 300, 1.2), gg = H.ac.createGain(), t = ac.currentTime; n.buffer = H.noiseBuf; n.loop = true; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.12, t + 1.4); gg.gain.linearRampToValueAtTime(0, t + 3.2); f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1200, t + 1.4); f.frequency.linearRampToValueAtTime(350, t + 3.2); n.connect(f).connect(gg).connect(bus); n.start(t); n.stop(t + 3.3) },   // tyres on the wet road
      };
    }
  });
}
