// The last poems: a room behind a paper screen, a lamp, and the verses monks and poets left as they died.
// Originals are centuries old (public domain); the English is translated here. Nothing hurries you.
// Turn pages with arrows, the wheel, or by touching either half of the room. Sit long enough and one page is yours.
{
  let s = null, rain = 0;
  // [who, years, original, english, note, vertical?]
  const P = [
    ['the Buddha', 'as recorded in the Mahāparinibbāna Sutta', 'vayadhammā saṅkhārā\nappamādena sampādetha', 'All things that are made\nfall apart.\nKeep going. Pay attention.', 'His last words, to the monks gathered around him.', false],
    ['Mazu Daoyi', '709 – 788', '日面佛\n月面佛', 'Sun-faced Buddha.\nMoon-faced Buddha.', 'Asked on his sickbed how he was feeling. The sun-faced Buddha lives eighteen hundred years; the moon-faced Buddha, one day and one night.', true],
    ['Linji Yixuan', 'died 866', '沿流不止問如何\n真照無邊說似他\n離相離名人不稟\n吹毛用了急須磨', 'Going with the stream, never stopping — you ask what it is.\nA true light with no edges — I tell you it is like that.\nPast form, past name: no one will take it from you.\nOnce the blade is used, sharpen it at once.', '', true],
    ['Furong Daokai', '1043 – 1118', '吾年七十六\n世緣今已足\n生不愛天堂\n死不怕地獄\n撒手橫身三界外\n騰騰任運何拘束', 'I am seventy-six.\nMy business with the world is finished.\nLiving, I did not long for heaven.\nDying, I do not fear hell.\nI open my hands and lie down outside the three worlds —\ndrifting, going where it goes. What could hold me?', '', true],
    ['Hongzhi Zhengjue', '1091 – 1157', '夢幻空華\n六十七年\n白鳥煙沒\n秋水連天', 'Dreams, illusions, flowers in an empty sky —\nsixty-seven years.\nA white bird vanishes into the mist.\nThe autumn water runs on into the sky.', '', true],
    ['Dahui Zonggao', '1089 – 1163', '生也只恁麼\n死也只恁麼\n有偈與無偈\n是甚麼熱大', 'Living is just like this.\nDying is just like this.\nA verse, or no verse —\nwhat is all the fuss?', 'His students pressed him for a death verse. He wrote this, put down the brush, and died.', true],
    ['Saigyō', '1118 – 1190', '願はくは\n花の下にて\n春死なむ\nその如月の\n望月のころ', 'If I could wish it:\nto die in spring,\nbeneath the blossoms,\nin the second month,\nwhen the moon is full.', 'Written years before. He died on the sixteenth day of the second month, the morning after the full moon.', true],
    ['Dōgen', '1200 – 1253', '五十四年\n照第一天\n打箇𨁝跳\n觸破大千\n咦\n渾身無覓\n活陷黃泉', 'Fifty-four years\nlighting the highest heaven.\nOne great leap,\nand the thousand worlds shatter.\nAh!\nThe whole body, looking for nothing —\nalive, I fall into the Yellow Springs.', 'The Yellow Springs: the land of the dead.', true],
    ['Shūhō Myōchō (Daitō)', '1283 – 1338', '截斷佛祖\n吹毛常磨\n機輪轉處\n虛空咬牙', 'I have cut off buddhas and ancestors.\nThe blade is always kept sharp.\nWhere the wheel of the moment turns,\nthe empty sky grinds its teeth.', '', true],
    ['Bassui Tokushō', '1327 – 1387', '直下に看よ\n是れ什麼ぞ', 'Look straight at it.\nWhat is this?', 'Sitting up at the end, he said it twice to the monks around him, loudly. (attributed)', true],
    ['Ikkyū Sōjun', '1394 – 1481', '須彌南畔\n誰會我禪\n虛堂來也\n不直半錢', 'South of the world-mountain,\nwho understands my Zen?\nEven if old Xutang himself came,\nhe would not be worth half a coin.', 'Xutang was the teacher Ikkyū revered most.', true],
    ['Takuan Sōhō', '1573 – 1645', '夢', 'dream', 'Asked for a final verse, he wrote one character and set the brush down.', true],
    ['Matsuo Bashō', '1644 – 1694', '旅に病んで\n夢は枯野を\nかけ廻る', 'Sick on a journey —\nmy dreams go running\nover the withered fields.', 'His last poem. He said every poem he had written was his death poem.', true],
    ['Kaga no Chiyo', '1703 – 1775', '月も見て\n我はこの世を\nかしく哉', 'I have seen the moon, too.\nAnd so I close\nmy letter to this world.', '“Kashiku” is how a woman signed off a letter. She had taken vows as a nun.', true],
    ['Yosa Buson', '1716 – 1784', 'しら梅に\n明る夜ばかりと\nなりにけり', 'From now on, only\nnights that grow light\ninto white plum blossom.', 'Painter and poet. Dictated in the dark of early morning.', true],
    ['Shisui', 'died 1769', '◯', '', 'Asked for a death poem, he took up the brush, drew a circle, and died. (attributed)', false],
    ['Ryōkan', '1758 – 1831', '裏を見せ\n表を見せて\n散る紅葉', 'Showing its back,\nthen showing its front —\na maple leaf falls.', 'Spoken near the end, to the young nun Teishin, who sat with him. (attributed)', true],
    ['Ryōkan', '1758 – 1831', '形見とて\n何か残さん\n春は花\n夏ほととぎす\n秋はもみぢ葉', 'What should I leave you\nto remember me by?\nBlossoms in spring.\nThe cuckoo in summer.\nRed leaves in autumn.', '(attributed)', true],
    ['Sengai Gibon', '1750 – 1837', '死にとうない', 'I don’t want to die.', 'His students, expecting something profound, asked again. He said: “Really. I really don’t.” (attributed)', true],
    ['Kobayashi Issa', '1763 – 1828', 'ありがたや\n衾の雪も\n浄土より', 'Thank you —\neven the snow on my quilt\ncomes from the Pure Land.', 'Found, it is said, under his pillow. (attributed)', true],
    ['Ōtagaki Rengetsu', '1791 – 1875', '願はくは\nのちの蓮の\n花の上に\nくもらぬ月を\n見るよしもがな', 'If I could wish it:\nupon the lotus\nof the life to come,\nto see the moon\nwith no cloud on it.', 'A nun, a potter, a poet. She signed her name Lotus Moon.', true],
  ];

  const FRAG = `
uniform float HR,RAIN,SNOW,LAMP,TURN;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
// light behind the paper, by the real hour
vec3 sky(float h){
  vec3 night=vec3(.10,.13,.22),dawn=vec3(1.,.72,.55),day=vec3(1.,.97,.9),dusk=vec3(1.,.55,.3);
  vec3 c=mix(night,dawn,smoothstep(4.5,6.5,h));c=mix(c,day,smoothstep(6.5,9.,h));c=mix(c,dusk,smoothstep(16.,18.5,h));c=mix(c,night,smoothstep(18.5,20.5,h));
  return c*(h<4.5||h>20.5?.45:1.);
}
// the garden outside, seen only as shadow: a pine bough and bamboo, swaying
float shade(vec2 p,float blur){
  float sw=(fbm(vec2(T*.15,1.))-.5)*.05+sin(T*.6)*.006;
  float d=1e3;
  vec2 q=p*vec2(1.,1.15)+vec2(.15,.42);q.x+=sw*(q.y-.1);
  d=min(d,seg(q,vec2(-.95,.95),vec2(-.35,.62))-.018);
  d=min(d,seg(q,vec2(-.35,.62),vec2(.12,.66))-.011);
  d=min(d,seg(q,vec2(-.55,.73),vec2(-.6,.46))-.008);
  d=min(d,seg(q,vec2(-.1,.64),vec2(.02,.5))-.006);
  // needle clusters
  for(int i=0;i<9;i++){float fi=float(i);vec2 c=vec2(-.78+fi*.11,.74-.07*sin(fi*1.7)+.03*h2(vec2(fi,2.)));
    float r=.055+.03*h2(vec2(fi,4.));float l=length((q-c)*vec2(1.,1.6));float tuft=fbm(q*40.+fi*7.)*.035;d=min(d,l-r-tuft);}
  // bamboo at the right, slender, two stalks with leaves
  for(int i=0;i<3;i++){float fi=float(i);float x=.55+fi*.13+sin(T*.4+fi)*.01*(p.y+.5);
    float st=abs(p.x-x-sin(p.y*2.+fi)*.02)-.008-.002*fi;st=max(st,-.0);
    float node=smoothstep(.006,.0,abs(fract(p.y*3.+fi*.3)-.5)-.48);st-=node*.004;d=min(d,st);
    for(int k=0;k<4;k++){float fk=float(k);vec2 o=vec2(x,.15+fk*.22+fi*.05);float a=(h2(vec2(fi,fk))-.5)*2.2+sin(T*.9+fk+fi)*.12;
      vec2 lp=p-o;lp=mat2(cos(a),-sin(a),sin(a),cos(a))*lp;float lx=lp.x-.07;float leaf=length(vec2(lx/.075,lp.y/(.016*(1.-lx*lx/.0056))))-1.;leaf=max(abs(lx)-.075,abs(lp.y)-.016*max(1.-lx*lx/.0056,0.));d=min(d,leaf);}}
  return smoothstep(-blur,blur,d);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec2 q=gl_FragCoord.xy/R;
  vec3 bk=sky(HR);float lamp=LAMP;
  vec3 col;
  float floorY=-.3;
  if(uv.y>floorY){
    // shoji: paper with kumiko lattice; branch shadows soften with distance from the paper
    float sh=mix(1.,shade(uv,.012+.035*fbm(uv*2.+3.)),.5);
    sh=mix(sh,1.,.35*smoothstep(.0,.5,uv.x-.3));
    float fib=fbm(uv*vec2(60.,140.))*.5+fbm(uv*vec2(300.,40.))*.5;
    vec3 paper=bk*(.86+.12*fib)*sh*(1.05-.25*length(uv*vec2(.6,1.)));
    paper*=1.-.05*smoothstep(.012,.0,abs(fract((uv.y-floorY)/.105)-.5)-.47);
    // rain runs down the outside of the paper as moving shadow; winter snow drifts across it
    if(RAIN>0.){float rx=uv.x*90.;float id=floor(rx);float ry=fract(uv.y*1.5+T*(1.6+h2(vec2(id,1.)))+h2(vec2(id,2.)));paper*=1.-RAIN*.12*smoothstep(.97,1.,ry)*step(.6,h2(vec2(id,3.)));paper*=1.-RAIN*.08;}
    if(SNOW>0.){for(int l=0;l<2;l++){float fl=float(l);vec2 g=uv*(9.+fl*7.);g.y+=T*(.25+fl*.15);g.x+=sin(T*.4+g.y*.5)*.4;vec2 id=floor(g);if(h2(id+fl)>.6){float d2=length(fract(g)-.5-.3*(vec2(h2(id+3.),h2(id+5.))-.5));paper*=1.-.07*SNOW*smoothstep(.2,.0,d2);}}}
    // inner warm lamp light falls on the inside of the paper from the lantern at right
    vec2 lp=vec2(.5*R.x/R.y-.22,-.2);float ld=length(uv-lp);
    paper+=vec3(1.,.62,.3)*max(lamp,.55)*.25*exp(-ld*1.8);
    // lattice: thin wooden bars, a tall grid, lit from the room side
    vec2 g=vec2(uv.x/.105,(uv.y-floorY)/.21);vec2 f=abs(fract(g)-.5);
    float bar=max(smoothstep(.465,.475,f.x),smoothstep(.48,.487,f.y));
    float koshi=step(uv.y,floorY+.12);
    vec3 wood=vec3(.16,.1,.06)*(.6+.4*fbm(uv*vec2(4.,80.)))+vec3(1.,.6,.3)*lamp*.08*exp(-ld*1.2);
    col=mix(paper,wood,bar);
    col=mix(col,vec3(.2,.13,.08)*(.6+.4*fbm(uv*vec2(2.,50.)))*(.5+.6*lamp)+bk*.05,koshi);
    // the heavy frame and posts
    float post=step(.47*R.x/R.y,abs(uv.x)+.0)+step(.45,uv.y)*0.;
    float px=abs(uv.x)-(.88*R.x/R.y-.04);
    col=mix(col,vec3(.12,.07,.04)*(.7+.3*fbm(uv*vec2(3.,60.)))+vec3(1.,.6,.3)*lamp*.06,smoothstep(0.,.004,px));
    col=mix(col,vec3(.1,.06,.035),smoothstep(.004,0.,abs(uv.y-floorY-.012)-.012));
    // top: dark nageshi beam
    col=mix(col,vec3(.08,.05,.03)*(.7+.3*fbm(uv*vec2(2.,40.))),smoothstep(.49,.5,uv.y));
  }else{
    // tatami in perspective, borders of dark cloth, the lamp's pool of light
    float z=.32/(floorY-uv.y+.02);vec2 w=vec2(uv.x*z,z);
    float weave=.5+.5*sin(w.x*260.)*.6+.2*fbm(w*vec2(40.,3.));
    vec3 tat=mix(vec3(.42,.38,.22),vec3(.55,.5,.3),weave)*(.55+.2*fbm(w*2.));
    float heri=smoothstep(.02,.012,abs(fract(w.x*.5+.5)-.5)-.0);tat=mix(tat,vec3(.06,.05,.05),heri*.9);
    float seam=smoothstep(.015,.0,abs(fract(w.y*.35)-.5)-.48);tat*=1.-seam*.4;
    vec2 lp=vec2(.5*R.x/R.y-.22,-.36);float ld=length((uv-lp)*vec2(1.,2.6));
    col=tat*(bk*(.22+.5*smoothstep(floorY-.2,floorY,uv.y))+vec3(1.,.6,.3)*lamp*1.1*exp(-ld*2.));
    col*=.6+.4*smoothstep(-.5,floorY,uv.y);
  }
  // the andon lantern, right, a paper box glowing
  vec2 an=uv-vec2(.5*R.x/R.y-.22,-.2);
  float box=max(abs(an.x)-.07,abs(an.y)-.14);
  float flick=1.+.06*sin(T*7.3+fbm(vec2(T*1.3))*6.)+.03*sin(T*17.);
  float ll=max(lamp,.55)*flick;
  if(box<0.){
    // paper glowing from a flame inside: hot center, cooler edges, the paper's own fibers, a thin frame
    float core=exp(-length(an*vec2(1.6,1.))*9.);
    vec3 glow=mix(vec3(.85,.5,.22),vec3(1.,.86,.6),core)*(.7+.9*core)*ll*1.25*(1.-.18*fbm(an*vec2(30.,90.)));
    float fr=max(smoothstep(.064,.068,abs(an.x)),smoothstep(.134,.138,abs(an.y)));
    fr=max(fr,smoothstep(.004,.002,abs(an.y)));fr=max(fr,smoothstep(.003,.0015,abs(an.x)-.0)*.0);
    col=mix(glow,vec3(.09,.055,.03),fr);
  }
  // cap and legs
  float cap=max(abs(an.x)-.078,abs(an.y-.146)-.008);col=mix(col,vec3(.07,.045,.025)+vec3(1.,.6,.3)*.05*ll,smoothstep(.002,0.,cap));
  float legs=max(min(abs(an.x-.062),abs(an.x+.062))-.005,abs(an.y+.165)-.03);col=mix(col,vec3(.06,.04,.02),smoothstep(.002,0.,legs));
  col+=vec3(1.,.62,.3)*ll*.16*exp(-max(box,0.)*11.)+vec3(1.,.5,.2)*ll*.05*exp(-max(box,0.)*3.);
  col=mix(col,col*.7,TURN);
  col*=1.-.55*pow(length(q-.5)*1.25,2.2);
  col+=(h2(gl_FragCoord.xy+fract(T*7.))-.5)*.025;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.92)),1.);
}`;

  H.place('jisei', {
    title: 'the last poems', color: '#d8c8a0', wet: .5, ownKeys: true,
    enter() {
      s = null;
      const m = H.mem, now = new Date(), hr = now.getHours() + now.getMinutes() / 60, mo = now.getMonth();
      rain = Math.random() < .3 ? 1 : 0;
      const st = { rain, snow: mo === 11 || mo < 2 ? 1 : 0, turn: 0, read: 0, gone: false };
      const lamp = () => hr < 6.5 || hr > 17.5 ? 1 : .35;
      const g = H.shader(FRAG, { scale: .75 });
      // the order changes with the day; where you stopped is kept
      const R = H.rng(H.hash('jisei' + now.toDateString())), order = P.map((_, i) => i).sort(() => R() - .5);
      let at = (m.jiseiAt ?? 0) % order.length;
      const sheet = H.el('div', 'position:absolute;inset:auto;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-.4deg);width:min(620px,88vw);min-height:min(440px,58vh);max-height:90vh;overflow:auto;box-sizing:border-box;padding:min(44px,6vw) min(52px,7vw);'
        + 'background:#efe6d2 radial-gradient(ellipse at 30% 20%,rgba(255,250,235,.6),transparent 60%);box-shadow:0 30px 70px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.3);color:#2a2118;display:flex;gap:min(40px,5vw);align-items:stretch;transition:opacity .9s ease,transform .9s ease;cursor:default;user-select:text;-webkit-user-select:text');
      // the fibers of the paper
      const fib = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".9 .04" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .18 0 0 0 .22 0"/></filter><rect width="300" height="300" filter="url(#f)"/></svg>') + '")';
      sheet.style.backgroundImage = fib + ',radial-gradient(ellipse at 30% 20%,rgba(255,250,235,.6),transparent 60%)';
      const orig = H.el('div', 'flex:0 1 auto;max-width:46%;align-self:center;font:400 26px/1.9 "Hiragino Mincho ProN","Yu Mincho","Songti SC","Noto Serif CJK JP","STSong",serif;color:#1d1610;letter-spacing:.12em;white-space:pre;max-height:56vh;overflow:hidden', sheet);
      const right = H.el('div', 'flex:1 1 54%;display:flex;flex-direction:column;justify-content:center;min-width:min(250px,52%)', sheet);
      const eng = H.el('div', 'font:italic 18px/1.7 "Iowan Old Style","Palatino","Book Antiqua",Georgia,serif;white-space:pre-wrap;color:#2a2118', right);
      const who = H.el('div', 'margin-top:26px;font:13px/1.5 "Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#6a5a44', right);
      const note = H.el('div', 'margin-top:12px;font:italic 13px/1.6 "Iowan Old Style",Palatino,Georgia,serif;color:#7a6a52;max-width:40ch', right);
      const seal = H.el('div', 'position:absolute;right:18px;bottom:16px;width:26px;height:26px;border:2px solid rgba(170,40,30,.75);color:rgba(170,40,30,.8);font:13px/22px "Hiragino Mincho ProN","Songti SC",serif;text-align:center;transform:rotate(3deg);border-radius:2px', sheet);
      seal.textContent = '終';
      const foot = H.el('div', 'position:absolute;inset:auto 0 3.5vh 0;text-align:center;font:italic 12px Georgia;color:rgba(235,220,190,.38);letter-spacing:.06em;pointer-events:auto');
      const lv = document.createElement('span'); lv.textContent = 'stand up'; lv.style.cssText = 'cursor:pointer;border-bottom:1px solid rgba(235,220,190,.2)'; 
      const count = document.createElement('span');
      const dot = document.createTextNode(' \u00b7 '); foot.append(H.motif.clock.text + ' \u00b7 ', count, dot, lv);   // the hour it has been in here since you first came
      lv.onclick = e => { e.stopPropagation(); leave() };
      const leave = () => { if (!st.gone) { st.gone = true; m.jiseiAt = at; H.save(); H.go(H.fresh(st.snow ? ['snow', 'garden', 'stillness', 'cathedral'] : ['garden', 'stillness', 'cathedral', 'sea'])) } };

      // after a long sitting, one page has no poet yet
      const yours = () => {
        const ph = H.phrase();
        return ['you', 'not yet', '', ph ? ph : '', ph ? 'Found among your letters. It will do.' : 'Not yet written.', false];
      };
      const show = (i, dir) => {
        const p = i === -1 ? yours() : P[order[i]];
        const [w, yrs, o, e, n, vert] = p;
        orig.style.writingMode = vert ? 'vertical-rl' : 'horizontal-tb';
        const narrow = innerWidth < 600; sheet.style.flexDirection = narrow ? 'column' : 'row'; sheet.style.gap = narrow ? '22px' : 'min(40px,5vw)';
        orig.style.maxWidth = narrow ? '100%' : '46%'; right.style.minWidth = narrow ? '0' : 'min(250px,52%)';
        orig.style.font = o === '◯' ? '200 140px/1 Georgia,serif' : o.length < 4 ? '400 64px/1.4 "Hiragino Mincho ProN","Yu Mincho","Songti SC",serif' : vert ? `400 ${o.split('\n').length > 5 ? 21 : 25}px/1.55 "Hiragino Mincho ProN","Yu Mincho","Songti SC","Noto Serif CJK JP","STSong",serif` : 'italic 19px/1.8 "Iowan Old Style",Palatino,Georgia,serif';
        orig.style.color = o === '◯' ? 'rgba(20,14,10,.82)' : '#1d1610';
        orig.style.display = o ? 'block' : 'none';
        if (o === '\u25ef') {   // an ensō: one breath of ink, swelling and thinning, dry at the tail, never quite closed
          const pts = [], N = 90;
          for (let k = 0; k <= N; k++) { const t = k / N, a = -2.1 + t * 5.95, r = 62 + 3 * Math.sin(t * 9) + t * 4, w = 9 * Math.sin(Math.PI * Math.pow(t, .55)) + 2.5; pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r, w * (t > .85 ? (1 - t) / .15 * .8 + .2 : 1)]) }
          const L = pts.map(([px, py, w], k) => { const n = pts[Math.min(k + 1, N)], q = pts[Math.max(k - 1, 0)], dx = n[0] - q[0], dy = n[1] - q[1], l = Math.hypot(dx, dy) || 1; return [px - dy / l * w, py + dx / l * w, px + dy / l * w, py - dx / l * w] });
          const path = 'M' + L.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L') + ' L' + L.reverse().map(v => v[2].toFixed(1) + ' ' + v[3].toFixed(1)).join(' L') + 'Z';
          orig.innerHTML = `<svg viewBox="0 0 200 200" width="190" height="190" style="display:block"><filter id="dry"><feTurbulence type="fractalNoise" baseFrequency=".9 .05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5"/><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="bleed"><feGaussianBlur stdDeviation=".7"/></filter><g filter="url(#bleed)"><path d="${path}" fill="rgba(22,16,12,.9)" filter="url(#dry)"/></g></svg>`;
        } else orig.textContent = o;
        eng.textContent = e; who.textContent = w + (yrs ? '  \u00b7  ' + yrs : ''); note.textContent = n;
        seal.style.display = i === -1 ? 'none' : 'block';
        sheet.style.cursor = i === -1 && H.phrase() ? 'pointer' : 'default';
        count.textContent = i === -1 ? '' : `${(i % order.length) + 1} of ${order.length}`;
        dot.textContent = i === -1 ? '' : ' \u00b7 ';
      };
      let cur = at, special = false;
      const turn = dir => {
        if (st.turn > 0) return;
        st.turn = 1; sheet.style.opacity = 0; sheet.style.transform = `translate(calc(-50% + ${dir * -24}px),-50%) rotate(${dir * .8}deg)`;
        if (s) { H.thud(1800 + Math.random() * 600, .05, .05); H.thud(900, .12, .03) }
        H.after(650, () => {
          st.read++;
          special = st.read === 14 && Math.random() < .7;   // you have been sitting a long time
          if (!special) { cur = (cur + dir + order.length) % order.length; at = cur; m.jiseiAt = at; H.save() }
          show(special ? -1 : cur, dir);
          sheet.style.transition = 'none'; sheet.style.transform = `translate(calc(-50% + ${dir * 24}px),-50%) rotate(${-dir * .6}deg)`;
          requestAnimationFrame(() => { sheet.style.transition = 'opacity .9s ease,transform .9s ease'; sheet.style.opacity = 1; sheet.style.transform = 'translate(-50%,-50%) rotate(-.4deg)'; st.turn = 0 });
        });
      };
      sheet.onclick = e => { if (special && H.phrase()) { e.stopPropagation(); m.jiseiAt = at; H.save(); H.go('letters') } };
      show(cur, 1); sheet.style.opacity = 0; H.after(400, () => sheet.style.opacity = 1);
      H.on(window, 'keydown', e => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); turn(1) }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); turn(-1) }
        else if (e.key === 'Escape') leave();
      });
      let wheel = 0; H.on(window, 'wheel', e => { wheel += e.deltaY; if (Math.abs(wheel) > 80) { turn(Math.sign(wheel)); wheel = 0 } }, { passive: true });
      H.on(stage, 'pointerdown', e => { if (sheet.contains(e.target) || foot.contains(e.target)) return; turn(e.clientX < innerWidth / 2 ? -1 : 1) });
      // on glass, a page turns the way pages do: a sideways swipe, even across the paper itself
      let tx = null; H.on(window, 'touchstart', e => { const t = e.touches[0]; tx = t ? [t.clientX, t.clientY] : null }, { passive: true });
      H.on(window, 'touchend', e => { const t = e.changedTouches[0]; if (!tx || !t) return; const dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1) }, { passive: true });
      // either half of the room leans the page a little toward it, as if a draft found its edge
      let lean = 0; H.track(() => { stage.style.cursor = '' });
      H.on(stage, 'pointermove', e => {
        const side = H.touch || sheet.contains(e.target) || foot.contains(e.target) ? 0 : e.clientX < innerWidth / 2 ? -1 : 1;
        if (side === lean) return; lean = side; stage.style.cursor = side ? 'pointer' : '';
        if (side && s) H.thud(2600, .05, .012);
        if (!st.turn) sheet.style.transform = `translate(calc(-50% + ${side * 7}px),-50%) rotate(${-.4 + side * .5}deg)`;
      });
      lv.onpointerenter = () => { lv.style.color = 'rgba(245,232,205,.85)'; lv.style.borderBottomColor = 'rgba(245,232,205,.5)' }; lv.onpointerleave = () => { lv.style.color = ''; lv.style.borderBottomColor = 'rgba(235,220,190,.2)' };
      lv.style.transition = 'color .5s,border-color .5s';

      // a bell, far off, now and then; a wind chime more rarely
      H.every(1000, () => {
        if (!s) return;
        if (Math.random() < 1 / 45) { [1, 2.76, 5.4, 8.93].forEach((k, j) => H.blip(98 * k, 9 - j * 2, .05 / (j + 1), 'sine', H.bus)) }
        if (Math.random() < 1 / 70) { const base = [1318.5, 1568, 1760, 2093, 2349]; for (let k = 0; k < 3 + (Math.random() * 3 | 0); k++) H.blip(H.pick(base), 3, .012, 'sine', H.bus, k * (.12 + Math.random() * .2)) }
      });
      H.loop(() => g?.draw({ HR: hr, RAIN: st.rain, SNOW: st.snow, LAMP: lamp(), TURN: st.turn * .5 }));
      H.track(() => { m.jiseiAt = at; H.save() });
    },
    sound(ac, bus) {
      H.clip('jisei_room', .5, true);
      H.noise(H.filter('lowpass', 220, .5, H.gain(.03, bus)));                       // the room
      if (rain) H.noise(H.filter('bandpass', 1800, .4, H.gain(.022, bus)));   // rain on the roof
      H.osc('sine', 55, H.gain(.006, bus));
      s = {};
    }
  });
}
