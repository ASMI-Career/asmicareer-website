/**
 * Zoho.gs: Zoho Books connection (India data centre) and every Zoho call the
 * invoicing flow needs. Field names below were checked against the Zoho Books
 * API v3 documentation (invoices, contacts, customer payments), not guessed.
 *
 * Scopes needed on the Self Client grant code:
 * ZohoBooks.contacts.CREATE,ZohoBooks.contacts.READ,ZohoBooks.contacts.UPDATE,
 * ZohoBooks.invoices.CREATE,ZohoBooks.invoices.READ,ZohoBooks.invoices.UPDATE,
 * ZohoBooks.customerpayments.CREATE,ZohoBooks.customerpayments.READ,ZohoBooks.settings.READ
 */

var ACCOUNTS_BASE = 'https://accounts.zoho.in';
var BOOKS_BASE = 'https://www.zohoapis.in/books/v3';

function RateLimitError_(msg) { this.name = 'RateLimitError'; this.message = msg; }
RateLimitError_.prototype = Object.create(Error.prototype);

/** One-time: swap the Self Client grant code for a refresh token. Secrets stay in Script Properties. */
function exchangeGrantCode() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ZOHO_CLIENT_ID');
  var secret = props.getProperty('ZOHO_CLIENT_SECRET');
  var code = props.getProperty('ZOHO_GRANT_CODE');
  if (!id || !secret || !code) throw new Error('Set ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET and ZOHO_GRANT_CODE first.');
  var res = UrlFetchApp.fetch(ACCOUNTS_BASE + '/oauth/v2/token', {
    method: 'post',
    payload: { grant_type: 'authorization_code', client_id: id, client_secret: secret, code: code },
    muteHttpExceptions: true
  });
  var body = safeJson_(res.getContentText());
  if (!body || !body.refresh_token) {
    throw new Error('Token exchange failed. HTTP ' + res.getResponseCode() + ', Zoho says: ' +
      (body && body.error ? body.error : 'no error field') + '. Generate a fresh grant code.');
  }
  props.setProperty('ZOHO_REFRESH_TOKEN', body.refresh_token);
  props.deleteProperty('ZOHO_GRANT_CODE');
  CacheService.getScriptCache().remove('zoho_access');
  log_('Refresh token saved. Grant code removed.');
}

function safeJson_(t) { try { return JSON.parse(t); } catch (e) { return null; } }

/** Access token cached for ~50 minutes so idle 5-minute runs make no token calls. */
function accessToken_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('zoho_access');
  if (hit) return hit;
  var res = UrlFetchApp.fetch(ACCOUNTS_BASE + '/oauth/v2/token', {
    method: 'post',
    payload: {
      grant_type: 'refresh_token',
      client_id: prop_('ZOHO_CLIENT_ID'),
      client_secret: prop_('ZOHO_CLIENT_SECRET'),
      refresh_token: prop_('ZOHO_REFRESH_TOKEN')
    },
    muteHttpExceptions: true
  });
  var body = safeJson_(res.getContentText());
  if (!body || !body.access_token) {
    throw new Error('Could not refresh the Zoho access token (HTTP ' + res.getResponseCode() + ', ' +
      (body && body.error ? body.error : 'no error field') + ').');
  }
  cache.put('zoho_access', body.access_token, 3000);
  return body.access_token;
}

/** Counts Zoho Books calls per day; throws before the cap so the Free plan limit is never hit. */
function countCall_() {
  var key = 'ZB_CALLS_' + fmtDate_(new Date(), 'yyyyMMdd');
  var p = PropertiesService.getScriptProperties();
  var n = parseInt(p.getProperty(key) || '0', 10) + 1;
  if (n > DAILY_ZOHO_CALL_CAP) throw new RateLimitError_('Daily Zoho call cap reached (' + DAILY_ZOHO_CALL_CAP + ').');
  p.setProperty(key, String(n));
  return n;
}

