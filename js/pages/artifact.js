/* Artifact inspector: 3D rotation, approach-to-wake, and seven working fictional apps */
(function () {
  'use strict';
  const { load, save, say, sfx, play, preload, RM } = window.M2099;
  preload(['key']);
  const $ = id => document.getElementById(id);
  const rig = $('rig'), stage = $('stage');

  /* ---------- museum labels for each part of the object ---------- */
  const LABELS = {
    terminal: ['Whole object', 'Early Personal Network Terminal',
      'Owners carried this object at all times. Scholars believe it was consulted more often than its owner blinked.',
      'A smartphone: a pocket computer with a touchscreen, camera, motion sensors and mobile internet. Smartphones became mainstream in the years after 2007.'],
    lock: ['Lock screen', 'The Waking Face',
      'Before entering the terminal, its owner was shown the time and a message from “Mama”. We think this was a daily blessing.',
      'The lock screen showed the time and new notifications before the owner unlocked the phone with a code, a fingerprint or their face.'],
    messages: ['Application · Messages', 'The Correspondence Chamber',
      'A ritual exchange. The elder asks about food; the young one answers with as few words as possible.',
      'Messaging apps carried text, photos and voice notes between people. Many showed when a message had been read.'],
    photos: ['Application · Photos', 'The Memory Wall',
      'Thousands of images per owner, most of them never looked at again. Food was photographed before eating, likely as a blessing.',
      'Phone cameras made photography constant. People photographed meals, notes, receipts and even other screens, to remember or to share.'],
    notes: ['Application · Notes', 'Private Scroll',
      'A scroll its owner never expected anyone to read. We are reading it anyway. (You may edit it. It stays on your device.)',
      'Notes apps stored short personal text, such as lists and reminders, on the device or in a cloud account.'],
    steps: ['Application · Steps', 'The Quota Ring',
      'Each owner was assigned 10,000 steps a day. An unfinished ring was displayed as a quiet public shame.',
      'Step counters used the phone’s motion sensors to estimate walking. 10,000 steps was a popular goal, not a universal medical rule.'],
    calc: ['Application · Calculator', 'The Arithmetic Oracle',
      'Even small sums were handed to the terminal. Mental arithmetic appears to have been reserved for emergencies.',
      'A basic calculator app came preinstalled on almost every phone. Try it: it works.'],
    alarms: ['Application · Alarms', 'The Waking Ceremony',
      'Five alarms, five minutes apart. Waking up was a negotiation conducted in several rounds.',
      'Setting several alarms a few minutes apart was a common habit, used as a backup against oversleeping and the snooze button.'],
    settings: ['Application · Settings', 'Hours of Devotion',
      'The terminal kept a daily record of how many hours its owner spent with it, and showed the number back to them.',
      'Phones offered “screen time” reports of daily use and settings such as dimming or dark mode to reduce glare at night.'],
    weather: ['Application · Weather', 'The Sky Oracle',
      'Each terminal predicted the sky above its owner. Owners checked it before leaving the house, then went out regardless.',
      'Weather apps showed forecasts from meteorological services. The numbers here are fictional, for a November evening in Sharjah.'],
    maps: ['Application · Maps', 'The Wayfinder',
      'Citizens could not find anything without asking the terminal. A small blue dot reassured them that they existed.',
      'Map apps used satellite positioning (GPS) to show where you were and to give directions.'],
    music: ['Application · Music', 'The Pocket Choir',
      'Owners carried thousands of songs and listened to the same twelve, mostly on buses.',
      'Music apps streamed or stored songs. The melody here is an original hummed tune made for this museum.'],
    calendar: ['Application · Calendar', 'The Book of Obligations',
      'Every hour was promised in advance. Free time itself had to be scheduled.',
      'Calendar apps kept events and reminders, often shared between family members or classmates.'],
    back: ['Reverse side', 'The Three Eyes',
      'Three glass eyes on the reverse. Owners pointed them at sunsets, food and themselves.',
      'Many phones of the 2020s had several rear cameras with different lenses, such as wide, ultra-wide and zoom.']
  };
  function label(key) {
    const [acc, t, s, v] = LABELS[key];
    $('a-acc').textContent = 'Acc. 2026.0417 · ' + acc;
    $('a-t').textContent = t; $('a-s').textContent = '“' + s + '”'; $('a-v').textContent = v;
  }
  label('terminal');

  /* ---------- rotation: drag, buttons, arrow keys ---------- */
  let ry = -18, rx = 8;
  // build a solid body: thin slices stacked through the phone's thickness
  // 8.75 mm deep body: 25 slices from back glass to front glass; the outer ones are darker (rounded edge)
  for (let z = -12; z <= 12; z++) {
    const sl = document.createElement('div'); sl.className = 'slice' + (Math.abs(z) >= 10 ? ' rim' : ''); sl.setAttribute('aria-hidden', 'true');
    sl.style.setProperty('--z', z + 'px'); rig.insertBefore(sl, rig.firstChild);
  }
  const shadow = document.createElement('div'); shadow.className = 'pshadow'; shadow.setAttribute('aria-hidden', 'true');
  stage.appendChild(shadow);
  const apply = () => {
    rig.style.setProperty('--ry', ry + 'deg'); rig.style.setProperty('--rx', rx + 'deg');
    const rad = ry * Math.PI / 180;
    stage.style.setProperty('--gl', (50 + ((ry % 360) + 360) % 360 / 3.6 - 50).toFixed(1) + '%');
    shadow.style.setProperty('--sx', (Math.sin(rad) * 24).toFixed(1) + 'px');
    shadow.style.setProperty('--sw', (0.55 + Math.abs(Math.cos(rad)) * 0.45).toFixed(2));
  };
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, input, textarea, a, label')) return;
    drag = { x: e.clientX, y: e.clientY, ry, rx }; rig.classList.add('dragging'); stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    ry = drag.ry + (e.clientX - drag.x) * 0.5;
    rx = Math.max(-35, Math.min(35, drag.rx - (e.clientY - drag.y) * 0.3));
    apply();
  });
  const stop = () => {
    if (!drag) return;
    drag = null; rig.classList.remove('dragging');
    const n = ((ry % 360) + 360) % 360;
    if (n > 100 && n < 260) label('back');
  };
  stage.addEventListener('pointerup', stop); stage.addEventListener('pointercancel', stop);
  apply();
  $('rl').addEventListener('click', () => { ry -= 30; apply(); });
  $('rr').addEventListener('click', () => { ry += 30; apply(); });
  let flipped = false;
  $('flip').addEventListener('click', () => {
    flipped = !flipped; ry += 180; apply(); sfx('glass');
    label(flipped ? 'back' : (current === 'home' || current === 'lock' || current === 'sleep' ? 'terminal' : current));
    say(flipped ? 'Terminal turned over. Three camera lenses on the back.' : 'Terminal turned to face you.');
  });

  /* ---------- icons (original designs, drawn in SVG) ---------- */
  const W = 'fill="#fff"';
  const APPS = [
    ['messages', 'Messages', 'linear-gradient(#67e88f,#22b45a)', '<path ' + W + ' d="M12 4C6.5 4 3 7.4 3 11.4c0 2.3 1.2 4.3 3.1 5.6-.2 1.3-.9 2.5-1.9 3.3 1.9.1 3.6-.6 4.8-1.6 1 .3 2 .4 3 .4 5.5 0 9-3.4 9-7.6S17.5 4 12 4z"/>'],
    ['photos', 'Photos', 'linear-gradient(#fdfdfd,#e9e9ee)', '<circle cx="16.5" cy="8" r="2.6" fill="#ffb02e"/><path fill="#3a8ee6" d="M3 19l5.5-7 4 4.6 2.6-2.9L21 19z"/><path fill="#2f6fb8" d="M8.5 12l4 4.6L10 19H3z"/>'],
    ['notes', 'Notes', 'linear-gradient(#ffffff,#f1f1f1)', '<rect x="3" y="3" width="18" height="5" rx="1.5" fill="#f5c400"/><path stroke="#c8c8cc" stroke-width="1.2" d="M5 12h14M5 15.5h14M5 19h9"/>'],
    ['steps', 'Activity', 'linear-gradient(#1c1c1e,#000)', '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#fa114f" stroke-width="2.6" stroke-dasharray="40 60" stroke-linecap="round" transform="rotate(-90 12 12)"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#92e82a" stroke-width="2.4" stroke-dasharray="22 40" stroke-linecap="round" transform="rotate(-90 12 12)"/>'],
    ['calc', 'Calculator', 'linear-gradient(#3a3a3c,#1c1c1e)', '<rect x="4" y="4" width="7" height="7" rx="2" fill="#a5a5a5"/><rect x="13" y="4" width="7" height="7" rx="2" fill="#ff9f0a"/><rect x="4" y="13" width="7" height="7" rx="2" fill="#505052"/><rect x="13" y="13" width="7" height="7" rx="2" fill="#ff9f0a"/>'],
    ['alarms', 'Clock', 'linear-gradient(#1c1c1e,#000)', '<circle cx="12" cy="12" r="8.6" fill="#fff"/><path stroke="#111" stroke-width="1.6" stroke-linecap="round" d="M12 12V6.8M12 12l3.6 2.1"/><circle cx="12" cy="12" r="1.2" fill="#ff9f0a"/>'],
    ['settings', 'Settings', 'linear-gradient(#a2a5ab,#6e7177)', '<path ' + W + ' d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8 4.6-1.9.4a6.4 6.4 0 0 1-.7 1.6l1.1 1.6-1.6 1.6-1.6-1.1c-.5.3-1 .5-1.6.7l-.4 1.9h-2.4l-.3-1.9a6.4 6.4 0 0 1-1.7-.7l-1.6 1.1-1.6-1.6 1.1-1.6a6.4 6.4 0 0 1-.7-1.6L4 13.2v-2.4l1.9-.4c.2-.6.4-1.1.7-1.6L5.5 7.2l1.7-1.7 1.6 1.1c.5-.3 1.1-.5 1.7-.7L10.8 4h2.4l.4 1.9c.6.2 1.1.4 1.6.7l1.6-1.1 1.7 1.7-1.1 1.6c.3.5.5 1 .7 1.6l1.9.4z"/>'],
    ['weather', 'Weather', 'linear-gradient(#4aa3f0,#1d5fc4)', '<circle cx="9" cy="9" r="4" fill="#ffd25a"/><path fill="#fff" d="M8 19a4 4 0 0 1 .6-8 5 5 0 0 1 9.4 1.6A3.2 3.2 0 0 1 17.5 19z"/>'],
    ['maps', 'Maps', 'linear-gradient(#f4f1e8,#e2ddd0)', '<path fill="#8fc9a0" d="M3 4l6 2v15l-6-2z"/><path fill="#cfe3f0" d="M9 6l6-2v15l-6 2z"/><path fill="#f3e3a4" d="M15 4l6 2v15l-6-2z"/><path fill="#0a84ff" d="M12 7.5a3 3 0 0 0-3 3c0 2.2 3 5.5 3 5.5s3-3.3 3-5.5a3 3 0 0 0-3-3z"/><circle cx="12" cy="10.5" r="1.1" fill="#fff"/>'],
    ['music', 'Music', 'linear-gradient(#fb5c74,#fa233b)', '<path fill="#fff" d="M17 3.5v11.2a2.8 2.8 0 1 1-1.6-2.5V7.1l-6.8 1.6v7.9a2.8 2.8 0 1 1-1.6-2.5V5.6z"/>'],
    ['calendar', 'Calendar', 'linear-gradient(#ffffff,#f1f1f3)', '<text x="12" y="8" text-anchor="middle" font-size="5" font-weight="700" fill="#ff3b30" font-family="system-ui">THU</text><text x="12" y="20" text-anchor="middle" font-size="12" font-weight="300" fill="#111" font-family="system-ui">12</text>'],
    ['camera', 'Camera', 'linear-gradient(#d9d9de,#9a9aa0)', '<path fill="#2c2c2e" d="M4 8h3.2l1.6-2.4h6.4L16.8 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.4" fill="#d9d9de"/><circle cx="12" cy="13.2" r="2" fill="#2c2c2e"/>']
  ];
  const DOCK = [
    ['phone', 'Phone', 'linear-gradient(#67e88f,#22b45a)', '<path ' + W + ' d="M7.2 3.5l2.4 3.6-1.5 2c.9 2 2.6 3.8 4.7 4.8l2-1.5 3.6 2.4-.9 3.2c-6.8.3-13-5.8-12.6-12.6z"/>'],
    ['messages', 'Messages', APPS[0][2], APPS[0][3]],
    ['photos', 'Photos', APPS[1][2], APPS[1][3]],
    ['notes', 'Notes', APPS[2][2], APPS[2][3]]
  ];
  const icon = ([id, name, bg, svg], i) => '<button class="ic" type="button" data-app="' + id + '" style="animation-delay:' + (i * 0.035) + 's"><span class="sq" style="background:' + bg + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + svg + '</svg></span><span>' + name + '</span></button>';
  $('apps').innerHTML = APPS.map(icon).join('');
  $('dock').innerHTML = DOCK.map(icon).join('').replace(/<span>[^<]*<\/span><\/button>/g, m => m.replace('<span>', '<span class="vh">'));

  /* ---------- screen states ---------- */
  let current = 'sleep';
  const screen = $('screen');
  const LIGHT = ['messages', 'settings', 'photos'];
  function show(view, from) {
    const target = $('v-' + view);
    document.querySelectorAll('.ip .view').forEach(v => { if (v !== target) v.classList.remove('on', 'launch'); });
    if (from && !RM) {
      // the app grows out of the icon that was tapped
      const r = (from.querySelector('.sq') || from).getBoundingClientRect(), sr = screen.getBoundingClientRect();
      target.style.setProperty('--ox', (r.left + r.width / 2 - sr.left) + 'px');
      target.style.setProperty('--oy', (r.top + r.height / 2 - sr.top) + 'px');
      target.classList.remove('launch'); void target.offsetWidth; target.classList.add('launch');
    }
    target.classList.add('on');
    current = view;
    screen.classList.toggle('awake', view !== 'sleep');
    screen.classList.toggle('dark-sb', ['messages', 'settings', 'calendar', 'maps'].includes(view));
    if (LABELS[view]) label(view); else if (view === 'home') label('terminal');
    if (view === 'home') document.querySelectorAll('#v-home .ic').forEach(ic => { ic.style.animation = 'none'; void ic.offsetWidth; ic.style.animation = ''; });
  }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }

  const near = $('near');
  const approach = () => {
    const v = +near.value;
    rig.style.scale = (0.82 + v / 100 * 0.22).toFixed(3);
    if (v > 55 && current === 'sleep') { show('lock'); sfx('scan'); say('The screen wakes up. Slide to unlock.'); }
    if (v < 15 && current !== 'sleep') show('sleep');
  };
  near.addEventListener('input', approach); approach();
  $('wake').addEventListener('click', () => { near.value = 70; approach(); });

  /* slide to unlock: drag the knob to the end of the track (or press Enter) */
  const knob = $('knob'), track = $('slide');
  let kx = null, kmax = 0;
  function unlock() {
    const lock = $('v-lock');
    play('key', { vol: 0.5, rate: 0.7 }); sfx('glass');
    if (RM) { show('home'); return; }
    lock.classList.add('unlocking');
    setTimeout(() => { show('home'); lock.classList.remove('unlocking'); knob.style.transform = ''; $('v-home').querySelector('.ic').focus({ preventScroll: true }); }, 420);
  }
  knob.addEventListener('pointerdown', e => {
    e.stopPropagation(); kx = e.clientX; kmax = track.clientWidth - knob.offsetWidth - 6;
    knob.classList.add('drag'); knob.setPointerCapture(e.pointerId);
  });
  knob.addEventListener('pointermove', e => {
    if (kx === null) return;
    const d = Math.max(0, Math.min(kmax, e.clientX - kx));
    knob.style.transform = 'translateX(' + d + 'px)';
    track.querySelector('.slide-t').style.opacity = 1 - d / kmax;
  });
  const release = e => {
    if (kx === null) return;
    const d = e.clientX - kx; kx = null; knob.classList.remove('drag');
    track.querySelector('.slide-t').style.opacity = '';
    if (d > kmax * 0.82) { knob.style.transform = 'translateX(' + kmax + 'px)'; unlock(); }
    else { knob.style.transform = ''; if (Math.abs(d) < 4) toast('Slide to unlock →'); }
  };
  knob.addEventListener('pointerup', release); knob.addEventListener('pointercancel', release);
  knob.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); unlock(); } });
  knob.addEventListener('click', e => e.preventDefault());
  document.querySelectorAll('.lk-note').forEach(n => n.addEventListener('click', () => { unlock(); setTimeout(() => show('messages'), RM ? 0 : 520); }));

  /* opening apps (icons, dock and the weather widget) */
  document.querySelectorAll('.ic, .widget').forEach(b => b.addEventListener('click', () => {
    const app = b.dataset.app;
    if (app === 'camera' || app === 'phone') {
      toast(app === 'camera' ? 'Camera disabled inside the museum' : 'No signal in the archive');
      play('key', { vol: 0.4 });
      $('a-s').textContent = app === 'camera'
        ? '“The terminal could see. Owners pointed it at their food and at themselves. Here, it is blindfolded.”'
        : '“A voice channel, rarely used for its original purpose. Owners preferred to type, even to people in the same room.”';
      return;
    }
    play('key', { vol: 0.45, rate: 1.1 });
    show(app, b.classList.contains('widget') ? null : b);
    const h = $('v-' + app).querySelector('.home'); if (h) setTimeout(() => h.focus({ preventScroll: true }), 300);
  }));
  function goHome() {
    if (current === 'sleep' || current === 'lock') return;
    const v = $('v-' + current);
    if (current !== 'home' && !RM) {
      v.classList.remove('launch'); v.classList.add('closing');
      setTimeout(() => { v.classList.remove('closing'); show('home'); }, 300);
    } else show('home');
    sfx('tick');
  }
  document.querySelectorAll('.ip .home').forEach(b => b.addEventListener('click', goHome));

  /* lock: press the side button, the screen goes dark */
  function lockPhone() {
    const pw = document.querySelector('.sbtn.pwr'); pw.classList.remove('press'); void pw.offsetWidth; pw.classList.add('press');
    play('key', { vol: 0.6, rate: 0.6 });
    document.querySelectorAll('.ip .view').forEach(v => v.classList.remove('launch', 'closing'));
    show('sleep'); stage.classList.remove('torch'); $('torch').setAttribute('aria-pressed', 'false');
    say('Terminal locked. Tap the screen to wake it.');
  }
  $('lockbtn').addEventListener('click', lockPhone);

  /* lock-screen shortcuts */
  $('torch').addEventListener('click', e => {
    e.stopPropagation();
    const on = stage.classList.toggle('torch'); $('torch').setAttribute('aria-pressed', String(on));
    play('key', { vol: 0.5, rate: on ? 1.2 : 0.9 });
  });
  $('lkcam').addEventListener('click', e => { e.stopPropagation(); toast('Camera disabled inside the museum'); });

  /* Music: plays a recovered melody; the island shows a live activity while it plays */
  const song = $('track'), island = $('island'), mplay = $('mplay');
  const fmt = sec => '0:' + String(Math.floor(sec)).padStart(2, '0');
  mplay.addEventListener('click', () => { if (song.paused) song.play().catch(() => {}); else song.pause(); });
  song.addEventListener('play', () => { mplay.textContent = '❚❚'; mplay.setAttribute('aria-label', 'Pause'); $('v-music').classList.add('playing'); island.classList.add('live'); });
  const stopped = () => { mplay.textContent = '▶'; mplay.setAttribute('aria-label', 'Play'); $('v-music').classList.remove('playing'); island.classList.remove('live'); };
  song.addEventListener('pause', stopped); song.addEventListener('ended', stopped);
  song.addEventListener('timeupdate', () => { $('mprog').style.width = (song.currentTime / (song.duration || 4) * 100) + '%'; $('mcur').textContent = fmt(song.currentTime); });
  $('mprev').addEventListener('click', () => { song.currentTime = 0; });
  $('mnext').addEventListener('click', () => toast('Only one melody survived'));

  /* Calendar: November 2026 starts on a Sunday */
  const cg = $('calgrid');
  cg.innerHTML = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => '<span class="dow">' + d + '</span>').join('') +
    Array.from({ length: 30 }, (_, i) => '<span>' + (i === 11 ? '<span class="today">12</span>' : i + 1) + '</span>').join('');

  /* Maps */
  $('route').addEventListener('click', () => toast('Route: 0 m. You are already inside.'));
  $('homebar').addEventListener('click', goHome);

  /* ---------- Photos ---------- */
  const PHOTOS = [
    ['radial-gradient(circle,#f3e3c8 30%,#c9773a 31% 45%,#3a2a22 46%)', 'A meal photographed from directly above. We count 4,000 such images per owner. A blessing ritual, surely.'],
    ['linear-gradient(#e9a46a,#7a4a6a 60%,#1d3340 61%)', 'A sunset. The owner also saw it with their own eyes, but apparently that was not enough.'],
    ['linear-gradient(135deg,#2a2d33 20%,#3a3d44 20% 80%,#2a2d33 80%)', 'A photograph of another screen. A copy of a copy, kept “for later”. Later never came.'],
    ['radial-gradient(circle at 50% 40%,#d9b48f 18%,transparent 19%),radial-gradient(ellipse at 50% 100%,#4a5a70 40%,transparent 41%),#8fb3c9', 'The owner, from arm’s length, many times. We believe they were checking they still existed.'],
    ['repeating-linear-gradient(#f4f1ea 0 6px,#cfc8b8 6px 7px)', 'A receipt. Possibly proof of a purchase, possibly a love letter. The ink has faded.'],
    ['linear-gradient(#f2f2f2,#dcdcdc)', 'A whiteboard after a lecture. Students preserved knowledge without reading it.'],
    ['linear-gradient(160deg,#1c3b4a,#3f2b36)', 'A blank photo taken by accident from inside a pocket. Kept for six years.'],
    ['radial-gradient(circle at 30% 60%,#e9c84a 12%,transparent 13%),radial-gradient(circle at 70% 60%,#e9c84a 12%,transparent 13%),#2b2b2b', 'Two eyes in the dark. A cat, we hope.'],
    ['linear-gradient(#3fb37f,#3fb37f 30%,#f2f2f2 30%)', 'A screenshot of a conversation, sent into a different conversation. The origin of most 2020s disputes.']
  ];
  const pg = $('photos');
  PHOTOS.forEach(([bg, txt], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.background = bg; b.setAttribute('aria-label', 'Photo ' + (i + 1));
    b.addEventListener('click', () => { $('a-s').textContent = '“' + txt + '”'; $('a-acc').textContent = 'Acc. 2026.0417 · Photo ' + (i + 1) + ' of 4,186'; sfx('tick'); });
    pg.appendChild(b);
  });

  /* ---------- Notes (kept in localStorage) ---------- */
  const note = $('note');
  note.value = load('note', 'things to remember\n- charger!!\n- reply to Sara\n- drink water\n- CSS due end of week 11\n- call Mama back');
  note.addEventListener('input', () => save('note', note.value));

  /* ---------- Steps ---------- */
  let steps = 4212;
  const ring = $('ring');
  const drawSteps = () => {
    ring.style.setProperty('--v', Math.min(100, steps / 100));
    $('stepn').textContent = steps.toLocaleString('en');
  };
  drawSteps();
  $('walk').addEventListener('click', () => {
    steps += 650; drawSteps(); sfx('tick');
    if (steps >= 10000) { $('a-s').textContent = '“Ring complete. In 2026 this produced a small animation and a feeling of great virtue.”'; say('Goal reached.'); }
  });

  /* ---------- Calculator ---------- */
  const calc = $('calc'), out = $('cout');
  let expr = '';
  '7 8 9 ÷ 4 5 6 × 1 2 3 − C 0 = +'.split(' ').forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = k;
    if ('÷×−+='.includes(k)) b.className = 'op'; if (k === 'C') b.className = 'fn';
    b.setAttribute('aria-label', { '÷': 'divide', '×': 'times', '−': 'minus', '+': 'plus', '=': 'equals', C: 'clear' }[k] || k);
    b.addEventListener('click', () => press(k));
    calc.appendChild(b);
  });
  function press(k) {
    sfx('tick');
    if (k === 'C') { expr = ''; out.textContent = '0'; return; }
    if (k === '=') {
      const js = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
      if (!/^[\d+\-*/. ]+$/.test(js)) return; // only digits and operators are ever evaluated
      try {
        const r = Function('"use strict";return (' + js + ')')();
        out.textContent = Number.isFinite(r) ? +r.toFixed(8) : 'Error';
        expr = Number.isFinite(r) ? String(+r.toFixed(8)) : '';
      } catch (e) { out.textContent = 'Error'; expr = ''; }
      return;
    }
    if ('÷×−+'.includes(k) && (expr === '' || '÷×−+'.includes(expr.slice(-1)))) return;
    if (expr.length > 14) return;
    expr += k; out.textContent = expr;
  }

  /* ---------- Alarms ---------- */
  const al = $('alarms');
  ['06:30', '06:35', '06:40', '06:45', '06:50'].forEach((t, i) => {
    const row = document.createElement('div'); row.className = 'alarm';
    const id = 'al' + i;
    row.innerHTML = '<label for="' + id + '"><b>' + t + '</b><br><small style="color:#8b9097">' + ['Wake up', 'WAKE UP', 'seriously', 'last one', 'ok this is the last one'][i] + '</small></label>' +
      '<input type="checkbox" id="' + id + '" checked>';
    al.appendChild(row);
  });
  const sumAlarms = () => {
    const n = al.querySelectorAll('input:checked').length;
    $('alarm-sum').textContent = n + ' alarm' + (n === 1 ? '' : 's') + ' on. ' + (n === 0 ? 'The owner will sleep until noon.' : n > 3 ? 'A typical 2026 morning.' : 'A disciplined owner.');
  };
  al.addEventListener('change', sumAlarms); sumAlarms();

  /* ---------- Settings: dim ---------- */
  $('dark').addEventListener('change', e => { $('screen').style.filter = e.target.checked ? 'brightness(.55) sepia(.25)' : ''; });
})();
