// The ballroom: a grand room at night with no one in it. The chandelier is lit for no one; a waltz plays for no one.
// Move as if you were dancing and someone follows half a step behind. You can only see them in the floor.
// The chairs along the walls are filling, slowly, with people who are watching. The music sometimes waits for you.
// Out through the tall windows, into a gilt mirror, or through the musicians' door. Hold still (press) to hurry the waltz.
{
  let s = null;
  const W = 6, ZF = 24, HT = 8.5, CZ = 10, LD = [.82, -.47, .33];   // half-width, far wall, ceiling, chandelier, moonlight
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
uniform vec3 RO,TA,C,FP[24];uniform vec2 PA,PB;uniform float GS,FOC,GR,FILL,HOV,HI,FL,WIND,MOON,CAND;
#define W ${W.toFixed(1)}
#define ZF ${ZF.toFixed(1)}
#define HT ${HT.toFixed(1)}
const vec3 LD=normalize(vec3(${LD.map(v => v.toFixed(3)).join(',')}));
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float b2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float el(vec3 p,vec3 r){return (length(p/r)-1.)*min(r.x,min(r.y,r.z));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 pr(vec2 xz,float n){float s=6.2832/n,a=mod(atan(xz.y,xz.x)+s*.5,s)-s*.5;return vec2(cos(a),sin(a))*length(xz);}
vec3 hue(float x){return clamp(abs(fract(x+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
// tall arched openings: windows on the left wall, mirrors on the right, in (along-wall, height)
float winD(vec2 w){return min(b2(w-vec2(0.,2.95),vec2(.85,2.45)),length(w-vec2(0.,5.4))-.85);}
float mirD(vec2 w){return min(b2(w-vec2(0.,3.2),vec2(.78,2.1)),length(w-vec2(0.,5.3))-.78);}
vec2 chand(vec3 q){
  float bd=length(q-vec3(0.,.4,0.));if(bd>2.3)return vec2(bd-2.,11.);
  float r=length(q.xz);
  vec2 m=vec2(max(r-.045,abs(q.y-.6)-1.4),11.);
  m=U(m,vec2(el(q-vec3(0.,-.12,0.),vec3(.22,.34,.22)),11.));
  m=U(m,vec2(el(q-vec3(0.,1.95,0.),vec3(.34,.1,.34)),11.));
  m=U(m,vec2(length(vec2(r-1.25,q.y))-.03,11.));
  m=U(m,vec2(length(vec2(r-.8,q.y-.75))-.026,11.));
  m=U(m,vec2(length(vec2(r-.42,q.y-1.3))-.02,11.));
  vec2 l=pr(q.xz,6.);m=U(m,vec2(max(length(vec2(l.y,q.y+.13*sin(clamp(l.x/1.25,0.,1.)*3.14)))-.02,abs(l.x-.66)-.6),11.));
  l=pr(q.xz,12.);vec2 c=vec2(l.x-1.25,l.y);
  m=U(m,vec2(max(length(c)-.06,abs(q.y-.03)-.01),11.));
  m=U(m,vec2(max(length(c)-.02,abs(q.y-.12)-.09),15.));
  m=U(m,vec2(el(vec3(c.x,q.y-.26,c.y),vec3(.016,.038,.016)),13.));
  l=pr(q.xz,8.);c=vec2(l.x-.8,l.y);
  m=U(m,vec2(max(length(c)-.018,abs(q.y-.86)-.08),15.));
  m=U(m,vec2(el(vec3(c.x,q.y-.98,c.y),vec3(.014,.033,.014)),13.));
  m=U(m,vec2(el(vec3(c.x,q.y-.6,c.y),vec3(.026,.07,.026)),12.));
  l=pr(q.xz,24.);m=U(m,vec2(el(vec3(l.x-1.25,q.y+.17,l.y),vec3(.03,.075,.03)),12.));
  l=pr(q.xz,10.);m=U(m,vec2(el(vec3(l.x-.42,q.y-1.17,l.y),vec3(.022,.06,.022)),12.));
  float s96=6.2832/96.,a=atan(q.z,q.x),ac=(floor(a/s96)+.5)*s96;l=pr(q.xz,96.);
  m=U(m,vec2(length(vec3(l.x-1.1,q.y+.1+.22*sin(fract(ac/(6.2832/12.))*3.1416),l.y))-.018,12.));
  m=U(m,vec2(el(q-vec3(0.,-.66,0.),vec3(.06,.13,.06)),12.));
  return m;
}
vec2 map(vec3 p){
  float ax=abs(p.x),bay=mod(p.z,4.)-2.,pil=mod(p.z+2.,4.)-2.;
  // the shell, with a cove where the walls curve into the ceiling
  float room=min(W-ax,HT-p.y);if(ax>W-.7&&p.y>HT-.7)room=.7-length(vec2(ax-(W-.7),p.y-(HT-.7)));
  room=min(room,min(ZF-p.z,p.z+4.));
  vec2 r=vec2(room,p.y>HT-.75?3.:2.);
  if(p.x<0.&&p.z>0.&&p.z<ZF-1.){float w=winD(vec2(bay,p.y));r.x=max(r.x,-max(w,ax-W-.35));if(ax>W-.02&&w<.0)r.y=ax>W+.3?5.:7.;}
  r=U(r,vec2(p.y,1.));
  r=U(r,vec2(bx(vec3(ax-W,p.y-4.2,pil),vec3(.16,4.2,.26)),4.));
  r=U(r,vec2(bx(vec3(ax-W,p.y-.5,p.z-10.),vec3(.06,.03,14.)),7.));
  if(p.x>0.&&p.z>0.){float md=mirD(vec2(bay,p.y));r=U(r,vec2(max(abs(md)-.07,W-.09-ax),7.));if(ax>W-.03&&md<0.)r.y=6.;}
  if(p.x<0.){   // velvet drapes either side of every window, stirring
    float y=p.y,sw=(1.-y/7.5)*WIND,rip=.045*sin(bay*34.+y*.4)+.03*sin(bay*13.+T*.9+y*.6)*sw;
    float ed=1.12+.12*sin(T*.45+floor(p.z/4.)*1.7+y*.25)*sw;
    r=U(r,vec2(bx(vec3(ax-W+.16+rip,y-3.6,abs(bay)-ed),vec3(.07,3.6,.24))*.7,8.));
    r=U(r,vec2(bx(vec3(ax-W+.15+.04*sin(bay*20.),y-6.75,bay),vec3(.09,.22+.06*cos(bay*7.85),1.45))*.7,8.));
  }
  // gilt chairs along both walls, three to a bay, facing the floor
  if(ax>W-1.){vec3 c=vec3(ax-(W-.5),p.y,bay-clamp(floor(bay/.75+.5),-1.,1.)*.75);
    vec3 lg=vec3(abs(c.x)-.17,c.y-.22,abs(c.z)-.17);float g=min(bx(c-vec3(.2,.82,0.),vec3(.025,.34,.19))-.01,length(lg.xz)-.017+max(abs(lg.y)-.22,0.));
    r=U(r,vec2(g,9.));
    r=U(r,vec2(min(bx(c-vec3(0.,.47,0.),vec3(.2,.04,.2))-.025,bx(c-vec3(.18,.84,0.),vec3(.02,.26,.15))-.02),10.));}
  {vec3 q=vec3(ax-(W-.34),p.y-3.3,pil);r=U(r,vec2(bx(q-vec3(.1,0.,0.),vec3(.1,.04,.04))-.01,11.));vec3 c=vec3(q.x,q.y,abs(q.z)-.13);
    r=U(r,vec2(max(length(c.xz)-.018,abs(c.y-.12)-.1),15.));r=U(r,vec2(el(c-vec3(0.,.28,0.),vec3(.014,.035,.014)),13.));}
  if(p.z>ZF-.5){r=U(r,vec2(max(b2(vec2(p.x,p.y-1.9),vec2(1.35,1.95)),ZF-.12-p.z),14.));float fd=b2(vec2(p.x,p.y-5.9),vec2(1.9,1.4));r=U(r,vec2(max(abs(fd)-.09,ZF-.1-p.z),7.));if(fd<0.&&p.z>ZF-.02)r.y=6.;
    r=U(r,vec2(bx(vec3(abs(p.x)-3.4,p.y-4.2,p.z-ZF),vec3(.26,4.2,.16)),4.));}
  // the chandelier, and its chain to the ceiling
  vec3 piv=vec3(0.,HT,${CZ.toFixed(1)});vec3 top=C+vec3(0.,2.,0.),ba=piv-top,pa=p-top;
  r=U(r,vec2(length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.025,16.));
  r=U(r,chand(p-C));
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float march(vec3 ro,vec3 rd,int n,out vec2 hm){float t=.01;for(int i=0;i<140;i++){if(i>=n)break;hm=map(ro+rd*t);if(abs(hm.x)<.0012*t)break;t+=hm.x*.9;if(t>60.)break;}return t;}
// moonlight: walk back along the light to the glass; is it a pane, a bar, or a drape?
vec3 moon(vec3 p){
  vec3 w=p-LD*((p.x+W+.35)/LD.x);float bay=floor(w.z/4.),zz=mod(w.z,4.)-2.;
  if(bay<0.||bay>5.)return vec3(0.);
  float m=smoothstep(.03,-.03,winD(vec2(zz,w.y)));
  vec2 g=abs(fract(vec2(zz/.567+.5,w.y/.6))-.5);m*=smoothstep(.0,.05,min(g.x,g.y));
  float ed=1.12-.24+.12*sin(T*.45+bay*1.7+w.y*.25)*(1.-w.y/7.5)*WIND;m*=smoothstep(ed+.02,ed-.06,abs(zz));
  return vec3(.48,.62,1.)*m*MOON*1.3;
}
// light thrown through the crystals: rainbow points scattered over every surface, turning
vec3 spark(vec3 p,vec3 n){vec3 d=p-C-vec3(0.,.2,0.);float dl=length(d);d/=dl;float lam=max(dot(n,-d),0.);
  vec3 e=d;e.xz*=rot(T*.025+C.x*.4);vec2 sp=vec2(atan(e.z,e.x)*15.,acos(clamp(e.y,-1.,1.))*19.);
  vec2 c=floor(sp),f=fract(sp)-.5;float h=h2(c);vec2 o=(vec2(h2(c+7.1),h2(c+3.3))-.5)*.55;
  float on=step(.83,h)*smoothstep(.15,.02,length(f-o))*(.45+.55*sin(T*(.6+h*2.)+h*50.));
  return mix(hue(h*9.),vec3(1.,.9,.75),.3)*on*lam*CAND*16./(1.+dl*dl*.08);}
vec3 RT;float SC;
vec3 shade(vec3 p,vec3 n,vec3 rd,float m,float t,float prim,out float rf){
  rf=0.;RT=vec3(1.);SC=0.;
  float ax=abs(p.x),bay=mod(p.z,4.)-2.,bi=floor(p.z/4.);
  vec3 alb=vec3(.7,.66,.58),em=vec3(0.);float gl=0.,gilt=0.,vel=0.;
  if(m==1.){   // parquet de Versailles, polished to a mirror
    vec2 q=p.xz/.72,c=floor(q),f=fract(q);float dr=mod(c.x+c.y,2.);vec2 pl=dr<1.?f:f.yx;float k=floor(pl.y*5.),ac=fract(pl.y*5.);
    float id=h2(c*7.+k);
    alb=mix(vec3(.2,.1,.045),vec3(.36,.2,.09),id)*(.75+.35*n2(vec2(pl.x*2.,k*9.+pl.y*90.+c.x*3.)))*(.9+.1*sin(pl.y*300.+n2(pl*vec2(4.,40.))*6.));
    float sm=smoothstep(.0,.06,ac)*smoothstep(1.,.94,ac)*smoothstep(.0,.012,min(f.x,f.y))*smoothstep(1.,.988,max(f.x,f.y));alb*=.45+.55*sm;
    for(int i=0;i<24;i++){vec3 fp=FP[i];if(fp.z>60.)continue;vec2 dd=(p.xz-fp.xy)*vec2(1.,.62);SC+=smoothstep(.1,.055,length(dd))*exp(-fp.z/45.)*(.6+.4*n2(p.xz*60.));}
    SC=min(SC,1.);
    float fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);rf=mix(.32,.92,fr)*sm*(1.-SC*.75);RT=vec3(1.,.93,.82);gl=.3;
  } else if(m==2.){   // pale panelled walls, gilt mouldings
    float y=p.y;alb=vec3(.68,.66,.58)*(.92+.08*n2(p.zy*3.));
    if(ax<W+.01&&ax>W-.05){float pz=abs(bay)>.95?abs(abs(bay)-1.4)-.32:9.;float pn=max(pz,abs(y-3.3)-2.1);
      gilt=smoothstep(.025,.0,abs(min(pn,abs(y-1.05)-0.))-.01);if(y>7.3&&y<7.8)gilt=max(gilt,step(.5,fract(p.z*5.))*.6);}
    if(ax>W+.01)alb*=.8;
  } else if(m==3.){   // the ceiling: coffers, and a gilt rose over the chandelier
    vec2 q=abs(fract(p.xz/2.)-.5);alb=vec3(.62,.6,.54)*(.75+.25*smoothstep(.36,.42,max(q.x,q.y)));gilt=smoothstep(.43,.45,max(q.x,q.y))*smoothstep(.5,.48,max(q.x,q.y));
    float rr=length(p.xz-vec2(0.,${CZ.toFixed(1)}));gilt=max(gilt,smoothstep(.04,0.,abs(rr-1.4))+smoothstep(.03,0.,abs(rr-1.1)*(.6+.4*sin(atan(p.z-${CZ.toFixed(1)},p.x)*16.))));
    if(p.y<HT-.05)gilt=max(gilt,smoothstep(.03,0.,abs(p.y-(HT-.75)))*0.+step(.5,fract(p.z*4.+p.y*3.))*.25);
  } else if(m==4.){alb=vec3(.72,.69,.6)*(.9+.1*n2(p.zy*8.));float fl=fract((abs(p.z-floor(p.z/4.+.5)*4.)+.26)/.104);alb*=.85+.15*smoothstep(.1,.3,abs(fl-.5)*2.);if(p.y>7.05&&p.y<7.6||p.y<.55)gilt=1.;}
  else if(m==5.){   // the glass: a moonlit garden, a balustrade, the night
    vec2 g=abs(fract(vec2(bay/.567+.5,p.y/.6))-.5);float bar=1.-smoothstep(.0,.05,min(g.x,g.y));
    vec3 sky=mix(vec3(.03,.045,.09),vec3(.13,.19,.34),smoothstep(-.3,.9,dot(rd,-LD)+p.y*.08))*MOON;
    sky+=vec3(.7,.8,1.)*step(.996,h2(floor(vec2(bay,p.y)*40.)))*.4*smoothstep(2.,4.,p.y);
    float bal=step(p.y,1.45)*(step(abs(fract(bay*4.5)-.5),.18+.06*sin(p.y*9.))*step(.5,p.y)+step(1.3,p.y)+step(p.y,.62));
    float tree=step(p.y,1.9+1.2*n2(vec2(bay*3.+bi*5.,1.))+.4*n2(vec2(bay*12.,p.y)));
    sky=mix(sky,vec3(.005,.008,.015),max(bal,tree*.85));
    em=mix(sky,vec3(.03,.025,.02),bar)*(1.+(HOV==1.&&HI==bi?.9+FL*3.:0.));alb=vec3(0.);
  } else if(m==6.){alb=vec3(.02);float fx=n2(p.zy*9.)*n2(p.zy*2.3);rf=.86-fx*.5;RT=vec3(.86,.82,.72)*(1.-.35*smoothstep(.55,.8,abs(bay)/.78))*(1.+(HOV==2.&&HI==bi?.45+FL*2.:0.));}
  else if(m==7.||m==9.||m==11.||m==15.){gilt=1.;if(m==15.)alb=vec3(.92,.88,.8);}
  else if(m==16.){alb=vec3(.03,.025,.02);}
  else if(m==8.){alb=vec3(.26,.035,.05)*(.8+.3*n2(vec2(bay*40.,p.y*.5)));vel=1.;}
  else if(m==10.){alb=vec3(.42,.12,.13)*(.85+.2*n2(p.xz*40.+p.y*20.));vel=1.;}
  else if(m==14.){   // the musicians' door, and the warm light around it
    alb=vec3(.12,.06,.035)*(.8+.3*n2(vec2(p.x*3.,p.y*30.)));vec2 pq=vec2(abs(abs(p.x)-.67),p.y-1.9);float pn=abs(b2(pq-vec2(0.,.45),vec2(.4,.9)))-.02;gilt=smoothstep(.02,0.,pn);
    float ho=HOV==3.?1.+FL*3.:0.;em=vec3(1.,.62,.3)*(smoothstep(.02+ho*.03,0.,abs(p.x))*step(p.y,3.8)*(1.2+ho*2.)+smoothstep(.06,0.,p.y)*1.5);
  } else if(m==12.){alb=vec3(0.);}
  else if(m==13.){em=vec3(1.,.72,.38)*4.*CAND;alb=vec3(0.);}
  if(gilt>0.)alb=mix(alb,vec3(.6,.42,.17),gilt);
  // light: the moon through the windows, the candles above, and a little that is left over
  vec3 lc=C+vec3(0.,.2,0.)-p;float dc=length(lc);lc/=dc;
  float sh=1.;if(prim>.5&&m<11.){float tt=.05;for(int i=0;i<18;i++){float h=map(p+n*.02+lc*tt).x;sh=min(sh,10.*h/tt);tt+=clamp(h,.06,.6);if(tt>dc-2.2||sh<.02)break;}sh=clamp(sh,0.,1.);}
  vec3 warm=vec3(1.,.64,.33)*CAND*5.5/(1.+dc*dc*.14)*sh;
  vec3 mn=moon(p);
  vec3 dl=vec3(1.,.55,.25)*.9/(1.+pow(length(p-vec3(0.,.3,ZF-.2)),2.)*.8)*max(dot(n,normalize(vec3(0.,.3,ZF-.2)-p)),0.);
  float pz=floor(p.z/4.+.5)*4.;vec3 sl=vec3(0.);for(int k=0;k<2;k++){vec3 sp=vec3(float(k)*2.*(W-.36)-(W-.36),3.6,pz)-p;float ds=length(sp);sl+=vec3(1.,.6,.3)*.5*CAND/(1.+ds*ds*.9)*max(dot(n,sp/ds),0.);}
  vec3 L=sl+warm*max(dot(n,lc),0.)+mn*max(dot(n,-LD),0.)*(m==1.?2.6:1.7)+dl+vec3(.05,.058,.085)*(.7+.3*n.y)+vec3(.03,.018,.01)*CAND;
  float ao=1.;if(prim>.5){ao=0.;for(int j=1;j<4;j++){float s2=float(j)*.14;ao+=(s2-map(p+n*s2).x)/s2;}ao=clamp(1.-ao*.22,0.,1.);}
  vec3 col=alb*L*ao+em;
  if(m==1.)col+=mn*.05*(1.-SC);
  if(vel>0.)col+=alb*(warm+mn)*pow(1.-max(dot(n,-rd),0.),3.)*1.2;
  vec3 hv=normalize(lc-rd);float sp=pow(max(dot(n,hv),0.),gilt>0.?24.:60.);col+=(warm*sp*(gilt>0.?1.4*gilt:gl)+mn*pow(max(dot(n,normalize(-LD-rd)),0.),40.)*(gilt*.8+gl))*(1.-SC);
  if(m==12.){float fr=pow(1.-abs(dot(n,rd)),2.);vec3 cid=floor((p-C)*55.);float h=h2(cid.xy+cid.z*7.);
    col=vec3(1.,.82,.6)*CAND*(.35+1.4*fr)+hue(h*5.+T*.05)*step(.9,h2(cid.xz+floor(T*5.+h*9.)))*2.8*CAND+vec3(.6,.7,1.)*mn*.4;}
  if(m!=12.&&m!=13.&&m!=5.)col+=alb*spark(p,n)*(m==1.?.5:1.)+spark(p,n)*.04;
  return col;
}
float rseg(vec3 ro,vec3 rd,vec3 a,vec3 b,float tmax,out float s,out float tt){
  vec3 ba=b-a,w=ro-a;float bd=dot(rd,ba),bb=dot(ba,ba),d0=dot(rd,w),e=dot(ba,w),den=max(bb-bd*bd,1e-5);
  s=clamp((e-bd*d0)/den,0.,1.);tt=clamp(dot(a+ba*s-ro,rd),0.,tmax);s=clamp(dot(ro+rd*tt-a,ba)/bb,0.,1.);
  return length(ro+rd*tt-a-ba*s);}
vec3 halo(vec3 ro,vec3 rd,float tm){vec3 oc=C+vec3(0.,.3,0.)-ro;float tc=clamp(dot(oc,rd),0.,tm),d=length(oc-rd*tc);
  return vec3(1.,.68,.36)*CAND*(.035/(d*d+.03)+.09*exp(-d*.8));}
// in the floor and the mirrors, two of you
vec3 dancers(vec3 ro,vec3 rd,float tm,vec3 col){
  if(GR<.02)return col;float s,tt,d,r,aA=0.,aB=0.;
  ro/=GS;tm/=GS;vec2 qa=PA/GS,qb=PB/GS;   // in a mirror they stand a little larger than life, the way the remembered do
  vec2 ax=normalize(qb-qa+1e-4);vec3 A=vec3(qa.x,0.,qa.y),B=vec3(qb.x,0.,qb.y),hand=vec3((qa.x+qb.x)*.5-ax.y*.52,1.5,(qa.y+qb.y)*.5+ax.x*.52);
  // her: a gown that belongs to the floor less the lower it goes, a bodice, a bare neck, her arm out along his
  d=rseg(ro,rd,A+vec3(0.,.03,0.),A+vec3(0.,1.02,0.),tm,s,tt);r=mix(.5,.105,pow(s,.55));aA=smoothstep(r,r*.55,d)*smoothstep(-.05,.5,s)*(.8+.2*sin(s*9.+atan(rd.x,rd.z)*40.));
  d=rseg(ro,rd,A+vec3(0.,1.02,0.),A+vec3(0.,1.4,0.),tm,s,tt);r=mix(.105,.14,s);aA=max(aA,smoothstep(r,r*.55,d));
  d=rseg(ro,rd,A+vec3(0.,1.585,0.),A+vec3(0.,1.63,0.),tm,s,tt);aA=max(aA,smoothstep(.105,.06,d));
  d=rseg(ro,rd,A+vec3(-ax.x*.07,1.68,-ax.y*.07),A+vec3(-ax.x*.09,1.7,-ax.y*.09),tm,s,tt);aA=max(aA,smoothstep(.075,.04,d));   // her hair, pinned up
  d=rseg(ro,rd,A+vec3(0.,1.36,0.),hand,tm,s,tt);aA=max(aA,smoothstep(.045,.02,d));
  // him: taller, dark, shoulders; one arm out to her hand, one round her back
  d=rseg(ro,rd,B+vec3(0.,.03,0.),B+vec3(0.,1.,0.),tm,s,tt);r=mix(.12,.15,s);aB=smoothstep(r,r*.55,d)*smoothstep(-.05,.3,s);
  d=rseg(ro,rd,B+vec3(0.,1.,0.),B+vec3(0.,1.5,0.),tm,s,tt);r=mix(.15,.215,s);aB=max(aB,smoothstep(r,r*.55,d));
  d=rseg(ro,rd,B+vec3(0.,1.72,0.),B+vec3(0.,1.77,0.),tm,s,tt);aB=max(aB,smoothstep(.11,.06,d));
  d=rseg(ro,rd,B+vec3(0.,1.47,0.),hand,tm,s,tt);aB=max(aB,smoothstep(.05,.022,d));
  d=rseg(ro,rd,B+vec3(0.,1.42,0.),A+vec3(0.,1.22,0.),tm,s,tt);aB=max(aB,smoothstep(.06,.025,d));
  d=rseg(ro,rd,vec3((qa.x+qb.x)*.5,.5,(qa.y+qb.y)*.5),vec3((qa.x+qb.x)*.5,1.5,(qa.y+qb.y)*.5),tm,s,tt);
  float mg=step(1.01,GS);   // the mirror's couple: the glass dims round them and they are lit like candle on ivory; the floor's stay moon-pale
  col*=1.-.62*mg*GR*exp(-d*d*.9);
  col+=vec3(.3,.34,.5)*GR*.16*exp(-d*d*2.2)*(1.-mg);
  col=mix(col,vec3(.1,.11,.17)*(.6+.4*MOON)*(1.-.55*mg)+col*.22*(1.-mg),aB*.85*GR);
  col=mix(col,mix(vec3(.6,.66,.86)*(.6+.4*MOON)+col*.45,vec3(1.,.84,.62)*.95,mg),aA*.82*GR);
  return col+mix(vec3(.6,.66,.85),vec3(1.,.8,.55),mg)*(aA*(1.-aA)*1.6+aB*(1.-aB)*(1.1+mg))*GR;}
// on the chairs: people who were not there before, watching
vec3 watchers(vec3 ro,vec3 rd,float tm,vec3 col){
  if(FILL<.01)return col;float s,tt;
  for(int i=0;i<30;i++){float fi=float(i),sd=fi<15.?-1.:1.,k=mod(fi,15.),z=(1.+floor(k/3.))*4.+2.+(mod(k,3.)-1.)*.75;
    float hh=fract(sin(fi*91.7+3.1)*4375.85);if(hh>FILL)continue;
    vec3 b=vec3(sd*(W-.5),.52,z);vec2 look=normalize(PA-b.xz)*.07;vec3 hd=b+vec3(sd*.1+look.x,.82,look.y);
    float a=smoothstep(.17,.05,rseg(ro,rd,b,b+vec3(sd*.08,.55,0.),tm,s,tt));
    a=max(a,smoothstep(.13,.05,rseg(ro,rd,b+vec3(0.,.05,0.),b+vec3(-sd*.42,.02,0.),tm,s,tt)));
    a=max(a,smoothstep(.1,.04,rseg(ro,rd,hd,hd+vec3(0.,.04,0.),tm,s,tt)));
    col=mix(col,vec3(.42,.46,.56)*(.4+MOON*.6),a*.34*smoothstep(hh,hh+.08,FILL));}
  return col;}
void main(){
  float pk=floor(h2(vec2(floor(T*60.),3.))*4.);vec2 pq=mod(floor(gl_FragCoord.xy)+vec2(pk,floor(pk*.5)),2.);   // four rays to every 2x2 block, each at its own place inside its pixel, dealt again every frame: the canvas blur and the eye fold them into one soft edge
  vec2 fc=gl_FragCoord.xy;   // one ray through the middle of each pixel: crisp, as it was
  vec2 uv=(fc-.5*R)/R.y;
  vec3 ww=normalize(TA-RO),uu=normalize(cross(vec3(0,1,0),ww)),vv=cross(ww,uu),ro=RO;
  vec3 rd=normalize(uv.x*uu+uv.y*vv+FOC*ww);
  vec2 hm;float t=march(ro,rd,140,hm);vec3 p=ro+rd*t,n=nor(p);
  float rf;vec3 col=shade(p,n,rd,hm.y,t,1.,rf);vec3 rt=RT;float sc=SC;
  if(rf>.01){
    vec3 nr=n;if(hm.y==1.){vec2 c=floor(p.xz/.72*vec2(1.,1.));nr=normalize(n+vec3(h2(c+floor(p.xz*7.))-.5,0.,h2(c.yx+3.)-.5)*.012+vec3(n2(p.xz*30.)-.5,0.,n2(p.zx*30.)-.5)*.006*(1.+sc*20.));}
    vec3 r2=reflect(rd,nr),o2=p+n*.02;vec2 hr;float t2=march(o2,r2,80,hr);vec3 p2=o2+r2*t2;float d;
    vec3 rc=shade(p2,nor(p2),r2,hr.y,t2,0.,d);rc+=halo(o2,r2,t2);if(GS<1.01||hm.y!=1.)rc=dancers(o2,r2,t2,rc);   // the mirror's couple are only in the glass, never in the floor
    col=col*(1.-rf*.55)+rc*rt*rf;
  }
  col+=vec3(.05,.045,.04)*sc;
  col=watchers(ro,rd,t,col);
  col+=halo(ro,rd,t);
  col+=vec3(1.,.95,.9)*FL*.08*(HOV>0.?1.:0.);
  col*=1.35;col=col/(1.+col*.5);col=pow(col,vec3(.92,.9,.86));
  col=mix(col,col*vec3(.82,.9,1.12),smoothstep(.35,.0,dot(col,vec3(.33))));
  col+=(h2(gl_FragCoord.xy+fract(T*7.31)*vec2(131.,71.))-.5)*.035;
  col*=1.-.42*dot(uv,uv);
  gl_FragColor=vec4(max(col,0.),1.);
}`;
  // a waltz in A minor, sixteen bars, its melody grown from who you are
  const PROG = [[45, [57, 60, 64]], [45, [57, 60, 64]], [50, [57, 62, 65]], [50, [57, 62, 65]], [43, [55, 59, 62]], [43, [55, 59, 62]], [48, [55, 60, 64]], [48, [55, 60, 64]],
    [41, [57, 60, 65]], [41, [57, 60, 65]], [50, [57, 62, 65]], [50, [57, 62, 65]], [40, [56, 59, 64]], [40, [56, 59, 62]], [45, [57, 60, 64]], [45, [57, 60, 64]]];
  const RHY = [[[0, 3]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [2, 1]], [[0, 1], [1, 2]], [[0, 2], [2, 1]]];
  const SCALE = [0, 2, 3, 5, 7, 8, 10, 11];
  const tune = seed => {
    const r = H.rng(seed); let prev = 76;
    return PROG.map(([, ch], b) => {
      const pat = b % 4 === 3 || b === 15 ? RHY[0] : H.pick(RHY.slice(1), r);
      return pat.map(([at, len], i) => {
        const pool = [];
        for (let m = 67; m <= 86; m++) if (i === 0 ? ch.some(c => (m - c) % 12 === 0) : SCALE.includes((m - 57 + 120) % 12)) pool.push(m);
        const want = prev + (r() - .5) * 9; prev = pool.reduce((a, m) => Math.abs(m - want) < Math.abs(a - want) ? m : a, pool[0]);
        return [at, len, prev];
      });
    });
  };
  H.place('ballroom', {
    title: 'the ballroom', color: '#ffe0a0', wet: 1.1, out: 1200,
    enter() {
      s = null;
      const M = H.mem, hr = new Date().getHours();
      const SC = devicePixelRatio < 1.5 && !H.touch ? .6 : .5;   // one-to-one screens show every stair-step: give them more pixels
      const g = H.shader(FRAG, { scale: SC });
      const soft = g && soften(g);
      const gl = g?.gl, fpLoc = gl?.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'FP');
      // the later it is, the lower the candles and the brighter the moon
      const late = hr < 5 ? 1 : hr >= 21 ? .6 : hr < 8 ? .4 : 0;
      const st = { gone: false, t: 0, yaw: 0, A: [0, 12], B: [.4, 12], tgt: [0, 12], hist: [], v: 0, turn: 0, ang: 0, gr: 0, hov: 0, hi: -1, fl: 0, flT: null,
        ph: 0, beat: 0, bar: 0, wait: false, waitT: 25, still: 0, sw: [0, 0], swv: [0, 0], foot: [], lr: 1, wind: 1, mel: tune(H.hash('waltz' + (M.first || 0))),
        fill: Math.min(.45, ((M.seen.ballroom || 1) - 1) * .09) };
      const go = p => { if (!st.gone) { st.gone = true; H.go(p) } };
      const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      let RO = [0, 1.7, -1.5], TA = [0, 2.9, 12], uu, vv, ww;
      const cam = () => { RO = [Math.sin(st.t * .05) * .2, 2.15 + Math.sin(st.t * .3) * .01, -1.5]; TA = [st.yaw * 3.2, 2.05, 12]; ww = norm(sub(TA, RO)); uu = norm(cross([0, 1, 0], ww)); vv = cross(ww, uu) }; cam();
      const foc = () => { const a = innerWidth / innerHeight; return a < 1.1 ? Math.max(.62, a * .95) : 1.05 };
      const ray = (px, py) => { const u = (px - innerWidth / 2) / innerHeight, v = -(py - innerHeight / 2) / innerHeight; return norm([0, 1, 2].map(i => u * uu[i] + v * vv[i] + foc() * ww[i])) };
      // what is under the pointer: a window (1), a mirror (2), the musicians' door (3), or the floor
      const pick = (px, py) => {
        const r = ray(px, py), tf = r[1] < 0 ? -RO[1] / r[1] : 1e9, at = t => RO.map((v, i) => v + r[i] * t);
        let best = null;
        const tryHit = (t, k, ok) => { if (t > 0 && t < tf && (!best || t < best.t)) { const q = at(t), o = ok(q); if (o != null) best = { t, k, i: o } } };
        if (r[0] < 0) tryHit((-W - RO[0]) / r[0], 1, q => { const zz = ((q[2] % 4) + 4) % 4 - 2, b = Math.floor(q[2] / 4); return b >= 0 && b <= 5 && Math.abs(zz) < .85 && q[1] > .5 && (q[1] < 5.4 || Math.hypot(zz, q[1] - 5.4) < .85) ? b : null });
        if (r[0] > 0) tryHit((W - RO[0]) / r[0], 2, q => { const zz = ((q[2] % 4) + 4) % 4 - 2, b = Math.floor(q[2] / 4); return b >= 0 && b <= 5 && Math.abs(zz) < .78 && q[1] > 1.1 && (q[1] < 5.3 || Math.hypot(zz, q[1] - 5.3) < .78) ? b : null });
        if (r[2] > 0) tryHit((ZF - .12 - RO[2]) / r[2], 3, q => Math.abs(q[0]) < 1.35 && q[1] < 3.85 ? 0 : null);
        return { hit: best, floor: tf < 1e9 ? at(tf) : null };
      };
      const ways = { 1: () => H.fresh(['aurora', 'snow', 'orbit', 'lighthouse']), 2: () => 'mirror', 3: () => H.fresh(['stairwell', 'hotel', 'cinema', 'elevator']) };
      H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointerdown', e => {
        if (st.flT) return;
        const { hit } = pick(e.clientX, e.clientY); if (!hit) { H.disarm(); st.op = null; return }
        if (!H.arm(hit.k + '.' + hit.i)) {   // first touch: the window lets the night in, the mirror shows who you are dancing with, the musicians' door opens on the music
          st.op = { k: hit.k, i: hit.i, t: 9 };
          if (hit.k === 1) { st.windT = 2.6; st.wind = 1.8; if (s) H.thud(500, 1.8, .12) }
          if (hit.k === 2) { H.whisper('there are two of you', 2500); if (s) H.blip(1568, 3, .02) }
          if (hit.k === 3) { s?.resume(); H.thud(140, .5, .12) }
          return;
        }
        st.op = null;
        st.hov = hit.k; st.hi = hit.i; st.flT = 0;
        if (s) [0, 4, 7, 12].forEach((n, k) => H.blip(440 * Math.pow(2, n / 12), 2.2, .025, 'sine', H.bus, k * .09));
        H.after(1300, () => go(ways[hit.k]()));
      });
      const beat = () => {
        const b = st.beat % 3, bl = st.bl;
        if (b === 0) {   // a bar begins. if you have stopped, sometimes the music stops with you
          st.waitT -= bl * 3;
          if (st.still > 1.6 && st.waitT < 0 && Math.random() < .4) { st.wait = true; st.waitT = 30 + Math.random() * 30; if (s) s.hold(st.bar); if (!st.waited) { st.waited = 1; H.after(1800, () => st.wait && H.whisper('it is waiting for you', 3500)) } return }
          st.bar = (st.bar + 1) % 16;
        }
        s?.play(st.bar, b, bl, st.mel[st.bar]);
        st.beat++;
        // a step: yours, and theirs a half-step later
        if (st.v > .35) {
          const dx = st.A[0] - (st.hist[0]?.[0] ?? st.A[0]), dz = st.A[1] - (st.hist[0]?.[1] ?? st.A[1]), l = Math.hypot(dx, dz) || 1, px = -dz / l * .1 * st.lr, pz = dx / l * .1 * st.lr; st.lr *= -1;
          st.foot.push([st.A[0] + px, st.A[1] + pz, st.t]);
          H.after(bl * 500, () => { st.foot.push([st.B[0] - px, st.B[1] - pz, st.t]); s?.rustle(.4 + st.gr * .8) });
          while (st.foot.length > 24) st.foot.shift();
          s?.step(); const k = .02 + st.gr * .03; st.swv[0] += dx / l * k; st.swv[1] += dz / l * k;
        }
      };
      const fp = new Float32Array(72);
      H.loop((dt, now) => {
        st.t += dt;
        const ft = pick(P.x, P.y), hov = !st.flT && ft.hit;
        if (st.op && (st.op.t -= dt) <= 0) st.op = null;
        if (!st.flT) { const o = hov || st.op; st.hov = o ? o.k : 0; st.hi = o ? o.i : -1 }
        if (hov && (hov.k !== st.lastK || hov.i !== st.lastI) && s) H.blip(hov.k === 3 ? 523 : hov.k === 2 ? 1568 : 1175, 1.6, .012);
        st.lastK = hov?.k; st.lastI = hov?.i; stage.style.cursor = hov || st.flT != null ? 'pointer' : '';
        if (st.flT != null) st.flT += dt;
        // where you are on the floor; your partner follows from half a step behind
        if (ft.floor) st.tgt = [H.clamp(ft.floor[0], -W + 1, W - 1), H.clamp(ft.floor[2], 3, 21)];
        const pa = [...st.A]; st.A = st.A.map((v, i) => v + (st.tgt[i] - v) * Math.min(1, dt * 6));
        const vx = (st.A[0] - pa[0]) / Math.max(dt, 1e-3), vz = (st.A[1] - pa[1]) / Math.max(dt, 1e-3), sp = Math.hypot(vx, vz);
        st.v += (sp - st.v) * Math.min(1, dt * 4);
        if (sp > .2) { const a = Math.atan2(vz, vx); let da = a - st.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); st.turn += (Math.abs(da) / dt - st.turn) * Math.min(1, dt * 2); st.ang = a } else st.turn *= 1 - Math.min(1, dt);
        st.hist.push([...st.A, st.t]); while (st.hist.length > 2 && st.t - st.hist[0][2] > (st.bl || .56) * .5) st.hist.shift();
        const lag = st.hist[0], perp = st.v > .1 ? [-vz / sp, vx / sp] : [1, 0], bt = [lag[0] + perp[0] * .42, lag[1] + perp[1] * .42];
        st.B = st.B.map((v, i) => v + (bt[i] - v) * Math.min(1, dt * 3));
        // moving well: steady, turning, never quite still
        const band = H.clamp((st.v - .25) / .8, 0, 1) * H.clamp((6 - st.v) / 3, 0, 1), want = band * (.35 + .65 * H.clamp(st.turn / 1.4, 0, 1));
        st.gr += (want - st.gr) * dt * (want > st.gr ? .45 : .2);
        st.still = P.speed < 1.5 ? st.still + dt : 0;
        if (st.wait && P.speed > 4) { st.wait = false; st.ph = .6; s?.resume() }
        // the waltz: a little late, a little early, never quite in time
        st.bl = (P.down && !hov && P.speed < 3 ? .3 : .56) * (1 + .06 * Math.sin(st.t * .37) + .03 * Math.sin(st.t * 1.3));
        if (!st.wait) { st.ph += dt / st.bl; if (st.ph >= 1) { st.ph -= 1; beat() } }
        st.fill = Math.min(1, st.fill + dt / (240 + 120 * (1 - late)));
        // the chandelier swings a little when you dance
        for (let i = 0; i < 2; i++) { st.swv[i] += (-st.sw[i] * 1.1 - st.swv[i] * .25) * dt; st.sw[i] += st.swv[i] * dt }
        if (s && Math.hypot(...st.swv) > .015 && Math.random() < dt * 3) s.tink();
        if (Math.random() < dt / 9) st.windT = .6 + Math.random() * 1.2; st.wind += ((st.windT || 1) - st.wind) * dt * .3;
        st.yaw += ((P.nx - .5) * (H.touch ? 0 : 1) - st.yaw) * Math.min(1, dt * 1.5);
        cam();
        const swing = st.sw.map(v => Math.sin(v) * 2.4), Cc = [swing[0], 5.75 + (Math.cos(st.sw[0]) - 1 + Math.cos(st.sw[1]) - 1) * 1.2, CZ + swing[1]];
        for (let i = 0; i < 24; i++) { const f = st.foot[i]; fp[i * 3] = f ? f[0] : 0; fp[i * 3 + 1] = f ? f[1] : 0; fp[i * 3 + 2] = f ? st.t - f[2] : 99 }
        const mz = st.op ? st.op.i * 4 + 2 : 0, mo = st.op?.k === 2 ? [W - 1.5, mz + 1.5 / W * (mz - RO[2]), st.t * 2.2] : null;   // in the mirror you touched, the two of you are already dancing (close to the glass, stood where it can see them)
        if (g) { gl.uniform3fv(fpLoc, fp); soft({ RO, TA, C: Cc, PA: mo ? [mo[0] + Math.cos(mo[2]) * .55, mo[1] + Math.sin(mo[2]) * .55] : st.A, PB: mo ? [mo[0] - Math.cos(mo[2]) * .55, mo[1] - Math.sin(mo[2]) * .55] : st.B, GS: mo ? 1.45 : 1, FOC: foc(), GR: st.op?.k === 2 ? Math.max(st.gr, .9) : st.gr, FILL: st.fill, HOV: st.hov, HI: st.hi, FL: st.flT == null ? (st.op && st.hov === st.op.k && st.hi === st.op.i ? .25 + .05 * Math.sin(st.t * 3) : 0) : Math.min(1, st.flT), WIND: st.wind, MOON: 1 + late * .35, CAND: 1 - late * .3 }) }
        if (s) s.grace(st.gr + (st.op?.k === 1 ? 2 : 0));
      });
    },
    sound(ac, bus) {
      const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
      const box = H.gain(.9, bus), strings = H.gain(1, H.filter('lowpass', 1500, .6, bus)), low = H.gain(1, bus);
      H.noise(H.filter('lowpass', 180, .7, H.gain(.02, bus)));
      const air = H.gain(.004, bus); H.noise(H.filter('bandpass', 700, .5, air));   // the drapes breathing
      H.clip('ballroom_room', .3, true);
      const env = (o, w, peak, a, d, dest, stop) => { const gg = ac.createGain(); gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(peak, w + a); gg.gain.setTargetAtTime(0, w + a, d); o.connect(gg).connect(dest); o.start(w); o.stop(w + stop) };
      const mb = (m, w, v = .05) => { [[1, v, 2.4], [2.005, v * .22, .7], [5.02, v * .06, .18]].forEach(([k, vv, d]) => { const o = ac.createOscillator(); o.frequency.value = mtof(m) * k * (1 + (Math.random() - .5) * .002); env(o, w, vv, .004, d / 3, box, d + .3) }) };
      const s0 = {
        play(bar, b, bl, mel) {
          const w = ac.currentTime + .03 + Math.random() * .025, [root, ch] = PROG[bar];
          if (b === 0) {
            { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(root); env(o, w, .11, .01, .25, low, 1.2) }
            ch.forEach(m => [-6, 6].forEach(dc => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dc + (Math.random() - .5) * 10; const gg = ac.createGain(); gg.gain.setValueAtTime(0, w); gg.gain.linearRampToValueAtTime(.011, w + bl * 1.1); gg.gain.setTargetAtTime(0, w + bl * 2.6, .35); o.connect(gg).connect(strings); o.start(w); o.stop(w + bl * 3 + 2) }));
          } else ch.forEach(m => { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); env(o, w, .016, .01, .09, low, .6) });
          mel.forEach(([at, len, m]) => { if (at === b) mb(m, w + (Math.random() - .3) * .05, .045 + (b === 0 ? .015 : 0)) });
        },
        hold(bar) { mb(PROG[bar][1][2] + 12, ac.currentTime + .05, .03) },
        resume() { mb(76, ac.currentTime + .02, .025); mb(81, ac.currentTime + .2, .03) },
        step() { H.thud(260 + Math.random() * 80, .09, .05) },
        rustle(v) { const t = ac.currentTime, n = ac.createBufferSource(), f = H.filter('bandpass', 2200 + Math.random() * 1500, .6), gg = ac.createGain(); n.buffer = H.noiseBuf; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.05 * v, t + .14); gg.gain.exponentialRampToValueAtTime(.0001, t + .6); n.connect(f).connect(gg).connect(bus); n.start(t, Math.random()); n.stop(t + .7) },
        tink() { H.blip(2500 + Math.random() * 3000, .8, .006, 'sine', bus) },
        grace(gr) { air.gain.setTargetAtTime(.004 + gr * .006, ac.currentTime, .5) },
      };
      s = s0;
    }
  });
}
