/**
 * Intake.gs: copies each NEW form response into Registrations with a generated Reg ID
 * (e.g. MUM-2026-0001). The response tab is only ever READ, never edited.
 *
 * Which responses are new: each imported response's key (time | name | mobile) is stored in
 * Registrations "Response key". A response whose key is not there yet is new, wherever the form put it.
 */

var MAX_RESPONSES_PER_RUN = 6;   // each one may include a screenshot call to Claude

function setIntakeStart() {
  log_('No longer needed: intake now tracks each form response by a key stored in Registrations "Response key", so new responses are found wherever the form puts them.');
}

/** Stable identity of one form response (works even if new rows are inserted at the top). */
function responseKey_(r, rc) {
  var t = r[rc.ts - 1];
  var ts = (t instanceof Date) ? Utilities.formatDate(t, TZ, 'yyyy-MM-dd HH:mm:ss') : String(t).trim();
  return ts + '|' + norm_(r[rc.student - 1]) + '|' + cleanMobile_(r[rc.sMobile - 1]);
}

function cleanMobile_(v) {
  var d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.length > 10) d = d.slice(-10);
  return d;
}

function runIntake_() {
  var p = PropertiesService.getScriptProperties();
  var respName = prop_('RESPONSE_TAB', true) || 'Form Responses 1';
  var resp = readTable_(respName);

  var rc = {
    ts: resp.col('Timestamp'), student: resp.col('Student full name'), sMobile: resp.col('Student WhatsApp number'),
    sEmail: resp.col('Student email'), city: resp.col('City'),
    fName: resp.col("Father's name"), fMobile: resp.col("Father's WhatsApp number"), fEmail: resp.col("Father's email"),
    mName: resp.col("Mother's name"), mMobile: resp.col("Mother's WhatsApp number"), mEmail: resp.col("Mother's email"),
    coaching: findCol_(resp.headers, ['Coaching Class'], true),
    upload: findCol_(resp.headers, ['Upload Payment Screenshot'], true)
  };

  var reg = readTable_('Registrations');
  var kc = findCol_(reg.headers, ['Response key'], true);
  if (!kc) throw new Error('Run setupColumns() once: Registrations needs a "Response key" column.');
  var done = {};
  reg.rows.forEach(function (x) { var k = String(x[kc - 1]).trim(); if (k.indexOf('|') > 0) done[k] = true; });

  var state = safeJson_(p.getProperty('INTAKE_CURRENT') || '') || {};
  var pending = [];
  resp.rows.forEach(function (r, i) {
    if (!String(r[rc.student - 1]).trim()) return;           // blank line
    var key = responseKey_(r, rc);
    if (!done[key] || key === state.key) pending.push({ r: r, key: key, t: toDate_(r[rc.ts - 1]), i: i });
  });
  if (!pending.length) { log_('Intake: no new responses.'); return; }
  pending.sort(function (a, b) {                              // oldest first
    var x = a.t ? a.t.getTime() : null, y = b.t ? b.t.getTime() : null;
    if (x !== null && y !== null && x !== y) return x - y;
    return b.i - a.i;                                         // no usable time: bottom row first
  });

  var handled = 0;
  for (var n = 0; n < pending.length && handled < MAX_RESPONSES_PER_RUN; n++) {
    var item = pending[n], r = item.r, regId;

    if (state.key === item.key && state.regId) {
      regId = state.regId;                                    // crashed part-way last time: do not register twice
    } else {
      regId = addRegistration_(r, rc, item.key);
      state = { key: item.key, regId: regId, files: [] };
      p.setProperty('INTAKE_CURRENT', JSON.stringify(state));
      log_('Intake: registered ' + regId);
    }

    try {
      saveContacts_(regId);
    } catch (e) {
      log_('Contacts step failed for ' + regId + ': ' + String(e.message).substr(0, 80));
    }

    if (rc.upload && String(r[rc.upload - 1]).trim()) {
      try {
        processScreenshots_(regId, String(r[rc.upload - 1]), state);
      } catch (e) {
        if (e instanceof RateLimitError_) throw e;
        log_('Screenshot step failed for ' + regId + ': ' + String(e.message).substr(0, 80));
      }
    }

    p.deleteProperty('INTAKE_CURRENT');
    state = {};
    handled++;
  }
  log_('Intake: ' + handled + ' response(s) handled.');
}

function addRegistration_(r, rc, key) {
  var reg = readTable_('Registrations');
  var c = {
    regId: reg.col('Reg ID'), on: reg.col('Registered on'), source: reg.col('Source'), branch: reg.col('Branch'),
    student: reg.col('Student name'), sMobile: reg.col('Student mobile'),
    fName: reg.col('Father name'), fMobile: reg.col('Father mobile'),
    mName: reg.col('Mother name'), mMobile: reg.col('Mother mobile'),
    sEmail: reg.col('Student email'), fEmail: reg.col('Father email'), mEmail: reg.col('Mother email'),
    city: reg.col('City'), key: reg.col('Response key'),
    coaching: findCol_(reg.headers, ['Coaching class'], true)
  };

  var branchName = String(getSetting_('Default branch')).trim();
  var branch = getBranches_()[norm_(branchName)];
  if (!branch) throw new Error('"Default branch" on the Lists tab is not in the branch list.');
  var year = String(getSetting_('Reg ID year', true) || new Date().getFullYear());

  // first free row = first row whose Reg ID cell is empty (formula columns are pre-filled down the sheet)
  var ids = reg.rows.map(function (x) { return x[c.regId - 1]; });
  var free = -1;
  for (var i = 0; i < ids.length; i++) if (String(ids[i]).trim() === '') { free = i; break; }
  if (free < 0) throw new Error('Registrations tab is full. Extend its formula rows first.');
  var row = free + 2;

  var regId = nextRegId_(ids, branch.prefix, year);
  var sh = reg.sheet;
  setCell_(sh, row, c.regId, regId);
  var ts = toDate_(r[rc.ts - 1]);
  if (ts) { sh.getRange(row, c.on).setValue(ts).setNumberFormat('dd-mmm-yyyy'); }
  setCell_(sh, row, c.source, 'Offline form');
  setCell_(sh, row, c.branch, branch.name);
  setCell_(sh, row, c.student, String(r[rc.student - 1]).trim());
  setCell_(sh, row, c.sMobile, cleanMobile_(r[rc.sMobile - 1]));
  setCell_(sh, row, c.fName, String(r[rc.fName - 1]).trim());
  setCell_(sh, row, c.fMobile, cleanMobile_(r[rc.fMobile - 1]));
  setCell_(sh, row, c.mName, String(r[rc.mName - 1]).trim());
  setCell_(sh, row, c.mMobile, cleanMobile_(r[rc.mMobile - 1]));
  setCell_(sh, row, c.sEmail, String(r[rc.sEmail - 1]).trim());
  setCell_(sh, row, c.fEmail, String(r[rc.fEmail - 1]).trim());
  setCell_(sh, row, c.mEmail, String(r[rc.mEmail - 1]).trim());
  setCell_(sh, row, c.city, String(r[rc.city - 1]).trim());
  if (c.coaching && rc.coaching) setCell_(sh, row, c.coaching, String(r[rc.coaching - 1]).trim());
  setCell_(sh, row, c.key, key);
  // Package, Package amount, Counsellor etc. are filled by staff. GST/Total/Received/Remaining/Status are formulas: untouched.
  return regId;
}
