/* =========================================================
   core.js — shared museum shell, loaded on every page.
   Handles: archive menu, door-seam transitions, opt-in sound,
   visit progress (localStorage), pointer parallax, glass cases,
   scroll reveals and a screen-reader announcer.
   Exposes window.M2099 for the page scripts.
   ========================================================= */
(function () {
  'use strict';

  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'i2099.';
  const page = document.body.dataset.page || 'index';

  /* The 13 exhibit rooms that count toward progress (map + office don't). */
  const ROOMS = ['index', 'artifact', 'communication', 'language-lab', 'identity', 'emotion', 'theatre',
    'attention-machine', 'ai-gallery', 'footprints', 'human-archive', 'future-postcard', 'lives'];

  /* ---------- safe localStorage helpers ---------- */
  function load(k, fallback) {
    try { const v = localStorage.getItem(KEY + k); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  /* ---------- progress + visitor timeline ---------- */
  const visited = load('visited', {});
  if (!visited[page]) visited[page] = Date.now();
  save('visited', visited);
  const path = load('path', []);
  if (!path.length || path[path.length - 1].p !== page) {
    path.push({ p: page, t: Date.now() });
    save('path', path.slice(-40));
  }
  const seenCount = ROOMS.filter(r => visited[r]).length;
  document.querySelectorAll('.prog').forEach(el => { el.textContent = seenCount + ' / ' + ROOMS.length + ' rooms visited'; });
  document.querySelectorAll('.archnav a[data-room]').forEach(a => { if (visited[a.dataset.room]) a.classList.add('seen'); });

  /* ---------- screen-reader announcer ---------- */
  const live = document.createElement('div');
  live.className = 'vh'; live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function say(text) { live.textContent = ''; setTimeout(() => { live.textContent = text; }, 60); }

  /* ---------- archive menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('archnav');
  if (menuBtn && nav) {
    const setMenu = open => {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      if (open) nav.querySelector('a').focus();
    };
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', e => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && e.target !== menuBtn && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- door-seam transition between rooms ---------- */
  const seam = document.querySelector('.seam');
  if (seam) {
    window.addEventListener('pageshow', e => { if (e.persisted) seam.classList.remove('shut'); });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || RM || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || /^(https?:|mailto:)/.test(href)) return;
      e.preventDefault();
      sfx('latch');
      seam.classList.add('shut');
      setTimeout(() => { window.location.href = href; }, 520);
    });
  }

  /* ---------- sound ----------
     Effects (short sounds that answer a click) are on by default and can be muted.
     Room tone (the looping <audio> hum) is opt-in. Both choices are remembered. */
  const hum = document.getElementById('hum');
  const fxBtn = document.getElementById('snd'), toneBtn = document.getElementById('roomtone');
  let fxOn = load('fx', true), humOn = load('hum', false);
  let actx = null;

  function fade(target) {
    if (!hum) return;
    const step = () => {
      const d = target - hum.volume;
      if (Math.abs(d) < 0.02) { hum.volume = target; if (target === 0) hum.pause(); return; }
      hum.volume = Math.min(1, Math.max(0, hum.volume + Math.sign(d) * 0.02));
      requestAnimationFrame(step);
    };
    step();
  }
  function paint() {
    if (fxBtn) { fxBtn.setAttribute('aria-pressed', String(fxOn)); fxBtn.querySelector('.t').textContent = fxOn ? 'Effects on' : 'Effects off'; }
    if (toneBtn) { toneBtn.setAttribute('aria-pressed', String(humOn)); }
  }
  function applyHum() {
    if (!hum) return;
    if (humOn) { hum.volume = 0; hum.play().then(() => fade(0.35)).catch(() => {}); } else fade(0);
  }
  if (fxBtn) fxBtn.addEventListener('click', () => { fxOn = !fxOn; save('fx', fxOn); paint(); if (fxOn) play('key'); });
  if (toneBtn) toneBtn.addEventListener('click', () => { humOn = !humOn; save('hum', humOn); paint(); applyHum(); });
  paint();
  if (humOn) document.addEventListener('pointerdown', applyHum, { once: true }); // browsers need a gesture first

  /* recorded effects (assets/audio/*.mp3, all made for this project) */
  const bank = {};
  function play(name, opt) {
    opt = opt || {};
    if (!fxOn && !opt.force) return;
    try {
      bank[name] = bank[name] || new Audio('assets/audio/' + name + '.mp3');
      const a = bank[name].cloneNode();
      a.volume = opt.vol === undefined ? 0.8 : opt.vol;
      if (opt.rate) { a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = opt.rate; }
      a.play().catch(() => {});
    } catch (e) { /* audio unavailable */ }
  }
  function preload(names) { names.forEach(n => { bank[n] = new Audio('assets/audio/' + n + '.mp3'); bank[n].preload = 'auto'; }); }

  /* tiny synthesised interface sounds */
  function sfx(kind, force) {
    if (kind === 'stamp') return play('stamp', { force });
    if (!fxOn && !force) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      const presets = {
        latch: [220, 90, 'square', 0.035, 0.12],
        scan: [880, 1760, 'sine', 0.025, 0.35],
        tick: [1200, 1200, 'triangle', 0.025, 0.04],
        glass: [2400, 1800, 'sine', 0.03, 0.5]
      };
      const [f1, f2, type, vol, dur] = presets[kind] || presets.tick;
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* audio unavailable */ }
  }

  /* ---------- pointer parallax (sets --px / --py from -1 to 1) ---------- */
  if (!RM) {
    let raf = 0, nx = 0, ny = 0;
    window.addEventListener('pointermove', e => {
      nx = (e.clientX / window.innerWidth) * 2 - 1; ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--px', nx.toFixed(3));
        document.documentElement.style.setProperty('--py', ny.toFixed(3));
        raf = 0;
      });
    }, { passive: true });
  }

  /* ---------- glass display cases ---------- */
  document.querySelectorAll('.case').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
    const latch = c.querySelector('.latch');
    if (latch) latch.addEventListener('click', () => {
      c.classList.add('open'); latch.setAttribute('aria-expanded', 'true');
      sfx('latch'); setTimeout(() => sfx('glass'), 250);
      c.dispatchEvent(new CustomEvent('caseopen'));
      const next = c.querySelector('[data-after-open]');
      if (next) setTimeout(() => next.focus(), 700);
    });
  });

  /* ---------- scroll reveal ---------- */
  const rev = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    rev.forEach(el => io.observe(el));
  } else rev.forEach(el => el.classList.add('in'));

  /* ---------- 3D tilt + moving glare on exhibit surfaces (mouse only) ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!RM && finePointer) {
    document.querySelectorAll('.label, .specplate, .plate, .drawer').forEach(el => {
      if (el.closest('.stage3d, .hall-stage .sign')) return;
      el.classList.add('tilt');
      const g = document.createElement('span'); g.className = 'glare'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g);
      const max = el.classList.contains('drawer') ? 9 : 5;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add('tilting');
        el.style.setProperty('--ty', ((x - 0.5) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--tx', ((0.5 - y) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--sx', ((x - 0.5) * 30).toFixed(1));
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('tilting'); el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg');
      });
    });

    /* scanner reticle */
    const ret = document.createElement('div'); ret.className = 'reticle off'; ret.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ret);
    const HOT = 'a, button, input, select, textarea, label, [role="slider"], [role="button"], .tile, .jar, .spine, canvas, .stage3d, .dial';
    window.addEventListener('pointermove', e => {
      ret.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      ret.classList.remove('off');
      ret.classList.toggle('on', !!(e.target.closest && e.target.closest(HOT)));
    }, { passive: true });
    document.addEventListener('pointerleave', () => ret.classList.add('off'));
  }

  window.M2099 = { RM, load, save, say, sfx, play, preload, ROOMS, visited, page };
})();
