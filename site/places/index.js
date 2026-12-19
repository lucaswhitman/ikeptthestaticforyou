// The old page: an ordinary homepage from long ago that rots while you read it.
{
  let rot = 0;
  const ROT = [...'░▒▓█¿¡ǝɐɹʇʎ~#@%&*†‡§¶∆◊'];
  const COMB = ['\u0336', '\u0337', '\u0338', '\u0334', '\u0335', '\u0489', '\u0315', '\u031b'];
  const RING = ['garden', 'sea', 'radio', 'snow', 'rooms', 'nowhere/webring'];
  H.place('index', {
    title: 'welcome!!', color: '#0000ee',
    enter() {
      const m = H.mem; m.guest = m.guest || [];
      rot = Math.min(.5, m.indexRot || 0);
      let fell = false;
      const fmt = d => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      const root = H.el('div', 'overflow:auto;background:#c0c0c0;color:#000;font:16px "Times New Roman",Times,serif;user-select:text;-webkit-user-select:text;touch-action:pan-y;cursor:auto;padding:12px 18px;box-sizing:border-box');
      root.innerHTML = `<center>
<h1><font color="#000080" face="Comic Sans MS, cursive">~*~ WELCOME ~*~</font></h1>
<marquee scrollamount="3"><font color="#800000">this page has been under construction since 1997 ... it will never be finished ... thank you for visiting ... thank you for visiting ... thank you for</font></marquee>
<p>You are visitor number <font face="Courier New" style="background:#000;color:#0f0;padding:1px 4px">0000001</font></p>
${m.visits > 1 ? '<p><small>(you have always been visitor number 0000001)</small></p>' : ''}
<hr width="70%">
<table border="1" cellpadding="8" bgcolor="#ffffcc"><tr><td>
<b>My Favorite Places On The Web:</b>
<ul style="text-align:left">
<li><a href="#/radio">my radio</a> <span class="new">NEW!</span></li>
<li><a href="#/garden">pictures of my garden</a></li>
<li><a href="#/sea">vacation photos (1998)</a></li>
<li><a href="#/nowhere/cool-links">cool links</a></li>
<li><a href="#/nowhere/my-friends-page">my friend's page</a></li>
<li><a href="#/nowhere/about-me">about me</a></li>
<li><a href="#/sigil">my collection of symbols</a></li>
<li><a href="#/kitchen">my moms recipes</a> <span class="new">NEW!</span></li>
<li><a href="#/orbit">pictures from space</a></li>
</ul></td></tr></table>
<p>&lt;&lt; <a href="#/${H.fresh(RING)}">prev</a> | the ring | <a href="#/${H.fresh(RING)}">next</a> &gt;&gt;</p>
<hr width="70%">
<h3>Sign My Guestbook!</h3>
<div id="gb"></div>
<input id="gi" maxlength="120" size="30"> <button id="gs">Sign</button>
<p><small>last updated: ${m.prev ? fmt(m.prev) : 'never'}</small></p>
<p><small>best viewed with your eyes closed</small></p>
<br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br><br>
<p><font color="#a0a0a0" size="1">you scrolled all the way down here. nobody does that.</font></p>
</center>`;
      const gb = root.querySelector('#gb'), gi = root.querySelector('#gi');
      const book = () => {
        gb.innerHTML = '';
        if (!m.guest.length) { gb.innerHTML = '<p><i>no one has signed yet.</i></p>'; return }
        for (const e of m.guest) { const p = document.createElement('p'); p.innerHTML = `<i>${fmt(e.at)}</i> \u2014 visitor #0000001 wrote: `; p.appendChild(document.createTextNode(e.t)); gb.appendChild(p) }
      };
      book();
      const sign = () => { const t = gi.value.trim(); if (!t) return; m.guest.push({ t, at: Date.now() }); H.lose('signed', t, 'index'); gi.value = ''; book() };
      root.querySelector('#gs').onclick = sign; gi.onkeydown = e => { if (e.key === 'Enter') sign() };
      const texts = () => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) if (w.currentNode.nodeValue.trim()) a.push(w.currentNode); return a };
      const decay = k => {
        const ns = texts(); if (!ns.length) return;
        for (let i = 0; i < k; i++) {
          const n = H.pick(ns), v = n.nodeValue, j = Math.random() * v.length | 0; if (v[j] === ' ') continue;
          n.nodeValue = v.slice(0, j) + (Math.random() < .5 ? H.pick(ROT) : v[j] + H.pick(COMB)) + v.slice(j + 1);
        }
      };
      decay(rot * 300 | 0);
      H.on(root, 'scroll', () => { rot += .0015 });
      // first click on a link only starts it loading, the way they used to: it goes red, the status bar says where. click again to go
      const bar = H.el('div', 'position:absolute;left:0;right:0;top:auto;bottom:0;height:auto;background:#c0c0c0;border-top:2px solid #fff;font:12px "MS Sans Serif",Arial,sans-serif;padding:2px 8px;color:#000;display:none;pointer-events:none'); H.track(() => clearInterval(bar.iv));
      H.on(root, 'click', e => { const a = e.target.closest('a'); if (!a) { H.disarm(); return } const h = a.getAttribute('href'); if (H.arm(h)) return; e.preventDefault();
        root.querySelectorAll('a').forEach(o => { o.style.color = ''; o.style.textDecoration = '' }); a.style.color = '#f00'; a.style.textDecoration = 'underline wavy';
        const to = h.replace(/^#\/?/, ''), nm = H.NAMES[to.split('/')[0]] || to; bar.style.display = ''; bar.textContent = 'Opening page ' + nm + '...'; H.blip(1200, .08, .03, 'square');
        let k = 0; clearInterval(bar.iv); bar.iv = setInterval(() => { k++; bar.textContent = k < 6 ? 'Opening page ' + nm + '.'.repeat(1 + k % 3) + '  (' + (k * 17 % 100) + '% of 1 item)' : 'Document: Not Done. click again'; if (k > 12) clearInterval(bar.iv) }, 600);
      });
      H.on(root, 'pointerdown', e => { if (!e.target.closest('a,input,button')) { rot += .03; decay(12) } });   // touching it makes it rot faster
      H.every(500, () => {
        rot += .004; decay(1 + rot * 10 | 0);
        root.style.filter = `blur(${Math.max(0, rot - .45) * 3}px) contrast(${1 + rot * .6}) sepia(${rot * .6})`;
        root.style.letterSpacing = rot * 2 + 'px';
        if (rot > .55 && Math.random() < .1) { const a = H.pick([...root.querySelectorAll('a')]); if (a) a.href = '#/' + H.pick(['nowhere/' + H.word(), 'lost', 'snow', 'under', 'library', 'machine']) }
        if (rot > .7 && Math.random() < .08) root.scrollTop += 40;
        if (rot > .8 && Math.random() < .05) H.whisper('welcome!!'.split('').map(c => Math.random() < rot - .5 ? H.pick(ROT) : c).join(''));
        if (rot >= 1 && !fell) {
          fell = true;
          root.style.transition = 'transform 5s cubic-bezier(.6,0,1,1),opacity 5s';
          root.style.transform = 'translateY(110vh) rotate(4deg)'; root.style.opacity = '.4';
          H.after(4500, () => H.go('snow'));
        }
      });
    },
    sound(ac, bus) {
      // the machine it was made on: a fan, a tube, a disk that still looks for things
      const fg = H.gain(.09, bus), ff = H.filter('bandpass', 330, .8, fg); H.noise(ff); H.lfo(.05, 40, ff.frequency); H.lfo(.13, .015, fg.gain);
      H.osc('sine', 60, H.gain(.018, bus)); H.osc('sine', 15734 / 2, H.gain(.0015, bus));
      H.sometimes(5000, 16000, () => { let w = 0; for (let i = 0, n = 3 + Math.random() * 9; i < n; i++) { H.thud(2600 + Math.random() * 1400, .025, .05, H.bus, w); w += .04 + Math.random() * .09 } });
      // the page had music, the kind that started by itself. it still plays; it rots with the rest
      const tune = [0, 4, 7, 12, 11, 7, 4, 7, 0, 5, 9, 12, 9, 5, 2, -1], mg = H.filter('lowpass', 1700, 1, H.gain(.5, bus)); let n = 0;
      H.every(520, () => { if (document.hidden) return; const k = n++ % (tune.length + 6); if (k >= tune.length || Math.random() < rot * .5) return;   // a rest before it comes round again; and notes go missing
        H.blip(392 * Math.pow(2, (tune[k] + (Math.random() - .5) * rot * 2.5) / 12), .45, .013, 'square', mg); if (!(k % 4)) H.blip(k < 8 ? 98 : 130.8, .9, .012, 'triangle', mg) });
      // someone else is trying to get online
      const far = H.filter('lowpass', 1500, .7, bus);
      H.sometimes(20000, 60000, () => [1650, 1850, 1650, 2225, 1070, 1270].forEach((f, i) => H.blip(f, .35, .004, 'sine', far, i * .33)));
    },
    leave() { H.mem.indexRot = rot >= 1 ? .1 : rot; H.save() }
  });
}
