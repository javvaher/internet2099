/* Lost Messages: thread list, chat view, voice note playback, history lens */
(function () {
  'use strict';
  const { say, sfx } = window.M2099;
  const $ = id => document.getElementById(id);

  // m: [type, text, contextNote]   type: in | out | meta | vn
  const THREADS = [
    { name: 'Family 🌙', av: 'F', c: '#3f8f6f', prev: 'Mama: did you eat?',
      m: [['meta', 'Wednesday'],
        ['in', 'Khala: Eid lunch at ours this year. Who’s bringing what?'],
        ['in', 'Ahmed: I’ll bring the harees'],
        ['out', 'I’ll bring karak. And cups this time.', 'Karak: strong, sweet spiced tea with milk, a favourite across the UAE.'],
        ['in', 'Khala: 👍', 'A thumbs-up could mean warm approval or a quick “noted”, depending on who sent it.'],
        ['vn', '0:04', 'Voice notes: short recorded audio messages, popular in many family groups.'],
        ['in', 'Mama: did you eat?'],
        ['meta', 'Seen 21:48', '“Seen” told the sender the message had been opened. Leaving it on “seen” could feel rude.']],
      sumT: 'A council of elders', sum: 'A council of elders allocating grain and liquids under lunar authority. The four-second “voice offering” appears to be a hymn. The closing question, “did you eat?”, recurs on thousands of terminals; we classify it as a greeting with no practical meaning.',
      realT: 'Family logistics, and care', real: 'Family group chats organised gatherings, food and news. In many families, “did you eat?” is another way of saying “I love you, I’m thinking of you.”' },
    { name: 'Sara (uni)', av: 'S', c: '#8a5aa8', prev: 'ok i’m actually leaving now 😭',
      m: [['out', 'where are you?? class starts at 10'],
        ['in', 'omw!!', 'omw = “on my way”. Sometimes literally true.'],
        ['in', '5 min'],
        ['meta', '40 minutes later'],
        ['in', 'ok i’m actually leaving now 😭', '😭 here usually means embarrassed laughter, not real crying.'],
        ['out', '😂 i saved you a seat']],
      sumT: 'Elastic time', sum: 'The subject declared herself “five minutes” away for forty minutes. Early digital humans clearly measured time in feelings rather than minutes.',
      realT: 'Friendly shorthand', real: 'Chat shorthand such as “omw” and “5 min” was often approximate. Friends usually understood it as reassurance, not a precise promise.' },
    { name: 'Uni Project Group', av: 'G', c: '#2f6f9a', prev: 'Laila: legend 🙏',
      m: [['in', 'Hamad: who’s doing the CSS?'],
        ['meta', 'Laila is typing…', 'Typing indicators showed someone was writing. When they stopped without sending, people noticed.'],
        ['meta', 'Seen by 4'],
        ['in', 'Hamad: guys??'],
        ['out', 'me. sending tonight'],
        ['in', 'Laila: legend 🙏', '🙏 could mean thank you, please, or a prayer, depending on the person.']],
      sumT: 'The ritual of silence', sum: 'A collective silence, broken by one volunteer who was then declared a “legend”. Leadership was apparently assigned to whoever typed first.',
      realT: 'Coordinating group work', real: 'Student group chats were a main tool for planning projects. Being “seen by 4” with no replies is a familiar experience for many students.' },
    { name: '+971 5X XXX XX12', av: '?', c: '#6b7079', prev: 'Your parcel is on hold…',
      m: [['in', 'Your parcel is on hold. Pay a 2 AED redelivery fee here: parcel-check.example/pay', 'A common scam pattern: urgency, a tiny fee and a link. The safe habit was to check deliveries in the courier’s official app instead.'],
        ['meta', 'Not replied']],
      sumT: 'A culture of gifts', sum: 'Generous strangers offered parcels to everyone. Most citizens, for reasons we do not understand, refused the gifts.',
      realT: 'A scam message', real: 'Fake delivery texts asking for a small fee were a widespread scam. Tapping the link could lead to a fake payment page that stole card details.' }
  ];

  const list = $('threads'), chat = $('chat');
  THREADS.forEach((t, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<button type="button"><span class="av" style="background:' + t.c + '">' + t.av + '</span><span><b style="font-size:13px">' +
      t.name + '</b><small>' + t.prev + '</small></span></button>';
    li.querySelector('button').addEventListener('click', () => open(i));
    list.appendChild(li);
  });

  function open(i) {
    const t = THREADS[i];
    $('chat-name').textContent = t.name;
    chat.innerHTML = '';
    t.m.forEach(([type, text, ctx]) => {
      let el;
      if (type === 'meta') { el = document.createElement('p'); el.className = 'meta'; el.textContent = text; }
      else if (type === 'vn') {
        el = document.createElement('div'); el.className = 'bubble in vn';
        el.innerHTML = '<button type="button" aria-label="Play voice note">▶</button><span class="wave" aria-hidden="true">' +
          Array.from({ length: 18 }, (_, k) => '<i style="height:' + (5 + Math.abs(Math.sin(k * 1.7)) * 16) + 'px"></i>').join('') + '</span><small>' + text + '</small>';
        const btn = el.querySelector('button'), wave = el.querySelector('.wave'), a = $('vn-audio');
        btn.addEventListener('click', () => {
          if (a.paused) { a.currentTime = 0; a.play().catch(() => {}); btn.textContent = '❚❚'; btn.setAttribute('aria-label', 'Pause voice note'); wave.classList.add('play'); }
          else a.pause();
        });
        a.onpause = a.onended = () => { btn.textContent = '▶'; btn.setAttribute('aria-label', 'Play voice note'); wave.classList.remove('play'); };
      } else { el = document.createElement('p'); el.className = 'bubble ' + type; el.textContent = text; }
      chat.appendChild(el);
      if (ctx) { const c = document.createElement('p'); c.className = 'ctx'; c.textContent = 'Context · ' + ctx; chat.appendChild(c); }
    });
    $('sum-t').textContent = t.sumT; $('sum').textContent = '“' + t.sum + '”';
    $('real-t').textContent = t.realT; $('real').textContent = t.real;
    $('v-list').classList.remove('on'); $('v-chat').classList.add('on');
    sfx('tick'); $('back').focus();
    say('Opened ' + t.name + '. Archive summary: ' + t.sumT + '.');
  }
  $('back').addEventListener('click', () => {
    $('v-chat').classList.remove('on'); $('v-list').classList.add('on');
    const a = $('vn-audio'); a.pause();
    list.querySelector('button').focus();
  });

  /* history lens: a circle follows the pointer, context notes appear */
  const hs = $('handset'), lens = $('lens'), sw = $('lens-sw');
  sw.addEventListener('change', () => {
    hs.classList.toggle('lens-on', sw.checked); sfx('scan');
    say(sw.checked ? 'History lens on. Context notes are shown under messages.' : 'History lens off.');
  });
  hs.addEventListener('pointermove', e => {
    const r = hs.getBoundingClientRect();
    lens.style.left = (e.clientX - r.left) + 'px'; lens.style.top = (e.clientY - r.top) + 'px';
  });
  lens.style.left = '50%'; lens.style.top = '40%';
})();
