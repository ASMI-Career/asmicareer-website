/**
 * Screenshots.gs: Step 3. Reads payment screenshots with the Claude API (vision) and creates
 * Payments rows with Status = "Pending verification". Never sets Verified. A screenshot is NOT proof
 * of payment: accounts compare it with the bank/UPI app and change the Status themselves.
 *
 * Screenshots are found through the form's own file-upload answer (the Drive link(s) in the response row),
 * which is how each screenshot is tied to the right Reg ID. Files are only read, never moved or edited.
 */

var ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
var IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
var MAX_IMAGE_BYTES = 3500000;   // keeps the base64 body safely under the API image limit
var DEFAULT_MIN_CONFIDENCE = 0.8;

function fileIdsFromCell_(text) {
  var ids = [];
  var re = /[-\w]{25,}/g, m;
  while ((m = re.exec(text)) !== null) if (ids.indexOf(m[0]) < 0) ids.push(m[0]);
  return ids;
}

/** state = {row, regId, files:[ids done]} is saved by the caller so a timeout never double-creates rows. */
function processScreenshots_(regId, cellText, state) {
  var ids = fileIdsFromCell_(cellText);
  var made = 0, dup = 0, blank = 0;
  ids.forEach(function (fileId) {
    if (state.files && state.files.indexOf(fileId) >= 0) return;
    var outcome = handleScreenshot_(regId, fileId);
    if (outcome === 'created') made++;
    else if (outcome === 'duplicate') dup++;
    else if (outcome === 'blank') { made++; blank++; }
    state.files = (state.files || []).concat([fileId]);
    PropertiesService.getScriptProperties().setProperty('INTAKE_CURRENT', JSON.stringify(state));
  });
  log_('Screenshots for ' + regId + ': ' + made + ' row(s) created, ' + dup + ' duplicate(s) flagged, ' + blank + ' need checking.');
}

/** returns 'created' | 'blank' | 'duplicate' | 'skipped' */
function handleScreenshot_(regId, fileId) {
  var pay = readTable_('Payments');
  var pc = {
    id: pay.col('Payment ID'), regId: pay.col('Reg ID'), date: pay.col('Date'), amount: pay.col('Amount'),
    mode: pay.col('Mode'), ref: pay.col('Reference'), status: pay.col('Status'), notes: pay.col('Notes')
  };

  // the same file is never processed twice
  for (var i = 0; i < pay.rows.length; i++) {
    if (String(pay.rows[i][pc.notes - 1]).indexOf(fileId) >= 0) return 'skipped';
  }

  var file = DriveApp.getFileById(fileId);
  var url = file.getUrl();
  var read = readScreenshot_(file);   // {fields|null, reason}

  var minConf = Number(getSetting_('Screenshot min confidence', true)) || DEFAULT_MIN_CONFIDENCE;
  var f = read.fields;
  var amount = '', utr = '', when = null, extra = '';
  var check = !f;

  if (f) {
    var a = Number(f.amount), conf = Number(f.confidence);
    var u = f.utr == null ? '' : String(f.utr).replace(/\s+/g, '').toUpperCase();
    var d = f.datetime ? new Date(f.datetime) : null;
    if (d && isNaN(d)) d = null;
    var confident = !isNaN(conf) && conf >= minConf;
    if (!confident) check = true;
    if (confident && a > 0) amount = a; else check = true;
    if (confident && u) utr = u; else check = true;
    if (confident && d) when = d; else check = true;
    extra = ' | Read from screenshot: payer ' + (f.payer_name || '?') + ', payee ' + (f.payee_name || '?') +
            ', app ' + (f.app_name || '?') + ', confidence ' + (isNaN(conf) ? '?' : conf);
  }

  // duplicate UTR anywhere in Payments: no new row, flag the existing one
  if (utr) {
    for (var j = 0; j < pay.rows.length; j++) {
      var existing = String(pay.rows[j][pc.ref - 1]).replace(/\s+/g, '').toUpperCase();
      if (existing && existing === utr) {
        var cell = pay.sheet.getRange(j + 2, pc.notes);
        var old = String(cell.getValue());
        cell.setValue((old ? old + '\n' : '') + 'DUPLICATE screenshot received for ' + regId + ': ' + url);
        pay.sheet.getRange(j + 2, 1, 1, pay.sheet.getLastColumn()).setBackground('#fff2cc');
        return 'duplicate';
      }
    }
  }

  var row = firstFreePaymentRow_(pay, pc);
  var payId = nextPaymentId_(pay, pc);
  var sh = pay.sheet;
  setCell_(sh, row, pc.id, payId);
  setCell_(sh, row, pc.regId, regId);
  if (when) sh.getRange(row, pc.date).setValue(when).setNumberFormat('dd-mmm-yyyy');
  if (amount !== '') setCell_(sh, row, pc.amount, amount);
  setCell_(sh, row, pc.mode, 'UPI');
  if (utr) setCell_(sh, row, pc.ref, utr);
  setCell_(sh, row, pc.status, 'Pending verification');   // never Verified automatically
  setCell_(sh, row, pc.notes, 'Screenshot: ' + url + extra + (check ? ' | check screenshot' : ''));
  if (check) sh.getRange(row, 1, 1, sh.getLastColumn()).setBackground('#fff2cc');
  return check ? 'blank' : 'created';
}

