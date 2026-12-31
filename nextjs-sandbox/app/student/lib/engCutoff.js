// Engineering Cutoff Explorer: the same JoSAA 2026 and Maharashtra CAP 2026 files the counsellor tool
// (public/engineering-counsellor) reads, shown in a student-friendly way. Nothing here is Medical.

export const JOSAA = {
  id: 'JOSAA', track: 'JoSAA', label: 'JoSAA', year: 2026,
  base: '/data/cutoffs/JOSAA/2026',
  rounds: ['Round 1', 'Round 2', 'Round 3', 'Round 4', 'Round 5'],
  defaultRound: 'Round 5',
  quotas: [
    { key: 'combined', label: 'All India + Other State (recommended)' },
    { key: 'all-india', label: 'All India' }, { key: 'home-state', label: 'Home State' }, { key: 'other-state', label: 'Other State' },
    { key: 'goa', label: 'Goa' }, { key: 'jk', label: 'J&K' }, { key: 'ladakh', label: 'Ladakh' },
  ],
  categories: [
    { key: 'OPEN', label: 'Open' }, { key: 'EWS', label: 'EWS' }, { key: 'OBC-NCL', label: 'OBC-NCL' }, { key: 'SC', label: 'SC' }, { key: 'ST', label: 'ST' },
  ],
  genders: [{ key: 'all', label: 'Gender-neutral' }, { key: 'female-only', label: 'Female-only' }],
  itypes: ['IIT', 'NIT', 'IIIT', 'GFTI'],
};

// CSAB Special Round (after JoSAA): NITs, IIITs and GFTIs only. Same file layout as JoSAA, but every rank is an All India CRL rank
// (including reserved categories), and it adds the DASA quotas.
export const CSAB = {
  id: 'CSAB', track: 'CSAB', label: 'CSAB Special', year: 2026,
  base: '/data/cutoffs/CSAB/2026',
  rounds: ['Round 1', 'Round 2'],
  defaultRound: 'Round 2',
  defaultQuota: 'all-india',
  quotas: [
    { key: 'all-india', label: 'All India' }, { key: 'home-state', label: 'Home State' }, { key: 'other-state', label: 'Other State' },
    { key: 'goa', label: 'Goa' }, { key: 'jk', label: 'J&K' }, { key: 'ladakh', label: 'Ladakh' },
    { key: 'dasa-ciwg', label: 'DASA (CIWG)' }, { key: 'dasa-non-ciwg', label: 'DASA (Non-CIWG)' },
  ],
  categories: JOSAA.categories, genders: JOSAA.genders,
  itypes: ['NIT', 'IIIT', 'GFTI'],
};

export const MH = {
  id: 'MH', track: 'Maharashtra CAP', label: 'Maharashtra CAP', year: 2026,
  base: '/data/cutoffs/MH_ENGG/2026',
  manifest: '/data/cutoffs/MH_ENGG/2026/manifest.json',
  intake: '/data/cutoffs/MH_ENGG/2026/intake.json',
  defaultQuota: 'state-level',
};

// COMEDK UGET: private engineering colleges of Karnataka. Cut-off ranks as published by COMEDK after each round (one rank per branch,
// seat category and round; no opening rank, no quotas, no PwD). Seat categories are GM (general merit) and KKR (Kalyana Karnataka Region).
// COMEDK did not publish every category in every round: see public/data/cutoffs/COMEDK/2026/manifest.json.
export const COMEDK = {
  id: 'COMEDK', track: 'COMEDK', label: 'COMEDK', year: 2026,
  base: '/data/cutoffs/COMEDK/2026',
  rounds: ['Round 1', 'Round 2', 'Round 3', 'Round 4'],
  defaultRound: 'Round 4',
  defaultQuota: 'karnataka',
  quotas: [{ key: 'karnataka', label: 'Karnataka private engineering seats' }],
  categories: [{ key: 'GM', label: 'GM (General Merit)' }, { key: 'KKR', label: 'KKR (Kalyana Karnataka Region)' }],
  genders: [{ key: 'all', label: 'All' }],
  itypes: ['Private'],
};

export const cfgFor = (counselling) => (counselling === 'MH' ? MH : counselling === 'CSAB' ? CSAB : counselling === 'COMEDK' ? COMEDK : JOSAA);

