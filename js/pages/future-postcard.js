/* Future Postcard: form validation, then render an exhibit label on canvas and offer a PNG keepsake */
(function () {
  'use strict';
  const { load, save, say, sfx } = window.M2099;
  const $ = id => document.getElementById(id);
  const form = $('pcf'), msg = $('msg'), sig = $('sig'), kind = $('kind'), yr = $('yr'), ok = $('ok');
  const cv = $('card'), c = cv.getContext('2d');

  /* ---------- validation rules ---------- */
  const PRIVATE = [
    [/\b[\w.+-]+@[\w-]+\.[\w.]+\b/, 'Please remove the email address.'],
    [/(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|ae|io|co)\b)/i, 'Please remove the link.'],
    [/(\+?\d[\d\s-]{7,}\d)/, 'Please remove the phone number.']
  ];
  function check(el) {
    let m = '';
    const v = el.value.trim();
    if (el === sig) {
      if (v && !/^[A-Za-zÀ-ɏ؀-ۿ ]{1,24}$/.test(v)) m = 'Use letters and spaces only (up to 24).';
    } else if (el === msg) {
      if (!v) m = 'Write a message for 2099.';
      else if (v.length < 10) m = 'A little longer, please: at least 10 characters.';
      else { const hit = PRIVATE.find(([re]) => re.test(v)); if (hit) m = hit[1]; }
    } else if (el === kind) {
      if (!v) m = 'Choose what kind of artifact this is.';
    } else if (el === yr) {
      const n = Number(v);
      if (!v || !Number.isInteger(n)) m = 'Enter a whole year.';
      else if (n < 2030 || n > 2099) m = 'Choose a year between 2030 and 2099.';
    } else if (el === ok) {
      if (!el.checked) m = 'Please tick the box to confirm.';
    }
    const err = $(el.id + '-e');
    err.textContent = m;
    el.setAttribute('aria-invalid', m ? 'true' : 'false');
    return !m;
  }
  [sig, msg, kind, yr].forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  ok.addEventListener('change', () => check(ok));
  msg.addEventListener('input', () => {
    const n = msg.value.length, cnt = $('msg-c');
    cnt.textContent = n + ' / 200' + (n < 10 ? ' · at least 10 characters' : '');
    cnt.classList.toggle('warn', n > 180);
  });

  /* ---------- the exhibit label ---------- */
  const READ = {
    message: 'Scholars believe this was a spoken prayer, written down to save time.',
    habit: 'A daily ritual of the early digital age. Its purpose is still disputed.',
    word: 'A word from a vanished dialect. Pronunciation unknown; feelings attached.',
    photo: 'Describes an image that no longer exists. We have framed the description instead.'
  };
  function wrap(text, x, y, maxW, lh) {
    const words = text.split(/\s+/); let line = '';
    words.forEach(w => {
      const t = line ? line + ' ' + w : w;
      if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); y += lh; line = w; } else line = t;
    });
    if (line) c.fillText(line, x, y);
    return y + lh;
  }
  function draw(p) {
    const W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#15181c'); g.addColorStop(1, '#0b0c0e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(86,214,210,.5)'; c.lineWidth = 2; c.strokeRect(24, 24, W - 48, H - 48);
    c.fillStyle = '#56d6d2'; c.fillRect(60, 70, 4, H - 140);
    c.fillStyle = '#a2a8b0'; c.font = '16px ui-monospace, Menlo, Consolas, monospace';
    c.fillText('MUSEUM OF EARLY DIGITAL HUMANITY · ACC. NO. ' + p.acc, 88, 92);
    c.fillStyle = '#e9e7e2'; c.font = '34px "Iowan Old Style", Georgia, serif';
    c.fillText('Recovered artifact, sealed until ' + p.yr, 88, 145);
    c.font = 'italic 28px "Iowan Old Style", Georgia, serif'; c.fillStyle = '#f2ead9';
    let y = wrap('“' + p.msg + '”', 88, 205, W - 180, 40);
    c.font = '18px system-ui, sans-serif'; c.fillStyle = '#a2a8b0';
    y = wrap('— ' + (p.sig || 'an anonymous visitor') + ', ' + p.date, 88, y + 6, W - 180, 26);
    c.fillStyle = '#dcae6a'; c.font = '14px ui-monospace, Menlo, monospace'; c.fillText('CURATOR’S READING · SPECULATIVE 2099', 88, y + 24);
    c.fillStyle = '#ece3d4'; c.font = 'italic 20px "Iowan Old Style", Georgia, serif';
    wrap(READ[p.kind], 88, y + 56, W - 180, 28);
    c.fillStyle = '#6b717a'; c.font = '13px system-ui'; c.fillText('Generated on this device. Never uploaded. internet 2099', 88, H - 50);
  }
  function show(p) {
    draw(p);
    cv.setAttribute('aria-label', 'Exhibit label: ' + p.msg + '. Signed ' + (p.sig || 'anonymous') + '. Sealed until ' + p.yr + '. Curator reading: ' + READ[p.kind]);
    $('dl').href = cv.toDataURL('image/png');
    $('dl').hidden = $('del').hidden = $('tolives').hidden = false;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = [sig, msg, kind, yr, ok];
    const results = fields.map(check);
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); say('Please fix the highlighted field. ' + $(firstBad.id + '-e').textContent); sfx('latch'); return; }
    const p = {
      msg: msg.value.trim(), sig: sig.value.trim(), kind: kind.value, yr: yr.value,
      acc: '2099.' + String(Math.floor(Math.random() * 9000) + 1000),
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    };
    save('postcard', p); show(p); sfx('stamp', true);
    $('pc-status').textContent = 'Sealed. Your postcard is now an exhibit, stored only on this device.';
    say('Postcard sealed and turned into an exhibit label.');
  });
  form.addEventListener('reset', () => {
    setTimeout(() => { document.querySelectorAll('.err').forEach(x => { x.textContent = ''; }); document.querySelectorAll('[aria-invalid]').forEach(x => x.setAttribute('aria-invalid', 'false')); $('msg-c').textContent = '0 / 200 · at least 10 characters'; });
  });
  $('del').addEventListener('click', () => {
    save('postcard', null); $('dl').hidden = $('del').hidden = $('tolives').hidden = true;
    c.clearRect(0, 0, cv.width, cv.height); placeholder();
    $('pc-status').textContent = 'Deleted. Nothing remains, not even here.'; say('Postcard deleted.');
  });
  function placeholder() {
    c.fillStyle = '#121418'; c.fillRect(0, 0, cv.width, cv.height);
    c.strokeStyle = 'rgba(225,232,236,.2)'; c.setLineDash([8, 8]); c.strokeRect(24, 24, cv.width - 48, cv.height - 48); c.setLineDash([]);
    c.fillStyle = '#6b717a'; c.font = '22px "Iowan Old Style", Georgia, serif'; c.textAlign = 'center';
    c.fillText('Your exhibit label will appear here', cv.width / 2, cv.height / 2); c.textAlign = 'left';
  }
  const saved = load('postcard', null);
  if (saved) { show(saved); $('pc-status').textContent = 'Your sealed postcard, kept on this device.'; } else placeholder();
})();