function callsToday_() {
  return parseInt(PropertiesService.getScriptProperties().getProperty('ZB_CALLS_' + fmtDate_(new Date(), 'yyyyMMdd')) || '0', 10);
}

/**
 * One Zoho Books request. Returns {ok, status, code, message, body}.
 * Never logs or returns the token. 429 stops the whole run via RateLimitError_.
 */
function zoho_(method, path, query, payload) {
  countCall_();
  Utilities.sleep(600);   // gentle pacing: well under 100 calls/minute
  var q = { organization_id: prop_('ZOHO_ORG_ID') };
  Object.keys(query || {}).forEach(function (k) { q[k] = query[k]; });
  var url = BOOKS_BASE + path + '?' + Object.keys(q).map(function (k) {
    return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]);
  }).join('&');
  var opts = {
    method: method,
    headers: { Authorization: 'Zoho-oauthtoken ' + accessToken_() },
    muteHttpExceptions: true
  };
  if (payload) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(payload); }
  var res = UrlFetchApp.fetch(url, opts);
  var status = res.getResponseCode();
  var body = safeJson_(res.getContentText());
  if (status === 429) throw new RateLimitError_('Zoho rate limit hit (HTTP 429).');
  var ok = status >= 200 && status < 300 && body && body.code === 0;
  return { ok: ok, status: status, code: body ? body.code : null, message: body ? body.message : 'non-JSON response', body: body };
}

function zohoFail_(what, r) {
  // Only Zoho's code and message go to Notes (the sheet). Logs get the code alone.
  log_(what + ' failed: HTTP ' + r.status + ', Zoho code ' + r.code);
  return new Error(what + ' failed: ' + r.message + ' (Zoho code ' + r.code + ')');
}

/* ---------- tax ---------- */

/** Finds the GST group tax whose percentage equals the Lists "GST rate" (e.g. GST18). Cached 6 hours. */
function gstTaxId_(ratePercent) {
  var cache = CacheService.getScriptCache();
  var key = 'zoho_gst_tax_' + ratePercent;
  var hit = cache.get(key);
  if (hit) return hit;
  var r = zoho_('GET', '/settings/taxes');
  if (!r.ok) throw zohoFail_('Reading tax rates', r);
  var taxes = r.body.taxes || [];
  var found = taxes.filter(function (t) {
    return t.tax_type === 'tax_group' && Number(t.tax_percentage) === Number(ratePercent) && /^GST/i.test(t.tax_name);
  })[0];
  if (!found) throw new Error('No GST group tax with rate ' + ratePercent + '% exists in Zoho.');
  cache.put(key, String(found.tax_id), 21600);
  return String(found.tax_id);
}

/* ---------- contacts ---------- */

function contactMapKey_(regId) { return 'ZB_CONTACT_' + regId; }

/** Finds the Zoho contact for a Reg ID, or returns '' . The Reg ID lives in the contact's notes. */
function findContactId_(regId) {
  var p = PropertiesService.getScriptProperties();
  var known = p.getProperty(contactMapKey_(regId));
  if (known) return known;
  var r = zoho_('GET', '/contacts', { search_text: regId, per_page: 10 });
  if (!r.ok) throw zohoFail_('Searching contacts', r);
  var list = r.body.contacts || [];
  for (var i = 0; i < list.length; i++) {
    var d = zoho_('GET', '/contacts/' + list[i].contact_id);
    if (!d.ok) throw zohoFail_('Reading a contact', d);
    var notes = String((d.body.contact || {}).notes || '');
    if (notes.indexOf('Reg ID: ' + regId) >= 0) {
      p.setProperty(contactMapKey_(regId), String(list[i].contact_id));
      return String(list[i].contact_id);
    }
  }
  return '';
}

/**
 * spec = {name, email, gstTreatment, gstNo, placeOfContact, regId}
 * Creates the contact. Billing name is the student unless a company + GSTIN was supplied.
 */
