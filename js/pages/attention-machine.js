/* Attention Machine: reorder a fictional feed by rule, with FLIP animation and a <dialog> label */
(function () {
  'use strict';
  const { sfx, say, RM } = window.M2099;
  const $ = id => document.getElementById(id);
  // who, friend?, minutes ago, likes, heat (0-1), text, kind
  const POSTS = [
    ['Aisah', true, 12, 18, 0, 'Made my grandmother’s recipe for the first time. Not the same, but close.', 'memory'],
    ['CityBuzz Daily', false, 40, 2400, 0.9, 'You won’t BELIEVE what this driver did on the highway 😡', 'outrage'],
    ['Subaiha', true, 120, 3, 0, 'Anyone have notes from Tuesday’s lecture?', 'help'],
    ['SnackRanker', false, 180, 860, 0.5, 'Ranking every karak in the city. Number one will make you angry.', 'outrage'],
    ['Reem', true, 5, 41, 0, 'We got the apartment!!', 'news'],
    ['HotTakes99', false, 25, 5100, 0.8, 'Unpopular opinion: people who like mornings are lying.', 'outrage'],
    ['Sky Explained', false, 60, 320, 0.05, 'Why sunsets look orange, in 60 seconds.', 'learn'],
    ['Alhoor', true, 50, 7, 0, 'Padel tonight? We need two more.', 'help'],
    ['DramaDigest', false, 240, 3900, 0.85, 'Two influencers are fighting again. Thread 🧵', 'outrage'],
    ['Jawaher', true, 1440, 96, 0, 'Thank you all for the birthday messages ❤', 'news']
  ].map((p, i) => ({ id: i, who: p[0], friend: p[1], min: p[2], likes: p[3], heat: p[4], text: p[5], kind: p[6] }));

  const READ = {
    memory: 'A recipe post. We believe the photograph replaced the eating, the way a prayer replaces a meal.',
    outrage: 'Posts like this rose to the top under certain rules. Our scholars conclude the people of 2026 enjoyed being angry. We hope we are wrong.',
    help: 'A request for help, seen by almost nobody. Under most rules it sank. Someone still answered.',
    news: 'Small good news, shared with the people who mattered. These posts were rarely the most liked, and often the most loved.',
    learn: 'An explanation of the sky. Light from a low sun crosses more air, which scatters away much of the blue, leaving the orange. This part is true.'
  };
  const ago = m => m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd';
  const feed = $('feed');
  POSTS.forEach(p => {
    const li = document.createElement('li'); li.dataset.id = p.id;
    li.innerHTML = '<button type="button" class="post"><span class="av" style="background:' + (p.friend ? '#2f8f86' : '#4a4f58') + '">' + p.who[0] + '</span><span><span class="who">' + p.who +
      '<small>' + (p.friend ? 'friend · ' : '') + ago(p.min) + '</small></span><span class="body" style="display:block">' + p.text +
      '</span><span class="stats"><span>♥ ' + p.likes.toLocaleString('en') + '</span>' + (p.heat > 0.5 ? '<span class="flag">● heated replies</span>' : '') + '</span></span></button>';
    li.querySelector('button').addEventListener('click', () => openDlg(p));
    feed.appendChild(li);
  });

  const RULES = {
    new: (a, b) => a.min - b.min,
    friends: (a, b) => (b.friend - a.friend) || (a.min - b.min),
    likes: (a, b) => b.likes - a.likes,
    react: (a, b) => b.likes * (1 + 2 * b.heat) - a.likes * (1 + 2 * a.heat),
    random: () => Math.random() - 0.5
  };
  const NAMES = { new: 'Newest first', friends: 'Friends first', likes: 'Most liked', react: 'Most reactions', random: 'Shuffle' };

  function rank(rule) {
    const items = [...feed.children];
    const first = new Map(items.map(li => [li, li.getBoundingClientRect().top])); // F of FLIP
    const order = [...POSTS].sort(RULES[rule]);
    order.forEach(p => feed.appendChild(feed.querySelector('[data-id="' + p.id + '"]')));
    [...feed.children].forEach((li, i) => {
      li.querySelector('.post').style.setProperty('--k', i);
      if (RM) return;
      const dy = first.get(li) - li.getBoundingClientRect().top; // L, I
      if (dy) li.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.1,1)' }); // P
    });
    const top = order.slice(0, 5);
    const f = top.filter(p => p.friend).length, h = top.filter(p => p.heat > 0.5).length;
    $('g1').style.width = f * 20 + '%'; $('g2').style.width = h * 20 + '%';
    $('g1t').textContent = 'Posts from friends: ' + f + ' of 5';
    $('g2t').textContent = 'Heated posts: ' + h + ' of 5';
    say(NAMES[rule] + '. Top post: ' + order[0].who + '. ' + f + ' friend posts and ' + h + ' heated posts in the top five.');
  }
  document.querySelectorAll('input[name=rule]').forEach(r => r.addEventListener('change', () => { sfx('latch'); rank(r.value); }));

  const dlg = $('dlg');
  function openDlg(p) {
    $('dlg-acc').textContent = 'Exhibit · Post ' + String(p.id + 1).padStart(2, '0') + ' · ' + (p.friend ? 'from a friend' : 'from a stranger');
    $('dlg-t').textContent = p.who; $('dlg-body').textContent = p.text; $('dlg-r').textContent = '“' + READ[p.kind] + '”';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    sfx('glass');
  }
  rank('new');
})();
