// Node tests for the engineering Cutoff Explorer rules. Run from nextjs-sandbox: node tests/engCutoffExplorer.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const E = await import('../app/student/lib/engCutoff.js');
const nameMap = JSON.parse(fs.readFileSync('lib/engCollegeNameMap.json', 'utf8'));
const colleges = JSON.parse(fs.readFileSync('public/data/engineering-colleges.json', 'utf8'));
const families = JSON.parse(fs.readFileSync('public/data/branchFamilies.json', 'utf8'));
let pass = 0, fail = 0;
const t = (n, f) => { try { const r = f(); pass++; console.log('PASS ' + n + (r ? '  -> ' + r : '')); } catch (e) { fail++; console.log('FAIL ' + n + '\n   ' + e.message.split('\n')[0]); } };
const load = (cs, year, quota, cat, g = 'all') => { const f = `public/data/cutoffs/${cs}/${year}/${quota}/${cat}/${g}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).colleges.map(c => ({ ...c, _quota: quota })) : []; };

t('Q1 the quota -> institute-type table matches every JoSAA and CSAB 2026 data file', () => {
  for (const cs of ['JOSAA', 'CSAB']) for (const q of Object.keys(E.QUOTA_TYPES[cs])) {
    if (q === 'combined') continue;
    const seen = new Set(); for (const cat of ['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST']) for (const g of ['all', 'female-only']) load(cs, 2026, q, cat, g).forEach(c => seen.add(c.type));
    assert.deepEqual([...seen].sort(), [...E.QUOTA_TYPES[cs][q]].sort(), cs + ' ' + q);
  }
  return 'ok';
});
t('Q2 IIT -> only All India; NIT has no All India; IIIT -> only All India (JoSAA)', () => {
  assert.deepEqual(E.quotasForType('JOSAA', 'IIT'), ['all-india']);
  assert.deepEqual(E.quotasForType('JOSAA', 'IIIT'), ['all-india']);
  assert.ok(!E.quotasForType('JOSAA', 'NIT').includes('all-india'));
  assert.equal(E.quotasForType('JOSAA', 'ALL'), null); assert.equal(E.quotasForType('MH', 'IIT'), null);
  assert.deepEqual(E.typesForQuota('JOSAA', 'goa'), ['NIT']); return 'ok';
});
t('S1 every JoSAA 2026 institute gets a state (134 direct + 4 through the name map)', () => {
  const idx = E.buildStateIndex(colleges, nameMap), names = new Set();
  for (const q of ['all-india', 'home-state', 'other-state', 'goa', 'jk', 'ladakh']) load('JOSAA', 2026, q, 'OPEN').forEach(c => names.add(c.name));
  const missing = [...names].filter(n => !idx.get(E.normName(n)));
  assert.deepEqual(missing, [], 'no state for: ' + missing.join(' | ')); return names.size + ' institutes';
});
t('S2 CSAB 2026 institutes all get a state too', () => {
  const idx = E.buildStateIndex(colleges, nameMap), names = new Set();
  for (const q of Object.keys(E.QUOTA_TYPES.CSAB)) load('CSAB', 2026, q, 'OPEN').forEach(c => names.add(c.name));
  const missing = [...names].filter(n => !idx.get(E.normName(n))); assert.deepEqual(missing, [], missing.join(' | ')); return names.size + ' institutes';
});
t('S3 profile state names match the data spelling (and J&K / Dadra spelled with &)', () => {
  assert.equal(E.normState('Jammu and Kashmir'), E.normState('Jammu & Kashmir'));
  assert.equal(E.normState('Dadra and Nagar Haveli and Daman and Diu'), E.normState('Dadra & Nagar Haveli and Daman & Diu'));
  const st = new Set(colleges.map(c => E.normState(c.state)));
  ['Maharashtra', 'Tamil Nadu', 'Goa', 'Delhi'].forEach(s => assert.ok(st.has(E.normState(s)), s)); return 'ok';
});
t('H1 home state: own-state NIT home seats kept and tagged; own-state NIT other-state seats dropped; other states unchanged', () => {
  const idx = E.buildStateIndex(colleges, nameMap), stateOf = c => idx.get(E.normName(c.name)) || '';
  const recs = [...load('JOSAA', 2026, 'all-india', 'OPEN'), ...load('JOSAA', 2026, 'other-state', 'OPEN'), ...load('JOSAA', 2026, 'home-state', 'OPEN')];
  const out = E.applyHomeState(recs, 'Maharashtra', stateOf);
  const mh = out.filter(c => c._quota === 'home-state'); assert.ok(mh.length > 0 && mh.every(c => c._home && E.normState(stateOf(c)) === 'maharashtra'));
  assert.ok(!out.some(c => c._quota === 'other-state' && E.normState(stateOf(c)) === 'maharashtra'), 'own-state other-state seat leaked');
  assert.equal(out.filter(c => c._quota === 'all-india').length, recs.filter(c => c._quota === 'all-india').length, 'all-india rows must be untouched');
  assert.equal(E.applyHomeState(recs, '', stateOf).length, recs.length, 'no home state: nothing changes');
  return `${mh.length} home-state rows for Maharashtra`;
});
t('A1 architecture: non-IIT uses Paper 2 ranks, IIT uses Advanced; missing rank is null, never a wrong one', () => {
  const r = { mainCrl: 1000, mainCat: 400, advCrl: 2000, advCat: 800, p2Crl: 50, p2Cat: 20 };
  assert.equal(E.pickRank('JOSAA', 'NIT', false, r, 'Architecture (5 Years, Bachelor of Architecture)'), 50);
  assert.equal(E.pickRank('JOSAA', 'NIT', true, r, 'Architecture (5 Years, Bachelor of Architecture)'), 20);
  assert.equal(E.pickRank('JOSAA', 'IIT', false, r, 'Architecture (5 Years, Bachelor of Architecture)'), 2000);
  assert.equal(E.pickRank('JOSAA', 'NIT', false, { ...r, p2Crl: null }, 'Architecture'), null);
  assert.equal(E.pickRank('JOSAA', 'NIT', false, r, 'Computer Science and Engineering'), 1000);
  assert.equal(E.pickRank('JOSAA', 'IIT', true, r), 800); assert.equal(E.pickRank('CSAB', 'NIT', true, r), 1000); return 'ok';
});
t('A2 architecture rows exist in 2026 for IIT and non-IIT (so the hiding rule matters)', () => {
  const a = [...load('JOSAA', 2026, 'all-india', 'OPEN'), ...load('JOSAA', 2026, 'other-state', 'OPEN')].filter(c => E.isArchitecture(c.program));
  assert.ok(a.some(c => c.type === 'IIT') && a.some(c => c.type !== 'IIT')); return a.length + ' rows';
});
t('B1 branch families: every program falls in a family; architecture is its own; "others" stays small', () => {
  const progs = new Set(); for (const q of ['all-india', 'other-state', 'home-state']) load('JOSAA', 2026, q, 'OPEN').forEach(c => progs.add(c.program));
  const cnt = {}; progs.forEach(p => { const f = E.branchFamilyOf(p, families); cnt[f] = (cnt[f] || 0) + 1; });
  assert.ok(cnt.cs > 20 && cnt.architecture >= 1 && cnt.mechanical > 5); return JSON.stringify(cnt);
});
t('Y1 2025 JoSAA closing ranks line up with 2026 rows (same quota, institute, programme)', () => {
  let hit = 0, tot = 0;
  for (const q of ['all-india', 'other-state']) { const prev = new Set(load('JOSAA', 2025, q, 'OPEN').map(c => `${c.name}|${c.program}`)); load('JOSAA', 2026, q, 'OPEN').forEach(c => { tot++; if (prev.has(`${c.name}|${c.program}`)) hit++; }); }
  assert.ok(hit / tot > 0.8, hit + '/' + tot); return `${hit}/${tot} matched`;
});

// ── JoSAA 2026 bulletin sections 11-13 (home state rules) ──
const idx = E.buildStateIndex(colleges, nameMap), stateOf = c => idx.get(E.normName(c.name)) || '';
const allQuotas = (cat = 'OPEN') => ['all-india', 'other-state', 'home-state', 'goa', 'jk', 'ladakh'].flatMap(q => load('JOSAA', 2026, q, cat));
const forState = (hs) => E.applyHomeState(allQuotas(), hs, stateOf);
const at = (recs, frag, q) => recs.filter(c => E.normName(c.name).includes(frag) && (!q || c._quota === q));
t('H2 a Maharashtra student has Home State seats at Maharashtra NITs AND Other State seats at other NITs, never both at one NIT', () => {
  const r = forState('Maharashtra');
  const homeNits = new Set(r.filter(c => c._quota === 'home-state' && c.type === 'NIT').map(c => c.name)), otherNits = new Set(r.filter(c => c._quota === 'other-state' && c.type === 'NIT').map(c => c.name));
  assert.ok(homeNits.size >= 1 && otherNits.size > 20, homeNits.size + ' home / ' + otherNits.size + ' other');
  assert.ok([...homeNits].every(n => !otherNits.has(n)), 'an NIT in both quotas'); assert.ok([...homeNits].every(n => E.normState(stateOf({ name: n })) === 'maharashtra'));
  return `${homeNits.size} home NIT(s), ${otherNits.size} other-state NITs`;
});
t('H3 Ghani Khan Malda: Home State for the 8 north-eastern states, Other State for everyone else (as the bulletin says)', () => {
  for (const st of ['Assam', 'Sikkim', 'Tripura', 'Arunachal Pradesh', 'Nagaland', 'Manipur', 'Meghalaya', 'Mizoram']) {
    const r = forState(st); assert.ok(at(r, 'ghani khan', 'home-state').length > 0, st + ' no home seats'); assert.equal(at(r, 'ghani khan', 'other-state').length, 0, st + ' still sees other-state');
  }
  for (const st of ['Maharashtra', 'Bihar']) { const r = forState(st); assert.equal(at(r, 'ghani khan', 'home-state').length, 0, st); assert.ok(at(r, 'ghani khan', 'other-state').length > 0, st); }
  return 'ok';
});
t('H4 states/UTs without an NIT use the named NIT as home (A&N, Lakshadweep, Daman & Diu, D&NH, Chandigarh, Ladakh)', () => {
  const cases = [['Andaman and Nicobar Islands', 'technology puducherry'], ['Lakshadweep', 'technology goa'], ['Dadra and Nagar Haveli and Daman and Diu', 'technology goa'], ['Chandigarh', 'technology delhi'], ['Ladakh', 'technology srinagar']];
  for (const [st, frag] of cases) {
    const r = forState(st), home = at(r, frag).filter(c => c._home);
    assert.ok(home.length > 0, st + ' has no home seats at ' + frag);
    assert.equal(at(r, frag, 'other-state').length, 0, st + ' still sees other-state at ' + frag);
  }
  return 'ok';
});
t('H5 NIT Goa / NIT Srinagar sub-quotas: Goa seats only for Goa; J&K seats only for J&K; Ladakh seats only for Ladakh', () => {
  const goa = forState('Goa'), mh = forState('Maharashtra'), jk = forState('Jammu and Kashmir'), ld = forState('Ladakh'), ut = forState('Lakshadweep');
  assert.ok(goa.some(c => c._quota === 'goa') && !mh.some(c => c._quota === 'goa') && !ut.some(c => c._quota === 'goa'));
  assert.ok(jk.some(c => c._quota === 'jk') && !jk.some(c => c._quota === 'ladakh') && !mh.some(c => c._quota === 'jk'));
  assert.ok(ld.some(c => c._quota === 'ladakh') && !ld.some(c => c._quota === 'jk'));
  assert.equal(at(jk, 'technology srinagar', 'other-state').length, 0, 'J&K student must not see Other State at NIT Srinagar');
  assert.ok(at(mh, 'technology srinagar', 'other-state').length > 0, 'a Maharashtra student keeps Other State at NIT Srinagar');
  return 'ok';
});
t('H6 Assam University, BIT Deoghar and Puducherry Tech University: home candidates get Home State + All India; others get All India only', () => {
  for (const frag of ['assam university', 'birla institute of technology deoghar', 'puducherry technological']) {
    const m = forState('Maharashtra'); assert.equal(at(m, frag, 'home-state').length, 0, frag + ' home seats leaked'); assert.ok(at(m, frag, 'all-india').length > 0, frag + ' lost its All India seats');
  }
  assert.ok(at(forState('Assam'), 'assam university', 'home-state').length > 0); assert.ok(at(forState('Puducherry'), 'puducherry technological', 'home-state').length > 0);
  assert.ok(at(forState('Jharkhand'), 'birla institute of technology deoghar', 'home-state').length > 0); return 'ok';
});
t('H7 every UT supernumerary note names the NIT from section 13', () => {
  assert.equal(E.SUPERNUMERARY_UTS['lakshadweep'], 'NIT Calicut'); assert.equal(E.SUPERNUMERARY_UTS['andaman and nicobar islands'], 'NIT Durgapur'); assert.equal(E.SUPERNUMERARY_UTS['daman and diu'], 'SVNIT Surat'); return 'ok';
});
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
