'use strict';
// The things that come back. One waltz, one stopped clock, one person who is always too busy, three small objects that are
// never where you last saw them, and a few more ways for the house to lose its place. Every room draws these from here,
// so that it is the same thing each time. All of it works on an empty memory.
{
  const M = H.mem, m = H.motif = {};

  // ---------- the clock: every stopped clock in the house stopped at the minute you first came in ----------
  if (!Array.isArray(M.clock)) { const d = new Date(M.first || Date.now()); M.clock = [d.getHours(), d.getMinutes()]; H.save() }
  const [ch, cm] = M.clock, p2 = n => String(n).padStart(2, '0');
  m.clock = { h: ch, m: cm, h12: ch % 12 + cm / 60, text: `${ch % 12 || 12}:${p2(cm)}`, hhmm: `${p2(ch)}:${p2(cm)}` };

  // ---------- the waltz: the ballroom's tune (same progression, same melody grown from who you are), small enough to carry ----------
  // PROG / RHY / SCALE / tune are the ballroom's own (places/ballroom.js): change one, change the other
  const PROG = [[45, [57, 60, 64]], [45, [57, 60, 64]], [50, [57, 62, 65]], [50, [57, 62, 65]], [43, [55, 59, 62]], [43, [55, 59, 62]], [48, [55, 60, 64]], [48, [55, 60, 64]],
    [41, [57, 60, 65]], [41, [57, 60, 65]], [50, [57, 62, 65]], [50, [57, 62, 65]], [40, [56, 59, 64]], [40, [56, 59, 62]], [45, [57, 60, 64]], [45, [57, 60, 64]]];
  const RHY = [[[0, 3]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [2, 1]], [[0, 1], [1, 2]], [[0, 2], [2, 1]]];
  const SCALE = [0, 2, 3, 5, 7, 8, 10, 11];
  m.tune = () => {
    const r = H.rng(H.hash('waltz' + (M.first || 0))); let prev = 76;
    return PROG.map(([, chd], b) => {
      const pat = b % 4 === 3 || b === 15 ? RHY[0] : H.pick(RHY.slice(1), r);
      return pat.map(([at, len], i) => {
        const pool = [];
        for (let n = 67; n <= 86; n++) if (i === 0 ? chd.some(c => (n - c) % 12 === 0) : SCALE.includes((n - 57 + 120) % 12)) pool.push(n);
        const want = prev + (r() - .5) * 9; prev = pool.reduce((a, n) => Math.abs(n - want) < Math.abs(a - want) ? n : a, pool[0]);
        return [at, len, prev];
      });
    });
  };
  // play it into dest (put your own wall, radio or telephone in front of it). wrong: 0..1, how far the tape has stretched.
  // returns { out, stop } or null if there is no sound yet. it stops by itself when you leave the room.
  m.waltz = (dest, o = {}) => {
    const ac = H.ac; if (!ac || !dest) return null;
    const out = H.gain(o.vol ?? 1, dest), mel = m.tune(), bl = o.bl || .56, wrong = o.wrong || 0;
    const note = (midi, w, v, d, type) => {
      const os = ac.createOscillator(), g = ac.createGain(); os.type = type; os.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + .008); g.gain.setTargetAtTime(0, w + .008, d / 3);
      os.connect(g).connect(out); os.start(w); os.stop(w + d + .3);
    };
    let n = (o.bar ?? (Math.random() * 16 | 0)) * 3, on = true;
    const beat = () => {
      if (!on || ac.state !== 'running') return;
      const bar = (n / 3 | 0) % 16, b = n % 3, w = ac.currentTime + .05, [root, chd] = PROG[bar], bend = wrong * .3 * Math.sin(n * .21); n++;
      if (b === 0) note(root + bend, w, .11, 1.2, 'triangle'); else chd.forEach(c => note(c + bend, w, .016, .5, 'triangle'));
      mel[bar].forEach(([at, , mm]) => { if (at !== b) return; const k = mm + bend - (Math.random() < .12 * wrong ? 1 : 0); note(k, w, .05, 2.2, 'sine'); note(k + 12.04, w, .011, .7, 'sine') });
    };
    const id = setInterval(beat, bl * 1000);
    const stop = () => { if (!on) return; on = false; clearInterval(id); try { out.gain.setTargetAtTime(0, ac.currentTime, .25) } catch (e) {} };
    H.track(stop);
    return { out, stop };
  };

  // ---------- her: what you wrote to someone who is always too busy (rain check). null if you never wrote. ----------
  m.her = (max = 38) => {
    const mine = (Array.isArray(M.rcThread) ? M.rcThread : []).filter(x => x && x.me && typeof x.t === 'string' && x.t.trim());
    if (!mine.length) return null;
    const ls = mine.flatMap(x => x.t.split(/(?<=[.!?\n])\s*/)).map(t => t.trim().replace(/\s+/g, ' ')).filter(t => t.length > 2 && t.length <= max);
    if (ls.length) return H.pick(ls);
    const t = mine[mine.length - 1].t.trim().replace(/\s+/g, ' ');
    return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '\u2026';
  };
  m.waited = () => +M.rcWait || 0;   // ms

  // ---------- where you were standing before this (the trail survives a reload; H.prevPath does not) ----------
  m.last = () => { const t = (M.trail || []).map(e => e[0]).filter(n => n && n !== H.curName && n !== 'nowhere' && n in H.places); return t.length ? t[t.length - 1] : null };

  // ---------- three small things. one of them is out at a time, in one of three places, and it has moved by the next time you come ----------
  m.OBJ = { mitten: 'one red mitten', ticket: 'a ticket. number 0000001', drawing: 'a child\u2019s drawing of a house' };
  const SPOTS = ['foodcourt', 'elevator', 'laundromat'], slot = H.hash('thing' + (M.first || 0)) % 9 + M.visits;
  m.thing = () => null;   // the wandering mitten, ticket and drawing were taken back out: drawn too crudely for the rooms they turned up in
  // a little painting of one, as an element to set down somewhere (centred on left/top)
  m.sprite = (kind, px = 48) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    c.style.cssText = `position:absolute;inset:auto;width:${px}px;height:${px}px;pointer-events:none;transform:translate(-50%,-50%)`;
    x.lineJoin = x.lineCap = 'round';
    if (kind === 'mitten') {
      x.translate(64, 64); x.rotate(-.35); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
      const g = x.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#c2261f'); g.addColorStop(.6, '#a81a17'); g.addColorStop(1, '#7a100f'); x.fillStyle = g;
      x.beginPath(); x.moveTo(-22, 26); x.lineTo(-24, -14); x.bezierCurveTo(-24, -50, 22, -50, 22, -14); x.lineTo(22, 26); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(27, 0, 11, 19, .5, 0, 7); x.fill();                                    // the thumb
      x.shadowColor = 'transparent'; x.fillStyle = '#e9dfd0'; x.beginPath(); x.roundRect(-25, 24, 50, 18, 4); x.fill();      // the cuff
      x.strokeStyle = 'rgba(120,100,80,.5)'; x.lineWidth = 1.5; for (let i = -20; i <= 20; i += 6) { x.beginPath(); x.moveTo(i, 26); x.lineTo(i, 40); x.stroke() }
      x.strokeStyle = 'rgba(255,170,150,.22)'; x.lineWidth = 1; for (let y = -34; y < 22; y += 5) { x.beginPath(); x.moveTo(-20, y); x.quadraticCurveTo(0, y + 3, 19, y); x.stroke() }   // the knit
    } else if (kind === 'ticket') {
      x.translate(64, 64); x.rotate(.18); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
      x.fillStyle = '#e8d9a8'; x.beginPath(); x.roundRect(-52, -26, 104, 52, 3); x.fill(); x.shadowColor = 'transparent';
      x.globalCompositeOperation = 'destination-out'; [-26, 26].forEach(y => { x.beginPath(); x.arc(-24, y, 5, 0, 7); x.fill() }); x.globalCompositeOperation = 'source-over';   // torn from a roll
      x.strokeStyle = 'rgba(120,40,30,.6)'; x.lineWidth = 1.5; x.strokeRect(-46, -20, 92, 40); x.setLineDash([3, 4]); x.beginPath(); x.moveTo(-24, -20); x.lineTo(-24, 20); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#7a2a20'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 11px Georgia'; x.fillText('ADMIT ONE', 12, -8);
      x.font = 'bold 13px "Courier New",monospace'; x.fillText('0000001', 12, 9);
    } else {
      x.translate(64, 64); x.rotate(-.08); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
      x.fillStyle = '#efe9da'; x.fillRect(-44, -52, 88, 104); x.shadowColor = 'transparent';
      const R = H.rng(7), w = () => (R() - .5) * 3, ln = (pts, col, lw = 3.2) => { x.strokeStyle = col; x.lineWidth = lw; for (let k = 0; k < 2; k++) { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a + w(), b + w()) : x.moveTo(a + w(), b + w())); x.stroke() } };
      x.globalAlpha = .8;
      ln([[-24, 30], [-24, -4], [22, -4], [22, 30], [-24, 30]], '#3a55b0');            // the house
      ln([[-30, -4], [-1, -30], [28, -4]], '#b0302a');                                 // the roof
      ln([[-6, 30], [-6, 12], [6, 12], [6, 30]], '#6a4020', 2.6);                      // the door
      ln([[-19, 2], [-11, 2], [-11, 10], [-19, 10], [-19, 2]], '#d0a020', 2.6);        // one window, lit
      x.strokeStyle = '#e0a818'; x.lineWidth = 3; x.beginPath(); x.arc(27, -38, 7, 0, 7); x.stroke();   // the sun
      ln([[-38, 34], [38, 33]], '#3a8a3a', 2.6);                                       // grass
      ln([[30, 30], [30, 18]], '#333', 2); x.strokeStyle = '#333'; x.lineWidth = 2; x.beginPath(); x.arc(30, 14, 4, 0, 7); x.stroke();   // somebody, outside
    }
    return c;
  };

  // ---------- the house loses its place: three more voices, minutes apart, each gone by itself ----------
  const names = () => (M.trail || []).map(e => e[0]).filter(n => n !== H.curName && n !== 'nowhere' && n in H.places && H.NAMES[n]);
  const quiet = () => !H.cur || H.cur.noStill || document.hidden || document.querySelector('.dlg,.mad') || document.activeElement?.closest?.('input,textarea,[contenteditable]');
  const veil = css => { const e = document.createElement('div'); e.className = 'mad'; e.style.cssText = 'position:fixed;pointer-events:none;z-index:8;opacity:0;' + css; document.body.appendChild(e); return e };
  addEventListener('hashchange', () => document.querySelectorAll('.mad').forEach(e => e.remove()));
  // the tab says something to you about something you did
  const tab = () => {
    const ns = names(), top = Object.entries(M.seen || {}).filter(([n, c]) => c > 2 && n !== H.curName && H.NAMES[n]).sort((a, b) => b[1] - a[1])[0], w = m.waited() / 60000 | 0, kept = (M.lost || []).filter(l => l.t && l.t.length < 44);
    const say = [`you have touched this house ${M.touches || 0} times`];
    if (ns.length) say.push(`you came here from ${H.NAMES[ns[ns.length - 1]]}`);
    if (top) say.push(`you keep going back to ${H.NAMES[top[0]]}`);
    if (w > 0) say.push(`you waited ${w} minute${w > 1 ? 's' : ''} for her`);
    if (kept.length) say.push('i kept this: ' + H.pick(kept).t);
    H.whisper(H.pick(say), 6000);
  };
  // a caption for the wrong room, which notices
  const wrong = () => {
    const ns = names(), n = ns.length && Math.random() < .7 ? H.pick(ns) : H.pick(Object.keys(H.NAMES).filter(k => k && k !== H.curName && k !== 'nowhere' && k in H.places));
    const e = veil('left:0;right:0;top:9vh;text-align:center;font:italic 16px Georgia,serif;letter-spacing:.05em;color:rgba(255,255,255,.72);text-shadow:0 0 9px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.6);transition:opacity 1.4s;padding:0 10vw');
    e.textContent = H.NAMES[n] + '.';
    requestAnimationFrame(() => { e.style.opacity = 1 });
    setTimeout(() => { e.textContent += ' no.' }, 2800); setTimeout(() => { e.style.opacity = 0 }, 4600); setTimeout(() => e.remove(), 6200);
  };
  // for a second, the page is the room before this one
  const ghost = () => {
    const n = names().pop(); if (!n) return tab();
    const e = veil('inset:0;display:flex;align-items:center;justify-content:center;transition:opacity .35s;font:italic 22px Georgia,serif;letter-spacing:.08em;color:rgba(255,255,255,.5);text-shadow:0 0 14px rgba(0,0,0,.6);text-align:center;padding:0 10vw;box-sizing:border-box');
    const bg = document.createElement('div'); bg.style.cssText = `position:absolute;inset:0;z-index:-1;opacity:.2;background:${H.places[n].color || '#888'}`; e.append(bg, H.NAMES[n]);
    requestAnimationFrame(() => { e.style.opacity = 1 });
    setTimeout(() => { e.style.opacity = 0 }, 1000); setTimeout(() => e.remove(), 1500);
  };
  const voices = [tab, wrong, ghost];
  const mad = () => { setTimeout(mad, 150000 + Math.random() * 210000); if (!quiet()) H.pick(voices)() };
  setTimeout(mad, 100000 + Math.random() * 80000);
}
