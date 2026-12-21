// Loads the .gs files into one sandbox with minimal stubs and tests the pure functions.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..');
const ctx = { Logger: { log() {} }, Utilities: { formatDate: (d) => d.toISOString().slice(0, 10) }, console };
vm.createContext(ctx);
['Config.gs', 'Zoho.gs', 'Intake.gs', 'Screenshots.gs', 'Invoicing.gs', 'Contacts.gs', 'Main.gs'].forEach(f =>
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }));
let pass = 0, fail = 0;
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); ok ? pass++ : (fail++, console.log('FAIL', name, 'got', got, 'want', want)); };
const run = (s) => vm.runInContext(s, ctx);

// GSTIN: a checksum-valid example built here, then corrupted
const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function mk(base14) { let sum = 0; for (let i = 0; i < 14; i++) { const v = chars.indexOf(base14[i]); const p = v * (i % 2 ? 2 : 1); sum += Math.floor(p / 36) + p % 36; } return base14 + chars[(36 - sum % 36) % 36]; }
const good = mk('27AAPFU0939F1Z');
eq('gstin valid', run(`validateGstin_('${good}')`), true);
eq('gstin lowercase ok', run(`validateGstin_('${good.toLowerCase()}')`), true);
eq('gstin bad check char', run(`validateGstin_('${good.slice(0, 14)}${good[14] === 'A' ? 'B' : 'A'}')`), false);
eq('gstin too short', run(`validateGstin_('27AAPFU0939F1')`), false);
eq('gstin bad format', run(`validateGstin_('ABAAPFU0939F1Z5')`), false);
eq('gstin blank', run(`validateGstin_('')`), false);

// Contact names
eq('contact name', run(`contactName_(2027, 'R', 'MED', ' Devang  Nar ', 'Student')`), '2027 R MED Devang Nar Student');
eq('contact name no tag', run(`contactName_(2027, '', 'MED', 'Asha Nar', 'Mother')`), '2027 MED Asha Nar Mother');

eq('response key', run(`responseKey_(['2026-12-21 15:14:00','x','TEST  Student Five','90000 00005'], {ts:1, student:3, sMobile:4})`), '2026-12-21 15:14:00|test student five|9000000005');

// Reg IDs
eq('regid first', run(`nextRegId_([], 'MUM', '2026')`), 'MUM-2026-0001');
eq('regid next', run(`nextRegId_(['MUM-2026-0001','MUM-2026-0009','THA-2026-0050','', 'junk'], 'MUM', '2026')`), 'MUM-2026-0010');
eq('regid other branch', run(`nextRegId_(['MUM-2026-0009','THA-2026-0050'], 'THA', '2026')`), 'THA-2026-0051');
eq('regid year', run(`nextRegId_(['MUM-2025-0300'], 'MUM', '2026')`), 'MUM-2026-0001');

// helpers
eq('rate 18%', run(`parseRatePercent_('18%')`), 18);
eq('rate 0.18', run(`parseRatePercent_(0.18)`), 18);
eq('rate 18', run(`parseRatePercent_(18)`), 18);
eq('email pick father', run(`billingEmail_('f@x.com','m@x.com','s@x.com')`), 'f@x.com');
eq('email fall to mother', run(`billingEmail_('', 'm@x.com','s@x.com')`), 'm@x.com');
eq('email skip invalid', run(`billingEmail_('nope', '', 's@x.com')`), 's@x.com');
eq('email none', run(`billingEmail_('', '', '')`), '');
eq('mobile 91 prefix', run(`cleanMobile_('+91 98765 43210')`), '9876543210');
eq('amount rupee', run(`toNum_('₹ 35,000')`), 35000);
eq('amount blank', Number.isNaN(run(`toNum_('')`)), true);
eq('file ids', run(`fileIdsFromCell_('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz012, https://drive.google.com/open?id=1ZyXwVuTsRqPoNmLkJiHgFeDcBa98765')`), ['1AbCdEfGhIjKlMnOpQrStUvWxYz012', '1ZyXwVuTsRqPoNmLkJiHgFeDcBa98765']);
eq('json fenced', run(`parseJsonLoose_('\`\`\`json\\n{"amount": 5000, "utr": "X1"}\\n\`\`\`')`), { amount: 5000, utr: 'X1' });
eq('gemini text', run(`geminiText_({candidates:[{content:{parts:[{text:'{"a":1}'}]}}]})`), '{"a":1}');
eq('gemini blocked', run(`geminiText_({promptFeedback:{blockReason:'X'}})`), '');
eq('json bad', run(`parseJsonLoose_('cannot read')`), null);
eq('mode upi', run(`zohoPaymentMode_('UPI')`), 'others');
eq('mode cash', run(`zohoPaymentMode_('Cash')`), 'cash');
eq('mode cheque', run(`zohoPaymentMode_('Cheque')`), 'check');
eq('mode bank', run(`zohoPaymentMode_('Bank transfer')`), 'banktransfer');
// header matching: exact first, then prefix; trims stray spaces
eq('col exact over prefix', run(`findCol_(['Package amount (₹, before GST)','Package'], ['Package'])`), 2);
eq('col prefix', run(`findCol_(['Reg ID','Total (₹)'], ['Total'])`), 2);
eq('col spaces', run(`findCol_(['  City  ','x'], ['City'])`), 1);
eq('col optional', run(`findCol_(['a'], ['zzz'], true)`), 0);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
