import { JOSAA, MH, CSAB, COMEDK, cfgFor, pickRank, quotaLabelOf, chanceFor, roundValues, fmtNum, parseRank, isReservedJosaa, isArchitecture, typesForQuota, quotasForType, genderLabelOf, normName, normState, applyHomeState, branchFamilyOf, SUPERNUMERARY_UTS } from '../lib/engCutoff';

// Engineering Cutoff Explorer (student view). Same data as the counsellor tool; every filter is a plain dropdown,
// last year's closing ranks are shown per round, and a student who enters their rank sees Safe / Likely / Borderline / Out of reach.
export default function EngineeringCutoff(props) {
  const {
    config, shortlist, handleToggleShortlist,
    ecCounselling: cs, ecSwitch, ecQuota, setEcQuota, ecCategory, setEcCategory, ecGender, setEcGender, ecItype, setEcItype,
    ecRound, setEcRound, ecSearch, setEcSearch, ecSort, setEcSort, ecPwd, setEcPwd,
    ecMainRank, setEcMainRank, ecAdvRank, setEcAdvRank, ecMainCatRank, setEcMainCatRank, ecAdvCatRank, setEcAdvCatRank, ecMhMerit, setEcMhMerit,
    ecVisible, ecShowMore, ecManifest, ecIntake, ecData, ecMhCategories, ecMhGenders,
    ecShowOpen, setEcShowOpen, ecCompare, setEcCompare, ecCanCompare, ecPrev, ecStateFilter, setEcStateFilter, ecBranch, setEcBranch,
    ecHomeState, ecStateIdx, ecFamilies, ecIncludeArch, setEcIncludeArch, ecP2Crl, setEcP2Crl, ecP2Cat, setEcP2Cat, ecComedkRank, setEcComedkRank,
  } = props;
  const ec = config.engineeringCutoff;
  const isMH = cs === 'MH';
  const isComedk = cs === 'COMEDK';   // Karnataka private colleges: one COMEDK UGET rank, GM / KKR seat categories, no quotas or home-state rules
  const base = cfgFor(cs);
  const allQuotas = isMH ? (ecManifest ? ecManifest.quotas.map(q => ({ key: q.key, label: q.label })) : []) : base.quotas;
  const quotaOk = quotasForType(cs, ecItype);                                  // IIT => only All India, and so on
  const quotas = quotaOk ? allQuotas.filter(q => quotaOk.includes(q.key)) : allQuotas;
  const categories = isMH ? ecMhCategories : base.categories;
  const genders = isMH ? [{ key: 'all', label: 'General (G)' }, { key: 'female-only', label: 'Ladies (L)' }].filter(g => ecMhGenders.includes(g.key)) : base.genders;
  const typeOk = typesForQuota(cs, ecQuota);
  const allTypes = isMH ? (ecManifest ? ecManifest.instituteTypes : []) : base.itypes;
  // With "All" chosen the type list follows the quota; once a type is chosen the full list stays, so the student can switch type (which moves the quota).
  const itypes = (typeOk && ecItype === 'ALL') ? allTypes.filter(t => typeOk.includes(t)) : allTypes;
  const rounds = isMH ? (ecManifest ? ecManifest.rounds : []) : base.rounds;
  const qLabel = (c) => quotaLabelOf(cs, c._quota || ecQuota, ecManifest);   // each row knows which quota it came from
  const track = base.track;
  const reserved = isReservedJosaa(cs, ecCategory);
  const catLabel = (categories.find(c => c.key === ecCategory) || {}).label || ecCategory;

  // JoSAA: JEE Main CRL / category rank (NITs, IIITs, GFTIs) and JEE Advanced CRL / category rank (IITs). CSAB: JEE Main CRL only.
  // Architecture outside the IITs: JEE Main Paper 2 CRL / category rank.
  const ranks = { mainCrl: parseRank(ecMainRank), mainCat: parseRank(ecMainCatRank), advCrl: cs === 'CSAB' ? null : parseRank(ecAdvRank), advCat: cs === 'CSAB' ? null : parseRank(ecAdvCatRank), p2Crl: parseRank(ecP2Crl), p2Cat: parseRank(ecP2Cat) };
  const rankFor = (c) => (isMH ? parseRank(ecMhMerit) : isComedk ? pickRank(cs, c.type, false, { comedk: parseRank(ecComedkRank) }, c.program) : pickRank(cs, c.type, reserved, ranks, c.program));
  const haveRank = isMH ? !!parseRank(ecMhMerit) : isComedk ? !!parseRank(ecComedkRank) : [ranks.mainCrl, ranks.mainCat, ranks.advCrl, ranks.advCat].some(v => v != null);
  // What the closing ranks in a row are measured in: item 7, so a counsellor can tell which rank a cutoff belongs to.
  const basisOf = (c) => {
    if (isMH) return 'MHT-CET merit number';
    if (isComedk) return 'COMEDK UGET rank';
    if (isArchitecture(c.program) && c.type !== 'IIT') return reserved ? 'JEE Main Paper 2 category rank' : 'JEE Main Paper 2 CRL rank';
    if (cs === 'CSAB') return 'JEE Main CRL rank';
    if (c.type === 'IIT') return reserved ? 'JEE Advanced category rank' : 'JEE Advanced CRL rank';
    return reserved ? 'JEE Main category rank' : 'JEE Main CRL rank';
  };

  const stateOf = (c) => (isMH ? 'Maharashtra' : isComedk ? 'Karnataka' : (ecStateIdx && ecStateIdx.get(normName(c.name))) || '');
  const records = (isMH || isComedk) ? ecData.colleges : applyHomeState(ecData.colleges, ecHomeState, stateOf);
  const prevMap = new Map();
  if (ecCompare && ecCanCompare) ecPrev.colleges.forEach(c => prevMap.set(`${c._quota}|${c.name}|${c.program}`, c.rounds || {}));
  const prevExtra = []; if (ecCompare && ecCanCompare) { const seen = new Set(rounds); prevMap.forEach(r => Object.keys(r).forEach(k => { if (!seen.has(k)) { seen.add(k); prevExtra.push(k); } })); prevExtra.sort(); }
  const stateList = Array.from(new Set(records.map(stateOf).filter(Boolean))).sort();
  const stateSel = stateList.includes(ecStateFilter) ? ecStateFilter : 'ALL';
  const families = [...(ecFamilies || []).filter(f => f.id !== 'others'), { id: 'architecture', label: 'Architecture (B.Arch)' }, ...(ecFamilies || []).filter(f => f.id === 'others')];

  const archShown = (c) => !isArchitecture(c.program) || c.type === 'IIT' || isMH || isComedk || (ecIncludeArch && rankFor(c) != null);
  let hiddenArch = 0;
  let rows = records
    .filter(c => ecItype === 'ALL' || c.type === ecItype)
    .filter(c => { const q = ecSearch.trim().toLowerCase(); return !q || c.name.toLowerCase().includes(q) || c.program.toLowerCase().includes(q); })
    .filter(c => stateSel === 'ALL' || stateOf(c) === stateSel)
    .filter(c => ecBranch === 'ALL' || branchFamilyOf(c.program, ecFamilies) === ecBranch)
    .filter(c => { if (archShown(c)) return true; hiddenArch += 1; return false; })
    .map(c => {
      const per = {}; rounds.forEach(r => { per[r] = roundValues(c, r, !isMH && !isComedk && ecPwd); });
      const v = per[ecRound] || { open: null, close: null, pct: null, prep: false };
      const p = prevMap.get(`${c._quota}|${c.name}|${c.program}`) || null;
      return { c, ...v, per, prev: p, home: !!c._home, state: stateOf(c), chance: chanceFor(rankFor(c), v.close) };
    })
    .filter(r => rounds.some(x => r.per[x] && r.per[x].close != null));
  const chanceOrder = { safe: 0, likely: 1, borderline: 2, out: 3 };
  const valueOf = (r, key) => {
    if (key === 'name') return r.c.name.toLowerCase(); if (key === 'program') return r.c.program.toLowerCase();
    if (key === 'state') return (r.state || '').toLowerCase(); if (key === 'type') return r.c.type;
    if (key === 'seat') return qLabel(r.c).toLowerCase(); if (key === 'chance') return r.chance ? chanceOrder[r.chance.key] : null;
    if (key === 'close') return r.close; if (key.startsWith('r:')) { const x = r.per[key.slice(2)]; return x ? x.close : null; }
    return null;
  };
  const dir = ecSort.dir === 'desc' ? -1 : 1;
  rows.sort((a, b) => {
    if (a.home !== b.home) return a.home ? -1 : 1;                         // the student's own home-state seats come first, whatever the ranks
    const x = valueOf(a, ecSort.key), y = valueOf(b, ecSort.key);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;   // empty cells always last
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir;
  });
  const counts = { safe: 0, likely: 0, borderline: 0, out: 0 };
  if (haveRank) rows.forEach(r => { if (r.chance) counts[r.chance.key] += 1; });
  const homeCount = rows.filter(r => r.home).length;

  const labelOf = (c) => `${c.name} — ${c.program} (${qLabel(c)})`;
  const isIn = (c) => shortlist.includes(labelOf(c));
  const toggle = (c) => handleToggleShortlist(labelOf(c), { name: c.name, institute: c.name, branch: c.program, seatType: qLabel(c), track, type: c.type });

  const field = { fontFamily: 'inherit' };
  const pill = (r) => r.chance ? (r.chance.key === 'out' ? <span className="chance-out">Out of reach</span> : <span className={`chance-${r.chance.key}`}>{r.chance.label}</span>) : <span style={{ color: 'var(--text-300)' }}>—</span>;
  const intakeOf = (c) => { const t = (ecIntake[ecRound] || {})[c.choiceCode]; return t || null; };
  const seatText = (c) => `${qLabel(c)} · ${catLabel} · ${isMH ? (ecGender === 'female-only' ? 'Ladies' : 'General') : genderLabelOf(base, ecGender)}${!isMH && ecPwd ? ' · PwD' : ''}`;
  const seatTextBase = seatText;
  const seatTextFor = (c) => (isComedk ? `${catLabel}` : seatTextBase(c));
  const short = (r) => String(r).replace(/^Round\s*/i, 'R');

  // A header you can click to sort. The arrow shows the current sort.
  const Th = ({ k, label, align, sub }) => {
    const on = ecSort.key === k;
    return (
      <th style={{ textAlign: align || 'left', whiteSpace: 'nowrap' }} aria-sort={on ? (ecSort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button type="button" onClick={() => setEcSort(k)} title={`Sort by ${label}`}
          style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit', fontWeight: 'inherit', cursor: 'pointer', textTransform: 'inherit', letterSpacing: 'inherit' }}>
          {label}<span style={{ marginLeft: 4, fontSize: 10, opacity: on ? 1 : 0.35 }}>{on ? (ecSort.dir === 'asc' ? '▲' : '▼') : '↕'}</span>
        </button>{sub && <div style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{sub}</div>}
      </th>
    );
  };
  const small = { fontSize: 10.5, color: 'var(--text-500)', fontWeight: 400, lineHeight: 1.35 };

  return (
    <div className="tool-card">
      <h2 className="section-title">{ec.title}</h2>
      <p className="section-sub">{ec.subtitle}</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <button className={`chip ${cs === 'JOSAA' ? 'active' : ''}`} onClick={() => ecSwitch('JOSAA')}>JoSAA {JOSAA.year}</button>
        <button className={`chip ${cs === 'MH' ? 'active' : ''}`} onClick={() => ecSwitch('MH')}>Maharashtra CAP {MH.year}</button>
        <button className={`chip ${cs === 'CSAB' ? 'active' : ''}`} onClick={() => ecSwitch('CSAB')}>CSAB Special {CSAB.year}</button>
        <button className={`chip ${cs === 'COMEDK' ? 'active' : ''}`} onClick={() => ecSwitch('COMEDK')}>COMEDK {COMEDK.year}</button>
      </div>
      <p style={{ fontSize: 12, color: 'var(--text-500)', marginBottom: 16 }}>
        {isComedk
          ? `COMEDK UGET ${COMEDK.year} (private engineering colleges in Karnataka): the cut-off rank published by COMEDK after each round, for GM (general merit) and KKR (Kalyana Karnataka Region) seats. Compare your COMEDK UGET rank. A dash means COMEDK did not publish a cut-off for that branch, seat category and round in the notices ASMI holds.`
          : isMH
          ? `Maharashtra CAP ${MH.year}: closing merit number and percentile for each round. Merit number = your rank in the Maharashtra state merit list.`
          : cs === 'CSAB'
          ? `CSAB Special ${CSAB.year} (the round after JoSAA): opening and closing ranks for NITs, IIITs and GFTIs. Every rank here is an All India CRL rank, including OBC-NCL, EWS, SC and ST, so compare your CRL rank, not your category rank. DASA quotas are for foreign nationals, PIO/OCI and Gulf-returned candidates.`
          : `JoSAA ${JOSAA.year}: opening and closing ranks for each round. IIT ranks are JEE Advanced ranks; NIT, IIIT and GFTI ranks are JEE Main ranks. For every category except Open the ranks are category ranks (shown on your scorecard), not all-India ranks. JoSAA seats are split by quota: IITs, IIITs and most GFTIs are All India, while NITs are under Home State or Other State; the default view shows All India and Other State together.`}
        {' '}Last year&apos;s ranks are a guide, not a promise: cutoffs change every year.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 14 }}>
        {!isComedk && <div className="form-group"><label className="form-label">Institute type</label>
          <select className="form-select" style={field} value={ecItype} onChange={e => setEcItype(e.target.value)}><option value="ALL">All</option>{itypes.map(t => <option key={t} value={t}>{t}</option>)}</select></div>}
        {!isComedk && <div className="form-group"><label className="form-label">Quota</label>
          <select className="form-select" style={field} value={ecQuota} onChange={e => setEcQuota(e.target.value)}>{quotas.map(q => <option key={q.key} value={q.key}>{q.label}</option>)}</select></div>}
        <div className="form-group"><label className="form-label">{isComedk ? 'Seat category' : 'Category'}</label>
          <select className="form-select" style={field} value={ecCategory} onChange={e => setEcCategory(e.target.value)}>{categories.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select></div>
        {genders.length > 1 && (
          <div className="form-group"><label className="form-label">Seat for</label>
            <select className="form-select" style={field} value={ecGender} onChange={e => setEcGender(e.target.value)}>{genders.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}</select></div>
        )}
        {!isComedk && <div className="form-group"><label className="form-label">State</label>
          <select className="form-select" style={field} value={stateSel} onChange={e => setEcStateFilter(e.target.value)}><option value="ALL">All states</option>{stateList.map(t => <option key={t} value={t}>{t}</option>)}</select></div>}
        <div className="form-group"><label className="form-label">Branch</label>
          <select className="form-select" style={field} value={ecBranch} onChange={e => setEcBranch(e.target.value)}><option value="ALL">All branches</option>{families.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}</select></div>
        <div className="form-group"><label className="form-label">Chance based on round</label>
          <select className="form-select" style={field} value={ecRound} onChange={e => setEcRound(e.target.value)}>{rounds.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}><label className="form-label">Search institute or branch</label>
          <input className="form-input" style={field} placeholder="e.g. Computer, COEP, NIT Trichy" value={ecSearch} onChange={e => setEcSearch(e.target.value)} /></div>
      </div>

      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14, fontSize: 12.5, color: 'var(--text-700)' }}>
        {!isMH && !isComedk && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }} title="Opening ranks are hidden to keep the table short">
            <input type="checkbox" checked={ecShowOpen} onChange={e => setEcShowOpen(e.target.checked)} style={{ accentColor: 'var(--primary)' }} /> Show opening ranks
          </label>
        )}
        {!isComedk && <label style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: ecCanCompare ? 1 : 0.55 }} title={ecCanCompare ? '' : '2025 closing ranks are available for JoSAA only'}>
          <input type="checkbox" disabled={!ecCanCompare} checked={ecCompare && ecCanCompare} onChange={e => setEcCompare(e.target.checked)} style={{ accentColor: 'var(--primary)' }} /> Compare with 2025 closing ranks{!ecCanCompare ? ' (JoSAA only)' : ''}
        </label>}
      </div>

      <div style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-border)', borderRadius: 'var(--radius-md)', padding: 14, marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-900)', marginBottom: 8 }}>Your rank (optional): see where you stand</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
          {isComedk ? (
            <div className="form-group"><label className="form-label">COMEDK UGET rank</label>
              <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 25000" value={ecComedkRank} onChange={e => setEcComedkRank(e.target.value)} /></div>
          ) : isMH ? (
            <div className="form-group"><label className="form-label">MHT-CET state merit number (SML)</label>
              <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 4500" value={ecMhMerit} onChange={e => setEcMhMerit(e.target.value)} /></div>
          ) : (<>
            <div className="form-group"><label className="form-label">JEE Main CRL rank{cs === 'CSAB' ? '' : ' (NITs, IIITs, GFTIs)'}</label>
              <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 12000" value={ecMainRank} onChange={e => setEcMainRank(e.target.value)} /></div>
            {cs !== 'CSAB' && (<>
              <div className="form-group"><label className="form-label">JEE Main category rank{reserved ? ` (${catLabel})` : ''}</label>
                <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 4500" value={ecMainCatRank} onChange={e => setEcMainCatRank(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">JEE Advanced CRL rank (IITs)</label>
                <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 4000" value={ecAdvRank} onChange={e => setEcAdvRank(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">JEE Advanced category rank{reserved ? ` (${catLabel})` : ''}</label>
                <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 1200" value={ecAdvCatRank} onChange={e => setEcAdvCatRank(e.target.value)} /></div>
            </>)}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-700)', alignSelf: 'end', paddingBottom: 10 }}>
              <input type="checkbox" checked={ecPwd} onChange={e => setEcPwd(e.target.checked)} style={{ accentColor: 'var(--primary)' }} /> Show PwD ranks
            </label>
          </>)}
        </div>
        {!isMH && !isComedk && (
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--primary-border)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-900)' }}>
              <input type="checkbox" checked={ecIncludeArch} onChange={e => setEcIncludeArch(e.target.checked)} style={{ accentColor: 'var(--primary)' }} /> Include Architecture (B.Arch) outside the IITs
            </label>
            <p style={{ ...small, margin: '4px 0 0 24px' }}>These seats use your JEE Main <b>Paper 2</b> rank, not the Paper 1 rank above. IIT architecture programs use your JEE Advanced rank and always show.</p>
            {ecIncludeArch && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, marginTop: 8 }}>
                <div className="form-group"><label className="form-label">JEE Main Paper 2 CRL rank</label>
                  <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 3000" value={ecP2Crl} onChange={e => setEcP2Crl(e.target.value)} /></div>
                <div className="form-group"><label className="form-label">JEE Main Paper 2 category rank{reserved ? ` (${catLabel})` : ''}</label>
                  <input className="form-input" style={field} inputMode="numeric" placeholder="e.g. 900" value={ecP2Cat} onChange={e => setEcP2Cat(e.target.value)} /></div>
              </div>
            )}
          </div>
        )}
        {!haveRank && <p style={{ fontSize: 11, color: 'var(--text-500)', marginTop: 8 }}>Only know your percentile? Use the Predictor tab to estimate your rank.</p>}
        {haveRank && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <span className="chance-safe">{counts.safe} safe</span><span className="chance-likely">{counts.likely} likely</span>
            <span className="chance-borderline">{counts.borderline} borderline</span><span className="chance-out">{counts.out} out of reach</span>
          </div>
        )}
      </div>

      <div style={{ fontSize: 12, color: 'var(--text-500)', marginBottom: 8 }}>
        {ecData.loading ? 'Loading…' : `${rows.length.toLocaleString('en-IN')} programs`}
        {!isMH && !isComedk && ecHomeState && homeCount > 0 && <span> · <b style={{ color: '#92400e' }}>{homeCount} Home State ({ecHomeState})</b> shown first</span>}
        {!ecData.loading && hiddenArch > 0 && <span> · {hiddenArch} architecture programs hidden: tick &ldquo;Include Architecture&rdquo; and enter your Paper 2 rank to see them</span>}
        {ecCompare && ecCanCompare && ecPrev.loading && <span> · loading 2025…</span>}
      </div>
      {!isMH && !isComedk && ecHomeState && ['home-state', 'goa', 'jk', 'ladakh'].includes(ecQuota) && <p style={{ ...small, marginBottom: 8 }}>{quotaLabelOf(cs, ecQuota, ecManifest)} quota: only the seats a candidate from {ecHomeState} can use are shown (JoSAA home-state rules, from your profile).</p>}
      {!isMH && !isComedk && ecHomeState && ecQuota === 'other-state' && <p style={{ ...small, marginBottom: 8 }}>Other State quota: institutes where you have Home State seats are left out, because Other State seats are for candidates from every other state.</p>}
      {!isMH && !isComedk && SUPERNUMERARY_UTS[normState(ecHomeState)] && <p style={{ ...small, marginBottom: 8 }}>Candidates from {ecHomeState} also get supernumerary seats at {SUPERNUMERARY_UTS[normState(ecHomeState)]}. These are allotted after JoSAA and CSAB Special, the rules are announced later by CSAB, and they are not in this table.</p>}
      {!isMH && !isComedk && (
        <details style={{ ...small, marginBottom: 10 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>How Home State and Other State seats work</summary>
          <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.5 }}>
            <li>At NITs, IIEST Shibpur and PEC Chandigarh, Home State seats are only for candidates from the state the institute is in; Other State seats are for everyone else. A Maharashtra candidate uses Home State seats at the Maharashtra NITs and Other State seats at the other NITs.</li>
            <li>Ghani Khan Choudhary Institute, Malda: its Home State seats are for candidates from Arunachal Pradesh, Assam, Nagaland, Manipur, Meghalaya, Mizoram, Sikkim and Tripura.</li>
            <li>Assam University Silchar, BIT and Puducherry Technological University have Home State and All India seats only. Every other institute has All India seats only.</li>
            <li>NIT Goa: 80% of Home State seats for Goa, 20% shared by Daman &amp; Diu, Dadra &amp; Nagar Haveli and Lakshadweep. NIT Srinagar: 90% for J&amp;K, 10% for Ladakh.</li>
            <li>Home NIT for states and UTs without one: Andaman &amp; Nicobar: NIT Puducherry. Lakshadweep, Daman &amp; Diu, Dadra &amp; Nagar Haveli: NIT Goa. Chandigarh: NIT Delhi. Ladakh: NIT Srinagar.</li>
          </ul>
        </details>
      )}
      {ecData.error && <div className="empty-state" role="alert">Could not load the cutoff data. Check your internet and try again.</div>}
      {!ecData.error && !ecData.loading && rows.length === 0 && <div className="empty-state">No programs found for this combination in the {base.label} {base.year} data. Try another quota, category or branch.</div>}
      {!ecData.error && rows.length > 0 && (
        <div className="table-container">
          <table className="dense-table">
            <thead className="predictor-header"><tr>
              <Th k="name" label="Institute" /><Th k="program" label="Branch" /><Th k="state" label="State" /><Th k="type" label="Type" />
              <Th k="seat" label="Seat" sub={isMH ? 'quota · category · seat for' : isComedk ? 'seat category, and the rank used' : 'quota · category · seat for, and the rank used'} />
              {rounds.map(r => <Th key={r} k={`r:${r}`} label={`${short(r)} closing`} align="right" sub={isMH ? 'merit (percentile)' : ecShowOpen ? 'with opening' : null} />)}
              {prevExtra.map(r => <th key={`x-${r}`} style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>2025 {short(r)}<div style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>closing</div></th>)}
              {isMH && <th style={{ textAlign: 'right' }}>Vacant</th>}
              {haveRank && <Th k="chance" label="Chance" align="center" />}
              <th style={{ textAlign: 'center' }}>Shortlist</th>
            </tr></thead>
            <tbody>
              {rows.slice(0, ecVisible).map((r, i) => {
                const c = r.c, inList = isIn(c), tk = isMH ? intakeOf(c) : null;
                return (
                  <tr key={`${c.choiceCode || c.name}-${c.program}-${c._quota}-${i}`} style={r.home ? { background: '#fffbeb', boxShadow: 'inset 3px 0 0 #f59e0b' } : undefined}>
                    <td style={{ fontWeight: 700, color: 'var(--text-900)', minWidth: 200 }}>{c.name}{r.home && <span style={{ marginLeft: 6, fontSize: 10, fontWeight: 800, color: '#92400e', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 999, padding: '1px 7px', whiteSpace: 'nowrap' }}>Home State</span>}{isMH && c.homeUniversity && c.homeUniversity !== 'Autonomous Institute' && <div style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-500)' }}>{c.homeUniversity}</div>}</td>
                    <td style={{ minWidth: 180 }}>{c.program}{r.prep && <span style={{ fontSize: 10, color: '#b45309', fontWeight: 700 }}> (Prep)</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{r.state || '—'}</td>
                    <td><span className="tag tag-gold">{c.type}</span></td>
                    <td style={{ minWidth: 190, fontSize: 12 }}>{seatTextFor(c)}<div style={small}>Ranks are {basisOf(c)}</div></td>
                    {rounds.map(x => {
                      const v = r.per[x] || {}, pv = r.prev && r.prev[x] ? (ecPwd ? r.prev[x].AIR_PWD : r.prev[x].AIR) ?? null : null;
                      return (
                        <td key={x} style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: x === ecRound ? 800 : 600, background: x === ecRound ? 'rgba(0,168,150,0.06)' : undefined }}>
                          {fmtNum(v.close)}
                          {isMH && v.pct != null && <div style={small}>({v.pct.toFixed(2)})</div>}
                          {!isMH && !isComedk && ecShowOpen && <div style={small}>Open {fmtNum(v.open)}</div>}
                          {ecCompare && ecCanCompare && <div style={small}>2025: {fmtNum(pv)}</div>}
                        </td>
                      );
                    })}
                    {prevExtra.map(x => { const pv = r.prev && r.prev[x] ? (ecPwd ? r.prev[x].AIR_PWD : r.prev[x].AIR) ?? null : null; return <td key={`x-${x}`} style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'var(--text-500)' }}>{fmtNum(pv)}</td>; })}
                    {isMH && <td style={{ textAlign: 'right' }}>{tk && tk.vacant != null ? tk.vacant : '—'}</td>}
                    {haveRank && <td style={{ textAlign: 'center' }}>{pill(r)}</td>}
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => toggle(c)} aria-label={inList ? 'Remove from shortlist' : 'Add to shortlist'}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1, color: inList ? 'var(--primary-accent, #00A896)' : 'var(--text-300)' }}>{inList ? '★' : '☆'}</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > ecVisible && (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button className="chip" onClick={ecShowMore}>Show 40 more ({(rows.length - ecVisible).toLocaleString('en-IN')} left)</button>
        </div>
      )}
    </div>
  );
}
