(() => {
  const all = s => [...document.querySelectorAll(s)];

  // Scroll-in animation. Content stays visible if this is unsupported or motion is reduced.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('mc-ready');
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    all('.mc-in').forEach(el => io.observe(el));
  }

  // Career filter
  all('.mc-filter button').forEach(b => b.addEventListener('click', () => {
    all('.mc-filter button').forEach(x => x.setAttribute('aria-pressed', x === b));
    all('.mc-card').forEach(c => {
      c.hidden = b.dataset.f !== 'all' && c.dataset.g !== b.dataset.f;
      if (!c.hidden) c.classList.add('is-in');
    });
  }));

  // Self-check
  const boxes = all('.mc-checks input');
  boxes.forEach(box => box.addEventListener('change', () => {
    const n = boxes.filter(x => x.checked).length;
    const text = document.querySelector('.mc-score').dataset;
    document.querySelector('[data-n]').textContent = n;
    document.querySelector('.mc-bar i').style.width = (n / boxes.length * 100) + '%';
    document.querySelector('[data-msg]').textContent =
      n === 0 ? 'Tick the lines that sound like you.' :
      n <= 2 ? 'Worth exploring other fields too before you decide.' :
      n <= 4 ? text.mid || 'Medical could suit you. Talk through the unticked lines with a counsellor.' :
      text.strong || 'Strong signs of interest. Next step: understand NEET.';
  }));
})();
