// The fever: a picture that feeds on itself. Touch it and it spreads. It burns brighter until it whites out.
{
  let s = null;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const STEP = `precision highp float;
uniform sampler2D S;uniform vec2 R,M;uniform float T,D,HEAT;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  vec2 uv=gl_FragCoord.xy/R,c=uv-.5;
  float a=.0035+.003*sin(T*.13);c*=mat2(cos(a),-sin(a),sin(a),cos(a));c*=.994-HEAT*.004;
  vec2 fl=vec2(sin(uv.y*11.+T*.7)+sin(uv.y*23.-T*1.3)*.5,cos(uv.x*9.-T*.5)+cos(uv.x*19.+T)*.5)*.0012*(1.+HEAT*2.);
  vec4 p=texture2D(S,c+.5+fl);
  vec4 n=texture2D(S,c+.5+fl+vec2(1.5,0.)/R)+texture2D(S,c+.5+fl-vec2(1.5,0.)/R)+texture2D(S,c+.5+fl+vec2(0.,1.5)/R)+texture2D(S,c+.5+fl-vec2(0.,1.5)/R);
  p.rgb=mix(p.rgb,n.rgb*.25,.35);
  p.rgb=p.rgb*(.988+HEAT*.012)+(p.gbr-p.rgb)*.012;
  float d=length((uv-M)*vec2(R.x/R.y,1.));
  vec3 ink=.5+.5*cos(6.283*(T*.07+vec3(0.,.33,.67)));
  p.rgb+=ink*smoothstep(.045+D*.04,0.,d)*(.12+D*.5);
  vec2 b=vec2(.5+.35*sin(T*.31),.5+.3*cos(T*.23));
  p.rgb+=(.5+.5*cos(6.283*(T*.05+vec3(.6,.1,.3))))*smoothstep(.03,0.,length((uv-b)*vec2(R.x/R.y,1.)))*.08;
  p.rgb+=step(.9996,h(uv+fract(T)))*.6*HEAT;
  gl_FragColor=vec4(clamp(p.rgb,0.,1.),1.);
}`;
  const SHOW = `precision highp float;
uniform sampler2D S;uniform vec2 R;uniform float T,HEAT,COOL;
void main(){
  vec2 uv=gl_FragCoord.xy/R,c=uv-.5;float ab=.004+HEAT*.01;
  vec3 col=vec3(texture2D(S,uv+c*ab).r,texture2D(S,uv).g,texture2D(S,uv-c*ab).b);
  col=pow(col,vec3(.85));
  col=mix(col,vec3(1.,.97,.92),smoothstep(.75,1.,HEAT));
  col=mix(col,vec3(dot(col,vec3(.3)))*vec3(.75,.85,1.)+COOL*.35,COOL);   // breaking: the color drains to cold
  col*=1.-.35*length(c);
  gl_FragColor=vec4(col,1.);
}`;
  H.place('fever', {
    title: 'fever', color: '#ff3d7f', wet: .5, out: 1800,
    enter() {
      s = null;
      const c = H.el('canvas'), gl = c.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
      if (!gl) { H.el('div', 'display:flex;align-items:center;justify-content:center;color:#633').textContent = 'too cold for a fever here'; return }
      const prog = fs => {
        const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
        const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p;
      };
      const step = prog(STEP), show = prog(SHOW);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      let W, Hh, bufs;
      const make = () => {
        const sc = Math.min(devicePixelRatio, 2) * (H.touch ? .4 : .55);
        W = c.width = innerWidth * sc | 0; Hh = c.height = innerHeight * sc | 0;
        bufs = [0, 1].map(() => {
          const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, Hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
          const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          return { t, f };
        });
      };
      make(); H.on(window, 'resize', make);
      H.track(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
      const U = (p, n) => gl.getUniformLocation(p, n), t0 = performance.now();
      let heat = 0, cool = 0, i = 0, gone = false;
      H.loop(dt => {
        const T = (performance.now() - t0) / 1000;
        heat = Math.min(1, heat + dt * (.022 + (P.down ? .045 : 0)));
        cool = P.speed < .5 && !P.down ? Math.min(1, cool + dt / 8) : Math.max(0, cool - dt * .6);   // lie still and it breaks
        if (heat >= 1 && !gone) { gone = true; H.lose('fever', 'a fever that burned through you', 'fever'); H.go(H.fresh(['well', 'under', 'machine', 'sea', 'stairwell', 'bloom', 'wheels', 'nowhere/' + H.word()])) }
        if (cool >= 1 && !gone) { gone = true; H.lose('fever', 'a fever that broke while you lay still', 'fever'); H.go(H.fresh(['snow', 'stillness', 'pool', 'orbit', 'rooms', 'index', 'aurora', 'fort'])) }
        const a = bufs[i], b = bufs[1 - i];
        gl.useProgram(step); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, W, Hh);
        gl.bindTexture(gl.TEXTURE_2D, a.t);
        gl.uniform2f(U(step, 'R'), W, Hh); gl.uniform2f(U(step, 'M'), P.nx, 1 - P.ny); gl.uniform1f(U(step, 'T'), T); gl.uniform1f(U(step, 'D'), P.down ? 1 : 0); gl.uniform1f(U(step, 'HEAT'), heat);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.useProgram(show); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh);
        gl.bindTexture(gl.TEXTURE_2D, b.t);
        gl.uniform2f(U(show, 'R'), W, Hh); gl.uniform1f(U(show, 'T'), T); gl.uniform1f(U(show, 'HEAT'), heat); gl.uniform1f(U(show, 'COOL'), cool);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        i = 1 - i;
        if (s) {
          const t = H.ac.currentTime;
          s.car.frequency.setTargetAtTime(110 + P.nx * 330 + heat * 200, t, .1);
          s.mod.frequency.setTargetAtTime((110 + P.nx * 330) * (1.5 + P.ny * 2.5), t, .2);
          s.idx.gain.setTargetAtTime(80 + heat * 900 + (P.down ? 400 : 0), t, .2);
          s.out.gain.setTargetAtTime(.04 + heat * .05, t, .3);
        }
      });
    },
    sound(ac, bus) {
      const out = H.gain(.04, H.filter('lowpass', 3000, 1, bus));
      const car = H.osc('sine', 220, out), mod = H.osc('sine', 330, H.gain(1, null)), idx = H.gain(100, car.frequency);
      mod.disconnect(); mod.connect(idx);
      const nf = H.filter('bandpass', 3000, 6, H.gain(.006, bus)); H.noise(nf); H.lfo(.13, 900, nf.frequency);
      // your pulse in your ears, a little too fast, never quite even
      H.sometimes(540, 700, () => { H.blip(58, .22, .03); H.blip(50, .25, .02, 'sine', H.bus, .2) });
      // the ringing
      const tg = H.gain(0, bus); H.osc('sine', 6270, tg);
      H.sometimes(9000, 26000, () => { const t = ac.currentTime; tg.gain.setTargetAtTime(.004, t, 1.5); tg.gain.setTargetAtTime(0, t + 5, 2) });
      // down the hall someone is stirring something into a glass for you
      const hall = H.filter('lowpass', 2400, .7, bus);
      H.sometimes(14000, 40000, () => { const f = 2100 + Math.random() * 500; for (let i = 0, n = 5 + Math.random() * 5; i < n; i++) H.blip(f * (1 + i % 2 * .03), .25, .006, 'sine', hall, i * (.19 + Math.random() * .03)) });
      s = { car, mod, idx, out };
    }
  });
}