function createContact_(spec) {
  var person = { email: spec.email, is_primary_contact: true };
  var parts = String(spec.name).trim().split(/\s+/);
  person.first_name = parts.slice(0, -1).join(' ') || parts[0];
  person.last_name = parts.length > 1 ? parts[parts.length - 1] : '';
  var body = {
    contact_name: spec.name,
    contact_type: 'customer',
    customer_sub_type: spec.gstNo ? 'business' : 'individual',
    notes: 'Reg ID: ' + spec.regId,
    gst_treatment: spec.gstTreatment,
    place_of_contact: spec.placeOfContact,
    contact_persons: [person]
  };
  if (spec.gstNo) body.gst_no = spec.gstNo;
  if (spec.gstNo) body.company_name = spec.name;
  var r = zoho_('POST', '/contacts', null, body);
  if (!r.ok) throw zohoFail_('Creating the contact', r);
  var id = String(r.body.contact.contact_id);
  PropertiesService.getScriptProperties().setProperty(contactMapKey_(spec.regId), id);
  return id;
}

/* ---------- invoices ---------- */

/** Finds this Reg ID's invoice by listing the contact's invoices and matching reference_number exactly. */
function findInvoice_(customerId, regId) {
  var r = zoho_('GET', '/invoices', { customer_id: customerId, per_page: 50 });
  if (!r.ok) throw zohoFail_('Searching invoices', r);
  var list = (r.body.invoices || []).filter(function (i) { return String(i.reference_number) === regId; });
  if (list.length > 1) throw new Error('More than one Zoho invoice carries this Reg ID. Fix in Zoho, then Retry.');
  return list[0] || null;
}

/** line = {itemId, name, rate, taxId or ''} ; returns the created invoice object. */
function createInvoice_(spec) {
  var line = { item_id: spec.itemId, name: spec.lineName, rate: spec.rate, quantity: 1 };
  if (spec.taxId) line.tax_id = spec.taxId;
  var body = {
    customer_id: spec.customerId,
    reference_number: spec.regId,
    date: spec.date,
    due_date: spec.date,
    is_inclusive_tax: false,               // sheet amounts are BEFORE GST; the org default is inclusive
    gst_treatment: spec.gstTreatment,
    place_of_supply: spec.placeOfSupply,
    line_items: [line]
  };
  if (spec.gstNo) body.gst_no = spec.gstNo;
  var r = zoho_('POST', '/invoices', null, body);
  if (!r.ok) throw zohoFail_('Creating the invoice', r);
  return r.body.invoice;
}

function markInvoiceSent_(invoiceId) {
  var r = zoho_('POST', '/invoices/' + invoiceId + '/status/sent');
  if (!r.ok) throw zohoFail_('Marking the invoice sent', r);
}

function emailInvoice_(invoiceId, toEmail) {
  var r = zoho_('POST', '/invoices/' + invoiceId + '/email', null, { to_mail_ids: [toEmail] });
  if (!r.ok) throw zohoFail_('Emailing the invoice', r);
}

/** Payment mode names from the Lists tab -> Zoho's allowed values. Unknown modes become "others". */
function zohoPaymentMode_(mode) {
  var m = norm_(mode);
  if (m === 'cash') return 'cash';
  if (m === 'cheque' || m === 'check') return 'check';
  if (m === 'bank transfer') return 'banktransfer';
  return 'others';   // UPI, Razorpay and anything else
}

function recordPayment_(customerId, invoiceId, amount, dateStr, mode, reference, description) {
  var body = {
    customer_id: customerId,
    payment_mode: zohoPaymentMode_(mode),
    amount: amount,
    date: dateStr,
    invoices: [{ invoice_id: invoiceId, amount_applied: amount }]
  };
  if (reference) body.reference_number = String(reference).substr(0, 100);
  if (description) body.description = description;
  var r = zoho_('POST', '/customerpayments', null, body);
  if (!r.ok) throw zohoFail_('Recording the payment', r);
  return r.body.payment;
}
