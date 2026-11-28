/* Digital Footprints: real JPEG generation loss in canvas + an excavation of what might remain */
(function () {
  'use strict';
  const { sfx, say } = window.M2099;
  const $ = id => document.getElementById(id);
  const cv = $('mc'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;

  /* draw the original scene with code, so the canvas is never "tainted" and can be re-encoded */
  function scene(c) {
    const g = c.createLinearGradient(0, 0, 0, 240);
    g.addColorStop(0, '#5b6fa0'); g.addColorStop(0.6, '#e9a46a'); g.addColorStop(1, '#f2c27a');
    c.fillStyle = g; c.fillRect(0, 0, W, 240);
    c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(480, 170, 38, 0, 7); c.fill();
    c.fillStyle = '#5b4a5e'; c.beginPath(); c.moveTo(0, 240);
    [[90, 160], [170, 200], [260, 140], [360, 210], [430, 180], [520, 235]].forEach(p => c.lineTo(p[0], p[1]));
    c.lineTo(640, 240); c.fill();
    c.fillStyle = '#1f4f63'; c.fillRect(0, 238, W, H - 238);
    c.strokeStyle = 'rgba(255,217,160,.5)';
    for (let i = 0; i < 26; i++) { const y = 248 + i * 6; c.beginPath(); c.moveTo(440 - i * 3, y); c.lineTo(520 + i * 3, y); c.stroke(); }
    c.strokeStyle = 'rgba(140,190,210,.35)';
    for (let i = 0; i < 30; i++) { const y = 250 + i * 5, x = (i * 97) % 500; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y); c.stroke(); }
    [[80, 1], [270, 0.8], [140, 0.6]].forEach(([x, s], k) => {
      const y = 300 + k * 18 - (k === 2 ? 50 : 0);
      c.fillStyle = '#3b2a20'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 100 * s, y); c.lineTo(x + 84 * s, y + 20 * s); c.lineTo(x + 16 * s, y + 20 * s); c.fill();
      c.fillRect(x + 48 * s, y - 70 * s, 3, 70 * s);
      c.fillStyle = '#f1e6d0'; c.beginPath(); c.moveTo(x + 52 * s, y - 66 * s); c.lineTo(x + 52 * s, y - 6); c.lineTo(x + 96 * s, y - 6); c.fill();
    });
    c.fillStyle = '#fff'; c.font = '15px system-ui, sans-serif'; c.fillText('Fujairah corniche · original, 2026', 18, 28);
  }

  /* what each generation does to the image */
  const STEPS = ['original', 'saved as JPEG', 're-saved', 'sent in a chat', 'screenshotted', 're-saved', 'reposted with a sticker', 'resized for a story',
    'screenshotted again', 'cropped', 're-saved', 'forwarded to a group', 'what survived'];
  const gens = []; // data URLs
  const work = document.createElement('canvas'); work.width = W; work.height = H;
  const wc = work.getContext('2d');
  const bytes = url => Math.round((url.length - url.indexOf(',') - 1) * 3 / 4);
  const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });

  async function buildChain() {
    scene(wc);
    gens[0] = work.toDataURL('image/jpeg', 0.95);
    for (let g = 1; g < STEPS.length; g++) {
      const img = await loadImg(gens[g - 1]);
      wc.filter = 'none';
      wc.clearRect(0, 0, W, H);
      const kind = STEPS[g];
      if (kind === 'screenshotted' || kind === 'screenshotted again') {
        // a phone UI wraps the image, which then shrinks inside it
        wc.fillStyle = '#101214'; wc.fillRect(0, 0, W, H);
        wc.drawImage(img, 30, 34, W - 60, H - 68);
        wc.fillStyle = '#e9e7e2'; wc.font = 'bold 13px system-ui'; wc.fillText('9:41', 14, 20); wc.fillText('▮▮▮', W - 50, 20);
        wc.fillStyle = 'rgba(255,255,255,.7)'; wc.fillRect(W / 2 - 50, H - 16, 100, 4);
      } else if (kind === 'resized for a story') {
        const t = document.createElement('canvas'); t.width = W / 3; t.height = H / 3;
        t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
        wc.imageSmoothingEnabled = true; wc.drawImage(t, 0, 0, W, H);
      } else if (kind === 'cropped') {
        wc.drawImage(img, 60, 40, W - 120, H - 80, 0, 0, W, H);
      } else {
        wc.filter = 'saturate(1.08) contrast(1.04)';
        wc.drawImage(img, 0, 0);
        wc.filter = 'none';
        if (kind === 'reposted with a sticker') {
          wc.save(); wc.translate(470, 330); wc.rotate(-0.12);
          wc.fillStyle = '#e0674f'; wc.fillRect(-70, -20, 140, 40);
          wc.fillStyle = '#fff'; wc.font = 'bold 20px system-ui'; wc.textAlign = 'center'; wc.fillText('REPOST', 0, 8); wc.restore();
        }
        if (kind === 'forwarded to a group') { wc.fillStyle = 'rgba(0,0,0,.5)'; wc.fillRect(0, 0, W, 26); wc.fillStyle = '#fff'; wc.font = '13px system-ui'; wc.fillText('↪ Forwarded many times', 10, 18); }
      }
      const q = kind === 'sent in a chat' || kind === 'forwarded to a group' ? 0.35 : 0.55;
      gens[g] = work.toDataURL('image/jpeg', q);
    }
  }

  const slider = $('ms');
  async function render() {
    const g = +slider.value;
    if (!gens[g]) return;
    const img = await loadImg(gens[g]);
    ctx.clearRect(0, 0, W, H); ctx.drawImage(img, 0, 0);
    $('r1').textContent = g;
    $('r2').textContent = (bytes(gens[g]) / 1024).toFixed(1) + ' KB';
    $('r3').textContent = STEPS[g];
    const msg = g === 0 ? 'The original, as it left the camera.' : 'Shared ' + g + ' time' + (g > 1 ? 's' : '') + '. Last step: ' + STEPS[g] + '.';
    $('mn').textContent = msg;
    cv.setAttribute('aria-label', 'Harbour scene after ' + g + ' shares. ' + STEPS[g] + '.');
    if (g >= 9) $('fpc').textContent = '“By the twelfth copy the boats were rumours. Yet this is the version most people saw.”';
    else $('fpc').textContent = '“The archive holds this harbour in 4,000 versions. We do not know which is the original. We are not sure the original matters.”';
    sfx('tick');
  }
  slider.disabled = true;
  $('mn').textContent = 'Preparing twelve generations…';
  buildChain().then(() => { slider.disabled = false; render(); })
    .catch(() => { scene(ctx); $('mn').textContent = 'Your browser could not re-encode the image, so only the original is shown.'; });
  slider.addEventListener('input', render);

  /* excavation */
  const layers = [...document.querySelectorAll('.stratum')];
  let depth = 0;
  $('dig').addEventListener('click', () => {
    if (depth >= layers.length - 1) return;
    depth++; layers[depth].classList.remove('hidden'); sfx('stamp');
    say(layers[depth].querySelector('h3').textContent + '. ' + layers[depth].querySelector('p').textContent);
    if (depth === layers.length - 1) $('dig').disabled = true;
  });
  $('fill').addEventListener('click', () => {
    layers.forEach((l, i) => l.classList.toggle('hidden', i > 0)); depth = 0; $('dig').disabled = false; sfx('latch');
  });
})();
