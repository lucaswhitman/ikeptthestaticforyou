// The letters: a desk at night under one lamp, a sheet of paper, a pen put down. Write to someone.
// Lift the dog-eared corner, or take the sheet by an edge and pull: it folds in thirds and is taken off into the dark.
// Where you end up depends on what you wrote. The drawer keeps every letter you never really sent.
// The sheet remembers the one before it: when the lamp falters, the last letter shows, pressed into the paper.
{
  let s = null;
  const ROUTE = [[/\b(mom|mum|mother|mama|ma|mommy)\b/i, 'kitchen'], [/\b(dad|father|papa)\b/i, 'drive'], [/\b(star|stars|space|far|sky)\b/i, 'orbit'], [/\b(sorry|forgive)\b/i, 'snow'], [/\b(miss|missing|gone|lost)\b/i, 'lost'], [/\b(home|house)\b/i, 'attic'], [/\b(god|why|pray)\b/i, 'cathedral'], [/\b(busy|next week|rain ?check|cancel+ed|waited)\b/i, 'raincheck'], [/\b(love)\b/i, 'garden']];
  const HAND = "'Bradley Hand','Segoe Script','Snell Roundhand','Apple Chancery',cursive";
  const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const ease = x => x * x * (3 - 2 * x), c01 = x => H.clamp(x, 0, 1);
  const CSS = `.lt-t::selection{background:rgba(70,90,160,.26);color:transparent}.lt-t::-webkit-scrollbar,.lt-tray::-webkit-scrollbar{display:none}
@keyframes lt-dry{0%{color:#4458b4;text-shadow:0 0 2.5px rgba(68,88,180,.8),0 0 .6px #4458b4}100%{color:#1e2440;text-shadow:0 0 0 rgba(30,36,64,0)}}
@keyframes lt-pool{0%{transform:scale(.45);opacity:.55}100%{transform:scale(1.45);opacity:.95}}
@keyframes lt-in{from{opacity:0;transform:translateY(14px) rotate(var(--r))}}
.lt-w{animation:lt-dry 2.6s ease-out both}
.lt-nib{position:relative}.lt-nib::after{content:'';position:absolute;left:-2.5px;top:.78em;width:5px;height:5px;border-radius:50%;background:#28327a;box-shadow:0 0 2px rgba(40,50,122,.7);animation:lt-pool 6s cubic-bezier(.1,.6,.3,1) both}`;
  let tile = null;
  const grain = () => {   // paper tooth, wood pores: one square of noise, made once
    if (tile) return tile; tile = document.createElement('canvas'); tile.width = tile.height = 192;
    const g = tile.getContext('2d'), im = g.createImageData(192, 192);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 90 + Math.random() * 130; im.data[i + 3] = 255 }
    g.putImageData(im, 0, 0); return tile;
  };
  const tooth = (g, w, h, a, op = 'soft-light') => { g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, w, h); g.restore() };
  let turl = null; const tileURL = () => turl || (turl = `url(${grain().toDataURL()})`);
  const EDGE = 44;   // the near edge of the desk, and below it the dark where the drawer comes out

  // the desk: walnut under one lamp, the light falling off into nothing. a ring where a cup stood. a pen, put down.
  function drawDesk(c, vw, vh, R) {
    const d = Math.min(devicePixelRatio, 2); c.width = vw * d; c.height = vh * d;
    const g = c.getContext('2d'), r = H.rng(7), top = vh - EDGE; g.scale(d, d);
    g.fillStyle = '#472b18'; g.fillRect(0, 0, vw, vh);
    for (let y = -6; y < top + 6; y += 1.15) {   // grain: long lines that keep to each other
      const fig = Math.sin(y * .043 + Math.sin(y * .0113) * 4.2) * .5 + .5, ph = r() * 6.28;
      g.strokeStyle = `hsla(${20 + r() * 8},${42 + fig * 14}%,${14 + fig * 12 + r() * 7}%,.6)`; g.lineWidth = .8 + r() * 1.2;
      g.beginPath();
      for (let x = -30; x <= vw + 30; x += 26) { const yy = y + Math.sin(x * .0031 + y * .0045) * 7 + Math.sin(x * .0127 + y * .02) * 1.6 + Math.sin(x * .03 + ph) * .5; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy) }
      g.stroke();
    }
    [.16, .73].forEach(f => { const y = top * f; g.fillStyle = 'rgba(8,4,2,.55)'; g.fillRect(0, y, vw, 1.4); g.fillStyle = 'rgba(255,210,160,.05)'; g.fillRect(0, y + 1.4, vw, 1) });   // where the boards meet
    tooth(g, vw, vh, .35);
    // the ring a cup left, long ago
    const cr = R.w * .15, cx = R.x + R.w - cr * .25, cy = R.y - cr * .3;
    g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'round'; g.shadowColor = 'rgba(40,18,6,.5)'; g.shadowBlur = 5 * d;
    g.fillStyle = 'rgba(60,30,12,.13)'; g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill();
    for (let k = 0; k < 120; k++) { const a = k / 120 * 6.283, n = .5 + .5 * Math.sin(a * 2 + 1) * Math.sin(a * 5.3) + (r() - .5) * .3; if (a > 3.6 && a < 4.5) continue;
      g.strokeStyle = `rgba(30,14,5,${H.clamp(.06 + n * .3, .02, .42)})`; g.lineWidth = 2.5 + n * 3.5; g.beginPath(); g.arc(cx + Math.sin(a * 3) * .6, cy, cr + Math.sin(a * 7) * .5, a, a + .075); g.stroke() }
    g.restore();
    
    // the lamp: out of sight, up and to the left. everything is lit from there
    const lx = R.x + R.w * .18, ly = R.y - 30, rad = Math.hypot(Math.max(lx, vw - lx), Math.max(ly, vh - ly));
    let lg = g.createRadialGradient(lx, ly, 0, lx, ly, rad);
    lg.addColorStop(0, '#fff3d6'); lg.addColorStop(.2, '#eec490'); lg.addColorStop(.45, '#9a6c44'); lg.addColorStop(.75, '#33200f'); lg.addColorStop(1, '#0b0604');
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lg; g.fillRect(0, 0, vw, vh); g.restore();
    lg = g.createRadialGradient(lx, ly, 0, lx, ly, rad * .55); lg.addColorStop(0, 'rgba(255,186,104,.16)'); lg.addColorStop(1, 'rgba(255,186,104,0)');
    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = lg; g.fillRect(0, 0, vw, vh); g.restore();
    // the pen, capped, where the hand left it
    const mg = vw - (R.x + R.w);
    if (mg > 96) {
      const L = Math.min(R.h * .5, 280), w = L * .082, px = R.x + R.w + Math.min(mg * .5, 120), py = R.y + R.h * .64;
      const rr = (x, y, ww, hh, q) => { g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + ww, y, x + ww, y + hh, q); g.arcTo(x + ww, y + hh, x, y + hh, q); g.arcTo(x, y + hh, x, y, q); g.arcTo(x, y, x + ww, y, q); g.closePath() };
      const lac = (hw, hi) => { const q = g.createLinearGradient(0, -hw, 0, hw); q.addColorStop(0, '#040303'); q.addColorStop(.2, '#221c18'); q.addColorStop(.3, hi); q.addColorStop(.42, '#1b1512'); q.addColorStop(.8, '#0a0706'); q.addColorStop(1, '#000'); return q };
      g.save(); g.translate(px, py); g.rotate(-Math.PI / 2 + .13);
      g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 16 * d; g.shadowOffsetX = 9 * d; g.shadowOffsetY = 12 * d; g.fillStyle = '#000'; rr(-L / 2, -w / 2, L, w, w / 2); g.fill(); g.restore();
      g.fillStyle = lac(w * .46, '#6e6250'); rr(-L / 2, -w * .46, L * .62, w * .92, w * .44); g.fill();                       // barrel
      g.fillStyle = lac(w / 2, '#8a7a62'); rr(L * .06, -w / 2, L * .44, w, w * .46); g.fill();                                 // cap
      const au = g.createLinearGradient(0, -w / 2, 0, w / 2); au.addColorStop(0, '#3a2a0e'); au.addColorStop(.3, '#f0d590'); au.addColorStop(.5, '#a8843c'); au.addColorStop(1, '#2a1c08');
      g.fillStyle = au; g.fillRect(L * .075, -w / 2, L * .022, w);                                                             // the band
      g.fillStyle = '#c9a858'; rr(L * .2, -w * .2, L * .26, w * .15, w * .07); g.fill(); g.beginPath(); g.arc(L * .21, -w * .125, w * .13, 0, 7); g.fill();   // the clip
      g.fillStyle = 'rgba(255,240,200,.35)'; rr(L * .22, -w * .19, L * .22, w * .04, w * .02); g.fill();
      g.restore();
    }
    // the near edge of the desk; past it, nothing
    g.fillStyle = '#000'; g.fillRect(0, top, vw, EDGE);
    const eg = g.createLinearGradient(0, top, 0, top + 12); eg.addColorStop(0, 'rgba(70,42,24,.9)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = eg; g.fillRect(0, top, vw, 12);
    const hl = g.createLinearGradient(0, 0, vw, 0), f = H.clamp(lx / vw, .05, .95); hl.addColorStop(0, 'rgba(255,200,140,0)'); hl.addColorStop(f, 'rgba(255,200,140,.28)'); hl.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = hl; g.fillRect(0, top - 1, vw, 1.5);
  }

  // the sheet: laid paper, a little foxed, a red margin, a key in the watermark
  function drawPaper(c, W, Hh, mx) {
    const d = Math.min(devicePixelRatio, 2); c.width = W * d; c.height = Hh * d;
    const g = c.getContext('2d'), r = H.rng(11), j = () => r() * 1.5; g.scale(d, d);
    g.beginPath(); g.moveTo(j(), j());
    for (let x = 20; x < W; x += 20) g.lineTo(x, j()); g.lineTo(W - j(), j());
    for (let y = 20; y < Hh; y += 20) g.lineTo(W - j(), y); g.lineTo(W - j(), Hh - j());
    for (let x = W - 20; x > 0; x -= 20) g.lineTo(x, Hh - j()); g.lineTo(j(), Hh - j());
    for (let y = Hh - 20; y > 0; y -= 20) g.lineTo(j(), y);
    g.closePath(); g.save(); g.clip();
    const pg = g.createLinearGradient(0, 0, W, Hh); pg.addColorStop(0, '#f8ecd2'); pg.addColorStop(.5, '#efdfbe'); pg.addColorStop(1, '#e0cca4');
    g.fillStyle = pg; g.fillRect(0, 0, W, Hh);
    tooth(g, W, Hh, .5); tooth(g, W, Hh, .08, 'multiply');
    for (let x = 14; x < W; x += 27) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 0, 1.2, Hh); g.fillStyle = 'rgba(120,90,50,.03)'; g.fillRect(x + 1.2, 0, 1, Hh) }   // chain lines
    g.lineWidth = .6;
    for (let k = 0; k < W * Hh / 420; k++) { const x = r() * W, y = r() * Hh, a = r() * 6.28, l = 3 + r() * 9; g.strokeStyle = r() < .55 ? 'rgba(255,255,255,.16)' : 'rgba(110,84,50,.09)';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 4, y + Math.sin(a) * l * .5 + (r() - .5) * 4, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
    for (let k = 0; k < 7; k++) { const x = r() * W, y = r() * Hh, q = 5 + r() * 16, f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, 'rgba(150,100,50,.09)'); f.addColorStop(1, 'rgba(150,100,50,0)'); g.fillStyle = f; g.fillRect(x - q, y - q, q * 2, q * 2) }   // foxing
    // the watermark
    g.save(); g.translate(W * .52, Hh * .6); g.rotate(-.5); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.arc(-38, 0, 17, 0, 7); g.moveTo(-21, 0); g.lineTo(52, 0); g.moveTo(34, 0); g.lineTo(34, 14); g.moveTo(46, 0); g.lineTo(46, 11); g.stroke(); g.restore();
    g.fillStyle = 'rgba(198,80,70,.42)'; g.fillRect(mx, 0, 1, Hh); g.fillStyle = 'rgba(198,80,70,.16)'; g.fillRect(mx + 3, 0, 1, Hh);   // the margin
    g.restore();
    g.strokeStyle = 'rgba(120,88,44,.22)'; g.lineWidth = 1.2; g.stroke();
  }

  H.place('letters', {
    title: 'unsent', color: '#e8dcc0', wet: .4, ownKeys: true,
    enter() {
      s = null;
      const m = H.mem; m.letters = m.letters || [];
      const last = m.letters[m.letters.length - 1];
      const root = H.el('div', 'background:#0a0604;overflow:hidden');
      H.el('style', '', root).textContent = CSS;
      const desk = H.el('canvas', 'position:absolute;inset:0', root);
      const TR = 'transform 1.2s cubic-bezier(.6,0,.4,1),top .3s,height .3s';
      const wrap = H.el('div', `position:absolute;transform:rotate(-1deg);transition:${TR}`, root);
      const shadow = H.el('div', 'position:absolute;inset:0;background:rgba(0,0,0,.45);box-shadow:1px 2px 3px rgba(0,0,0,.6),10px 18px 34px rgba(0,0,0,.6),22px 40px 80px rgba(0,0,0,.45);transition:opacity .4s', wrap);
      const face = H.el('div', 'position:absolute;inset:0', wrap);
      const pc = H.el('canvas', 'position:absolute;inset:0', face);
      // what was written on the sheet above this one. you only see it when the light goes wrong
      const press = H.el('div', `position:absolute;inset:0;overflow:hidden;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:break-word;color:transparent;text-shadow:-.7px -.7px .6px rgba(60,38,10,.3),.8px .8px .4px rgba(255,255,248,.95);opacity:.05;transform:translate(7px,13px) rotate(.8deg);pointer-events:none`, face);
      press.textContent = (last ? last.t : 'dear \u2014\n\nI did write. I wrote every week.\nI never had the address.').slice(0, 700);
      const mirror = H.el('div', 'position:absolute;inset:0 2px;overflow:hidden;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:break-word;color:#1e2440;pointer-events:none;background-attachment:local;-webkit-mask-image:linear-gradient(transparent 6px,#000 30px,#000 calc(100% - 26px),transparent calc(100% - 6px));mask-image:linear-gradient(transparent 6px,#000 30px,#000 calc(100% - 26px),transparent calc(100% - 6px))', face);
      mirror.className = 'lt-m';
      H.el('div', 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 130% 110% at 20% -4%,rgba(255,226,170,.14),rgba(70,40,10,0) 36%,rgba(52,28,6,.4) 100%)', face);
      const bend = H.el('div', 'position:absolute;inset:0;pointer-events:none;opacity:0', face);
      const crease = H.el('div', 'position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(transparent calc(31% - 2px),rgba(60,36,10,.28) 31%,rgba(255,252,240,.5) calc(31% + 1px),transparent calc(31% + 4px),transparent calc(65.5% - 2px),rgba(60,36,10,.28) 65.5%,rgba(255,252,240,.5) calc(65.5% + 1px),transparent calc(65.5% + 4px))', face);
      const paper = H.el('textarea', `position:absolute;inset:0;display:block;width:100%;height:100%;margin:0;background:transparent;color:transparent;caret-color:transparent;border:0;border-radius:0;outline:0;resize:none;box-sizing:border-box;overflow:auto;scrollbar-width:none;overscroll-behavior:contain;-webkit-appearance:none;appearance:none;user-select:text;-webkit-user-select:text;touch-action:auto`, wrap);
      paper.className = 'lt-t'; paper.spellcheck = false; paper.setAttribute('aria-label', 'dear \u2014');
      // a finger needs the edges to itself, or the page scrolls instead of bending: a frame of paper that will not pan
      if (H.touch) { const fr = H.el('div', 'position:absolute;inset:0;touch-action:none;clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,34px 34px,34px calc(100% - 34px),calc(100% - 34px) calc(100% - 34px),calc(100% - 34px) 34px,34px 34px)', wrap); fr.onpointerdown = () => { if (!paper.value.trim()) paper.focus() } }
      // the dog-eared corner: a real fold, the back of the sheet turned up. it lifts when you come near. lift it and the letter folds itself
      const ear = H.el('div', 'position:absolute;right:0;bottom:0;width:0;height:0;pointer-events:none;filter:drop-shadow(-1.5px -2px 2.5px rgba(40,20,0,.4))', wrap);
      ear.title = 'fold it';   // never shown (it takes no pointer); kept as a name for the thing
      H.el('div', 'position:absolute;inset:0;clip-path:polygon(0 0,100% 0,0 100%);background:linear-gradient(135deg,#f1e8d2 0%,#f8f1df 26%,#e2d6ba 43%,#bfb08c 49.5%,#a89872 50%)', ear);
      const dim = H.el('div', 'position:absolute;inset:0;background:#070302;opacity:0;pointer-events:none;z-index:2', root);

      // ---- the hand: the field is real and invisible; what you see is the same words, written
      let born = [], prev = '', fold = null, folded = false, pull = null, earS = 0, near = 0, LH = 34;
      const NIB = '<span class="lt-nib"></span>';
      const nm = last && /^\s*dear\s+([a-z\u00c0-\u024f']{3,})/i.exec(last.t);   // you started to write to them again. you stopped
      const PLACE = '<span style="color:rgba(30,36,64,.36)">dear ' + (nm ? `<span style="color:rgba(30,36,64,.62);text-decoration:line-through;text-decoration-thickness:1.5px">${esc(nm[1].slice(0, Math.ceil(nm[1].length * .6)))}</span> ` : '') + '\u2014</span>';
      const render = () => {
        const v = paper.value, now = performance.now(), ci = document.activeElement === paper && !folded ? paper.selectionEnd : -1;
        if (!v) { mirror.innerHTML = (ci === 0 ? NIB : '') + PLACE; return }
        let h = '', i = 0;
        for (const tok of v.match(/\s+|\S+/g)) {
          const a = i; i += tok.length;
          let o = '', run = '', wet = null;
          const flush = () => { if (run) o += wet == null ? esc(run) : `<span class="lt-w" style="animation-delay:${-wet}s">${esc(run)}</span>`; run = '' };
          for (let k = 0; k < tok.length; k++) {
            if (a + k === ci) { flush(); o += NIB }
            const age = (now - (born[a + k] || 0)) / 1000, w = age < 2.6 ? Math.round(age * 4) / 4 : null;
            if (w !== wet) { flush(); wet = w } run += tok[k];
          }
          flush();
          h += /\s/.test(tok[0]) ? o : `<span style="position:relative;top:${((H.hash(tok) % 7) - 3) * .4}px">${o}</span>`;   // the line wanders a little, the same way for the same word
        }
        mirror.innerHTML = h + (ci === v.length ? NIB : '') + '\u200b'; mirror.scrollTop = paper.scrollTop;
      };
      let rq = 0; const later = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; render() }) };
      H.track(() => cancelAnimationFrame(rq));
      paper.oninput = () => {
        const v = paper.value, o = prev, now = performance.now(); let p = 0, q = 0;
        while (p < v.length && p < o.length && v[p] === o[p]) p++;
        while (q < v.length - p && q < o.length - p && v[v.length - 1 - q] === o[o.length - 1 - q]) q++;
        born = born.slice(0, p).concat(Array(v.length - p - q).fill(now), born.slice(o.length - q)); prev = v;
        render();
        if (s && Math.random() < .5) H.thud(2400 + Math.random() * 800, .03, .08);
      };
      paper.onscroll = () => { mirror.scrollTop = paper.scrollTop };
      paper.onfocus = paper.onblur = later;
      H.on(document, 'selectionchange', () => { if (document.activeElement === paper) later() });

      // ---- where things lie. the sheet keeps clear of the keyboard
      let W = 0, Hh = 0, drawn = '', pt;
      const layout = () => {
        if (folded) return;
        const vv = window.visualViewport, vw = innerWidth, vh = vv ? vv.height : innerHeight, kb = innerHeight - vh > 100, small = vw < 480;
        W = Math.round(Math.min(520, vw * .86)); Hh = Math.round(kb ? Math.max(170, vh - 22) : Math.min(600, (vh - EDGE) * .84));
        LH = small ? 30 : 34;
        const pad = small ? [50, 20, 30, 46] : [58, 40, 38, 70], font = `${small ? 19 : 21}px/${LH}px ${HAND}`;
        wrap.style.left = (vw - W) / 2 + 'px'; wrap.style.top = (kb ? (vv.offsetTop || 0) + 11 : (vh - EDGE - Hh) / 2) + 'px'; wrap.style.width = W + 'px'; wrap.style.height = Hh + 'px';
        paper.style.font = mirror.style.font = press.style.font = font; paper.style.letterSpacing = mirror.style.letterSpacing = '0';
        paper.style.padding = press.style.padding = pad.map(x => x + 'px').join(' '); mirror.style.padding = `${pad[0]}px ${pad[1] - 2}px ${pad[2]}px ${pad[3] - 2}px`;
        mirror.style.backgroundImage = `repeating-linear-gradient(transparent 0 ${LH - 1}px,rgba(64,100,168,.24) ${LH - 1}px ${LH}px)`; mirror.style.backgroundPosition = `0 ${pad[0] - Math.round(LH * .2)}px`;
        const key = W + 'x' + Hh;
        if (key !== drawn) { clearTimeout(pt); if (drawn) pt = setTimeout(() => drawPaper(pc, W, Hh, pad[3] - 14), 160); else drawPaper(pc, W, Hh, pad[3] - 14); drawn = key }
        render();
      };
      const setDesk = () => { const vw = innerWidth, vh = innerHeight, w = Math.min(520, vw * .86), h = Math.min(600, (vh - EDGE) * .84); drawDesk(desk, vw, vh, { x: (vw - w) / 2, y: (vh - EDGE - h) / 2, w, h }) };
      let dt0; H.track(() => { clearTimeout(pt); clearTimeout(dt0) });
      layout(); setDesk();
      H.on(window, 'resize', () => { layout(); clearTimeout(dt0); dt0 = setTimeout(setDesk, 140) });
      if (window.visualViewport) { H.on(visualViewport, 'resize', layout); H.on(visualViewport, 'scroll', layout) }
      H.after(500, () => paper.focus());

      // ---- the drawer, a little open below the edge of the desk. it comes out further if you reach for it
      const tray = H.el('div', 'position:absolute;inset:0;display:none;z-index:3;background:rgba(4,2,1,.86);overflow:auto;touch-action:pan-y;scrollbar-width:none;cursor:default', root);
      tray.className = 'lt-tray';
      if (m.letters.length) {
        const sw = Math.min(250, innerWidth * .56), slot = H.el('div', `position:absolute;right:${Math.max(18, innerWidth * .07)}px;bottom:0;width:${sw}px;height:${EDGE}px;overflow:hidden;cursor:pointer;touch-action:manipulation`, root);
        const dc = H.el('canvas', `position:absolute;left:0;top:${26 - 78}px;width:${sw}px;height:78px;transition:top .5s cubic-bezier(.3,0,.2,1)`, slot);
        const d = Math.min(devicePixelRatio, 2), g = dc.getContext('2d'), r = H.rng(H.hash('drawer' + m.letters.length)); dc.width = sw * d; dc.height = 78 * d; g.scale(d, d);
        g.fillStyle = '#1c1009'; g.fillRect(0, 0, sw, 78); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 5, 78); g.fillRect(sw - 5, 0, 5, 78);
        for (let k = 0, n = Math.min(m.letters.length + 1, 7); k < n; k++) {   // what is kept: folded thirds, lying any way
          g.save(); g.translate(14 + (sw - 90) * (k / (n - 1)) + r() * 10, 26 + r() * 22); g.rotate((r() - .5) * .7);
          g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 6 * d; g.shadowOffsetY = 2 * d; const lw = 70, lh = 31;
          const q = g.createLinearGradient(0, 0, lw, lh); q.addColorStop(0, '#b39a6c'); q.addColorStop(1, '#84704a'); g.fillStyle = q; g.fillRect(0, 0, lw, lh); g.shadowColor = 'transparent';
          g.fillStyle = 'rgba(40,24,8,.3)'; g.fillRect(0, lh * .78, lw, 1); g.fillStyle = 'rgba(40,44,70,.35)'; for (let l = 0; l < 2; l++) g.fillRect(9, 9 + l * 7, 26 + r() * 30, 1.1);
          g.restore();
        }
        const sh = g.createLinearGradient(0, 0, 0, 78); sh.addColorStop(0, 'rgba(0,0,0,.95)'); sh.addColorStop(.6, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = sh; g.fillRect(0, 0, sw, 70);
        const fb = g.createLinearGradient(0, 70, 0, 78); fb.addColorStop(0, '#6a4428'); fb.addColorStop(.3, '#3a2314'); fb.addColorStop(1, '#120a06'); g.fillStyle = fb; g.fillRect(0, 70, sw, 8);
        g.fillStyle = '#b8964e'; g.beginPath(); g.ellipse(sw / 2, 75.5, 9, 2.6, 0, 0, 7); g.fill();   // the pull, seen from above
        slot.onpointerenter = () => { dc.style.top = (EDGE - 4 - 78) + 'px'; if (s) H.thud(240, .12, .03) }; slot.onpointerleave = () => { dc.style.top = (26 - 78) + 'px' };
        slot.onclick = () => openTray();
      }
      const openTray = () => {
        tray.innerHTML = ''; tray.style.display = 'block'; tray.scrollTop = 0;
        const box = H.el('div', 'position:relative;box-sizing:border-box;min-height:100%;padding:max(5vh,26px) max(5vw,16px) 12vh;display:flex;flex-wrap:wrap;gap:30px 34px;align-content:flex-start;justify-content:center;background:radial-gradient(ellipse 90% 70% at 30% 0%,rgba(150,92,48,.4),rgba(30,16,8,.1) 75%),repeating-linear-gradient(91deg,rgba(255,200,150,.02) 0 2px,transparent 2px 7px,rgba(0,0,0,.08) 7px 8px,transparent 8px 13px),#170d07;box-shadow:inset 0 0 0 9px #24150c,inset 0 0 0 10px rgba(255,200,140,.08),inset 0 30px 80px rgba(0,0,0,.8)', tray);
        const card = (text, pencil, i, ghost) => {
          const hh = H.hash(text + i), rot = ((hh % 9) - 4) * .7;
          const c = H.el('div', `position:relative;--r:${rot}deg;transform:rotate(${rot}deg);box-sizing:border-box;width:min(310px,100%);margin:${(hh >> 4) % 4 * 9}px ${(hh >> 7) % 3 * -8}px -6px 0;padding:20px 22px 34px 30px;color:${ghost ? '#3a2430' : '#1e2440'};font:${ghost ? 'italic ' : ''}16px/26px ${ghost ? "'Snell Roundhand','Apple Chancery','Segoe Script',cursive" : HAND};cursor:pointer;animation:lt-in .7s ${i * .07}s both;` +
            `background:linear-gradient(transparent calc(33.3% - 1px),rgba(70,44,14,.2) 33.3%,rgba(255,252,238,.55) calc(33.3% + 1px),transparent calc(33.3% + 5px),transparent calc(66.6% - 1px),rgba(70,44,14,.2) 66.6%,rgba(255,252,238,.55) calc(66.6% + 1px),transparent calc(66.6% + 5px)),linear-gradient(90deg,transparent 19px,rgba(198,80,70,.3) 19px,rgba(198,80,70,.3) 20px,transparent 20px),${tileURL()},linear-gradient(150deg,#f0e2c2,#dccaa2 60%,#c9b68c);background-blend-mode:normal,normal,soft-light,normal;box-shadow:1px 2px 2px rgba(0,0,0,.5),8px 14px 26px rgba(0,0,0,.6)`, box);
          const body = H.el('div', 'white-space:pre-wrap;overflow-wrap:break-word;max-height:182px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)', c); body.textContent = text;
          H.el('div', `position:absolute;right:16px;bottom:8px;font:13px/1 ${HAND};color:rgba(84,84,92,.8);transform:rotate(-2.5deg);letter-spacing:.02em`, c).textContent = pencil;   // in pencil, in the corner
          c.onclick = e => { e.stopPropagation(); const open = body.style.maxHeight === 'none'; body.style.maxHeight = open ? '182px' : 'none'; body.style.webkitMaskImage = body.style.maskImage = open ? 'linear-gradient(#000 70%,transparent)' : 'none'; if (s) H.thud(3200, .05, .03) };
        };
        const date = t => { const d = new Date(t); return `${d.getDate()}.${ROMAN[d.getMonth()]}.${String(d.getFullYear()).slice(2)}` };
        let i = 0;
        const words = m.letters.flatMap(l => l.t.toLowerCase().match(/[a-z\u2019']+/g) || []);
        if (m.letters.length > 1 && words.length > 12) {   // one letter in the drawer that nobody wrote
          // walk your own word pairs: it sounds like you, and then it doesn't
          const r = H.rng(H.hash(words.join('') + new Date().toDateString())), nx = {};
          words.forEach((w, k) => { if (words[k + 1]) (nx[w] = nx[w] || []).push(words[k + 1]) });
          let w = H.pick(words, r); const g = [w];
          for (let k = 0; k < 16 + (r() * 14 | 0); k++) { w = nx[w] && r() > .12 ? H.pick(nx[w], r) : H.pick(words, r); g.push(w) }
          card('dear you,\n' + g.join(' ') + '.', date(Date.now() + 864e5) + ' \u00b7 not your hand', i++, true);
        }
        m.letters.slice().reverse().forEach(l => card(l.t, date(l.at) + ' \u00b7 never sent', i++));
      };
      tray.onclick = () => { tray.style.display = 'none' };

      // ---- the lamp falters. for a second the light comes from the side, and the sheet shows what was pressed into it
      const falter = first => H.after(first ? 6500 + Math.random() * 3000 : 16000 + Math.random() * 24000, () => {
        if (!folded && tray.style.display === 'none' && !paper.value) {   // only over an empty sheet: never across what you are writing
          dim.style.transition = 'opacity .05s'; dim.style.opacity = .5; press.style.transition = 'opacity .12s'; press.style.opacity = .95;
          if (s) H.thud(140, .09, .05);
          H.after(90, () => { dim.style.opacity = .12 }); H.after(170, () => { dim.style.opacity = .58 }); H.after(420, () => { dim.style.opacity = .4 });
          H.after(1300, () => { dim.style.transition = 'opacity .9s'; dim.style.opacity = 0; press.style.transition = 'opacity 3s'; press.style.opacity = .05 });
        }
        falter();
      });
      falter(true);
      H.on(paper, 'input', () => { press.style.transition = 'opacity .4s'; press.style.opacity = 0; dim.style.opacity = 0 });

      // ---- take it by an edge and pull: the paper bends after your hand, and past a point it folds
      const inEar = (x, y, r) => x > r.width - 50 && y > r.height - 50, onEdge = (x, y, r, b = 34) => x < b || x > r.width - b || y < b || y > r.height - b;
      H.on(wrap, 'pointerdown', e => {
        const r = wrap.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (folded || !paper.value.trim()) return;
        if (inEar(x, y, r)) { e.preventDefault(); return send() }
        if (!onEdge(x, y, r)) return;   // the middle is for writing
        e.preventDefault(); wrap.setPointerCapture(e.pointerId); wrap.style.transition = 'none';
        pull = { x0: e.clientX, y0: e.clientY, sx: Math.sign(x - r.width / 2), sy: Math.sign(y - r.height / 2) };
      });
      H.on(wrap, 'pointermove', e => {
        if (!pull) return;
        const dx = e.clientX - pull.x0, dy = e.clientY - pull.y0, d = Math.hypot(dx, dy), k = c01(d / 180);
        pull.d = d; wrap.style.transform = `perspective(1100px) rotate(${-1 + dx * .02}deg) translate(${dx * .25}px,${dy * .25}px) rotateY(${H.clamp(-dx * pull.sx * .12, -60, 60) * pull.sx}deg) rotateX(${H.clamp(dy * pull.sy * .1, -50, 50) * -pull.sy}deg)`;
        // the sheet takes the light as it lifts; its shadow falls away from it; and near the point of no return the creases show
        bend.style.opacity = k; bend.style.background = `linear-gradient(${Math.atan2(dx * pull.sx, -dy * pull.sy) * 57.3 + (pull.sx < 0 ? 180 : 0)}deg,rgba(40,20,0,.42),rgba(40,20,0,0) 46%,rgba(255,250,230,0) 58%,rgba(255,250,230,.3))`;
        shadow.style.transform = `translate(${14 * k}px,${22 * k}px) scale(${1 + .04 * k})`; shadow.style.opacity = 1 - .45 * k;
        crease.style.opacity = c01((d - 80) / 60);
      });
      const letgo = () => {
        if (!pull) return; const far = pull.d > 140; pull = null;
        wrap.style.transition = TR;
        if (far) return send();
        wrap.style.transform = 'rotate(-1deg)'; bend.style.transition = crease.style.transition = shadow.style.transition = 'opacity .8s,transform .8s'; bend.style.opacity = crease.style.opacity = 0; shadow.style.transform = ''; shadow.style.opacity = 1;
        H.after(820, () => { if (!pull) bend.style.transition = crease.style.transition = shadow.style.transition = '' });
      };
      H.on(window, 'pointerup', letgo); H.on(wrap, 'lostpointercapture', letgo);
      H.on(root, 'pointermove', e => {   // the corner lifts as you come near; the edge tells you it can be held
        if (e.pointerType === 'touch') return;
        const r = wrap.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, ok = !!paper.value.trim();
        near = ok ? c01(1 - Math.hypot(r.width - x, r.height - y) / 150) : 0;
        paper.style.cursor = ok && inEar(x, y, r) ? 'pointer' : ok && onEdge(x, y, r) ? 'grab' : '';
      });
      paper.onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } };

      // ---- it folds in thirds, lies there a moment, and is taken
      const send = () => {
        const t = paper.value.trim(); if (!t || folded) return; folded = true;
        m.letters.push({ t: t.slice(0, 2000), at: Date.now() }); if (m.letters.length > 40) m.letters.shift();
        H.lose('letter', 'a letter: \u201c' + t.slice(0, 60) + (t.length > 60 ? '\u2026' : '') + '\u201d', 'letters');
        const to = (ROUTE.find(([re]) => re.test(t)) || [0, H.fresh(['orbit', 'snow', 'sea', 'garden', 'kitchen', 'radio', 'rooms', 'oracle', 'fort', 'laundromat', 'jisei', 'raincheck'])])[1];
        if (s) { [0, 5, 9].forEach((n, k) => H.blip(523 * Math.pow(2, n / 12), 2.5, .05, 'sine', H.bus, k * .2)); H.thud(2600, .09, .06); H.thud(2200, .09, .06, H.bus, .62); H.hush(1500, .7, .035, .35, 1, H.bus, 1.5) }
        const sc = paper.scrollTop; paper.readOnly = true; paper.blur(); render();
        earS = 0; ear.style.display = 'none'; face.style.clipPath = ''; bend.style.opacity = 0; crease.style.opacity = 0; press.style.opacity = .05; dim.style.opacity = 0;
        wrap.style.transition = 'none'; wrap.style.transform = 'rotate(-1deg)'; shadow.style.transition = 'none'; shadow.style.transform = ''; shadow.style.opacity = 1;
        const Y = [0, Hh * .31, Hh * .655, Hh], bk = tileURL(), to0 = /^\s*dear\s+([^,.\n\u2014-]{1,22})/i.exec(t);
        const panels = [1, 2, 0].map(k => {   // middle first: the others close over it, the top last
          const p = H.el('div', `position:absolute;left:0;top:${Y[k]}px;width:100%;height:${Y[k + 1] - Y[k] + .6}px;transform-origin:50% ${k ? 0 : 100}%`, wrap);
          const front = H.el('div', 'position:absolute;inset:0;overflow:hidden', p), cl = face.cloneNode(true);
          cl.style.cssText += `;inset:auto;left:0;top:${-Y[k]}px;width:${W}px;height:${Hh}px`; front.appendChild(cl);
          cl.querySelector('canvas').getContext('2d').drawImage(pc, 0, 0); cl.querySelector('.lt-m').scrollTop = sc;
          const back = H.el('div', `position:absolute;inset:0;display:none;background:radial-gradient(ellipse 130% 200% at 20% ${k ? -40 : 140}%,rgba(255,226,170,.1),rgba(70,40,10,0) 40%,rgba(52,28,6,.3)),${bk},linear-gradient(${k ? 0 : 180}deg,#e2d0a8,#f4e6c8 55%,#eadab6);background-blend-mode:normal,soft-light,normal;box-shadow:inset 0 0 0 .6px rgba(120,88,44,.35),0 ${k ? 0 : -3}px 5px rgba(30,14,0,.4)`, p);
          if (!k && to0) H.el('div', `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:scaleY(-1) rotate(-2deg);font:22px ${HAND};color:#1e2440;white-space:nowrap;overflow:hidden`, back).textContent = to0[1].trim();   // on the outside, who it was for
          const shade = H.el('div', 'position:absolute;inset:0;background:#1a0d04;opacity:0', p);
          return { k, p, front, back, shade };
        });
        face.style.visibility = paper.style.visibility = 'hidden';
        fold = { t0: performance.now(), panels, a: Y[1], b: Hh - Y[2] };
        H.after(2600, () => H.go(to));
      };

      H.loop((dt, now) => {
        if (!fold) {   // the corner, breathing
          const ok = !!paper.value.trim(), want = ok ? 24 + near * 24 + Math.sin(now * .9) * 1.4 + (pull ? 8 : 0) : 9;
          earS += (want - earS) * Math.min(1, dt * 7);
          const e = earS.toFixed(1); if (e !== ear.style.width.slice(0, -2)) { ear.style.width = ear.style.height = e + 'px'; face.style.clipPath = `polygon(0 0,100% 0,100% calc(100% - ${e}px),calc(100% - ${e}px) 100%,0 100%)` }
          return;
        }
        const T = (performance.now() - fold.t0) / 1000, pb = ease(c01(T / .72)), pu = ease(c01((T - .6) / .72));
        fold.panels.forEach(o => {
          const a = o.k === 2 ? pb * 180 : o.k === 0 ? pu * 180 : 0, sn = Math.sin(a * Math.PI / 180);
          if (o.k !== 1) { o.p.style.transform = `perspective(1300px) rotateX(${o.k === 2 ? a : -a}deg)`; o.front.style.display = a < 90 ? '' : 'none'; o.back.style.display = a < 90 ? 'none' : 'block'; o.shade.style.opacity = sn * (a < 90 ? .32 : .5) + (o.k === 2 && a >= 90 ? .1 * pb : 0) }
          else o.shade.style.opacity = .3 * Math.max(Math.sin(pb * Math.PI) * (1 - pb * .4), Math.sin(pu * Math.PI));
        });
        shadow.style.top = fold.a * c01(pu * 1.7) + 'px'; shadow.style.bottom = fold.b * c01(pb * 1.7) + 'px';
        const u = c01((T - 1.5) / 1.1);
        if (u > 0) {   // lifted, as if by a hand you cannot see, and carried out of the light
          const lift = ease(c01(u / .28)), g = u * u;
          wrap.style.transform = `translate(${innerWidth * .6 * g * u}px,${-innerHeight * .62 * g}px) rotate(${-1 + 11 * g}deg) scale(${1 + .07 * lift})`;
          wrap.style.opacity = 1 - ease(c01((u - .55) / .45));
          shadow.style.transform = `translate(${20 * lift + 60 * g}px,${32 * lift + 120 * g}px) scale(${1 + .06 * lift})`; shadow.style.opacity = 1 - .2 * lift - .8 * g; shadow.style.filter = `blur(${6 * lift}px)`;
        }
      });
    },
    sound(ac, bus) {
      const rg = H.gain(.05, bus); H.noise(H.filter('lowpass', 300, .7, rg)); H.lfo(.05, .015, rg.gain);
      H.osc('sine', 110, H.gain(.01, bus)); H.osc('sine', 164.8, H.gain(.006, bus)); H.osc('sine', 110.3, H.gain(.006, bus));
      H.osc('sawtooth', 100, H.filter('bandpass', 300, 8, H.gain(.007, bus)));   // the lamp
      // a small clock on the desk, quick, in no hurry
      let k = 0; H.every(500, () => H.thud((k = !k) ? 4200 : 3700, .015, .03));
      // through the wall someone is learning the piano. the same nine notes; they never get to the end
      const wall = H.filter('lowpass', 950, .7, bus), tune = [76, 75, 76, 75, 76, 71, 74, 72, 69];
      H.sometimes(9000, 26000, () => { const n = Math.random() < .3 ? 9 : 3 + Math.random() * 6 | 0; let w = 0;
        for (let i = 0; i < n; i++) { const last = i === n - 1 && n < 9; H.blip(440 * Math.pow(2, (tune[i] + (last && Math.random() < .6 ? H.pick([-1, 1, 2]) : 0) - 69) / 12), last ? .5 : 1.3, .013, 'triangle', wall, w); w += .36 + Math.random() * .1 + (Math.random() < .15 ? .4 : 0) } });
      s = {};
    }
  });
}
