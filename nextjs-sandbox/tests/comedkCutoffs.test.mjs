// Data checks for the COMEDK UGET 2026 cut-offs shown in the Engineering Cutoff Explorer. Run from nextjs-sandbox: node tests/comedkCutoffs.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const base = 'public/data/cutoffs/COMEDK/2026';
const load = (cat) => JSON.parse(fs.readFileSync(`${base}/karnataka/${cat}/all.json`, 'utf8'));
const man = JSON.parse(fs.readFileSync(`${base}/manifest.json`, 'utf8'));
const E = await import('../app/student/lib/engCutoff.js');
let pass = 0, fail = 0;
const t = (n, f) => { try { const r = f(); pass++; console.log('PASS ' + n + (r ? '  -> ' + r : '')); } catch (e) { fail++; console.log('FAIL ' + n + '\n   ' + e.message.split('\n')[0]); } };
const GM = load('GM'), KKR = load('KKR');
const find = (d, code, branch) => d.colleges.find(c => c.collegeCode === code && c.branchCode === branch);

t('C1 file headers and the manifest agree', () => {
  assert.equal(GM.counselling, 'COMEDK'); assert.equal(GM.category, 'GM'); assert.equal(KKR.category, 'KKR'); assert.equal(GM.gender, 'all');
  assert.deepEqual(man.rounds, ['Round 1', 'Round 2', 'Round 3', 'Round 4']); assert.deepEqual(E.COMEDK.rounds, man.rounds);
  assert.deepEqual(man.seatCategories.GM.rounds, ['Round 1', 'Round 3', 'Round 4']); assert.deepEqual(man.seatCategories.KKR.rounds, ['Round 1', 'Round 2']);
  assert.deepEqual(E.COMEDK.categories.map(c => c.key), ['GM', 'KKR']); return 'ok';
});
t('C2 counts match what was read from the four notices (2,287 cut-off numbers)', () => {
  const n = d => d.colleges.reduce((a, c) => a + Object.keys(c.rounds).length, 0);
  assert.equal(GM.colleges.length, 880); assert.equal(KKR.colleges.length, 317); assert.equal(n(GM), 1792); assert.equal(n(KKR), 495); assert.equal(n(GM) + n(KKR), 2287); return '880 + 317 programmes';
});
t('C3 GM only has Rounds 1, 3, 4 and KKR only Rounds 1, 2 (what COMEDK published)', () => {
  const rs = d => [...new Set(d.colleges.flatMap(c => Object.keys(c.rounds)))].sort();
  assert.deepEqual(rs(GM), ['Round 1', 'Round 3', 'Round 4']); assert.deepEqual(rs(KKR), ['Round 1', 'Round 2']); return 'ok';
});
t('C4 every rank is a positive whole number, no duplicates, shape is what the explorer reads', () => {
  for (const d of [GM, KKR]) {
    const seen = new Set();
    for (const c of d.colleges) {
      assert.match(c.collegeCode, /^E\d{3}$/); assert.ok(c.name && c.program && c.branchCode); assert.equal(c.type, 'Private');
      const k = c.collegeCode + '|' + c.branchCode; assert.ok(!seen.has(k), 'duplicate ' + k); seen.add(k);
      for (const [r, v] of Object.entries(c.rounds)) { assert.ok(man.rounds.includes(r), r); assert.ok(Number.isInteger(v.AIR) && v.AIR > 0, k + r); assert.deepEqual(Object.keys(v), ['AIR']); }
      assert.ok(Object.keys(c.rounds).length > 0);
    }
  } return 'ok';
});
t('C5 spot checks against the PDFs', () => {
  assert.equal(find(GM, 'E001', 'AI').rounds['Round 1'].AIR, 28215);          // Acharya Institute, AI & ML, GM, Round 1 (page 1 of the Round 1 notice)
  assert.equal(find(KKR, 'E001', 'AI').rounds['Round 1'].AIR, 48906);         // KKR, Round 1
  assert.equal(find(KKR, 'E001', 'AI').rounds['Round 2'].AIR, 80525);         // KKR, Round 2 (page 1 of the Round 2 notice)
  assert.equal(find(KKR, 'E015', 'AI').rounds['Round 2'].AIR, 52348);         // B.N.M. Institute, KKR, Round 2
  assert.equal(find(KKR, 'E016', 'AR').rounds['Round 2'].AIR, 87934);         // KLE Technological University, Automation & Robotics, KKR, Round 2
  assert.equal(find(KKR, 'E019', 'AI').rounds['Round 2'].AIR, 29274);         // Bangalore Institute of Technology, KKR, Round 2
  return 'ok';
});
t('C6 branch names are clean (the PDFs wrapped some names mid-word)', () => {
  const names = new Set([...GM.colleges, ...KKR.colleges].map(c => c.program)); assert.equal(names.size >= 60, true);
  // 'Telecommun- ication' style breaks are gone; a real ' - ' (Engineering - AI and Future Technologies) is fine
  for (const n of names) { assert.ok(!/\w- \w/.test(n) && !/ {2}/.test(n) && n === n.trim(), n); }
  const byCode = {}; for (const c of [...GM.colleges, ...KKR.colleges]) { assert.equal(byCode[c.branchCode] ?? c.program, c.program, c.branchCode); byCode[c.branchCode] = c.program; }
  assert.equal(byCode.ET, 'Electronics & Telecommunication Engineering'); assert.equal(byCode.BT, 'Biotechnology'); assert.equal(byCode.EC, 'Electronics & Communication Engineering'); return names.size + ' branches';
});
t('C7 explorer helpers: rank picks the COMEDK rank, default category is GM, chance bands apply', () => {
  assert.equal(E.pickRank('COMEDK', 'Private', false, { comedk: 31000, mainCrl: 5 }, 'Computer Science'), 31000);
  assert.equal(E.pickRank('COMEDK', 'Private', false, {}, 'x'), null); assert.equal(E.defaultCategory('COMEDK', 'OBC', ['GM', 'KKR']), 'GM');
  assert.equal(E.chanceFor(30000, 28215).key, 'borderline'); assert.equal(E.cfgFor('COMEDK').id, 'COMEDK'); return 'ok';
});
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
