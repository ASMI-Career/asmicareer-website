/**
 * Intake.gs: copies each NEW form response into Registrations with a generated Reg ID
 * (e.g. MUM-2026-0001). The response tab is only ever READ, never edited.
 *
 * Which responses are new: a pointer (Script Property INTAKE_LAST_ROW) holds the last response row
 * already handled. Run setIntakeStart(n) once: n = the last response row to SKIP (1 = header only,
 * so every response is imported; use the current last row to skip responses already handled).
 */

var MAX_RESPONSES_PER_RUN = 6;   // each one may include a screenshot call to Claude

function setIntakeStart(lastRowToSkip) {
  if (typeof lastRowToSkip !== 'number' || lastRowToSkip < 1) throw new Error('Pass a row number, 1 or more.');
  var p = PropertiesService.getScriptProperties();
  p.setProperty('INTAKE_LAST_ROW', String(lastRowToSkip));
  p.deleteProperty('INTAKE_CURRENT');
  log_('Intake will start after response row ' + lastRowToSkip + '.');
}

function cleanMobile_(v) {
  var d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.length > 10) d = d.slice(-10);
  return d;
}

function runIntake_() {
  var p = PropertiesService.getScriptProperties();
  var lastDone = p.getProperty('INTAKE_LAST_ROW');
  if (lastDone === null) throw new Error('Intake pointer not set. Run setIntakeStart(n) once.');
  lastDone = parseInt(lastDone, 10);

  var respName = prop_('RESPONSE_TAB', true) || 'Form Responses 1';
  var resp = readTable_(respName);
  var lastRow = resp.sheet.getLastRow();
  if (lastRow <= lastDone) { log_('Intake: no new responses.'); return; }

  var rc = {
    ts: resp.col('Timestamp'), student: resp.col('Student full name'), sMobile: resp.col('Student WhatsApp number'),
    sEmail: resp.col('Student email'), city: resp.col('City'),
    fName: resp.col("Father's name"), fMobile: resp.col("Father's WhatsApp number"), fEmail: resp.col("Father's email"),
    mName: resp.col("Mother's name"), mMobile: resp.col("Mother's WhatsApp number"), mEmail: resp.col("Mother's email"),
    upload: findCol_(resp.headers, ['Upload Payment Screenshot'], true)
  };

  var handled = 0;
  for (var row = lastDone + 1; row <= lastRow && handled < MAX_RESPONSES_PER_RUN; row++) {
    var r = resp.rows[row - 2];                 // rows[] starts at sheet row 2
    var state = safeJson_(p.getProperty('INTAKE_CURRENT') || '') || {};
    var regId;

    if (!String(r[rc.student - 1]).trim()) {    // blank line in the response tab: skip it
      p.setProperty('INTAKE_LAST_ROW', String(row));
      continue;
    }

    if (state.row === row && state.regId) {
      regId = state.regId;                      // crashed part-way last time: do not register twice
    } else {
      regId = addRegistration_(r, rc);
      state = { row: row, regId: regId, files: [] };
      p.setProperty('INTAKE_CURRENT', JSON.stringify(state));
      log_('Intake: registered ' + regId + ' from response row ' + row);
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

    p.setProperty('INTAKE_LAST_ROW', String(row));
    p.deleteProperty('INTAKE_CURRENT');
    handled++;
  }
  log_('Intake: ' + handled + ' response(s) handled.');
}

function addRegistration_(r, rc) {
  var reg = readTable_('Registrations');
  var c = {
    regId: reg.col('Reg ID'), on: reg.col('Registered on'), source: reg.col('Source'), branch: reg.col('Branch'),
    student: reg.col('Student name'), sMobile: reg.col('Student mobile'),
    fName: reg.col('Father name'), fMobile: reg.col('Father mobile'),
    mName: reg.col('Mother name'), mMobile: reg.col('Mother mobile'),
    sEmail: reg.col('Student email'), fEmail: reg.col('Father email'), mEmail: reg.col('Mother email'),
    city: reg.col('City')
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
  // Package, Package amount, Counsellor etc. are filled by staff. GST/Total/Received/Remaining/Status are formulas: untouched.
  return regId;
}
