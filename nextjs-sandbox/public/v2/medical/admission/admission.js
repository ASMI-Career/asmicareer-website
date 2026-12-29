(() => {
  const data = JSON.parse(document.getElementById('am-data').textContent); // "" = All India
  const types = ['Government', 'Private', 'Deemed university', 'AIIMS / JIPMER'];
  const $ = s => document.querySelector(s);
  const fmt = n => n.toLocaleString('en-IN');
  const paths = [...document.querySelectorAll('.am-map path')];
  const select = $('.am-pick select'), panel = $('.am-panel');

  const show = name => {
    const d = data[name];                       // [colleges, seats] pairs, in the order of `types`
    const rows = types.map((t, i) => ({ t: name === 'Puducherry' && i === 1 ? 'Private and deemed' : t, i, c: d[i * 2], n: d[i * 2 + 1] })).filter(r => r.c);
    const seats = rows.reduce((a, r) => a + r.n, 0);
    panel.querySelector('[data-name]').textContent = name || 'All India';
    panel.querySelector('[data-c]').textContent = fmt(rows.reduce((a, r) => a + r.c, 0));
    panel.querySelector('[data-n]').textContent = fmt(seats);
    panel.querySelector('.am-bar').innerHTML = rows.map(r => `<i class="am-t${r.i}" style="width:${r.n / seats * 100}%"></i>`).join('');
    panel.querySelector('tbody').innerHTML = rows.map(r => `<tr><td><i class="am-t${r.i}"></i>${r.t}</td><td>${fmt(r.c)}</td><td>${fmt(r.n)}</td></tr>`).join('');
    panel.querySelector('.am-none').hidden = rows.length > 0;
    panel.querySelector('.am-bar').hidden = panel.querySelector('.am-table').hidden = !rows.length;
    paths.forEach(p => p.classList.toggle('is-on', p.dataset.s === name));
    select.value = name;
  };

  paths.forEach(p => p.addEventListener('click', () => {
    show(p.dataset.s);
    if (innerWidth <= 980) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  select.addEventListener('change', () => show(select.value));
  show('');
})();
