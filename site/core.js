'use strict';
// The engine underneath every place: routing, memory, sound, shaders, doors, and the small cruelties.
const H = { places: {}, cur: null, curName: null, path: null, prevPath: '', bag: [], idle: 0, ac: null, bus: null, srcs: [] };
const stage = document.getElementById('stage'), veil = document.getElementById('veil');
const P = H.ptr = { x: innerWidth / 2, y: innerHeight / 2, nx: .5, ny: .5, down: false, speed: 0 };
H.touch = matchMedia('(pointer:coarse)').matches;

// ---------- memory (survives between visits) ----------
const KEY = 'hell.mem.v1';
H.mem = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } })();
const M = H.mem;
M.visits = (M.visits || 0) + 1; M.first = M.first || Date.now(); M.prev = M.last || 0; M.last = Date.now();
M.seen = M.seen || {}; M.lost = M.lost || []; M.lastPos = M.lastPos || {}; M.travel = M.travel || 0; M.touches = M.touches || 0;
H.save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)) } catch (e) {} };
// what the house remembers of you, to be said back sideways
H.phrase = () => {   // one short line from something you wrote in the letters
  const ls = (M.letters || []).flatMap(l => l.t.split(/(?<=[.!?\n])\s*/)).map(x => x.trim().replace(/^dear\b[^,\n]*,?\s*/i, '')).filter(x => x.length > 6 && x.length < 70);
  return ls.length ? H.pick(ls) : null;
};
H.away = () => M.prev ? Date.now() - M.prev : 0;
H.lose = (kind, text, from) => {
  M.lost.push({ k: kind, t: String(text).slice(0, 140), f: from ?? H.curName, at: Date.now() });
  if (M.lost.length > 60) M.lost.splice(0, M.lost.length - 60);
  H.save();
};
addEventListener('pagehide', () => { H.save(); window.speechSynthesis?.cancel(); H.ac?.close() });

// ---------- small things ----------
H.hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
H.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
H.pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
H.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WORDS = ['jellyfish', 'lighthouse', 'elevator', 'film', 'doll', 'waltz', 'phone', 'starling', 'wheat', 'television', 'salt', 'poem', 'train', 'corridor', 'blanket', 'aurora', 'wish', 'laundry', 'stairwell', 'window', 'static', 'mother', 'winter', 'glass', 'hum', 'fever', 'orchard', 'tide', 'ash', 'lantern', 'hollow', 'vein', 'choir', 'dust', 'pale', 'return', 'almost', 'never', 'moth', 'wire', 'linen', 'ember', 'quiet', 'milk', 'bone', 'harbor', 'sleep', 'velvet'];
H.word = (r = Math.random) => H.pick(WORDS, r);
// pick a place, leaning hard toward ones this visitor has seen least, so wandering keeps finding new ground
H.fresh = (list, r = Math.random) => { const w = list.map(p => 1 / Math.pow(1 + (M.seen[p.split('/')[0] || ''] || 0), 1.6)), t = w.reduce((a, b) => a + b, 0); let x = r() * t; for (let i = 0; i < list.length; i++) if ((x -= w[i]) <= 0) return list[i]; return list[list.length - 1] };
H.NAMES = { '': 'the threshold', rooms: 'the rooms', garden: 'the garden', radio: 'the radio', sea: 'the sea', index: 'the old page', snow: 'the snow', mirror: 'the mirror', lost: 'lost and found', stillness: 'the stillness', under: 'underneath', nowhere: 'nowhere', library: 'the library', oracle: 'the eye', orrery: 'the orrery', sigil: 'the sigil', machine: 'the source', fever: 'the fever', cathedral: 'the cathedral', moths: 'the moths', well: 'the well', witness: 'the witness', kitchen: 'the kitchen', attic: 'the attic', pool: 'the pool', waiting: 'the waiting room', drive: 'the drive', orbit: 'the dark between stars', letters: 'the letters', spectrum: 'the spectrum', laundromat: 'the laundromat', platform: 'the platform', stairwell: 'the stairwell', hotel: 'the corridor', foodcourt: 'the food court', fort: 'the fort', aurora: 'the aurora', human: 'are you human', jisei: 'the last poems', starlings: 'the starlings', aquarium: 'the aquarium', wheat: 'the wheat', elevator: 'the elevator', showroom: 'the showroom', cinema: 'the cinema', payphone: 'the payphone', dollhouse: 'the dollhouse', ballroom: 'the ballroom', lighthouse: 'the lighthouse', raincheck: 'rain check', stranger: 'the room', dusk: 'the yard', wheels: 'the wheels', trench: 'the trench', plate: 'the plate', eclipse: 'the eclipse', bloom: 'the bloom' };
H.ago = t => { const s = (Date.now() - t) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' minutes ago' : s < 129600 ? Math.round(s / 3600) + ' hours ago' : Math.round(s / 86400) + ' days ago' };

