/* Finale: a night city whose windows release message "lanterns".
   Click anywhere in the sky: the nearest lantern flies to you and opens as a message preview. */
(function () {
  'use strict';
  const { load, play, preload, say, RM } = window.M2099;
  const $ = id => document.getElementById(id);
  preload(['message']);

  const STORIES = [
    { from: 'To: Prof. Muhammad Anwar', t: '02:14', msg: 'Thank you for teaching us how the web is built. We built a museum with it.', cap: 'Sent the night before a submission. Of all the messages that semester, this is the one the archive chose to keep.', prof: true },
    { from: 'Sara', t: '01:12', msg: 'home safe ❤️', cap: 'Three people could finally go to sleep.' },
    { from: 'Teta', t: '08:03', msg: '[sticker: a smiling sun]', cap: 'She learned to send stickers, and sent this one every morning for a year.' },
    { from: 'Family 🌙', t: '22:40', msg: 'Group renamed to “❤️”', cap: 'The 47th, and final, name of the group.' },
    { from: 'Ms. Huda', t: '15:20', msg: 'Well done. I knew you could.', cap: 'Kept as a screenshot for nine years.' },
    { from: 'Noor', t: '21:00', msg: 'pressing play in 3… 2… 1…', cap: 'Two friends, two cities, one film, paused together.' },
    { from: 'Drafts', t: '—', msg: 'I’m sorry about what I said.', cap: 'Saved. Never sent.' },
    { from: 'Ahmed', t: '04:17', msg: '🎤 Voice note · 0:31', cap: 'Rain on a window, sent with no words at all.' },
    { from: 'Reminder', t: 'Fri 17:00', msg: 'call Baba', cap: 'It repeated every Friday.' },
    { from: 'Shared list', t: '18:45', msg: 'milk · bread · something nice for Mama', cap: 'A shopping list edited by three people.' },
    { from: 'Camera roll', t: '14:02', msg: '📷 an empty classroom', cap: 'Taken on the last day of school.' },
    { from: 'Unknown number', t: '09:30', msg: 'sorry, wrong number! happy birthday anyway 🎂', cap: 'Twelve years of birthday messages followed.' },
    { from: 'Baba', t: '03:02', msg: 'It’s a girl.', cap: 'The phone had been kept on loud all night, waiting.' }
  ];
  const pc = load('postcard', null);
  if (pc) STORIES.splice(3, 0, { from: pc.sig || 'You', t: 'sealed', msg: pc.msg, cap: 'Your postcard, sealed until ' + pc.yr + '.', mine: true });
  const COLORS = ['#2f8f86', '#8a5aa8', '#2f6f9a', '#a8604a', '#5a7a3a', '#6b7079'];

  /* catalogue: keyboard / screen-reader way in */
  const cat = $('catalogue');
  STORIES.forEach((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = s.from + ': “' + s.msg + '”' + (s.mine ? ' (your postcard)' : '');
    b.addEventListener('click', () => { const r = night.getBoundingClientRect(); night.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); catchAt(r.width / 2, r.height * 0.42, i); });
    li.appendChild(b); cat.appendChild(li);
  });

  /* ---------- the canvas city ---------- */
  const night = $('night'), cv = $('city'), c = cv.getContext('2d'), layer = $('catch');
  let W = 0, H = 0, dpr = 1, stars = [], blds = [], lanterns = [], horizon = 0, t0 = performance.now(), flying = null;
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = night.clientWidth; H = night.clientHeight; horizon = H * 0.72;
    cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 3;
    stars = Array.from({ length: 160 }, () => ({ x: rnd() * W, y: rnd() * horizon * 0.8, r: rnd() * 1 + 0.2, p: rnd() * 6 }));
    blds = [];
    [[0.55, '#0f1a24', 0.35], [0.8, '#0a121a', 0.55], [1, '#05080c', 0.8]].forEach(([depth, col, lit], L) => {
      let x = -20;
      while (x < W + 20) {
        const w = 26 + rnd() * 60 * depth, h = (40 + rnd() * 170) * depth + (L === 0 ? 50 : 0);
        const wins = [];
        for (let wy = 8; wy < h - 6; wy += 9 * depth + 3) for (let wx = 5; wx < w - 6; wx += 7 * depth + 3)
          if (rnd() < lit * 0.5) wins.push({ x: wx, y: wy, on: rnd() < 0.7, warm: rnd() < 0.8 });
        blds.push({ x, w, h, depth, col, wins, L });
        x += w + rnd() * 6;
      }
    });
    if (!lanterns.length) for (let i = 0; i < 34; i++) lanterns.push(newLantern(true));
  }
  function newLantern(anywhere) {
    const z = 0.45 + Math.random() * 0.8;
    return { x: Math.random() * W, y: anywhere ? Math.random() * horizon : horizon - 20 + Math.random() * 40, z,
      vy: 0.12 + z * 0.25, sway: Math.random() * 6, gold: Math.random() < 0.12 };
  }
  function bubble(x, y, s, glow, gold) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.shadowColor = gold ? 'rgba(255,190,110,.9)' : 'rgba(255,214,150,.8)'; c.shadowBlur = glow;
    const g = c.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, gold ? '#ffe2a6' : '#fff1d6'); g.addColorStop(1, gold ? '#e8a54e' : '#f2b86a');
    c.fillStyle = g; c.beginPath();
    c.moveTo(-9, -7); c.arcTo(9, -7, 9, 7, 5); c.arcTo(9, 7, -9, 7, 5); c.lineTo(-3, 7); c.lineTo(-7, 11); c.lineTo(-6, 7); c.arcTo(-9, 7, -9, -7, 5); c.arcTo(-9, -7, 9, -7, 5);
    c.fill(); c.restore();
  }
  function frame(now) {
    const t = (now - t0) / 1000;
    // sky
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#03050a'); g.addColorStop(0.45, '#0a1522'); g.addColorStop(0.7, '#1b3340'); g.addColorStop(0.72, '#06090d'); g.addColorStop(1, '#020305');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const hg = c.createRadialGradient(W * 0.5, horizon, 0, W * 0.5, horizon, W * 0.6);
    hg.addColorStop(0, 'rgba(255,170,90,.18)'); hg.addColorStop(1, 'transparent'); c.fillStyle = hg; c.fillRect(0, 0, W, H);
    stars.forEach(s => { c.globalAlpha = 0.3 + 0.3 * Math.sin(t * 1.2 + s.p); c.fillStyle = '#dfeef5'; c.fillRect(s.x, s.y, s.r, s.r); });
    c.globalAlpha = 1;
    // moon
    c.shadowColor = 'rgba(240,235,220,.6)'; c.shadowBlur = 30; c.fillStyle = '#efe9da'; c.beginPath(); c.arc(W * 0.82, H * 0.16, 16, 0, 7); c.fill(); c.shadowBlur = 0;
    // lanterns behind the nearest buildings
    lanterns.forEach((l, i) => {
      if (l === flying?.l) return;
      if (!RM) { l.y -= l.vy; l.x += Math.sin(t * 0.8 + l.sway) * 0.15; }
      if (l.y < -20) lanterns[i] = newLantern(false);
      const fadeIn = Math.min(1, (horizon - l.y) / 60);
      c.globalAlpha = Math.max(0, fadeIn) * (0.45 + l.z * 0.5);
      bubble(l.x, l.y, l.z * 1.1, 14 * l.z, l.gold);
    });
    c.globalAlpha = 1;
    // buildings + windows
    blds.forEach(b => {
      const top = horizon - b.h;
      c.fillStyle = b.col; c.fillRect(b.x, top, b.w, b.h + 2);
      const ws = 3.2 * b.depth + 1;
      b.wins.forEach(w => {
        if (!RM && Math.random() < 0.0006) w.on = !w.on;
        if (!w.on) return;
        c.fillStyle = w.warm ? 'rgba(255,196,120,' + (0.35 + b.depth * 0.5) + ')' : 'rgba(150,230,230,' + (0.3 + b.depth * 0.4) + ')';
        c.fillRect(b.x + w.x, top + w.y, ws, ws * 1.3);
      });
    });
    // water with reflections
    c.fillStyle = 'rgba(8,16,22,.9)'; c.fillRect(0, horizon, W, H - horizon);
    blds.forEach(b => {
      if (b.L !== 2) return;
      b.wins.forEach((w, k) => {
        if (!w.on || k % 3) return;
        const y = horizon + (b.h - w.y) * 0.35 + Math.sin(t * 2 + k) * 1.5;
        if (y > H) return;
        c.fillStyle = 'rgba(255,196,120,.12)'; c.fillRect(b.x + w.x - 2 + Math.sin(t * 3 + k) * 2, y, 8, 1.5);
      });
    });
    // a lantern flying to the visitor
    if (flying) {
      const k = Math.min(1, (now - flying.t) / 450), e = 1 - Math.pow(1 - k, 3);
      const x = flying.x0 + (flying.x1 - flying.x0) * e, y = flying.y0 + (flying.y1 - flying.y0) * e;
      bubble(x, y, 1.2 + e * 1.4, 30, flying.l.gold);
      if (k >= 1) { const i = lanterns.indexOf(flying.l); if (i >= 0) lanterns[i] = newLantern(false); flying = null; }
    }
    if (!RM) requestAnimationFrame(frame);
  }

  /* ---------- catching a message ---------- */
  let next = 0;
  function catchAt(x, y, idx) {
    const s = STORIES[idx === undefined ? next++ % STORIES.length : idx];
    $('nhint').style.opacity = 0;
    // nearest lantern flies to the click
    let best = null, bd = Infinity;
    lanterns.forEach(l => { const d = Math.hypot(l.x - x, l.y - y); if (d < bd && l.y < horizon) { bd = d; best = l; } });
    if (best && !RM) flying = { l: best, x0: best.x, y0: best.y, x1: x, y1: y, t: performance.now() };
    const rip = document.createElement('span'); rip.className = 'ripple'; rip.style.left = x + 'px'; rip.style.top = y + 'px';
    layer.appendChild(rip); setTimeout(() => rip.remove(), 950);
    play('message', { vol: 0.75 });

    // the card opens from the click point, kept inside the sky
    const card = document.createElement('div');
    card.className = 'msgcard' + (s.mine || s.prof ? ' mine' : '');
    card.setAttribute('role', 'note');
    const cw = Math.min(300, W * 0.78), chh = 190;
    const left = Math.max(10, Math.min(W - cw - 10, x - cw / 2)), top = Math.max(40, Math.min(H - chh - 10, y - chh - 18));
    card.style.left = left + 'px'; card.style.top = top + 'px';
    card.style.setProperty('--ox', (x - left) + 'px'); card.style.setProperty('--oy', (y - top) + 'px');
    const col = s.mine || s.prof ? '#a8803a' : COLORS[s.from.length % COLORS.length];
    card.innerHTML = '<div class="mc-head"><span class="av" style="background:' + col + '">' + s.from.charAt(0) + '</span><b></b><time></time></div>' +
      '<div class="mc-msg"><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span></div><p class="mc-cap"></p>' +
      '<p class="mc-tag">' + (s.mine ? 'Your lantern · stored only on this device' : s.prof ? 'Recovered message · kept with gratitude' : 'Recovered message · fictional') + '</p>';
    card.querySelector('b').textContent = s.from;
    if (s.prof) card.querySelector('.av').textContent = 'MA'; card.querySelector('time').textContent = s.t;
    layer.appendChild(card);
    setTimeout(() => {
      const m = card.querySelector('.mc-msg'); m.innerHTML = ''; const sp = document.createElement('span'); sp.className = 'mc-text'; sp.textContent = s.msg; m.appendChild(sp);
      const cp = card.querySelector('.mc-cap'); cp.textContent = s.cap; requestAnimationFrame(() => cp.classList.add('on'));
      play('key', { vol: 0.35, rate: 1.1 });
    }, RM ? 0 : 900);
    say('Message from ' + s.from + ': ' + s.msg + '. ' + s.cap);
    const dismiss = () => { card.classList.add('out'); setTimeout(() => card.remove(), 500); };
    card.addEventListener('click', e => { e.stopPropagation(); dismiss(); });
    setTimeout(dismiss, 9000);
    const cards = layer.querySelectorAll('.msgcard:not(.out)');
    if (cards.length > 3) cards[0].classList.add('out'), setTimeout(() => cards[0].remove(), 500);
  }
  night.addEventListener('click', e => {
    const r = night.getBoundingClientRect();
    catchAt(e.clientX - r.left, e.clientY - r.top);
  });

  window.addEventListener('resize', () => { layout(); if (RM) frame(performance.now()); });
  layout(); requestAnimationFrame(frame);
})();
