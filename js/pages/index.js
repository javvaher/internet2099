/* Foyer: boot text, drag-to-reconstruct puzzle, door seam, scroll camera, drawer stamps */
(function () {
  'use strict';
  const { RM, load, save, say, sfx, visited } = window.M2099;
  const intro = document.getElementById('intro');
  const board = document.getElementById('board');
  const msg = document.getElementById('recon-msg');
  const enter = document.getElementById('enter');
  const auto = document.getElementById('auto');
  const trace = document.getElementById('trace');
  const N = 3;
  let tiles = [], placed = 0;

  /* ---------- 1. boot text, typed line by line ---------- */
  const lines = ['MEDH ARCHIVE SYSTEM v.71', 'ACCESS LEVEL: VISITOR', 'SEARCHING SEDIMENT LAYER 2026…',
    'FRAGMENT FOUND · INTEGRITY 41%', 'RECONSTRUCTION REQUIRED'];
  const boot = document.getElementById('boot');
  lines.forEach((l, i) => {
    const s = document.createElement('span');
    s.textContent = '> ' + l; s.style.animationDelay = (RM ? 0 : 0.35 * i) + 's';
    boot.appendChild(s);
  });

  /* ---------- 2. the puzzle ---------- */
  function size() { return board.getBoundingClientRect().width / N; }

  function build() {
    board.innerHTML = ''; tiles = []; placed = 0;
    board.classList.remove('whole'); enter.hidden = true; auto.hidden = false;
    const t = size();
    for (let i = 0; i < N * N; i++) {
      const b = document.createElement('button');
      const col = i % N, row = Math.floor(i / N);
      b.type = 'button'; b.className = 'tile';
      b.setAttribute('aria-label', 'Scan tile ' + (i + 1) + ' of 9');
      b.style.backgroundPosition = (-col * t) + 'px ' + (-row * t) + 'px';
      b.dataset.col = col; b.dataset.row = row;
      scatter(b, t);
      board.appendChild(b); tiles.push(b);
      enableDrag(b);
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); place(b); } });
    }
  }
  function scatter(b, t) {
    // throw tiles to the left and right of the board, kept inside the window
    const r = board.getBoundingClientRect(), s = r.width;
    const minX = -r.left + 8, maxX = window.innerWidth - r.left - t - 8;
    const minY = Math.max(-r.top + 70, -t * 0.6), maxY = Math.min(window.innerHeight - r.top - t - 8, s - t * 0.2);
    const leftRoom = -t * 1.1 - minX, rightRoom = maxX - (s + t * 0.1);
    let x;
    if (leftRoom > 0 && rightRoom > 0) x = Math.random() < 0.5 ? minX + Math.random() * leftRoom : s + t * 0.1 + Math.random() * rightRoom;
    else x = minX + Math.random() * (maxX - minX); // narrow screens: anywhere
    b.style.left = x + 'px';
    b.style.top = (minY + Math.random() * Math.max(0, maxY - minY)) + 'px';
    b.style.transform = 'rotate(' + (Math.random() * 24 - 12) + 'deg)';
  }
  function place(b) {
    if (b.classList.contains('placed')) return;
    const t = size();
    b.classList.add('placed'); b.style.transform = 'none';
    b.style.left = (b.dataset.col * t) + 'px'; b.style.top = (b.dataset.row * t) + 'px';
    b.setAttribute('aria-disabled', 'true');
    placed++; sfx('tick');
    msg.textContent = 'Fragment integrity: ' + Math.round(41 + placed / 9 * 59) + '%';
    if (placed === N * N) complete();
  }
  function enableDrag(b) {
    let sx, sy, ox, oy, moved = false;
    b.addEventListener('pointerdown', e => {
      if (b.classList.contains('placed')) return;
      b.setPointerCapture(e.pointerId); b.classList.add('drag');
      sx = e.clientX; sy = e.clientY; ox = parseFloat(b.style.left); oy = parseFloat(b.style.top); moved = false;
    });
    b.addEventListener('pointermove', e => {
      if (!b.classList.contains('drag')) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      b.style.left = (ox + dx) + 'px'; b.style.top = (oy + dy) + 'px';
    });
    const end = () => {
      if (!b.classList.contains('drag')) return;
      b.classList.remove('drag');
      const t = size();
      const near = Math.hypot(parseFloat(b.style.left) - b.dataset.col * t, parseFloat(b.style.top) - b.dataset.row * t) < t * 0.4;
      if (near || !moved) place(b); // a tap also places the tile, so touch users are never stuck
    };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  }
  function complete() {
    board.classList.add('whole'); sfx('scan');
    msg.innerHTML = 'Recovered: a lock screen, c. 2026. One unread message from “Mama”: <em>did you eat?</em><br>' +
      '<span class="truth s" style="margin-top:.6rem">Archive note · speculative</span> “Mama” appears on 71% of recovered terminals. We believe she was a deity.';
    auto.hidden = true; enter.hidden = false; enter.focus();
    say('Artifact reconstructed. A message from Mama: did you eat?');
  }
  auto.addEventListener('click', () => tiles.forEach((b, i) => setTimeout(() => place(b), RM ? 0 : i * 120)));

  /* ---------- 3. trace becomes a door seam, museum opens ---------- */
  function openMuseum(instant) {
    save('introDone', true);
    const finish = () => {
      intro.classList.add('done'); intro.setAttribute('aria-hidden', 'true');
      document.getElementById('s1').querySelector('h1').setAttribute('tabindex', '-1');
      document.getElementById('s1').querySelector('h1').focus({ preventScroll: true });
    };
    if (instant || RM) return finish();
    trace.classList.add('run'); sfx('scan');
    const seam = document.querySelector('.seam');
    setTimeout(() => { seam.classList.add('shut'); }, 900);
    setTimeout(() => { finish(); window.scrollTo(0, 0); seam.classList.remove('shut'); trace.classList.remove('run'); }, 1500);
  }
  enter.addEventListener('click', () => openMuseum(false));
  document.getElementById('skip').addEventListener('click', () => openMuseum(true));
  document.getElementById('replay').addEventListener('click', () => {
    intro.classList.remove('done'); intro.removeAttribute('aria-hidden'); window.scrollTo(0, 0); build();
    tiles[0].focus();
  });

  if (load('introDone', false)) { intro.classList.add('done'); intro.setAttribute('aria-hidden', 'true'); }
  build();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!intro.classList.contains('done') && placed === 0) build(); }, 200); });

  /* ---------- 4. scroll-driven camera through the hall ---------- */
  const hall = document.getElementById('hall'), stage = document.getElementById('stage');
  const s1 = document.getElementById('s1'), s2 = document.getElementById('s2'), s3 = document.getElementById('s3');
  if (RM) {
    hall.classList.add('static'); s2.classList.remove('off'); s3.classList.remove('off'); s3.style.setProperty('--p2', 1);
  } else {
    let ticking = false;
    const update = () => {
      const r = hall.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (hall.offsetHeight - window.innerHeight)));
      stage.style.setProperty('--p', p.toFixed(3));
      s1.classList.toggle('off', p > 0.22);
      s2.classList.toggle('off', p < 0.25 || p > 0.52);
      const p2 = Math.min(1, Math.max(0, (p - 0.55) / 0.3));
      s3.style.setProperty('--p2', p2.toFixed(3));
      s3.classList.toggle('off', p2 < 0.6);
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
  /* ---------- 5. the 3D glass vitrine: orbits with the pointer, latch opens it ---------- */
  const v3d = document.getElementById('v3d'), vlatch = document.getElementById('vlatch');
  vlatch.addEventListener('click', () => {
    v3d.classList.add('open'); vlatch.setAttribute('aria-expanded', 'true');
    sfx('latch'); setTimeout(() => sfx('glass'), 300);
    say('The case is open. Terminal 0417 glides toward you.');
    setTimeout(() => { const n = document.querySelector('[data-after-open]'); if (n) n.focus({ preventScroll: true }); }, 900);
  });
  if (!RM) {
    v3d.classList.add('live');
    let t0 = performance.now(), pointerSeen = 0;
    window.addEventListener('pointermove', () => { pointerSeen = performance.now(); }, { passive: true });
    const orbit = now => {
      const css = getComputedStyle(document.documentElement);
      let px = parseFloat(css.getPropertyValue('--px')) || 0, py = parseFloat(css.getPropertyValue('--py')) || 0;
      if (now - pointerSeen > 2500) { px = Math.sin((now - t0) / 2600) * 0.6; py = 0; } // idle: slow sway
      const vy = -22 + px * 28, vx = -13 + py * 5;
      v3d.style.setProperty('--vy', vy.toFixed(2) + 'deg');
      v3d.style.setProperty('--vx', vx.toFixed(2) + 'deg');
      v3d.style.setProperty('--gl', (50 + vy * 1.6).toFixed(1) + '%');
      requestAnimationFrame(orbit);
    };
    requestAnimationFrame(orbit);
  }

  /* ---------- 6. dust drifting through the light beams ---------- */
  const dust = document.getElementById('dust');
  if (dust && !RM) {
    const dc = dust.getContext('2d');
    let parts = [];
    const size = () => {
      dust.width = dust.clientWidth; dust.height = dust.clientHeight;
      parts = Array.from({ length: 90 }, () => ({ x: Math.random() * dust.width, y: Math.random() * dust.height, r: Math.random() * 1.4 + 0.3, vx: (Math.random() - 0.5) * 0.15, vy: -Math.random() * 0.18 - 0.03, a: Math.random() * 6 }));
    };
    size(); window.addEventListener('resize', size);
    const beams = [0.18, 0.47, 0.76];
    const tick = () => {
      dc.clearRect(0, 0, dust.width, dust.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a += 0.02;
        if (p.y < -5) { p.y = dust.height + 5; p.x = Math.random() * dust.width; }
        const near = Math.min(...beams.map(b => Math.abs(p.x / dust.width - b)));
        const lit = Math.max(0.08, 1 - near * 7);
        dc.globalAlpha = lit * (0.5 + 0.5 * Math.sin(p.a));
        dc.fillStyle = '#dff8f6'; dc.beginPath(); dc.arc(p.x, p.y, p.r, 0, 7); dc.fill();
      });
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* ---------- 5. stamp visited drawers ---------- */
  document.querySelectorAll('.drawer').forEach(d => {
    if (visited[d.dataset.room] && d.dataset.room !== 'index') {
      const s = document.createElement('span'); s.className = 'seen'; s.textContent = 'VISITED'; d.appendChild(s);
    }
  });
})();
