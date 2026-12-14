'use strict';
for (const game of document.querySelectorAll('[data-play]')) {
  const all = (q) => [...game.querySelectorAll(q)];
  const one = (q) => game.querySelector(q);
  const screens = all('[data-scene]');
  const choices = all('[data-choice]');
  const reveals = all('[data-reveal]');
  const open = new Set();
  let first = 0;
  let stage = 0;
  screens[0].querySelector('.play-options').hidden = false;
  function show(n) {
    stage = n;
    game.dataset.step = String(n);
    screens.forEach((s, i) => { s.hidden = i !== n; });
    screens[n].querySelector('h2').focus({preventScroll: true});
    if (screens[n].getBoundingClientRect().top < 0 ||
        screens[n].getBoundingClientRect().top > window.innerHeight - 130) {
      screens[n].scrollIntoView({block: 'nearest'});
    }
  }
  choices.forEach((button, i) => button.addEventListener('click', () => {
    if (stage !== 0) return;
    first = i;
    game.dataset.path = String(i);
    one('[data-first]').textContent = 'La tua prima scelta: ' + button.textContent + '.';
    show(1);
  }));
  reveals.forEach((button, i) => button.addEventListener('click', () => {
    if (stage !== 1) return;
    open.add(i);
    one('#' + button.getAttribute('aria-controls')).hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (open.size === reveals.length) one('[data-continue]').hidden = false;
  }));
  one('[data-continue]').addEventListener('click', () => {
    if (stage !== 1 || open.size !== reveals.length) return;
    one('[data-insight]').textContent = one('template[data-insight="' + first + '"]').content.textContent;
    show(2);
  });
  all('[data-end]').forEach((button) => button.addEventListener('click', () => {
    if (stage !== 2) return;
    const change = button.dataset.end === 'change';
    const last = change ? 1 - first : first;
    game.dataset.path = String(last);
    one('[data-result]').textContent = (change ? 'Hai cambiato direzione: ' : 'Hai mantenuto la tua scelta: ') +
      choices[last].textContent + '.';
    show(3);
  }));
  one('[data-restart]').addEventListener('click', () => {
    open.clear();
    delete game.dataset.path;
    reveals.forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
      one('#' + button.getAttribute('aria-controls')).hidden = true;
    });
    one('[data-continue]').hidden = true;
    show(0);
  });
}