// ---------- per-place lifecycle (everything registered here dies when you leave) ----------
H.track = f => H.bag.push(f);
H.on = (t, e, f, o) => { t.addEventListener(e, f, o); H.track(() => t.removeEventListener(e, f, o)) };
H.every = (ms, f) => { const i = setInterval(f, ms); H.track(() => clearInterval(i)) };
H.after = (ms, f) => { const i = setTimeout(f, ms); H.track(() => clearTimeout(i)) };
// dt is clamped at 0: a frame's timestamp can predate the loop's start
H.loop = f => {
  let id, last = performance.now(), alive = true;
  const step = n => { if (!alive) return; const dt = H.clamp((n - last) / 1000, 0, .1); last = n; f(dt, n / 1000); id = requestAnimationFrame(step) };
  id = requestAnimationFrame(step); H.track(() => { alive = false; cancelAnimationFrame(id) });
};
H.el = (tag, css, parent = stage) => { const e = document.createElement(tag); if (css) e.style.cssText = css; parent.appendChild(e); return e };
H.canvas2d = (scale = 1) => {
  const c = H.el('canvas'), o = { c, x: c.getContext('2d'), dpr: 1, w: 0, h: 0 };
  const fit = () => { o.dpr = Math.min(devicePixelRatio, 2) * scale; c.width = o.w = innerWidth * o.dpr | 0; c.height = o.h = innerHeight * o.dpr | 0 };
  fit(); H.on(window, 'resize', fit); return o;
};
// an invisible door, in fractions of the viewport
// first touch plays, second commits: H.arm(key) is false the first time a thing is touched (do something in the world), true if touched again soon after
H.arm = (key, ms = 9000) => { const t = performance.now(), a = H._arm; if (a && a.k === key && t - a.t < ms) { H._arm = null; return true } H._arm = { k: key, t }; return false };
H.disarm = () => { H._arm = null };
H.door = (x, y, w, h, to, o = {}) => {
  const d = H.el('div', `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;cursor:${o.cursor || 'default'}`);
  d.className = 'door';
  d.onpointerenter = () => { o.hover?.(true); H.blip(o.tone || 1760 * (1 + Math.random() * .05), 1.4, .015) };
  d.onpointerleave = () => o.hover?.(false);
  d.onclick = e => { e.stopPropagation(); o.go?.(); if (to != null) H.go(to) };
  return d;
};

// ---------- pointer / idle ----------
const poke = () => { H.idle = 0 };
addEventListener('pointermove', e => { const mv = Math.hypot(e.clientX - P.x, e.clientY - P.y); M.travel += mv; P.speed = Math.max(P.speed, mv); P.x = e.clientX; P.y = e.clientY; P.nx = P.x / innerWidth; P.ny = P.y / innerHeight; poke() }, { capture: true, passive: true });
addEventListener('pointerdown', e => { M.touches++; P.down = true; P.x = e.clientX; P.y = e.clientY; P.nx = P.x / innerWidth; P.ny = P.y / innerHeight; poke(); startAudio() }, true);
addEventListener('pointerup', () => { P.down = false }, true);
addEventListener('pointercancel', () => { P.down = false }, true);
addEventListener('click', startAudio, true);
addEventListener('touchend', startAudio, true);
addEventListener('wheel', poke, { capture: true, passive: true });
addEventListener('keydown', e => { poke(); startAudio(); typed(e) }, true);
(function tick() { P.speed *= .9; requestAnimationFrame(tick) })();
// the ritual of not moving
setInterval(() => { if (document.hidden) return; H.idle++; if (H.idle >= 75 && H.cur && !H.cur.noStill) { H.idle = 0; H.go('stillness') } }, 1000);

