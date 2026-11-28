/* Short-Form Theatre: a 5-shot vertical clip whose conventions can be switched on and off */
(function () {
  'use strict';
  const { sfx, RM } = window.M2099;
  const $ = id => document.getElementById(id);

  const SHOTS = [
    { cap: 'POV: you said you’d leave at 6', bg: 'linear-gradient(#5a7fa8,#e9b47a)', art: '<div style="position:absolute;left:50%;top:58%;width:110px;height:110px;border-radius:50%;border:6px solid #fff;transform:translate(-50%,-50%)"><i style="position:absolute;left:50%;top:12%;width:5px;height:40%;background:#fff;transform:translateX(-50%)"></i><i style="position:absolute;left:50%;top:48%;width:34%;height:5px;background:#fff"></i></div>' },
    { cap: 'it’s 6:40', bg: 'linear-gradient(#3a4a78,#d9875a)', art: '<div style="position:absolute;left:50%;top:58%;width:110px;height:110px;border-radius:50%;border:6px solid #fff;transform:translate(-50%,-50%)"><i style="position:absolute;left:50%;top:48%;width:5px;height:40%;background:#fff;transform:translateX(-50%)"></i><i style="position:absolute;left:12%;top:30%;width:40%;height:5px;background:#fff;transform:rotate(30deg)"></i></div>' },
    { cap: 'the sunset did not wait', bg: 'linear-gradient(#2a2a50,#a8504a 70%,#1d2030 71%)', art: '<div style="position:absolute;left:50%;top:68%;width:90px;height:45px;border-radius:90px 90px 0 0;background:#f2a85a;transform:translateX(-50%)"></div>' },
    { cap: 'but the tea did', bg: 'linear-gradient(#1d2030,#3a2a30)', art: '<div style="position:absolute;left:50%;top:52%;width:70px;height:90px;background:#b5652a;clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);transform:translateX(-50%)"></div><div style="position:absolute;left:46%;top:38%;width:3px;height:40px;background:#ddd;border-radius:3px;opacity:.7"></div><div style="position:absolute;left:53%;top:35%;width:3px;height:46px;background:#ddd;border-radius:3px;opacity:.6"></div>' },
    { cap: 'so i stayed', bg: 'linear-gradient(#1a1c2a,#0b0c10)', art: '<div style="position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 20%,#fff,transparent),radial-gradient(2px 2px at 40% 50%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 60%,#fff,transparent),radial-gradient(1.5px 1.5px at 15% 70%,#fff,transparent)"></div>' }
  ];
  const sc = $('scenes'), bars = $('bars'), clip = $('clip'), end = $('end');
  sc.innerHTML = SHOTS.map(s => '<div class="scene" style="background:' + s.bg + '">' + s.art + '<p class="cap">' + s.cap + '</p></div>').join('');
  bars.innerHTML = SHOTS.map(() => '<i></i>').join('');
  const scenes = sc.querySelectorAll('.scene'), bi = bars.querySelectorAll('i');
  const o1 = $('o1'), o2 = $('o2'), o3 = $('o3'), o4 = $('o4');
  let k = 0, timer = null, paused = false;

  function showShot(n) {
    scenes.forEach((s, i) => s.classList.toggle('on', i === n));
    bi.forEach((b, i) => b.classList.toggle('done', i <= n));
    if (o4.checked) sfx('tick', true);
  }
  function step() {
    k++;
    if (k >= SHOTS.length) {
      if (o3.checked) { k = 0; }
      else { end.classList.add('on'); timer = null; return; }
    }
    showShot(k); timer = setTimeout(step, dur());
  }
  const dur = () => o2.checked ? 900 : 2300;
  function play() {
    clearTimeout(timer); end.classList.remove('on'); k = 0; showShot(0);
    if (!paused) timer = setTimeout(step, dur());
  }
  function describe() {
    const c = o1.checked, f = o2.checked, l = o3.checked;
    clip.classList.toggle('nocaps', !c); clip.classList.toggle('fast', f);
    let t = f ? 'Five shots in under five seconds. There is no time to look away, and almost no time to feel anything. ' : 'Each shot lingers. The visitor has time to notice the light, and the story becomes a little sad. ';
    t += c ? 'The captions tell the joke even with the sound off, which is how most clips were watched on buses and in waiting rooms. ' : 'Without captions, the images alone tell a quieter story that is harder to follow. ';
    t += l ? 'The loop hides the ending. The visitor watches again before deciding to.' : 'The clip ends. A beginning, a middle, an end: a story, rather than a habit.';
    $('tn').textContent = t;
    $('why').textContent = 'Vertical video fitted the way people held phones. Burned-in captions helped people who watched without sound and people who are deaf or hard of hearing. Fast cuts and loops kept attention on short-video feeds, where the next clip was always one swipe away.';
    const v = $('reel');
    v.loop = l;
    if (v.textTracks[0]) v.textTracks[0].mode = c ? 'showing' : 'hidden';
  }
  [o1, o2, o3, o4].forEach(o => o.addEventListener('change', () => { describe(); play(); }));
  $('rp').addEventListener('click', play);
  $('pause').addEventListener('click', e => {
    paused = !paused; e.currentTarget.setAttribute('aria-pressed', String(paused));
    e.currentTarget.textContent = paused ? 'Play' : 'Pause';
    if (paused) clearTimeout(timer); else timer = setTimeout(step, dur());
  });
  if (RM) { paused = true; $('pause').textContent = 'Play'; $('pause').setAttribute('aria-pressed', 'true'); }
  describe(); play();
})();
