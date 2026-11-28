/* AI Gallery: stamp five statements ACCURATE or INVENTED, then reveal the grounded explanation */
(function () {
  'use strict';
  const { say, play, preload } = window.M2099;
  preload(['stamp']);
  const $ = id => document.getElementById(id);
  const PLATES = [
    { q: 'In 2023, Dictionary.com chose “hallucinate”, in its AI sense, as its Word of the Year.', a: true,
      x: 'Accurate. Dictionary.com picked “hallucinate” for the way AI systems could produce false information that sounds confident.',
      s: ['Dictionary.com: why “hallucinate” was Word of the Year', 'https://dictionary.com/e/?p=227168'] },
    { q: 'Chatbots of the 2020s always checked a live database before answering, so they never invented sources.', a: false,
      x: 'Invented. Language models could produce believable but fake references, such as articles that did not exist. Checking the source yourself was essential.',
      s: ['Wikipedia: Hallucination (artificial intelligence)', 'https://en.wikipedia.org/wiki/Hallucination_(artificial_intelligence)'] },
    { q: 'Large language models produced text by repeatedly predicting a likely next piece of text, called a token.', a: true,
      x: 'Accurate. This is a simplified but fair description of how these models generated their answers, one token after another.',
      s: ['Wikipedia: Large language model', 'https://en.wikipedia.org/wiki/Large_language_model'] },
    { q: 'By 2026, one worldwide law required every AI-generated image to carry a visible label.', a: false,
      x: 'Invented. Rules differed from place to place. The EU’s AI Act, for example, set transparency duties for some AI-generated content, but there was no single global law.',
      s: ['Wikipedia: Artificial Intelligence Act (EU)', 'https://en.wikipedia.org/wiki/Artificial_Intelligence_Act'] },
    { q: 'Some AI systems of the 2020s could describe the contents of a photograph in words.', a: true,
      x: 'Accurate. Multimodal models could take images as input and describe or answer questions about them, though they could still make mistakes.',
      s: ['Wikipedia: Large language model (multimodality)', 'https://en.wikipedia.org/wiki/Large_language_model'] }
  ];
  let n = 0, score = 0;
  const results = [];
  const dots = $('dots');
  dots.innerHTML = PLATES.map(() => '<i></i>').join('');

  function show() {
    const p = PLATES[n];
    $('anum').textContent = 'Plate ' + (n + 1) + ' of 5 · attributed to “an AI system”';
    $('aq').textContent = '“' + p.q + '”';
    $('ink').className = 'ink'; $('ink').textContent = '';
    $('sa').disabled = $('si').disabled = false; $('nx').hidden = true;
    $('ah').textContent = 'Waiting for your stamp';
    $('ax').textContent = 'Is this a true fact about AI in the 2020s, or was it made up to sound true?';
    $('asrc').textContent = '';
    dots.querySelectorAll('i').forEach((d, i) => { d.className = results[i] === undefined ? (i === n ? 'cur' : '') : (results[i] ? 'right' : 'wrong'); });
  }
  function stamp(guess, btn) {
    const p = PLATES[n];
    btn.classList.remove('press'); void btn.offsetWidth; btn.classList.add('press');
    setTimeout(() => play('stamp', { vol: 0.95 }), 140); // lands at the bottom of the press
    const ink = $('ink');
    ink.textContent = guess ? 'ACCURATE' : 'INVENTED';
    setTimeout(() => { ink.className = 'ink on ' + (guess ? 'acc-y' : 'inv'); }, 120);
    const ok = guess === p.a; results[n] = ok; if (ok) score++;
    $('sa').disabled = $('si').disabled = true;
    $('ah').textContent = ok ? 'Correct' : 'Not quite';
    $('ax').textContent = p.x;
    $('asrc').innerHTML = 'Source: <a href="' + p.s[1] + '" target="_blank" rel="noopener">' + p.s[0] + '</a>';
    dots.querySelectorAll('i')[n].className = ok ? 'right' : 'wrong';
    say((ok ? 'Correct. ' : 'Not quite. ') + p.x);
    const nx = $('nx');
    nx.hidden = false;
    nx.innerHTML = n < 4 ? 'Next plate <span class="arr" aria-hidden="true">→</span>' : 'See your result';
    nx.focus();
  }
  $('sa').addEventListener('click', e => stamp(true, e.currentTarget));
  $('si').addEventListener('click', e => stamp(false, e.currentTarget));
  $('nx').addEventListener('click', () => {
    if (n < 4) { n++; show(); $('sa').focus(); return; }
    $('anum').textContent = 'Final reading';
    $('aq').textContent = 'You judged ' + score + ' of 5 plates correctly.';
    $('ink').className = 'ink'; $('nx').hidden = true;
    $('ah').textContent = score === 5 ? 'A careful archaeologist' : score >= 3 ? 'A good instinct' : 'Confidence is convincing';
    $('ax').textContent = 'Every plate was written in the same calm, certain style. The only way to tell them apart was to check a reliable source, which is still true.';
    $('asrc').innerHTML = '<button class="btn" type="button" id="again">Start again</button>';
    $('again').addEventListener('click', () => { n = 0; score = 0; results.length = 0; show(); $('sa').focus(); });
    say('You judged ' + score + ' of 5 correctly.');
  });
  show();
})();