function firstFreePaymentRow_(pay, pc) {
  for (var i = 0; i < pay.rows.length; i++) {
    if (String(pay.rows[i][pc.id - 1]).trim() === '' && String(pay.rows[i][pc.regId - 1]).trim() === '') return i + 2;
  }
  throw new Error('Payments tab is full. Extend its rows first.');
}

function nextPaymentId_(pay, pc) {
  var max = 0;
  pay.rows.forEach(function (r) {
    var m = /^PAY-(\d+)$/.exec(String(r[pc.id - 1]).trim());
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return 'PAY-' + ('0000' + (max + 1)).slice(-4);
}

var SCREENSHOT_PROMPT = 'This is a screenshot a parent uploaded as proof of a UPI/bank payment in India. ' +
  'Read it and reply with JSON ONLY (no prose, no code fence) using exactly these keys: ' +
  'amount (number in rupees, no symbol), utr (the UTR / UPI transaction id / reference number, string), ' +
  'datetime (ISO 8601 with +05:30 offset if the time is shown, else date only), payer_name, payee_name, ' +
  'app_name (e.g. Google Pay, PhonePe, Paytm, bank app), confidence (0 to 1: how sure you are that the amount and ' +
  'UTR are read correctly). Use null for anything you cannot read. Never guess a digit.';

/** Picks the provider from the Lists setting "Screenshot provider" (claude or gemini; blank = claude). */
function readScreenshot_(file) {
  var blob = file.getBlob();
  var type = blob.getContentType();
  if (IMAGE_TYPES.indexOf(type) < 0) return { fields: null, reason: 'unsupported file type' };
  if (blob.getBytes().length > MAX_IMAGE_BYTES) return { fields: null, reason: 'image too large' };
  var provider = norm_(getSetting_('Screenshot provider', true)) || 'claude';
  if (provider === 'gemini') return readWithGemini_(blob, type);
  if (provider === 'claude') return readWithClaude_(blob, type);
  throw new Error('"Screenshot provider" must be claude or gemini.');
}

/** Claude API (vision). Returns {fields: object|null, reason}. */
function readWithClaude_(blob, type) {
  var model = String(getSetting_('Claude model')).trim();
  var res = UrlFetchApp.fetch(ANTHROPIC_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-api-key': prop_('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01' },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      model: model,
      max_tokens: 400,
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: type, data: Utilities.base64Encode(blob.getBytes()) } },
        { type: 'text', text: SCREENSHOT_PROMPT }
      ] }]
    })
  });
  var code = res.getResponseCode();
  if (code === 429) throw new RateLimitError_('Claude API rate limit (HTTP 429).');
  var body = safeJson_(res.getContentText());
  if (code !== 200 || !body || !body.content || !body.content[0]) {
    log_('Claude API call failed: HTTP ' + code);
    return { fields: null, reason: 'API error ' + code };
  }
  return { fields: parseJsonLoose_(body.content[0].text), reason: '' };
}

