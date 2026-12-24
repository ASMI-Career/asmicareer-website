/* ASMI rank result: computed in the browser from asmicareer.in's 2026 closing ranks. */
(function () {
  const q = new URLSearchParams(location.search);
  const course = q.get('course') || 'mbbs-bds';
  const by = q.get('by') || 'rank';
  const val = parseFloat(String(q.get('rank') || '').replace(/[\s,]/g, ''));
  const state = (q.get('state') || '').toLowerCase();
  const cat = (q.get('cat') || q.get('category') || 'open').toLowerCase();
  const budget = q.get('budget') || 'any';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const fmt = (n) => Number(n).toLocaleString('en-IN');
  const slug = (t) => String(t).toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  const fee = (l) => (l == null ? '–' : l < 1 ? '~₹' + Math.round(l * 100) + 'K' : '~₹' + (Math.round(l * 10) / 10) + 'L');
  const TIER = { 3: 'Strong', 2: 'Possible', 1: 'Reach' };
  const tierOf = (close, rank) => (close >= rank * 1.1 ? 3 : close >= rank ? 2 : close >= rank * 0.9 ? 1 : 0);

  // prefill the edit form
  $$('form[data-rank-finder]').forEach((f) => {
    const set = (n, v) => { const el = f.querySelector(`[name="${n}"]`); if (el && v != null && el.type !== 'radio') el.value = v; };
    set('course', course); set('rank', q.get('rank')); set('state', state); set('cat', cat); set('budget', budget);
    const r = f.querySelector(`[name="by"][value="${by}"]`); if (r) r.checked = true;
    f.dispatchEvent(new Event('change', { bubbles: true }));
  });

  const exam = { 'mbbs-bds': 'NEET', 'jee-main': 'JEE Main', 'jee-advanced': 'JEE Advanced', 'mht-cet': 'MHT-CET' }[course] || 'NEET';
  const file = course === 'mbbs-bds' ? 'medical' : course === 'mht-cet' ? 'mhtcet' : 'josaa';
  const chipsEl = $('.rr-details__bar');
  if (chipsEl) {
    $$('.rr-chip', chipsEl).forEach((c) => c.remove());
    const label = course === 'mht-cet' ? (by === 'marks' ? 'Percentile ' + val : 'Merit no. ' + fmt(val)) : (by === 'marks' ? 'Marks ' + val : 'Rank ' + fmt(val));
    const stateTxt = state ? ($(`select[name="state"] option[value="${state}"]`) || {}).textContent : '';
    const catTxt = ($(`select[name="cat"] option[value="${cat}"]`) || {}).textContent || cat.toUpperCase();
    const budTxt = ($(`select[name="budget"] option[value="${budget}"]`) || {}).textContent || '';
    const edit = $('.rr-details__edit', chipsEl);
    [exam, label, catTxt, course === 'mbbs-bds' ? stateTxt : '', course === 'mbbs-bds' ? budTxt : ''].filter(Boolean).forEach((t) => {
      const s = document.createElement('span'); s.className = 'rr-chip'; s.textContent = t.trim(); chipsEl.insertBefore(s, edit);
    });
  }
  const h1 = $('#rr-title');
  if (!val) { if (h1) h1.innerHTML = 'Enter your rank or marks to see your colleges'; hideResult(); return; }
  if (h1) h1.innerHTML = 'Working out your colleges…';

  fetch('/v2/asmi-in/rank/' + file + '.json').then((r) => r.json()).then((D) => render(D)).catch(() => {
    if (h1) h1.textContent = 'Could not load the cutoff data. Please refresh the page.';
  });

  function hideResult() { $$('.rr-stats, .rr-map, .rr-extras, #your-list, .rr-pdf').forEach((e) => (e.style.display = 'none')); }

  function render(D) {
    let rank = val, items = [];
    if (file === 'medical') {
      if (by === 'marks') { // NEET marks -> rank, from asmicareer.in's 2026 score table
        const s = D.score.slice().sort((a, b) => a[0] - b[0]);
        const hit = s.find((p) => p[1] <= val); rank = hit ? hit[0] : s[s.length - 1][0];
      }
      const mh = state === 'maharashtra';
      const mcc = { open: 'OPEN', obc: 'OBC', ews: 'EWS', sc: 'SC', st: 'ST', sebc: 'OPEN', vj: 'OBC', nt1: 'OBC', nt2: 'OBC', nt3: 'OBC' }[cat] || 'OPEN';
      const mhc = { open: 'OPEN', obc: 'OBC', ews: 'EWS', sc: 'SC', st: 'ST', sebc: 'SEBC', vj: 'VJ', nt1: 'NT1', nt2: 'NT2', nt3: 'NT3' }[cat] || 'OPEN';
      D.rows.forEach(([n, st, kind, crs, pool, f, x, isMh]) => {
        if (isMh && !mh) return;
        const close = pool === 'Open states' ? x.ALL : pool === 'Deemed' ? x.OPEN : isMh ? x[mhc] : x[mcc];
        if (!close) return;
        if (budget === 'govt' && kind !== 'Government') return;
        if (/^\d+$/.test(budget) && f != null && f > +budget) return;
        if (budget === '25plus' && !(f > 25)) return;
        const t = tierOf(close, rank); if (!t) return;
        items.push({ n, st, kind, crs, pool, f, close, t, key: n + '|' + st });
      });
    } else if (file === 'josaa') {
      const jc = { open: 'OPEN', obc: 'OBC-NCL', ews: 'EWS', sc: 'SC', st: 'ST' }[cat] || 'OPEN';
      D.rows.forEach(([n, prog, type, x]) => {
        if ((course === 'jee-advanced') !== (type === 'IIT')) return;
        const close = x[jc] || x.OPEN; if (!close) return;
        const t = tierOf(close, rank); if (!t) return;
        items.push({ n, prog, kind: type, crs: prog, pool: type, close, t, key: n });
      });
    } else {
      const cc = { open: 'OPEN', obc: 'OBC', ews: 'EWS', sc: 'SC', st: 'ST', sebc: 'SEBC', vj: 'VJ', nt1: 'NT1', nt2: 'NT2', nt3: 'NT3' }[cat] || 'OPEN';
      D.rows.forEach(([n, prog, type, x]) => {
        const c = x[cc] || x.OPEN; if (!c) return;
        let t;
        if (by === 'marks') { if (c[1] == null) return; const d = val - c[1]; t = d >= 0.5 ? 3 : d >= 0 ? 2 : d >= -0.5 ? 1 : 0; }
        else t = tierOf(c[0], rank);
        if (!t) return;
        items.push({ n, prog, kind: type || 'College', crs: prog, pool: 'CAP', close: c[0], pct: c[1], t, key: n, city: (n.split(',').pop() || '').trim() });
      });
    }
    // one entry per college, best chance
    const best = new Map();
    items.forEach((it) => { const b = best.get(it.key); if (!b || it.t > b.t || (it.t === b.t && it.close < b.close)) best.set(it.key, it); });
    const cols = [...best.values()].sort((a, b) => b.t - a.t || a.close - b.close);
    const N = cols.length;
    const word = file === 'medical' ? 'colleges' : 'colleges';
    if (!N) {
      h1.innerHTML = `No ${word} matched last year’s closing ranks for these details`;
      hideResult();
      const p = document.createElement('p'); p.className = 'rr-note'; p.innerHTML = '<span>Try another category, budget or course, or <a href="/v2/book-free-session/">talk to a counsellor free</a>: there are often options beyond these lists (other states, stray rounds, management seats).</span>';
      h1.after(p); return;
    }
    const groupBy = (fn) => { const m = {}; cols.forEach((c) => { const k = fn(c); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const geo = file === 'medical' ? groupBy((c) => c.st) : file === 'mhtcet' ? groupBy((c) => c.city) : groupBy((c) => c.kind);
    const geoWord = file === 'medical' ? 'states' : file === 'mhtcet' ? 'cities' : 'institute types';
    h1.innerHTML = `You can get about <span class="rr__hl">${fmt(N)} ${word}</span> across <span class="rr__hl">${geo.length} ${geo.length === 1 ? geoWord.replace(/s$/, '').replace('citie', 'city') : geoWord}</span>`;
    const ring = $('.rr-ring');
    if (ring) {
      $('.rr-ring__mid strong', ring).textContent = fmt(N);
      const leg = $$('.rr-ring__legend li strong', ring); [3, 2, 1].forEach((t, i) => leg[i] && (leg[i].textContent = fmt(cols.filter((c) => c.t === t).length)));
    }
    const tiles = $$('.rr-tile');
    let T;
    if (file === 'medical') T = [['Government', cols.filter((c) => c.kind === 'Government').length], ['Private', cols.filter((c) => c.kind === 'Private').length], ['Deemed', cols.filter((c) => c.kind === 'Deemed').length], ['MBBS', new Set(items.filter((i) => i.crs === 'MBBS').map((i) => i.key)).size]];
    else { T = groupBy((c) => c.kind).slice(0, 3); T.push(['Programmes', items.length]); }
    tiles.forEach((li, i) => { if (!T[i]) { li.style.display = 'none'; return; } $('strong', li).textContent = fmt(T[i][1]); $('.rr-tile__label', li).textContent = T[i][0]; });
    const map = $('.rr-map');
    if (map) {
      $('.rr-map__title', map).textContent = file === 'medical' ? 'Where your colleges are' : file === 'mhtcet' ? 'Cities with your colleges' : 'Your colleges by institute type';
      const top = geo.slice(0, 8), max = top[0][1];
      $('.rr-map__note', map).textContent = (geo.length > 8 ? `+ ${geo.length - 8} more. ` : '') + 'Counts are free. Names are in the full list.';
      $('.rr-map__bars', map).innerHTML = top.map(([k, v]) => `<li style="--w:${Math.max(3, Math.round((v / max) * 1000) / 10)}"><span class="rr-map__name" title="${k}">${k}</span><span class="rr-map__bar" aria-hidden="true"><i></i></span><strong>${fmt(v)}</strong></li>`).join('');
    }
    const note = $('.rr-extras .rr-note span');
    if (note) {
      if (file === 'medical') {
        const pv = cols.filter((c) => c.kind !== 'Government' && c.f != null).map((c) => c.f);
        note.textContent = pv.length ? `${fmt(pv.length)} of your ${fmt(N)} colleges are private or deemed, with fees from ₹${Math.min(...pv).toFixed(1)} lakh to ₹${Math.max(...pv).toFixed(1)} lakh a year (last year's fees).` : `All ${fmt(N)} colleges are government colleges.`;
      } else note.textContent = `Across ${fmt(items.length)} programmes, based on 2026 ${file === 'josaa' ? 'JoSAA' : 'MHT-CET CAP'} closing ranks.` + (by === 'marks' && file === 'mhtcet' ? ' Matched on percentile.' : '');
    }
    const rt = $('#rl-title'); if (rt) rt.textContent = `Your ${fmt(N)} ${word}`;
    const su = $('.su__title'); if (su) su.textContent = `Open all ${fmt(N)} ${word} in the ASMI app`;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) if (/\b204\b/.test(n.nodeValue) && !n.parentElement.closest('script')) n.nodeValue = n.nodeValue.replace(/\b204\b/g, fmt(N));
    const lock = $('.rl-lock__title'); if (lock) lock.textContent = N > 3 ? `+ ${fmt(N - 3)} more ${word} like these` : 'See every detail in the full list';
    const catLabel = (file === 'josaa' ? ({ obc: 'OBC-NCL' }[cat] || cat) : cat).toUpperCase();
    const hidden = (c) => file === 'medical' ? `${c.kind} ${c.crs} college · Name and location unlock in the full list` : `${c.kind} · ${c.crs}`;
    const fake = (c) => file === 'medical' ? (c.crs === 'BDS' ? 'Dental College and Hospital, Somewhere' : 'Government Medical College, Somewhere') : 'Institute of Technology, Somewhere';
    const cards = $$('.rl-top .rl-card');
    cards.forEach((li, i) => {
      const c = cols[i]; if (!c) { li.remove(); return; }
      $('.rl-card__blur', li).textContent = fake(c);
      $('.rl-card__hidden span', li).textContent = hidden(c);
      $('.rl-card__tags', li).innerHTML = `<li class="is-strong">${file === 'medical' ? c.crs : c.kind}</li><li>${file === 'medical' ? c.kind : (c.crs || '').slice(0, 40)}</li><li>${c.pool === 'All India quota' || c.pool === 'State quota' || c.pool === 'Open states' || c.pool === 'Deemed' ? c.pool : (file === 'mhtcet' ? 'CAP' : 'JoSAA')}</li>`;
      const dd = $$('.rl-card__nums div', li);
      if (dd[0]) { $('dt', dd[0]).textContent = (file === 'mhtcet' && by === 'marks' ? 'Closing percentile · ' : 'Closing rank · ') + catLabel; $('dd', dd[0]).textContent = file === 'mhtcet' && by === 'marks' ? c.pct : fmt(c.close); }
      if (dd[1]) { if (file === 'medical') $('dd', dd[1]).textContent = fee(c.f); else dd[1].style.display = 'none'; }
      const ch = $('.rl-card__chance', li); ch.textContent = TIER[c.t]; ch.className = 'rl-card__chance rl-row__chance--' + c.t;
    });
    $$('.rl__rows .rl-row').forEach((li, i) => {
      const c = cols[i + 3]; if (!c) { li.remove(); return; }
      $('.rl-row__name', li).textContent = fake(c);
      $('.rl-row__meta', li).textContent = file === 'medical' ? `${c.kind} · ${c.crs}` : c.kind;
      const ch = $('.rl-row__chance', li); ch.textContent = TIER[c.t]; ch.className = 'rl-row__chance rl-row__chance--' + c.t;
    });
    const src = document.createElement('p'); src.className = 'rr-note asmi-rr-src';
    src.innerHTML = '<span>Based on asmicareer.in’s 2026 official closing ranks' + (file === 'medical' ? ' (MCC All India, deemed, Maharashtra state and open-state management quotas)' : '') + '. Strong: last year’s closing rank was 10%+ above yours; Possible: just above; Reach: within 10% below.</span>';
    const ex = $('.rr-extras'); if (ex) ex.appendChild(src);
  }
})();
