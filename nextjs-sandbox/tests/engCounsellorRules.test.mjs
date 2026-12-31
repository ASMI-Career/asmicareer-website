// Drift test: the counsellor page's plain-script rules (public/eng-cutoff-rules.js) must give the same answers as the student Cutoff Explorer's
// (app/student/lib/engCutoff.js) on the real data. Run from nextjs-sandbox: node tests/engCounsellorRules.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const A = await import('../app/student/lib/engCutoff.js');
const B = createRequire(import.meta.url)('../public/eng-cutoff-rules.js');
const colleges = JSON.parse(fs.readFileSync('public/data/engineering-colleges.json', 'utf8'));
const nameMap = JSON.parse(fs.readFileSync('lib/engCollegeNameMap.json', 'utf8'));
const families = JSON.parse(fs.readFileSync('public/data/branchFamilies.json', 'utf8'));
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];
let pass = 0, fail = 0;
const t = (n, f) => { try { const r = f(); pass++; console.log('PASS ' + n + (r ? '  -> ' + r : '')); } catch (e) { fail++; console.log('FAIL ' + n + '\n   ' + e.message.split('\n')[0]); } };
const load = (cs, year, q, cat, g = 'all') => { const f = `public/data/cutoffs/${cs}/${year}/${q}/${cat}/${g}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).colleges.map(c => ({ ...c, _quota: q })) : []; };

t('D1 the name map shipped with the counsellor page equals the one the student page uses', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync('public/eng-college-name-map.json', 'utf8')), nameMap); return 'same';
});
t('D2 the quota/type table and its helpers agree', () => {
  assert.deepEqual(A.QUOTA_TYPES, B.QUOTA_TYPES);
  for (const cs of ['JOSAA', 'CSAB']) for (const ty of ['ALL', 'IIT', 'NIT', 'IIIT', 'GFTI']) assert.deepEqual(A.quotasForType(cs, ty), B.quotasForType(cs, ty), cs + ty);
  for (const q of Object.keys(A.QUOTA_TYPES.JOSAA)) assert.deepEqual(A.typesForQuota('JOSAA', q), B.typesForQuota('JOSAA', q)); return 'ok';
});
t('D3 state index is identical', () => {
  const a = A.buildStateIndex(colleges, nameMap), b = B.buildStateIndex(colleges, nameMap);
  assert.equal(a.size, Object.keys(b).length); for (const [k, v] of a) assert.equal(b[k], v, k); return a.size + ' names';
});
t('D4 applyHomeState gives identical rows for all 36 states/UTs over every JoSAA 2026 quota (OPEN, OBC-NCL, ST)', () => {
  const sa = A.buildStateIndex(colleges, nameMap), sb = B.buildStateIndex(colleges, nameMap);
  const stateA = c => sa.get(A.normName(c.name)) || '', stateB = c => sb[B.normName(c.name)] || '';
  let n = 0;
  for (const cat of ['OPEN', 'OBC-NCL', 'ST']) {
    const recs = ['all-india', 'other-state', 'home-state', 'goa', 'jk', 'ladakh'].flatMap(q => load('JOSAA', 2026, q, cat));
    for (const st of [...STATES, '']) {
      const x = A.applyHomeState(recs, st, stateA).map(c => c._quota + '|' + c.name + '|' + c.program + '|' + !!c._home), y = B.applyHomeState(recs, st, stateB).map(c => c._quota + '|' + c.name + '|' + c.program + '|' + !!c._home);
      assert.deepEqual(x, y, st + ' ' + cat); n += x.length;
    }
  }
  return n + ' rows compared';
});
t('D5 pickRank, chance, architecture and branch family agree', () => {
  const r = { mainCrl: 1000, mainCat: 400, advCrl: 2000, advCat: 800, p2Crl: 50, p2Cat: 20 };
  for (const cs of ['JOSAA', 'CSAB']) for (const ty of ['IIT', 'NIT', 'IIIT', 'GFTI']) for (const res of [true, false]) for (const prog of ['Architecture (5 Years)', 'Computer Science']) for (const rr of [r, { ...r, p2Crl: null, mainCrl: null }]) assert.equal(A.pickRank(cs, ty, res, rr, prog), B.pickRank(cs, ty, res, rr, prog));
  for (const ty of ['Private']) for (const rr of [{ comedk: 25000 }, {}]) assert.equal(A.pickRank('COMEDK', ty, false, rr, 'Computer Science'), B.pickRank('COMEDK', ty, false, rr, 'Computer Science'));
  assert.equal(B.pickRank('COMEDK', 'Private', false, { comedk: 25000, mainCrl: 5 }), 25000);
  for (const [rank, close] of [[100, 1000], [900, 1000], [1000, 1000], [1100, 1000], [2000, 1000], [null, 1000], [5, null]]) { const a = A.chanceFor(rank, close), b = B.chanceFor(rank, close); assert.equal(a && a.label.toLowerCase().replace(/ /g, ''), b && b.label.toLowerCase().replace(/ /g, '')); }
  const progs = new Set(['all-india', 'other-state', 'home-state'].flatMap(q => load('JOSAA', 2026, q, 'OPEN')).map(c => c.program));
  progs.forEach(p => assert.equal(A.branchFamilyOf(p, families), B.branchFamilyOf(p, families), p)); assert.deepEqual(A.SUPERNUMERARY_UTS, B.SUPERNUMERARY_UTS); return progs.size + ' programmes';
});
t('D6 partsFor loads the right files', () => {
  assert.deepEqual(B.partsFor('JOSAA', 'combined', false), ['all-india', 'other-state']); assert.deepEqual(B.partsFor('JOSAA', 'combined', true), ['all-india', 'other-state', 'home-state', 'goa', 'jk', 'ladakh']); assert.deepEqual(B.partsFor('CSAB', 'all-india', true), ['all-india']); return 'ok';
});
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