/** Gemini API (generateContent with an inline image). Returns {fields: object|null, reason}. */
function readWithGemini_(blob, type) {
  var model = String(getSetting_('Gemini model')).trim();
  var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-goog-api-key': prop_('GEMINI_API_KEY') },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{ parts: [
        { inline_data: { mime_type: type, data: Utilities.base64Encode(blob.getBytes()) } },
        { text: SCREENSHOT_PROMPT }
      ] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0 }
    })
  });
  var code = res.getResponseCode();
  if (code === 429) throw new RateLimitError_('Gemini API rate limit (HTTP 429).');
  var body = safeJson_(res.getContentText());
  var text = geminiText_(body);
  if (code !== 200 || !text) {
    var why = body && body.error && body.error.message ? String(body.error.message).substr(0, 160) : (code === 200 ? 'no text in reply (blocked or empty)' : '');
    log_('Gemini API call failed: HTTP ' + code + (why ? ' - ' + why : ''));
    return { fields: null, reason: 'API error ' + code };
  }
  return { fields: parseJsonLoose_(text), reason: '' };
}

/** Pulls the reply text out of a Gemini response; '' if there is none (e.g. blocked). Pure. */
function geminiText_(body) {
  try {
    var parts = body.candidates[0].content.parts;
    return parts.map(function (p) { return p.text || ''; }).join('').trim();
  } catch (e) { return ''; }
}

/** Accepts plain JSON or JSON wrapped in a code fence / stray text. Returns null if not parseable. */
function parseJsonLoose_(text) {
  var t = String(text || '').trim();
  var direct = safeJson_(t);
  if (direct && typeof direct === 'object') return direct;
  var s = t.indexOf('{'), e = t.lastIndexOf('}');
  if (s >= 0 && e > s) {
    var inner = safeJson_(t.substring(s, e + 1));
    if (inner && typeof inner === 'object') return inner;
  }
  return null;
}

/** Quick check of the Gemini key and model: sends a tiny text prompt, logs the HTTP code and Google's message. No student data. */
function testGemini() {
  var model = String(getSetting_('Gemini model')).trim();
  var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-goog-api-key': prop_('GEMINI_API_KEY') },
    payload: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with the single word OK.' }] }] })
  });
  var body = safeJson_(res.getContentText()) || {};
  log_('Model "' + model + '": HTTP ' + res.getResponseCode() + ' - ' +
    (body.error ? String(body.error.message).substr(0, 200) : geminiText_(body)));
}

/**
 * Re-reads the screenshot of the NEWEST registration, e.g. after fixing the model name.
 * First clear that registration's earlier screenshot row on the Payments tab (a file already
 * mentioned in a Payments note is never read twice).
 */
function retryLastScreenshot() {
  var reg = readTable_('Registrations');
  var kc = reg.col('Response key'), ic = reg.col('Reg ID');
  var regId = '', key = '';
  reg.rows.forEach(function (r) {
    if (String(r[kc - 1]).indexOf('|') > 0 && String(r[ic - 1]).trim()) { regId = String(r[ic - 1]).trim(); key = String(r[kc - 1]).trim(); }
  });
  if (!regId) {
    var withKey = reg.rows.filter(function (r) { return String(r[kc - 1]).indexOf('|') > 0; }).length;
    var withId = reg.rows.filter(function (r) { return String(r[ic - 1]).trim(); }).length;
    log_('No registration with a Response key found. Registrations tab "' + reg.sheet.getName() + '" in file "' + reg.sheet.getParent().getName() +
      '": ' + reg.rows.length + ' rows read, ' + withId + ' with a Reg ID, ' + withKey + ' with a Response key (Reg ID column ' + ic + ', key column ' + kc + ').');
    return;
  }

  var resp = readTable_(prop_('RESPONSE_TAB', true) || 'Form Responses 1');
  var rc = { ts: resp.col('Timestamp'), student: resp.col('Student full name'), sMobile: resp.col('Student WhatsApp number'),
             upload: findCol_(resp.headers, ['Upload Payment Screenshot'], true) };
  var cell = '';
  resp.rows.forEach(function (r) { if (responseKey_(r, rc) === key) cell = String(r[rc.upload - 1]); });
  if (!cell.trim()) { log_('No screenshot link found for ' + regId + '.'); return; }
  processScreenshots_(regId, cell, { regId: regId, files: [] });
  PropertiesService.getScriptProperties().deleteProperty('INTAKE_CURRENT');
}