// The files for one selection, fetched and tagged with the quota they came from. Used by the Cutoff Explorer and the Preference List.
// JoSAA "combined" loads All India + Other State together (and Home State too when opts.withHome is set, so the student's own
// home-state NIT seats can be shown). A missing file (404) is an empty list. opts.year loads another year's files (2025 for the compare box).
export async function fetchCutoffRecords(counselling, quota, category, gender, opts = {}) {
  const parts = (counselling === 'JOSAA' && quota === 'combined') ? (opts.withHome ? [...COMBINED_PARTS, 'home-state', 'goa', 'jk', 'ladakh'] : COMBINED_PARTS) : [quota];
  const base = opts.year ? cfgFor(counselling).base.replace(/\/\d{4}$/, '/' + opts.year) : cfgFor(counselling).base;
  const lists = await Promise.all(parts.map(q => fetch(`${base}/${q}/${category}/${gender}.json`)
    .then(r => { if (r.status === 404) return { colleges: [] }; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => (j.colleges || []).map(c => ({ ...c, _quota: q })))));
  return [].concat(...lists);
}
export const fetchMhManifest = () => fetch(MH.manifest).then(r => r.json());

// The student's category (from the sheet, mapped by the config rules) -> the file category for each counselling.
export function defaultCategory(counselling, studentCategory, availableKeys) {
  const has = (k) => !availableKeys || availableKeys.includes(k);
  if (counselling === 'COMEDK') return has('GM') ? 'GM' : (availableKeys && availableKeys[0]) || 'GM';   // GM / KKR are seat categories, not the student's own category
  const map = counselling === 'MH'
    ? { General: 'OPEN', OBC: 'OBC', SEBC: 'SEBC', SC: 'SC', ST: 'ST', EWS: 'EWS', 'VJ/NT/SBC': 'VJ' }
    : { General: 'OPEN', OBC: 'OBC-NCL', SC: 'SC', ST: 'ST', EWS: 'EWS' };   // SEBC / VJ-NT are Maharashtra categories: JoSAA treats them as Open
  const k = map[studentCategory] || 'OPEN';
  return has(k) ? k : (has('OPEN') ? 'OPEN' : (availableKeys && availableKeys[0]) || 'OPEN');
}

export function chanceFor(rank, closing) {
  if (rank == null || closing == null || !(rank > 0)) return null;
  if (rank <= closing * 0.88) return { key: 'safe', label: 'Safe' };
  if (rank <= closing)        return { key: 'likely', label: 'Likely' };
  if (rank <= closing * 1.12) return { key: 'borderline', label: 'Borderline' };
  return { key: 'out', label: 'Out of reach' };
}

export function roundValues(entry, round, pwd) {
  const r = entry && entry.rounds ? entry.rounds[round] : null;
  if (!r) return { open: null, close: null, pct: null, prep: false };
  return { open: (pwd ? r.Opening_PWD : r.Opening) ?? null, close: (pwd ? r.AIR_PWD : r.AIR) ?? null, pct: r.pct ?? null, prep: !!r.prep };
}

export const fmtNum = (v) => (v != null ? Number(v).toLocaleString('en-IN') : '—');

export const parseRank = (s) => { const n = parseInt(String(s || '').replace(/[^0-9]/g, ''), 10); return n > 0 ? n : null; };

// ── Percentile -> rank estimates (used by the engineering Predictor) ─────────────────────────────────────────────
// JEE Main: NTA publishes a percentile, not a rank. Rank is roughly (100 - percentile)% of all candidates, so the number of
// candidates matters. It is set in the config (engineeringPredictor.jeeMainCandidates) and is an ESTIMATE: not an NTA figure.
export function estimateMainRank(percentile, candidates) {
  const p = Number(percentile);
  if (!(p >= 0 && p <= 100) || !(candidates > 0)) return null;
  return Math.max(1, Math.round(((100 - p) / 100) * candidates));
}

// Maharashtra: no formula needed. Last year's results list a closing percentile next to every closing merit number, so the
// percentile -> merit relation is read straight from them. Median of the merit numbers whose closing percentile is close to
// the student's (window widens until at least 6 points are found). Returns { merit, inRange } or null without data.
export function buildMhCurve(colleges) {
  const seen = new Set(); const pairs = [];
  for (const c of colleges || []) for (const r of Object.values(c.rounds || {})) {
    if (r && r.AIR > 0 && r.pct > 0) { const k = r.pct + '|' + r.AIR; if (!seen.has(k)) { seen.add(k); pairs.push([r.pct, r.AIR]); } }
  }
  return pairs.length >= 50 ? pairs.sort((a, b) => a[0] - b[0]) : null;   // ascending percentile
}
export function estimateMhMerit(percentile, pairs) {
  const p = Number(percentile);
  if (!pairs || !(p > 0 && p <= 100)) return null;
  const lo = pairs[0][0], hi = pairs[pairs.length - 1][0];
  const inRange = p >= lo && p <= hi;
  const q = Math.min(Math.max(p, lo), hi);
  let w = 0.05, near = [];
  while (w <= 20) { near = pairs.filter(x => Math.abs(x[0] - q) <= w); if (near.length >= 6) break; w *= 2; }
  if (!near.length) return null;
  const m = near.map(x => x[1]).sort((a, b) => a - b);
  return { merit: m[Math.floor(m.length / 2)], inRange };
}

// JoSAA closing ranks for every category except Open are CATEGORY ranks (checked against the data: OBC-NCL closings are about 0.39x the
// Open ones, EWS 0.16x, SC 0.22x, ST 0.11x). So a reserved-category student must compare their category rank, not their CRL.
export const isReservedJosaa = (counselling, categoryKey) => counselling === 'JOSAA' && !!categoryKey && categoryKey !== 'OPEN';

// Which of the student's four JEE ranks to compare with a college. JoSAA: IITs use the JEE Advanced rank, every other institute the
// JEE Main rank; a reserved category uses the CATEGORY rank, Open uses the CRL. CSAB: JEE Main CRL for everyone.
// r = { mainCrl, mainCat, advCrl, advCat } (numbers or null). Returns null if the needed rank is missing: never falls back to a wrong one.
export function pickRank(counselling, type, reserved, r, program) {
  if (counselling === 'COMEDK') return r.comedk ?? null;   // COMEDK UGET rank
  if (isArchitecture(program) && type !== 'IIT') return (reserved ? r.p2Cat : r.p2Crl) ?? null;   // B.Arch outside the IITs: JEE Main Paper 2 rank
  if (counselling === 'CSAB') return r.mainCrl ?? null;
  if (type === 'IIT') return (reserved ? r.advCat : r.advCrl) ?? null;
  return (reserved ? r.mainCat : r.mainCrl) ?? null;
}

// Architecture (B.Arch) programs. Outside the IITs they are admitted on the JEE Main Paper 2 rank, not the Paper 1 rank used for B.Tech.
export const isArchitecture = (program) => /architecture/i.test(String(program || ''));

// Rough category rank from a CRL estimate: CRL x the category's share of candidates. A shortcut for students who only know a percentile;
// the shares are set in the config and are estimates.
export function estimateCategoryRank(crl, categoryKey, shares) {
  if (crl == null) return null;
  if (!categoryKey || categoryKey === 'OPEN') return crl;
  const s = shares && shares[categoryKey];
  return s > 0 ? Math.max(1, Math.round(crl * s)) : null;
}

// JoSAA seats come in separate quotas: IITs, IIITs and most GFTIs are "All India"; NITs (and some GFTIs) are only under
// "Home State" or "Other State". "combined" loads All India + Other State together so a student sees every kind of institute
// (checked in the data: all-india = IIT/IIIT/GFTI, other-state = NIT/GFTI, home-state = NIT/GFTI).
export const COMBINED_PARTS = ['all-india', 'other-state'];
export const quotaLabelOf = (counselling, key, manifest) => {
  const list = counselling === 'MH' ? (manifest ? manifest.quotas : []) : cfgFor(counselling).quotas;
  const q = list.find(x => x.key === key); return q ? q.label : key;
};

// ── Cutoff Explorer helpers ───────────────────────────────────────────────────────────────────────────
// Which institute types sit in which quota. Checked against the data files by tests/engCutoffExplorer.test.mjs, so a new data drop that
// breaks this fails the test. Used to keep the Quota and Institute type filters in step (IIT => only All India, and so on).
export const QUOTA_TYPES = {
  JOSAA: { combined: ['IIT', 'IIIT', 'GFTI', 'NIT'], 'all-india': ['IIT', 'IIIT', 'GFTI'], 'home-state': ['NIT', 'GFTI'], 'other-state': ['NIT', 'GFTI'], goa: ['NIT'], jk: ['NIT'], ladakh: ['NIT'] },
  CSAB: { 'all-india': ['NIT', 'IIIT', 'GFTI'], 'home-state': ['NIT', 'GFTI'], 'other-state': ['NIT', 'GFTI'], goa: ['NIT'], jk: ['NIT'], ladakh: ['NIT'], 'dasa-ciwg': ['NIT', 'IIIT', 'GFTI'], 'dasa-non-ciwg': ['NIT', 'IIIT', 'GFTI'] },
};
export const typesForQuota = (counselling, quota) => (QUOTA_TYPES[counselling] && QUOTA_TYPES[counselling][quota]) || null;   // null = no rule (Maharashtra)
export const quotasForType = (counselling, type) => {
  const m = QUOTA_TYPES[counselling]; if (!m || !type || type === 'ALL') return null;
  return Object.keys(m).filter(q => q !== 'combined' && m[q].includes(type));   // 'combined' is a mixed view, not a quota of one type
};

// Same year's seat text for the Seat column, e.g. "All India · OBC-NCL · Female-only".
export const genderLabelOf = (cfg, key) => { const g = (cfg.genders || []).find(x => x.key === key); return g ? g.label : (key === 'female-only' ? 'Female-only' : 'Gender-neutral'); };

// Institute name -> state. engineering-colleges.json has the state; four JoSAA names are spelled differently there (lib/engCollegeNameMap.json).
export const normName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const normState = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z]+/g, ' ').trim();
export function buildStateIndex(colleges, nameMap) {
  const by = new Map();
  (colleges || []).forEach(c => { by.set(normName(c.name), c.state); });
  Object.keys(nameMap || {}).forEach(slug => {
    const col = (colleges || []).find(c => c.slug === slug); const alt = nameMap[slug] && nameMap[slug].name;
    if (col && alt) by.set(normName(alt), col.state);
  });
  return by;
}

