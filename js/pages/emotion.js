/* Emotion: a rotary dial (pointer + keyboard) chooses a variant of "ok" */
(function () {
  'use strict';
  const { sfx } = window.M2099;
  const $ = id => document.getElementById(id);
  const V = [
    { t: 'ok', m: 50, land: 'Neutral. Probably just agreement.', cur: 'The base form. Archivists believe it meant “ok”. This is the last thing in this room we are sure of.',
      s: { friend: 'Fine, if a little flat.', boss: 'Normal and professional.', parent: 'Completely normal. Parents often wrote like this.' } },
    { t: 'ok.', m: 22, land: 'The full stop can feel final, even cold.', cur: 'A single dot, and a friendship ended. The period was the heaviest object of the era.',
      s: { friend: 'You might wonder what you did wrong.', boss: 'Formal. Possibly nothing behind it.', parent: 'Very likely nothing. Many parents always used full stops.' } },
    { t: 'OK!', m: 78, land: 'Capitals and “!” sound energetic.', cur: 'Shouted joy. Capital letters were a form of volume.',
      s: { friend: 'Enthusiastic. Good news.', boss: 'Approving, maybe relieved.', parent: 'Excited to help.' } },
    { t: 'okk', m: 88, land: 'Repeated letters feel soft and friendly.', cur: 'The extra “k” is a decoration, like a ribbon on a parcel.',
      s: { friend: 'Warm and casual.', boss: 'Unusually relaxed for a manager.', parent: 'They are trying to text like you.' } },
    { t: 'ok 🙂', m: 60, land: 'Could be kind, could be tense.', cur: 'A smile that did not smile. See the Language Lab for the long argument.',
      s: { friend: 'Depends on what happened before.', boss: 'Polite, probably friendly.', parent: 'Sincerely friendly. Almost certainly.' } },
    { t: 'k', m: 8, land: 'One letter often reads as annoyed or dismissive.', cur: 'The shortest known message. We believe it was used to end conversations, and sometimes eras.',
      s: { friend: 'Something is wrong. Check in.', boss: 'Busy, or displeased.', parent: 'They might just be typing with one thumb.' } }
  ];
  const ANG = [-150, -90, -30, 30, 90, 150];
  const dial = $('dial'), knob = dial.querySelector('.knob'), ticks = $('ticks');
  ticks.innerHTML = V.map((v, i) => '<span style="--t:' + ANG[i] + 'deg">' + v.t + '</span>').join('');
  let i = 0, sender = 'friend';

  function render(sound) {
    const v = V[i];
    knob.style.transform = 'rotate(' + ANG[i] + 'deg)';
    ticks.querySelectorAll('span').forEach((s, k) => s.classList.toggle('on', k === i));
    $('bub').textContent = v.t;
    $('mt').style.left = v.m + '%';
    $('tone').textContent = v.land;
    $('snote').textContent = 'From this sender: ' + v.s[sender];
    $('ec').textContent = '“' + v.cur + '”';
    dial.setAttribute('aria-valuenow', i + 1); dial.setAttribute('aria-valuetext', v.t + '. ' + v.land);
    if (sound) sfx('tick');
  }
  function set(n) { n = (n + V.length) % V.length; if (n !== i) { i = n; render(true); } }

  dial.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(i + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(i - 1); }
    if (e.key === 'Home') { e.preventDefault(); set(0); }
    if (e.key === 'End') { e.preventDefault(); set(V.length - 1); }
  });
  // pointer: angle from dial centre picks the nearest position
  let dragging = false;
  const pick = e => {
    const r = dial.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    let best = 0, bd = 999;
    ANG.forEach((g, k) => { const d = Math.abs(((a - g + 540) % 360) - 180); if (d < bd) { bd = d; best = k; } });
    set(best);
  };
  dial.addEventListener('pointerdown', e => { dragging = true; dial.setPointerCapture(e.pointerId); pick(e); });
  dial.addEventListener('pointermove', e => { if (dragging) pick(e); });
  dial.addEventListener('pointerup', () => { dragging = false; });

  document.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
    sender = b.dataset.s;
    document.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render(true);
  }));
  render(false);
})();
