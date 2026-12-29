(() => {
  // Switching an exam off closes every route that needs it.
  const buttons = [...document.querySelectorAll('.ea-exams button')];
  const cards = [...document.querySelectorAll('.ea-card')];
  const msg = document.querySelector('.ea-msg');
  const isOn = key => buttons.find(b => b.dataset.e === key).getAttribute('aria-pressed') === 'true';
  const set = (key, on) => buttons.find(b => b.dataset.e === key).setAttribute('aria-pressed', on);

  const update = () => {
    cards.forEach(c => c.classList.toggle('is-shut', !c.dataset.need.split(' ').every(isOn)));
    const shut = cards.filter(c => c.classList.contains('is-shut')).map(c => c.querySelector('h3').textContent);
    msg.textContent = shut.length
      ? `${cards.length - shut.length} of ${cards.length} routes open. Closed: ${shut.join(', ')}.`
      : `All ${cards.length} routes are open.`;
  };

  buttons.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    set(b.dataset.e, on);
    if (b.dataset.e === 'main' && !on) set('adv', false);  // Advanced needs Main
    if (b.dataset.e === 'adv' && on) set('main', true);
    update();
  }));
})();
