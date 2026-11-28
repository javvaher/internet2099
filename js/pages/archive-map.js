/* Archive Map: light visited rooms, show the visitor's own path from localStorage */
(function () {
  'use strict';
  const { load, save, say, ROOMS } = window.M2099;
  const $ = id => document.getElementById(id);
  const NAMES = {};
  document.querySelectorAll('.room').forEach(r => { NAMES[r.dataset.room] = r.getAttribute('aria-label').replace(' (you are here)', ''); });
  function render() {
    const visited = load('visited', {}), path = load('path', []);
    document.querySelectorAll('.room').forEach(r => {
      r.classList.toggle('seen', !!visited[r.dataset.room]);
      r.classList.toggle('here', r.dataset.room === 'archive-map');
    });
    const n = ROOMS.filter(k => visited[k]).length;
    $('mapsum').textContent = n + ' of ' + ROOMS.length + ' exhibit rooms visited';
    const tl = $('tl'); tl.innerHTML = '';
    path.slice(-12).forEach(s => {
      const li = document.createElement('li');
      const d = new Date(s.t);
      li.innerHTML = '<time datetime="' + d.toISOString() + '">' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</time>' + (NAMES[s.p] || s.p);
      tl.appendChild(li);
    });
    const rooms = new Set(path.map(s => s.p)).size;
    $('tl-read').textContent = path.length < 3
      ? '“A new visitor. The archive has almost nothing on you yet. Enjoy that while it lasts.”'
      : '“' + path.length + ' movements between ' + rooms + ' rooms. The visitor wandered rather than followed the route, a behaviour we associate with curiosity, or with phones.”';
  }
  let armed = false;
  $('wipe').addEventListener('click', e => {
    if (!armed) { armed = true; e.currentTarget.textContent = 'Click again to erase'; return; }
    save('visited', { 'archive-map': Date.now() }); save('path', []); armed = false;
    e.currentTarget.textContent = 'Erased'; render(); say('Your path has been erased.');
  });
  render();
})();
