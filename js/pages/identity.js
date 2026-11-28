/* Identity: lift four stacked layers of a fictional profile (drag up or button) */
(function () {
  'use strict';
  const { sfx, say } = window.M2099;
  const $ = id => document.getElementById(id);
  const READ = [
    ['Each citizen had a perfect twin who lived on the profile and never had a bad day. We have catalogued 1.2 billion such twins.',
     'Profiles were curated: people chose which photos and words to show. This was self-presentation, not a full record of a life.'],
    ['Others recorded her differently. She removed herself from three of their records, an early form of archival editing.',
     'Friends could tag a person in their own posts. Many platforms let people remove tags, so what survives depends on more than one person’s choices.'],
    ['Drafts, deletions and half a search history. We cannot tell which of these was the “real” Noor. Possibly all of them.',
     'Drafts, deleted posts and temporary stories might or might not survive, depending on the service and its settings. Archives inherit gaps.'],
    ['Here the archive ends. The person does not.',
     'Most of a person’s life was never online. Archives can only describe what was recorded, and what was recorded was never the whole person.']
  ];
  const sheets = [...document.querySelectorAll('.sheet')].reverse(); // top layer first
  let n = 0;
  function render() {
    $('lay').textContent = 'Layer ' + (n + 1) + ' of 4';
    $('idc').textContent = '“' + READ[n][0] + '”';
    $('idv').textContent = READ[n][1];
    $('lift').disabled = n >= 3; $('reset').disabled = n === 0;
    sheets.forEach((s, i) => { s.toggleAttribute('inert', i !== n); });
  }
  function lift() {
    if (n >= 3) return;
    sheets[n].classList.add('lifted'); n++; sfx('glass'); render();
    say('Layer lifted. Now showing layer ' + (n + 1) + '.');
  }
  $('lift').addEventListener('click', lift);
  $('reset').addEventListener('click', () => { sheets.forEach(s => s.classList.remove('lifted')); n = 0; render(); sfx('latch'); $('lift').focus(); });

  // drag the top sheet upward to lift it
  sheets.forEach((s, i) => {
    let y0 = null;
    s.addEventListener('pointerdown', e => { if (i === n) { y0 = e.clientY; s.setPointerCapture(e.pointerId); s.style.transition = 'none'; } });
    s.addEventListener('pointermove', e => {
      if (y0 === null) return;
      const dy = Math.min(0, e.clientY - y0);
      s.style.transform = 'translate3d(0,' + dy + 'px,0) rotate(' + dy / 40 + 'deg)';
    });
    const up = e => {
      if (y0 === null) return;
      const dy = e.clientY - y0; y0 = null; s.style.transition = ''; s.style.transform = '';
      if (dy < -80) lift();
    };
    s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    s.style.touchAction = 'none'; s.style.cursor = 'grab';
  });
  render();
})();
