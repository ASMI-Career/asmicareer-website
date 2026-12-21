/**
 * ASMI Career - Phase 2: Zoho Books invoicing + payment screenshot reading.
 * Config.gs: settings, sheet helpers, small utilities.
 *
 * Rules built into every file:
 *  - Secrets live in Script Properties only. Never in the sheet, code or logs.
 *  - Logs carry counts and Reg IDs only. No names, numbers, emails.
 *  - Sheet columns are found by HEADER NAME, never by column letter.
 *  - Formula columns (GST, Total, Received, Remaining, Payment status,
 *    Student (auto), Instalment no. (auto)) are never written.
 *
 * Script Properties (Project Settings > Script Properties):
 *   SHEET_ID             id of the Google Sheet (the COPY while testing)
 *   RESPONSE_TAB         name of the form response tab, e.g. Form Responses 1
 *   ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN, ZOHO_ORG_ID
 *   ZOHO_ITEM_ID         Zoho item used on every invoice
 *   GEMINI_API_KEY or ANTHROPIC_API_KEY (whichever provider you choose; only needed once screenshots are read)
 *   (optional) ZOHO_PLACE_OF_SUPPLY  default MH
 *
 * Settings on the Lists tab (Setting / Value, columns L:M):
 *   GST rate, Default branch, Prices include GST (Yes/No), Screenshot provider (gemini or claude), Gemini model, Claude model,
 *   Screenshot min confidence
 *   (setupSettings() adds any missing rows for you).
 */

var TZ = 'Asia/Kolkata';
var NOTE_PREFIX = '[Invoice error] ';
var SHOT_PREFIX = '[Screenshot] ';
var MAX_INVOICES_PER_RUN = 8;
var DAILY_ZOHO_CALL_CAP = 800;   // Free plan allows 1,000 a day; stay well under

/* ---------- properties ---------- */

function prop_(name, optional) {
  var v = PropertiesService.getScriptProperties().getProperty(name);
  if (!v && !optional) throw new Error('Script Property ' + name + ' is not set.');
  return v || '';
}

/* ---------- sheet access ---------- */

function ss_() { return SpreadsheetApp.openById(prop_('SHEET_ID')); }

function sheet_(name) {
  var s = ss_().getSheetByName(name);
  if (!s) throw new Error('Tab not found: ' + name);
  return s;
}

function norm_(h) { return String(h == null ? '' : h).replace(/\s+/g, ' ').trim().toLowerCase(); }

/**
 * Reads a tab into {sheet, headers, rows, find(...)}.
 * rows[i] is the values of sheet row (i + 2). Header 1 row.
 */
function readTable_(tabName) {
  var sh = sheet_(tabName);
  var lastCol = sh.getLastColumn();
  var lastRow = Math.max(sh.getLastRow(), 1);
  var headers = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  var rows = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, lastCol).getValues() : [];
  var t = { sheet: sh, headers: headers, rows: rows };
  t.col = function (/* candidates */) { return findCol_(headers, Array.prototype.slice.call(arguments)); };
  return t;
}

/** Returns 1-based column number. Exact match on a candidate first, then "starts with". Throws if none. */
function findCol_(headers, candidates, optional) {
  var n = headers.map(norm_);
  for (var i = 0; i < candidates.length; i++) {
    var c = norm_(candidates[i]);
    var ix = n.indexOf(c);
    if (ix >= 0) return ix + 1;
  }
  for (var j = 0; j < candidates.length; j++) {
    var c2 = norm_(candidates[j]);
    for (var k = 0; k < n.length; k++) if (n[k].indexOf(c2) === 0) return k + 1;
  }
  if (optional) return 0;
  throw new Error('Header not found: ' + candidates[0]);
}

/** Writes a single cell. Never touches neighbouring cells (so formulas stay intact). */
function setCell_(sheet, row, col, value) {
  if (!col) return;
  sheet.getRange(row, col).setValue(value);
}

function fmtDate_(d, pattern) {
  return Utilities.formatDate(d, TZ, pattern || 'yyyy-MM-dd');
}

function toDate_(v) {
  if (v instanceof Date && !isNaN(v)) return v;
  if (v === '' || v == null) return null;
  var d = new Date(v);
  return isNaN(d) ? null : d;
}

function toNum_(v) {
  if (typeof v === 'number') return v;
  var s = String(v == null ? '' : v).replace(/[₹,\s]/g, '');
  if (s === '') return NaN;
  return Number(s);
}

/* ---------- settings on the Lists tab ---------- */

function listsTable_() { return sheet_('Lists'); }

function getSetting_(name, optional) {
  var sh = listsTable_();
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var sc = findCol_(h, ['Setting']);
  var vc = findCol_(h, ['Value']);
  var last = sh.getLastRow();
  if (last < 2) { if (optional) return ''; throw new Error('Setting not found: ' + name); }
  var vals = sh.getRange(2, sc, last - 1, vc - sc + 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (norm_(vals[i][0]) === norm_(name)) {
      var v = vals[i][vc - sc];
      if (v !== '' && v != null) return v;
    }
  }
  if (optional) return '';
  throw new Error('Setting is empty or missing on the Lists tab: ' + name);
}

