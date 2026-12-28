(() => {
  // UG / PG switch. Without JavaScript both stay visible. /entrance/#pg opens PG.
  const tabs = [...document.querySelectorAll('.sp-tabs button')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  const show = name => {
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.tab === name));
    panels.forEach(p => { p.hidden = p.dataset.panel !== name; });
  };
  show(location.hash === '#pg' ? 'pg' : 'ug');
  tabs.forEach(t => t.addEventListener('click', () => { history.replaceState(null, '', '#' + t.dataset.tab); show(t.dataset.tab); }));
  addEventListener('hashchange', () => show(location.hash === '#pg' ? 'pg' : 'ug'));

  const video = document.querySelector('.sp-video');
  if (video && video.dataset.video) {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.dataset.video);
    frame.title = 'Preparing your NEET documents';
    frame.loading = 'lazy';
    frame.allowFullscreen = true;
    video.querySelector('div').append(frame);
    video.hidden = false;
  }
})();
