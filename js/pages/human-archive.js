/* Human Archive: pull a notebook off the shelf, watch its cover open in 3D,
   and turn real pages (a 3D leaf flips over the spine) with recorded sounds. */
(function () {
  'use strict';
  const { sfx, play, preload, say, RM } = window.M2099;
  const $ = id => document.getElementById(id);
  preload(['bookslide', 'bookopen', 'pageflip']);
  const BOOKS = [
    { t: 'The Voice Note', c: '#6b3a3a', h: 250, p: [
      'My grandfather sent exactly one voice note in his life. Eleven seconds. Most of it is the sound of him looking for the button.',
      'Then: “Assalamu alaikum, beta. Okay.” And wind. He was standing outside so the signal would be better.',
      'I have changed phones four times since. Every time, the first thing I check is that those eleven seconds came with me.',
      'Archive note: we could not determine the purpose of this message. Its keeper says that was the purpose.'] },
    { t: 'First Phone, 2014', c: '#2f4f5f', h: 225, p: [
      'It was my brother’s old phone with a cracked corner. I put a sticker over the crack and told everyone it was new.',
      'I had six contacts. I sent all of them “hi” to check that it worked.',
      'Four replied. I still remember which two did not, and I have forgiven neither of them.',
      'Archive note: six contacts is a very small tribe. The owner reports that it felt enormous.'] },
    { t: 'The Group Chat That Moved Countries', c: '#4a5a3a', h: 265, p: [
      'We started the chat in our last year of school in Sharjah. Now we live in five time zones.',
      'Someone is always asleep when the big news arrives. We have learned to read the chat from the bottom up, like archaeologists.',
      'When Reem got engaged, eleven people sent the same heart within one minute. Some of them had not spoken in a year.',
      'Archive note: the group was renamed 47 times. The last name is just a heart.'] },
    { t: 'A Sunset I Did Not Photograph', c: '#7a5a2a', h: 235, p: [
      'Driving back from Khor Fakkan, the whole sky went pink. My phone was in my bag. I left it there.',
      'I told my friends about it later. One asked for a picture. I said there wasn’t one. She didn’t believe it happened.',
      'It is the only sunset from that year I can still see clearly.',
      'Archive note: no image exists. We have catalogued the absence.'] },
    { t: 'The Password I Still Remember', c: '#3d3a5c', h: 245, p: [
      'My first email password was the name of a cat we did not have yet. We were going to get one “next year”.',
      'We never got the cat. I used the password for nine years.',
      'I don’t use it any more. But sometimes I type the first three letters out of habit, and stop.',
      'Archive note: the cat, it seems, existed only as a password. It is the best-protected animal in our collection.'] }
  ];
  const shelf = $('shelf'), bk = $('bk'), pL = $('pL'), pR = $('pR'), leaf = $('leaf');
  const lfF = leaf.querySelector('.lf-front'), lfB = leaf.querySelector('.lf-back');
  let cur = -1, spread = 0, busy = false, P = [];

  /* pages of a book: [title + first page, p2, p3, archive note, end] ; spread s shows left P[2s-1], right P[2s] */
  function pagesOf(b) {
    const n = i => '<p class="pn">' + b.t + ' · p. ' + (i + 1) + '</p>';
    return [
      n(0) + '<h3>' + b.t + '</h3><p>' + b.p[0] + '</p>',
      n(1) + '<p>' + b.p[1] + '</p>',
      n(2) + '<p>' + b.p[2] + '</p>',
      n(3) + '<p class="note">' + b.p[3] + '</p><p><span class="truth s" style="color:#8a5a1a">Speculative 2099</span></p>',
      '<div class="end">The end of this notebook.<br>Return it to the shelf, or choose another.</div>'
    ];
  }
  const LAST = 2;
  function buttons() {
    $('pv').disabled = busy || cur < 0 || spread === 0;
    $('nv').disabled = busy || cur < 0 || spread === LAST;
    $('cl').disabled = busy || cur < 0;
  }
  function announce() {
    const tmp = document.createElement('div');
    tmp.innerHTML = (spread > 0 ? P[2 * spread - 1] : '') + ' ' + P[2 * spread];
    $('read').textContent = 'Pages ' + (spread * 2) + ' and ' + (spread * 2 + 1) + '. ' + tmp.textContent;
  }

  /* the shelf */
  BOOKS.forEach((b, i) => {
    const s = document.createElement('button');
    s.type = 'button'; s.className = 'spine'; s.textContent = b.t;
    s.style.setProperty('--c', b.c); s.style.setProperty('--h', b.h + 'px');
    s.setAttribute('aria-pressed', 'false');
    s.addEventListener('click', () => { if (!busy && i !== cur) openBook(i); });
    shelf.appendChild(s);
  });
  const spines = shelf.querySelectorAll('.spine');

  function openBook(i) {
    busy = true; buttons();
    const wasOpen = cur >= 0;
    const delay = wasOpen ? (RM ? 0 : 900) : 0;
    if (wasOpen) closeBook(true);
    setTimeout(() => {
      cur = i; spread = 0; P = pagesOf(BOOKS[i]);
      spines.forEach((x, k) => { x.classList.toggle('pulled', k === i); x.setAttribute('aria-pressed', String(k === i)); });
      $('ctitle').textContent = BOOKS[i].t;
      bk.querySelector('.cv-front').style.setProperty('--c', BOOKS[i].c);
      pR.innerHTML = P[0]; pL.innerHTML = '';
      bk.className = 'bk closed away at0';
      $('hint').style.opacity = 0;
      play('bookslide', { vol: 0.7 });
      requestAnimationFrame(() => requestAnimationFrame(() => bk.classList.remove('away')));   // slides onto the desk
      setTimeout(() => {
        play('bookopen', { vol: 0.85 });
        bk.classList.remove('closed'); bk.classList.add('opened');                              // cover swings open
        setTimeout(() => { busy = false; buttons(); announce(); $('nv').focus(); }, RM ? 0 : 1150);
      }, RM ? 0 : 850);
    }, delay);
  }
  function closeBook(quiet) {
    busy = true; buttons();
    play('bookopen', { vol: 0.6, rate: 1.25 });
    bk.classList.remove('opened'); bk.classList.add('closed');
    spines.forEach(x => { x.classList.remove('pulled'); x.setAttribute('aria-pressed', 'false'); });
    setTimeout(() => {
      bk.classList.add('away');
      setTimeout(() => {
        if (!quiet) { cur = -1; busy = false; $('hint').style.opacity = 1; buttons(); say('Notebook returned to the shelf.'); }
      }, RM ? 0 : 600);
    }, RM ? 0 : 450);
  }

  /* turning pages: a leaf carries the old page on its front and the new page on its back */
  function turn(dir) {
    if (busy) return;
    const ns = spread + dir;
    if (ns < 0 || ns > LAST) return;
    busy = true; buttons();
    play('pageflip', { vol: 0.8, rate: 0.92 + Math.random() * 0.16 });
    if (dir > 0) {
      lfF.innerHTML = P[2 * spread]; lfB.innerHTML = P[2 * ns - 1];
      pR.innerHTML = P[2 * ns];
      leaf.className = 'leaf next';
    } else {
      lfF.innerHTML = P[2 * spread - 1]; lfB.innerHTML = P[2 * ns];
      if (ns === 0) bk.classList.add('at0'); else pL.innerHTML = P[2 * ns - 1];
      leaf.className = 'leaf prev';
    }
    const done = () => {
      if (dir > 0) { pL.innerHTML = P[2 * ns - 1]; bk.classList.remove('at0'); } else pR.innerHTML = P[2 * ns];
      leaf.className = 'leaf'; spread = ns; busy = false; buttons(); announce();
    };
    if (RM) done(); else setTimeout(done, 960);
  }
  $('nv').addEventListener('click', () => turn(1));
  $('pv').addEventListener('click', () => turn(-1));
  $('cl').addEventListener('click', () => closeBook(false));
  document.addEventListener('keydown', e => {
    if (cur < 0 || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
  });

  /* fit the 880px book on small screens */
  const stage = $('bkstage');
  const fit = () => stage.style.setProperty('--bs', Math.min(1, (stage.clientWidth - 8) / 880).toFixed(3));
  fit(); window.addEventListener('resize', fit);
  buttons();
})();