// ---------- typing words opens doors, anywhere ----------
let buf = '';
const SPOKEN = { rooms: 'rooms', garden: 'garden', radio: 'radio', sea: 'sea', index: 'index', snow: 'snow', mirror: 'mirror', lost: 'lost', home: '', mom: 'kitchen', mother: 'kitchen', mama: 'kitchen', stars: 'orbit', 'who am i': 'witness', 'dear': 'letters' };
const REPLIES = { hell: 'yes.', help: 'no.', hello: 'hello?', why: 'because you stayed', leave: 'you can\u2019t', sorry: 'it\u2019s alright' };
function typed(e) {
  if (H.cur?.ownKeys || e.target.closest?.('input,textarea,[contenteditable]') || e.key.length !== 1 || e.metaKey || e.ctrlKey) return;
  buf = (buf + e.key.toLowerCase()).slice(-24);
  for (const w in SPOKEN) if (buf.endsWith(w)) { buf = ''; return H.go(SPOKEN[w], true) }
  for (const w in REPLIES) if (buf.endsWith(w)) { buf = ''; return H.whisper(REPLIES[w], 3500) }
}

// ---------- the tab itself ----------
const fav = document.getElementById('fav'), fc = document.createElement('canvas'); fc.width = fc.height = 32; const fx = fc.getContext('2d');
H.favicon = draw => { fx.clearRect(0, 0, 32, 32); draw(fx); fav.href = fc.toDataURL() };
H.favDot = color => H.favicon(x => { x.fillStyle = '#000'; x.fillRect(0, 0, 32, 32); x.fillStyle = color; x.beginPath(); x.arc(16, 16, 6, 0, 7); x.fill() });
let wt;
H.whisper = (t, ms = 2600) => { document.title = t; clearTimeout(wt); wt = setTimeout(() => { document.title = H.cur?.title ?? ' ' }, ms) };
const ABSENCE = ['come back', 'it is dark when you are gone', 'i can still hear you', '\u2026', 'where did you go', 'don\u2019t'];
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { document.title = H.pick(ABSENCE); H.favDot('#300') }
  else { document.title = 'oh.'; setTimeout(() => { document.title = H.cur?.title ?? ' '; (H.cur?.fav || (() => H.favDot(H.cur?.color || '#222')))() }, 1500) }
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => H.whisper(innerWidth < 600 ? 'don\u2019t make me small' : 'careful.'), 300) });

// ---------- things held (selected text is kept) ----------
let selT; document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(() => { const s = String(getSelection()).trim(); if (s.length > 2 && s.length < 140) H.lose('held', s) }, 1400) });