// Keyword families (data/branchFamilies.json) plus an Architecture entry. A program belongs to the first family whose keyword it contains.
export function branchFamilyOf(program, families) {
  const p = String(program || '').toLowerCase();
  if (isArchitecture(p)) return 'architecture';
  const f = (families || []).find(x => x.id !== 'others' && (x.keywords || []).some(k => p.includes(k)));
  return f ? f.id : 'others';
}

// ── Home State rules (JoSAA 2026 Information Bulletin, sections 11-13) ──────────────────────────────────
// NITs (and IIEST Shibpur, PEC Chandigarh) split seats into Home State and Other States quota. Home State is ONLY for candidates whose
// home state/UT equals the institute's; Other States is everyone else. So a Maharashtra student has Home State seats at the Maharashtra
// NITs and Other State seats at every other NIT: both quotas, at different institutes, never both at one institute.
// Special cases from the bulletin:
//  - Ghani Khan Choudhary Institute (Malda): Home State = Arunachal Pradesh, Assam, Nagaland, Manipur, Meghalaya, Mizoram, Sikkim, Tripura.
//  - States/UTs without an NIT use another NIT as home: A&N -> NIT Puducherry; Lakshadweep, Daman & Diu, Dadra & Nagar Haveli -> NIT Goa;
//    Chandigarh -> NIT Delhi; Ladakh -> NIT Srinagar.
//  - NIT Goa: 80% of Home State seats for Goa, 20% shared by those three UTs. NIT Srinagar: 90% J&K, 10% Ladakh (the Goa / J&K / Ladakh quota files).
//  - Assam University Silchar, BIT, Puducherry Technological University: Home State + All India only (no Other State). Every other
//    institute: All India only. (Those two facts need no code: the data files already hold only those quotas.)
const MALDA_HOME = ['arunachal pradesh', 'assam', 'nagaland', 'manipur', 'meghalaya', 'mizoram', 'sikkim', 'tripura'];
const UT_HOME_NIT = {   // normalised UT -> the NIT (name fragment) that serves as its Home State NIT
  'andaman and nicobar islands': 'technology puducherry', lakshadweep: 'technology goa', 'daman and diu': 'technology goa',
  'dadra and nagar haveli': 'technology goa', 'dadra and nagar haveli and daman and diu': 'technology goa', chandigarh: 'technology delhi', ladakh: 'technology srinagar',
};
export const SUPERNUMERARY_UTS = {   // bulletin section 13: allotted after JoSAA and CSAB Special, rules announced later by CSAB; not in the cutoff files
  'andaman and nicobar islands': 'NIT Durgapur', lakshadweep: 'NIT Calicut', 'daman and diu': 'SVNIT Surat', 'dadra and nagar haveli': 'SVNIT Surat', 'dadra and nagar haveli and daman and diu': 'SVNIT Surat',
};
// Is this institute's Home State quota open to a candidate from `hs` (normalised)?
export function isHomeCandidate(c, hs, stateOf) {
  const nm = normName(c.name);
  if (nm.includes('ghani khan')) return MALDA_HOME.includes(hs);
  if (normState(stateOf(c)) === hs) return true;
  const frag = UT_HOME_NIT[hs];
  return !!frag && c.type === 'NIT' && nm.includes(frag);
}
// Seats this candidate may use. All India (and DASA) seats are open to everyone; Home State seats only to home candidates; Other State
// seats only to everyone else; the Goa / J&K / Ladakh seats only to candidates of that state or UT. Records the student may use as a home
// candidate are tagged _home so the table can put them first.
export function applyHomeState(records, homeState, stateOf) {
  const hs = normState(homeState); if (!hs) return records;
  const own = { goa: 'goa', jk: 'jammu and kashmir', ladakh: 'ladakh' };
  return records.filter(c => {
    const q = c._quota;
    if (q === 'home-state') return isHomeCandidate(c, hs, stateOf);
    if (q === 'other-state') return !isHomeCandidate(c, hs, stateOf);
    if (own[q]) return hs === own[q];
    return true;
  }).map(c => ((c._quota === 'home-state' || c._quota === 'goa' || c._quota === 'jk' || c._quota === 'ladakh') ? { ...c, _home: true } : c));
}
