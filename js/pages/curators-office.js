/* Curators' Office: staff badges flip on click / Enter / Space (hover and focus flip them in CSS) */
(function () {
  'use strict';
  const { sfx } = window.M2099;
  document.querySelectorAll('.badge').forEach(b => {
    const toggle = () => { const on = b.classList.toggle('flip'); b.setAttribute('aria-pressed', String(on)); sfx('glass'); };
    b.addEventListener('click', toggle);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
})();