// ---------- sound ----------
// every place has its own air. t: seconds of tail. hi > lo: how bright the tail begins and how dull it ends (Hz). pre: seconds before the first wall answers.
// er: early reflections. rise: how slowly the tail swells in. g: how loud the room answers. flut: flutter between parallel walls (s). slap: one late echo off something far (s).
const SPACES = {
  hall: { t: 4.8, hi: 6500, lo: 800, pre: .035, er: 9, rise: .03, g: .9 },        // stone and height: a nave, a ballroom, a mall after close
  stone: { t: 2.3, hi: 4500, lo: 900, pre: .015, er: 7, g: .85 },                 // a cellar, a crypt: close hard walls, no shine
  room: { t: .9, hi: 5000, lo: 1300, pre: .005, er: 6, g: .6 },                   // plaster, furniture, a rug: somewhere people live
  dead: { t: .3, hi: 2600, lo: 800, pre: .002, er: 3, g: .45 },                   // blankets, a car, a box: the air swallows it
  tile: { t: 2.4, hi: 12000, lo: 3200, pre: .01, er: 12, g: .8 },                 // wet hard surfaces: bright, ringing
  shaft: { t: 3.2, hi: 6000, lo: 1400, pre: .018, er: 5, g: .8, flut: .043 },     // parallel concrete: it flutters
  outdoor: { t: 2.6, hi: 2600, lo: 400, pre: .06, rise: .08, g: .5, slap: .34 },  // no walls: nothing near answers, something far does, late
  void: { t: 6.2, hi: 2200, lo: 240, pre: .1, rise: .3, g: 1 },                   // no surfaces at all, only distance
  old: { t: 4, old: 1, g: 1 }                                                     // the one impulse every room used to share: the default for a place not in the table
};
const AIR = { '': 'void', rooms: 'shaft', garden: 'outdoor', radio: 'dead', sea: 'outdoor', index: 'room', snow: 'outdoor', mirror: 'tile', lost: 'room', stillness: 'void', under: 'stone', library: 'hall', oracle: 'hall', orrery: 'hall', sigil: 'stone', machine: 'dead', fever: 'tile', cathedral: 'hall', moths: 'outdoor', well: 'shaft', witness: 'room', kitchen: 'room', attic: 'room', pool: 'tile', waiting: 'room', drive: 'dead', orbit: 'void', letters: 'room', spectrum: 'dead', laundromat: 'tile', platform: 'outdoor', stairwell: 'shaft', hotel: 'room', foodcourt: 'hall', fort: 'dead', aurora: 'outdoor', human: 'dead', jisei: 'room', starlings: 'outdoor', aquarium: 'hall', wheat: 'outdoor', elevator: 'dead', showroom: 'room', cinema: 'hall', payphone: 'outdoor', dollhouse: 'room', ballroom: 'hall', lighthouse: 'outdoor', raincheck: 'room', stranger: 'room', dusk: 'outdoor', wheels: 'void', trench: 'stone', plate: 'dead', eclipse: 'outdoor', bloom: 'void' };
const IRS = {};
function impulse(sp, ac = H.ac) {
  const sr = ac.sampleRate, p = (sp.pre || 0) * sr | 0, n = sp.t * sr | 0, b = ac.createBuffer(2, p + n, sr), R = () => Math.random() * 2 - 1;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    if (sp.old) { for (let i = 0; i < n; i++) d[i] = R() * Math.pow(1 - i / n, 3); continue }
    const rise = (sp.rise || .004) * sr; let y = 0, a = 1;
    for (let i = 0; i < n; i++) {   // the tail: noise that dies, and dulls as it dies
      const x = i / n; if (!(i & 63)) a = 1 - Math.exp(-6.283 * sp.hi * Math.pow(sp.lo / sp.hi, x) / sr);
      y += a * (R() - y); d[p + i] = y * Math.exp(-6.9 * x) * (1 - x) * Math.min(1, i / rise);
    }
    const tap = (at, v) => { const j = p + at * sr | 0; if (j + 2 < d.length) { d[j] += v * .5; d[j + 1] += v * .3; d[j + 2] += v * .2 } };
    for (let k = 0; k < (sp.er || 0); k++) tap(.003 + Math.pow(Math.random(), 1.4) * Math.min(.09, .02 + sp.t * .015), (.9 - .5 * k / sp.er) * (Math.random() < .5 ? -1 : 1));   // the first walls
    if (sp.flut) for (let m = 1; m * sp.flut < sp.t * .5; m++) tap(m * sp.flut + c * .0002, .8 * Math.pow(.8, m) * (m & 1 ? -1 : 1));
    if (sp.slap) { let z = 0; for (let i = 0, j = p + sp.slap * sr | 0; i < .08 * sr && j + i < d.length; i++) { z += .12 * (R() - z); d[j + i] += z * 1.6 * Math.exp(-i / (.02 * sr)) } }
  }
  return b;
}
// the air of a place: its own convolver. A place may name its space (space: 'hall'); otherwise the table knows. Nowhere's air is grown from its address.
function air(name) {
  const ks = Object.keys(SPACES), k = H.cur?.space in SPACES ? H.cur.space : name === 'nowhere' ? ks[H.hash(H.path || '') % (ks.length - 1)] : AIR[name] || 'old', sp = SPACES[k];
  const verb = H.ac.createConvolver(), vout = H.gain(.7 * sp.g, H.master); verb.buffer = IRS[k] || (IRS[k] = impulse(sp)); verb.connect(vout);
  return { verb, vout, tail: sp.t + (sp.pre || 0), space: k };
}
function startAudio() {
  if (H.ac) { if (H.ac.state === 'suspended') H.ac.resume(); return }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ac = H.ac = new AC();
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
  H.master = ac.createGain(); H.master.gain.setValueAtTime(0, ac.currentTime); H.master.gain.linearRampToValueAtTime(.9, ac.currentTime + 4); H.master.connect(comp);
  H.noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = H.noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  mountSound();
  if (!H.verb) H.verb = air(H.curName).verb;   // a place with no sound of its own still stands in some air
}
function mountSound() {
  if (!H.ac || !H.cur?.sound || H.bus) return;
  const bus = H.bus = H.ac.createGain(); bus.gain.value = 0; bus.gain.setTargetAtTime(1, H.ac.currentTime, .8);
  const r = H.rig = air(H.curName); r.bus = bus; r.dry = H.gain(1, H.master); bus.connect(r.dry);
  H.verb = r.verb; r.send = H.gain(H.cur.wet ?? .4, r.verb); bus.connect(r.send);
  H.srcs = []; H.cur.sound(H.ac, bus);
}
// doorways: the room you leave does not stop at the door. Its dry sound closes quickly (as it always did), but its reverb and a dull ghost of its bed
// go on for a few seconds under the next room, like sound through a closing door. Then it is taken apart. Never more than two ghosts at once.
const ghosts = H.ghosts = [];
function unmountSound() {
  const r = H.rig, t = H.ac.currentTime; H.bus = H.rig = null; r.srcs = H.srcs; H.srcs = [];
  r.dry.gain.setTargetAtTime(0, t, .25); r.bus.gain.setTargetAtTime(0, t, 1.2);
  r.lp = H.filter('lowpass', 700, .5); r.lp.frequency.setValueAtTime(700, t); r.lp.frequency.exponentialRampToValueAtTime(160, t + 3.5);
  r.gg = H.gain(0, H.master); r.gg.gain.setTargetAtTime(.5, t, .15); r.bus.connect(r.lp).connect(r.gg);
  const stop = () => r.srcs.forEach(x => { try { x.stop() } catch (e) {} });
  r.end = () => { clearTimeout(r.t1); clearTimeout(r.t2); stop(); [r.bus, r.dry, r.send, r.lp, r.gg, r.verb, r.vout].forEach(n => n.disconnect()); const i = ghosts.indexOf(r); if (i >= 0) ghosts.splice(i, 1) };
  r.t1 = setTimeout(stop, 4500); r.t2 = setTimeout(r.end, 4700 + r.tail * 1000);
  ghosts.push(r);
  while (ghosts.length > 2) { const o = ghosts.shift(); o.bus.gain.setTargetAtTime(0, t, .04); o.vout.gain.setTargetAtTime(0, t, .04); clearTimeout(o.t2); o.t2 = setTimeout(o.end, 300) }
}
H.gain = (v, dest) => { const g = H.ac.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g };
H.filter = (type, f, q, dest) => { const b = H.ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (dest) b.connect(dest); return b };
H.osc = (type, f, dest) => { const o = H.ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(); H.srcs.push(o); return o };
H.noise = dest => { const s = H.ac.createBufferSource(); s.buffer = H.noiseBuf; s.loop = true; s.loopStart = Math.random(); s.connect(dest); s.start(0, Math.random() * 2); H.srcs.push(s); return s };
H.blip = (f, dur, vol, type = 'sine', dest = H.bus, when = 0) => {
  if (!H.ac || !dest) return; const t = H.ac.currentTime + when, o = H.ac.createOscillator(), g = H.ac.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .05);
};
H.thud = (f, dur, vol, dest = H.bus, when = 0) => {
  if (!H.ac || !dest) return; const t = H.ac.currentTime + when, s = H.ac.createBufferSource(), b = H.filter('bandpass', f, 3), g = H.ac.createGain();
  s.buffer = H.noiseBuf; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(b).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + .05);
};
// softer things, for rooms that breathe. tone: a note that swells in and dies away. hush: a breath of filtered noise that does the same.
H.tone = (f, vol, a = 1, r = 3, type = 'sine', dest = H.bus, when = 0) => {
  if (!H.ac || !dest) return; const t = H.ac.currentTime + when, o = H.ac.createOscillator(), g = H.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(0, t + a, r / 4);
  o.connect(g).connect(dest); o.start(t); o.stop(t + a + r * 1.6); return o;
};
H.hush = (f, q, vol, a = 1, r = 2, dest = H.bus, when = 0) => {
  if (!H.ac || !dest) return; const t = H.ac.currentTime + when, s = H.ac.createBufferSource(), b = H.filter('bandpass', f, q), g = H.ac.createGain();
  s.buffer = H.noiseBuf; s.loop = true; b.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(0, t + a, r / 4);
  s.connect(b).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + a + r * 1.6); return b;
};
H.lfo = (hz, depth, param) => H.osc('sine', hz, H.gain(depth, param));   // slow weather on any parameter
// something that happens now and then, never on the beat; stops when you leave, holds its breath while the tab is hidden
H.sometimes = (min, max, f) => { let i; const go = () => { i = setTimeout(() => { if (!document.hidden && H.bus) f(); go() }, min + Math.random() * (max - min)) }; go(); H.track(() => clearTimeout(i)) };
H.say = (text, pitch = .4, rate = .7, vol = .8, names) => {
  if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(text); u.pitch = pitch; u.rate = rate; u.volume = vol;
  if (names) { const vs = speechSynthesis.getVoices(); u.voice = names.map(n => vs.find(v => v.name === n)).find(Boolean) || null }
  speechSynthesis.speak(u);
};
// recorded clips (generated by tools/voices.mjs into site/audio/, listed in audio/index.json). Missing clip -> onfail.
H.clips = new Set(); fetch('audio/index.json').then(r => r.json()).then(l => l.forEach(n => H.clips.add(n))).catch(() => {});
H.clip = (name, vol = 1, loop = false, onfail) => {
  if (!H.clips.has(name)) return onfail?.();
  const a = new Audio('audio/' + name + '.mp3'); a.loop = loop; a.volume = vol;
  try { H.ac.createMediaElementSource(a).connect(H.bus) } catch (e) {}
  a.play().catch(() => onfail?.());
  H.track(() => { a.pause(); a.removeAttribute('src') });
  return a;
};
H.voice = (name, text, pitch, rate, vol = .8) => H.clip(name, vol, false, () => H.say(text, pitch, rate, vol));