/** "18%" or 0.18 or 18 -> 18 */
function parseRatePercent_(v) {
  if (typeof v === 'number') return v <= 1 ? Math.round(v * 10000) / 100 : v;
  var s = String(v).replace('%', '').trim();
  var n = Number(s);
  if (isNaN(n)) throw new Error('GST rate setting is not a number.');
  return n;
}

/** Branch table: returns {branches:{normName:{name,gst:boolean,prefix}}} from Lists A:B (+ optional "Prefix" column). */
function getBranches_() {
  var sh = listsTable_();
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var bc = findCol_(h, ['Branch']);
  var gc = findCol_(h, ['GST applies?']);
  var pc = findCol_(h, ['Prefix'], true);
  var last = sh.getLastRow();
  var out = {};
  if (last < 2) return out;
  var maxc = Math.max(bc, gc, pc || 0);
  var vals = sh.getRange(2, 1, last - 1, maxc).getValues();
  vals.forEach(function (r) {
    var name = String(r[bc - 1]).trim();
    if (!name) return;
    var prefix = pc && String(r[pc - 1]).trim() ? String(r[pc - 1]).trim().toUpperCase()
                                                 : name.replace(/[^A-Za-z]/g, '').substr(0, 3).toUpperCase();
    out[norm_(name)] = { name: name, gst: norm_(r[gc - 1]) === 'yes', prefix: prefix };
  });
  return out;
}

/** Adds any missing setting rows to the Lists tab (labels only; model stays blank on purpose). Run once. */
function setupSettings() {
  var sh = listsTable_();
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var sc = findCol_(h, ['Setting']);
  var vc = findCol_(h, ['Value']);
  var wanted = [
    ['Default branch', 'Mumbai'],
    ['Prices include GST', 'Yes'],
    ['Screenshot provider', 'gemini'],
    ['Gemini model', ''],
    ['Claude model', ''],
    ['Screenshot min confidence', 0.8],
    ['Contact year', 2027],
    ['Contact tag', 'R'],
    ['Contact stream', 'MED']
  ];
  var last = sh.getLastRow();
  var existing = last > 1 ? sh.getRange(2, sc, last - 1, 1).getValues().map(function (r) { return norm_(r[0]); }) : [];
  // append below everything already in the Setting column (the README note sits there too)
  var row = last + 1;
  wanted.forEach(function (w) {
    if (existing.indexOf(norm_(w[0])) >= 0) return;
    sh.getRange(row, sc).setValue(w[0]);
    sh.getRange(row, vc).setValue(w[1]);
    row++;
  });
  Logger.log('Settings rows checked. Fill in the model value for your provider on the Lists tab.');
}

/** Adds missing columns (Bill to company name, GSTIN, Retry) to the right of Registrations. Run once. */
function setupColumns() {
  var sh = sheet_('Registrations');
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var want = ['Bill to company name', 'GSTIN', 'Retry', 'Response key'];
  var col = sh.getLastColumn();
  want.forEach(function (w) {
    if (findCol_(h, [w], true)) return;
    col++;
    sh.getRange(1, col).setValue(w).setFontWeight('bold');
    if (w === 'Retry') {
      sh.getRange(2, col, Math.max(sh.getMaxRows() - 1, 1), 1).insertCheckboxes();
    }
  });
  Logger.log('Columns checked.');
}

/* ---------- misc ---------- */

function isEmail_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()); }

/** First valid email: father, mother, student. */
function billingEmail_(father, mother, student) {
  var c = [father, mother, student];
  for (var i = 0; i < c.length; i++) if (isEmail_(c[i])) return String(c[i]).trim();
  return '';
}

/**
 * GSTIN: 15 chars, valid pattern and valid check character.
 * Pure function, no side effects.
 */
function validateGstin_(g) {
  var s = String(g || '').trim().toUpperCase();
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s)) return false;
  var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var sum = 0;
  for (var i = 0; i < 14; i++) {
    var v = chars.indexOf(s.charAt(i));
    var prod = v * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  var check = chars.charAt((36 - (sum % 36)) % 36);
  return check === s.charAt(14);
}

/** Next sequence for Reg IDs like MUM-2026-0001. Pure. */
function nextRegId_(existingIds, prefix, year) {
  var stem = prefix + '-' + year + '-';
  var max = 0;
  existingIds.forEach(function (id) {
    var s = String(id || '').trim();
    if (s.indexOf(stem) === 0) {
      var n = parseInt(s.substr(stem.length), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  });
  return stem + ('0000' + (max + 1)).slice(-4);
}

/** Log line with counts / Reg IDs only. */
function log_(msg) { Logger.log(msg); }
