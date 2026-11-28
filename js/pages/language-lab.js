/* Language Lab: letters assemble into words; era switch changes the sample conversation */
(function () {
  'use strict';
  const { sfx, say, play, preload, RM } = window.M2099;
  preload(['key']);
  let typer = null;
  const $ = id => document.getElementById(id);

  // words: [first letter, rest]; emoji specimens use name instead
  const SPEC = [
    { id: 'BRB', words: [['B', 'e'], ['R', 'ight'], ['B', 'ack']],
      gloss: 'be right back',
      eras: [['c. 2005 · chat room', [['in', 'brb, dinner'], ['out', 'ok'], ['in', 'back!']]],
             ['c. 2026 · group chat', [['in', 'brb'], ['meta', '3 hours later'], ['in', 'sorry fell asleep']]]],
      mis: 'A prayer of departure. Those who typed it often did not return for hours.',
      real: '“Be right back”: a short way to say you are stepping away. Used from early chat rooms onward; the “right” was often optimistic.' },
    { id: 'POV', words: [['P', 'oint'], ['O', 'f'], ['V', 'iew']],
      gloss: 'point of view',
      eras: [['c. 2010 · forum', [['in', 'from my pov the plan is fine'], ['out', 'fair']]],
             ['c. 2026 · short video caption', [['in', 'POV: you’re the last one awake in the group chat'], ['out', 'this is literally me']]]],
      mis: 'Short videos began with “POV:” to transfer the viewer’s soul into another body for seven seconds.',
      real: 'Originally “my opinion”. In 2020s short videos, “POV:” meant “imagine you are in this situation”: a shift in meaning, not just spelling.' },
    { id: 'FOMO', words: [['F', 'ear'], ['O', 'f'], ['M', 'issing'], ['O', 'ut']],
      gloss: 'fear of missing out',
      eras: [['c. 2013 · status update', [['in', 'everyone’s at the beach and i’m studying. major fomo']]],
             ['c. 2026 · group chat', [['in', 'are you coming tonight?'], ['out', 'i have an exam tomorrow'], ['in', 'fomo is temporary, grades are forever'], ['out', 'coming']]]],
      mis: 'A recognised illness of the era, caught by looking at other people’s photographs.',
      real: '“Fear of missing out”: anxiety that others are having good experiences without you. Common on social media, where you see other people’s highlights.' },
    { id: 'LOL', words: [['L', 'aughing'], ['O', 'ut'], ['L', 'oud']],
      gloss: 'laughing out loud',
      eras: [['c. 2005 · chat room', [['in', 'my cat just fell off the sofa'], ['out', 'LOL']]],
             ['c. 2026 · message', [['in', 'can you send the file?'], ['out', 'sorry forgot lol']]]],
      mis: 'Added to sentences as a protective charm, to avoid seeming too serious. No laughter was involved.',
      real: 'First a sign of real laughter. Over time “lol” often became a softener that makes a message feel lighter, even when nobody is laughing.' },
    { id: '💀', emoji: true, name: 'SKULL',
      gloss: 'often meant: “that was so funny I’m dead”',
      eras: [['c. 2012 · message', [['in', 'watch out, that road is dangerous at night 💀']]],
             ['c. 2026 · group chat', [['in', 'i waved back at someone who was waving at the person behind me'], ['out', '💀💀💀']]]],
      mis: 'A death symbol, used almost exclusively for joy. The civilisation’s humour was very dark, or very confusing.',
      real: 'Its official Unicode name is “skull”. Many younger users used it to mean “I’m dying of laughter”, a figure of speech, not a threat.' },
    { id: '🙂', emoji: true, name: 'SLIGHTLY SMILING FACE',
      gloss: 'friendly… or not, depending on who reads it',
      eras: [['c. 2016 · work chat', [['in', 'thanks for the update 🙂']]],
             ['c. 2026 · group chat', [['in', 'no it’s fine, i’ll do it myself 🙂']]]],
      mis: 'A smile that did not smile. Archivists still argue about whether it was kind.',
      real: 'Many people used it as a simple friendly smile. Others, often younger users, read it as polite but tense or passive-aggressive. Context decides.' },
    { id: 'ngl', words: [['n', 'ot'], ['g', 'onna'], ['l', 'ie']],
      gloss: 'not gonna lie',
      eras: [['c. 2014 · comment', [['in', 'ngl this song is better than i expected']]],
             ['c. 2026 · message', [['in', 'ngl i miss when we all lived in the same city']]]],
      mis: 'A vow of honesty, placed before statements that were then honest. Statements without it remain suspect.',
      real: '“Not gonna lie”: signals that what follows is a frank opinion. Often used to soften a confession or a compliment.' }
  ];

  const jars = $('jars'), ex = $('expand');
  let cur = null, era = 0;
  SPEC.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'jar'; b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', 'Open specimen ' + (s.emoji ? s.name.toLowerCase() + ' emoji' : s.id));
    b.innerHTML = '<span aria-hidden="true">' + [...s.id].map(ch => '<span class="g">' + ch + '</span>').join('') + '</span><small aria-hidden="true">No. ' + String(i + 1).padStart(3, '0') + '</small>';
    b.addEventListener('click', () => open(i));
    jars.appendChild(b);
  });

  function open(i) {
    cur = SPEC[i];
    jars.querySelectorAll('.jar').forEach((j, k) => j.setAttribute('aria-pressed', String(k === i)));
    $('spec-no').textContent = 'Specimen No. ' + String(i + 1).padStart(3, '0') + (cur.emoji ? ' · Unicode name: ' + cur.name : '');
    ex.classList.remove('glyphs-in'); void ex.offsetWidth;
    clearTimeout(typer);
    if (cur.emoji) {
      ex.innerHTML = '<span class="w" style="font-size:1.4em"><b>' + cur.id + '</b></span>';
      ex.classList.add('glyphs-in'); play('key', { vol: 0.6 }); setTimeout(() => sfx('glass'), 500);
    } else {
      // first letters drop in, then the rest of each word is typed out, key by key
      ex.innerHTML = cur.words.map(([a]) => '<span class="w"><b>' + a + '</b><i></i></span>').join('');
      ex.classList.add('glyphs-in');
      cur.words.forEach((_, k) => setTimeout(() => play('key', { vol: 0.55, rate: 0.85 + Math.random() * 0.2 }), k * 80));
      const spans = ex.querySelectorAll('.w');
      let w = 0, c = 0;
      const typeNext = () => {
        if (w >= cur.words.length) { spans.forEach(sp => sp.classList.remove('cur')); return; }
        const rest = cur.words[w][1], sp = spans[w];
        spans.forEach(x => x.classList.toggle('cur', x === sp));
        if (c < rest.length) {
          sp.querySelector('i').textContent += rest[c++];
          play('key', { vol: 0.5, rate: 0.9 + Math.random() * 0.25 });
          typer = setTimeout(typeNext, RM ? 0 : 70 + Math.random() * 60);
        } else { w++; c = 0; typer = setTimeout(typeNext, RM ? 0 : 160); }
      };
      typer = setTimeout(typeNext, RM ? 0 : 750);
    }
    $('gloss').textContent = cur.gloss;
    $('mis').textContent = '“' + cur.mis + '”';
    $('meaning').textContent = cur.real;
    renderEra();
    say('Specimen ' + cur.id + ': ' + cur.gloss);
  }
  function renderEra() {
    if (!cur) return;
    const [yr, lines] = cur.eras[era];
    $('era-yr').textContent = yr;
    $('convo').innerHTML = lines.map(([t, x]) => t === 'meta' ? '<p class="meta" style="text-align:center;color:var(--dim);font-size:.8rem">' + x + '</p>' : '<p class="bubble ' + t + '">' + x + '</p>').join('');
  }
  [$('e0'), $('e1')].forEach((b, k) => b.addEventListener('click', () => {
    era = k; $('e0').setAttribute('aria-pressed', String(k === 0)); $('e1').setAttribute('aria-pressed', String(k === 1));
    renderEra(); sfx('tick');
  }));
  open(0);
})();