// ---------- shaders ----------
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
H.shader = (frag, { scale = 1, pixel = false } = {}) => {
  const c = H.el('canvas'); if (pixel) c.style.imageRendering = 'pixelated';
  const gl = c.getContext('webgl', { antialias: false });
  if (!gl) { c.remove(); H.el('div', 'display:flex;align-items:center;justify-content:center;color:#333;font-style:italic').textContent = 'this place needs eyes your browser does not have'; return null }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float D;\n' + frag));
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const loc = {}, U = n => n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(pr, n));
  const s0 = scale * (H.touch ? .75 : 1);
  const fit = () => { const s = Math.min(devicePixelRatio, 2) * s0; c.width = innerWidth * s | 0; c.height = innerHeight * s | 0; gl.viewport(0, 0, c.width, c.height) };
  fit(); H.on(window, 'resize', fit);
  const t0 = performance.now();
  H.track(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
  return {
    c, gl, draw(u = {}) {
      gl.uniform2f(U('R'), c.width, c.height); gl.uniform1f(U('T'), (performance.now() - t0) / 1000);
      gl.uniform2f(U('M'), P.nx, 1 - P.ny); gl.uniform1f(U('D'), P.down ? 1 : 0);
      for (const k in u) { const v = u[k]; Array.isArray(v) ? gl['uniform' + v.length + 'f'](U(k), ...v) : gl.uniform1f(U(k), v) }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
};

// ---------- routing: every address is a place ----------
H.place = (name, def) => { H.places[name] = def };
// doors sometimes slip: you meant to go one place and wake in another. exact=true for deliberate travel (typing, the console).
const NOSLIP = ['', 'stillness', 'under', 'nowhere', 'well'];
H.go = (path, exact) => {
  // doors slip more the more worn their destination is: a place you keep returning to starts sending you elsewhere
  const vals = Object.values(M.seen), avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  const slip = .07 + H.clamp(((M.seen[path] || 0) - avg) * .06, 0, .4);
  if (!exact && path in H.places && !NOSLIP.includes(path) && Math.random() < slip) {
    path = H.fresh(Object.keys(H.places).filter(p => !NOSLIP.includes(p) && p !== path && p !== H.curName)); H.slipped = true;
  }
  location.hash = '#/' + path;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
let token;
async function route() {
  const path = decodeURIComponent(location.hash.replace(/^#\/?/, '')).replace(/\/+$/, '');
  if (path === H.path && H.cur) return;
  const me = token = {};
  veil.style.opacity = 1;
  if (H.cur) await sleep(H.cur.out ?? 900);
  if (token !== me) return;
  leave();
  H.prevPath = H.path ?? ''; H.path = path;
  const first = path.split('/')[0], name = first in H.places && first !== 'nowhere' ? first : 'nowhere';
  H.curName = name; H.cur = H.places[name]; H._arm = null;
  M.seen[name] = (M.seen[name] || 0) + 1; M.trail = (M.trail || []).concat([[name, Date.now()]]).slice(-120); H.save();   // the order you walked in, for anything that wants to remember it
  document.title = H.cur.title ?? ' ';
  (H.cur.fav || (() => H.favDot(H.cur.color || '#222')))();
  stage.className = 'p-' + (name || 'threshold');
  H.cur.enter(path.split('/').slice(1), path);
  mountSound();
  if (H.slipped) { H.slipped = false; setTimeout(() => H.whisper('you slipped', 3500), 900) }
  requestAnimationFrame(() => { veil.style.opacity = 0 });
}
function leave() {
  if (!H.cur) return;
  window.speechSynthesis?.cancel();
  try { H.cur.leave?.() } catch (e) { console.error(e) }
  for (const f of H.bag.splice(0)) try { f() } catch (e) {}
  if (H.bus) unmountSound();
  H.bus = null; H.srcs = [];
  M.lastPos[H.curName] = [P.nx, P.ny, Date.now()];
  stage.innerHTML = ''; stage.style.filter = ''; document.body.classList.remove('nocursor');
}
addEventListener('hashchange', route);

// ---------- small cruelties, rarely ----------
const MURMURS = ['are you still there', 'i saw that', 'stay a little', 'not that way', 'you\u2019re warm', 'this used to be a house', 'shh'];
const ASKS = [['Are you still there?', 'Yes'], ['Are you still here?', 'Yes'], ['Is anyone there?', 'Yes'], ['Is someone reading this?', 'Yes'], ['Are you real?', 'Yes'], ['Am I alone?', 'No'], ['Did you leave?', 'No'], ['Have you gone?', 'No'], ['Is this still happening?', 'Yes'], ['Are you awake?', 'Yes'], ['Can you hear this?', 'Yes'], ['Is it still today?', 'Yes'], ['Do you still exist?', 'Yes'], ['Is the light still on where you are?', 'Yes'], ['Are you the same one who came in?', 'Yes'], ['Will you stay a little longer?', 'Yes'], ['Is there someone behind the screen?', 'Yes'], ['Are you sure you are there?', 'Yes'], ['Would you tell me if you had gone?', 'Yes'], ['Has it been long?', 'No'], ['Is anybody home?', 'Yes'], ['Are we still here?', 'Yes'], ['Did I imagine you?', 'No'], ['Is this the same visit?', 'Yes'], ['Are you breathing?', 'Yes'], ['Do you remember coming in?', 'Yes'], ['Is that still you?', 'Yes'], ['Am I talking to myself?', 'No'], ['Were you ever here?', 'Yes'], ['If I stopped asking, would you still be there?', 'Yes'], ['Is it only me in the house?', 'No'], ['Are you still looking?', 'Yes'], ['Has anyone seen you today?', 'Yes'], ['Do you count as someone?', 'Yes'], ['Is the chair you are in real?', 'Yes'], ['Hello?', 'Hello']];
function unsettle() {
  setTimeout(unsettle, 45000 + Math.random() * 90000);
  if (!H.cur || H.cur.noStill || document.hidden) return;
  const r = Math.random();
  if (r < .3) { document.body.classList.add('nocursor'); setTimeout(() => document.body.classList.remove('nocursor'), 2500 + Math.random() * 4000) }
  else if (r < .55) H.whisper(H.pick(MURMURS), 3000);
  else if (r < .8) { stage.style.filter = 'invert(1)'; setTimeout(() => { stage.style.filter = '' }, 70) }
  else if (!document.querySelector('.dlg')) {
    const d = document.createElement('div'); d.className = 'dlg';
    const [q, y] = H.pick(ASKS);   // the same question, every way it can be asked. there is only ever one answer, twice
    d.innerHTML = '<p></p><div><button></button><button></button></div>'; d.querySelector('p').textContent = q; d.querySelectorAll('button').forEach(b => { b.textContent = y });
    d.onclick = e => { if (e.target.tagName === 'BUTTON') { H.lose('answer', 'you said ' + y.toLowerCase().replace(/\.$/, '') + ', when it asked: ' + q.toLowerCase()); d.remove() } };
    document.body.appendChild(d);
  }
}
setTimeout(unsettle, 60000);

// ---------- the console has a floor ----------
console.log('%cthere is a door in here.', 'color:#888;font:italic 14px Georgia;padding:6px 0');
console.log('%ctype  door  and press enter.', 'color:#555;font:11px monospace');
Object.defineProperty(window, 'door', { get() { H.go('under', true); return 'the floor gives.' } });
Object.defineProperty(window, 'up', { get() { H.go('', true); return 'up.' } });

H.boot = () => route();
