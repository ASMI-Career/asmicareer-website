/**
 * ASMI Career - Phase 2, Step 0: READ-ONLY Zoho Books discovery.
 *
 * This is a NEW, standalone Apps Script project. Do not add it to the
 * engineering, medical or inquiry/sales scripts.
 *
 * It only makes GET requests (plus the OAuth token call). It creates,
 * edits and deletes NOTHING in Zoho, and does not touch any Google Sheet.
 *
 * SETUP (secrets live in Script Properties only - never in this code):
 *   Project Settings (gear icon) > Script Properties > add:
 *     ZOHO_CLIENT_ID      from api-console.zoho.in > Self Client
 *     ZOHO_CLIENT_SECRET  same place
 *     ZOHO_GRANT_CODE     the code from Self Client > Generate Code tab
 *                         Scope: ZohoBooks.settings.READ,ZohoBooks.contacts.READ,ZohoBooks.invoices.READ
 *                         Time duration: 10 minutes. Run step 1 below straight away.
 *
 * RUN ORDER:
 *   1. exchangeGrantCode()   -> saves ZOHO_REFRESH_TOKEN, deletes the grant code
 *   2. runDiscovery()        -> prints the report in View > Logs (Execution log)
 *
 * The report contains business/setup details only: no student data,
 * no tokens, no secrets. Contacts and invoices are reported as counts only.
 */

var ACCOUNTS_BASE = 'https://accounts.zoho.in';   // India data centre
var BOOKS_BASE    = 'https://www.zohoapis.in/books/v3';

var apiCalls_ = 0;

/** Step 1: swap the one-time grant code for a long-lived refresh token. */
function exchangeGrantCode() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ZOHO_CLIENT_ID');
  var secret = props.getProperty('ZOHO_CLIENT_SECRET');
  var code = props.getProperty('ZOHO_GRANT_CODE');
  if (!id || !secret || !code) {
    throw new Error('Missing ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET or ZOHO_GRANT_CODE in Script Properties.');
  }
  var res = UrlFetchApp.fetch(ACCOUNTS_BASE + '/oauth/v2/token', {
    method: 'post',
    payload: {
      grant_type: 'authorization_code',
      client_id: id,
      client_secret: secret,
      code: code
    },
    muteHttpExceptions: true
  });
  var body = safeJson_(res.getContentText());
  if (!body || !body.refresh_token) {
    // Print only Zoho's error word (e.g. invalid_code), never the request values.
    throw new Error('Token exchange failed. HTTP ' + res.getResponseCode() +
      ', Zoho says: ' + (body && body.error ? body.error : 'no error field') +
      '. Grant codes expire in minutes and work once - generate a new one.');
  }
  props.setProperty('ZOHO_REFRESH_TOKEN', body.refresh_token);
  props.deleteProperty('ZOHO_GRANT_CODE');
  Logger.log('Refresh token saved to Script Properties. Grant code removed. Now run runDiscovery().');
}

/** Step 2: the read-only report. */
function runDiscovery() {
  var token = getAccessToken_();
  var out = [];
  out.push('=== ZOHO BOOKS DISCOVERY (read-only) ===');

  // 1. Organisations
  var orgs = get_(token, '/organizations', null, out, 'Organisations');
  if (!orgs.ok) { finish_(out); return; }
  var list = orgs.body.organizations || [];
  out.push('Organisations visible to this login: ' + list.length);
  list.forEach(function (o, i) {
    out.push('  [' + i + '] ' + pick_(o, [
      'organization_id', 'name', 'is_default_org', 'country_code', 'currency_code',
      'plan_type', 'plan_name', 'account_created_date', 'time_zone',
      'is_org_active', 'language_code'
    ]));
  });

  var props = PropertiesService.getScriptProperties();
  var orgId = props.getProperty('ZOHO_ORG_ID');
  if (!orgId) {
    var def = list.filter(function (o) { return o.is_default_org; })[0] || list[0];
    if (!def) { out.push('No organisation found.'); finish_(out); return; }
    orgId = String(def.organization_id);
    out.push('ZOHO_ORG_ID not set; using the default organisation id ' + orgId +
      '. Save it in Script Properties as ZOHO_ORG_ID once confirmed.');
  }

  // 2. Organisation detail: GST related fields (print only keys that look relevant,
  //    so we report real field names instead of guessing them)
  var org = get_(token, '/organizations/' + orgId, null, out, 'Organisation detail');
  if (org.ok && org.body.organization) {
    var o2 = org.body.organization;
    out.push('GST / tax related fields on the organisation (real field names as Zoho returns them):');
    Object.keys(o2).forEach(function (k) {
      if (/gst|tax|place|state|country|plan|edition|vat|currency|fiscal|portal/i.test(k)) {
        out.push('  ' + k + ' = ' + show_(o2[k]));
      }
    });
    out.push('All field names present (names only): ' + Object.keys(o2).join(', '));
  }

  // 3. Tax rates
  var taxes = get_(token, '/settings/taxes', { organization_id: orgId }, out, 'Tax rates');
  if (taxes.ok) {
    var tl = taxes.body.taxes || [];
    out.push('Tax rates defined: ' + tl.length);
    tl.forEach(function (t) {
      out.push('  ' + pick_(t, ['tax_id', 'tax_name', 'tax_percentage', 'tax_type', 'tax_specific_type', 'is_default_tax']));
    });
  }
  var tg = get_(token, '/settings/taxgroups', { organization_id: orgId }, out, 'Tax groups');
  if (tg.ok) {
    out.push('Tax groups: ' + ((tg.body.tax_groups || []).length));
  }

  // 4. Existing items (service/package catalogue; no student data)
  var items = get_(token, '/items', { organization_id: orgId, per_page: 200 }, out, 'Items');
  if (items.ok) {
    var il = items.body.items || [];
    out.push('Items: ' + il.length + (items.body.page_context && items.body.page_context.has_more_page ? ' (more pages exist)' : ''));
    il.forEach(function (it) {
      out.push('  ' + pick_(it, ['item_id', 'name', 'rate', 'status', 'product_type', 'tax_name', 'tax_percentage', 'hsn_or_sac']));
    });
  }

  // 5. Invoice settings / number series / templates
  var invSet = get_(token, '/settings/invoices', { organization_id: orgId }, out, 'Invoice settings');
  if (invSet.ok) {
    out.push('Invoice settings (names + values, no personal data):');
    var s = invSet.body.invoice_settings || invSet.body;
    Object.keys(s).forEach(function (k) {
      if (typeof s[k] !== 'object') out.push('  ' + k + ' = ' + show_(s[k]));
    });
  }
  var numGen = get_(token, '/settings/autonumbergenerations', { organization_id: orgId }, out, 'Auto number series');
  if (numGen.ok) {
    var groups = numGen.body.auto_number_generations || numGen.body.autonumbergenerations || [];
    out.push('Number series entries: ' + groups.length);
    groups.forEach(function (g) {
      out.push('  ' + pick_(g, ['prefix_string', 'next_number', 'start_number', 'suffix_string', 'prefix_string_for_gst', 'group_name', 'is_default', 'transaction_type']));
    });
  }
  var tpl = get_(token, '/invoices/templates', { organization_id: orgId }, out, 'Invoice templates');
  if (tpl.ok) {
    var tll = tpl.body.templates || [];
    out.push('Invoice templates: ' + tll.length);
    tll.forEach(function (t) {
      out.push('  ' + pick_(t, ['template_id', 'template_name', 'template_type', 'is_default']));
    });
  }

  // 6. Counts only (never print names, emails or numbers of customers)
  var contacts = get_(token, '/contacts', { organization_id: orgId, per_page: 1 }, out, 'Contacts (count only)');
  if (contacts.ok) out.push('Contacts: page_context = ' + show_(contacts.body.page_context));
  var invoices = get_(token, '/invoices', { organization_id: orgId, per_page: 1 }, out, 'Invoices (count only)');
  if (invoices.ok) {
    out.push('Invoices: page_context = ' + show_(invoices.body.page_context));
    var first = (invoices.body.invoices || [])[0];
    if (first) out.push('Most recent invoice number: ' + first.invoice_number);
  }

  finish_(out);
}

/* ---------------- helpers ---------------- */

function finish_(out) {
  out.push('API calls used by this report (including token refresh): ' + apiCalls_);
  out.push('=== END. Nothing was created or changed in Zoho. ===');
  Logger.log(out.join('\n'));
}

function getAccessToken_() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('ZOHO_CLIENT_ID');
  var secret = p.getProperty('ZOHO_CLIENT_SECRET');
  var refresh = p.getProperty('ZOHO_REFRESH_TOKEN');
  if (!id || !secret || !refresh) {
    throw new Error('Missing ZOHO_CLIENT_ID / ZOHO_CLIENT_SECRET / ZOHO_REFRESH_TOKEN. Run exchangeGrantCode() first.');
  }
  apiCalls_++;
  var res = UrlFetchApp.fetch(ACCOUNTS_BASE + '/oauth/v2/token', {
    method: 'post',
    payload: { grant_type: 'refresh_token', client_id: id, client_secret: secret, refresh_token: refresh },
    muteHttpExceptions: true
  });
  var body = safeJson_(res.getContentText());
  if (!body || !body.access_token) {
    throw new Error('Could not refresh the Zoho access token. HTTP ' + res.getResponseCode() +
      ', Zoho says: ' + (body && body.error ? body.error : 'no error field'));
  }
  return body.access_token;
}

/** One GET. Records Zoho's exact error code and message if it fails. Never logs the token. */
function get_(token, path, params, out, label) {
  Utilities.sleep(700); // stay far below 100 calls/minute
  apiCalls_++;
  var url = BOOKS_BASE + path;
  if (params) {
    url += '?' + Object.keys(params).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
  }
  var res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: 'Zoho-oauthtoken ' + token },
    muteHttpExceptions: true
  });
  var code = res.getResponseCode();
  var body = safeJson_(res.getContentText());
  if (code === 429) { out.push('[' + label + '] RATE LIMIT HIT (HTTP 429). Stopping.'); finish_(out); throw new Error('Rate limit'); }
  if (code !== 200 || !body || body.code !== 0) {
    out.push('[' + label + '] FAILED. HTTP ' + code + ', Zoho code ' + (body ? body.code : 'n/a') +
      ', message: ' + (body ? body.message : 'non-JSON response'));
    return { ok: false, body: body };
  }
  out.push('[' + label + '] OK');
  return { ok: true, body: body };
}

function safeJson_(text) {
  try { return JSON.parse(text); } catch (e) { return null; }
}

function pick_(obj, keys) {
  var parts = [];
  keys.forEach(function (k) {
    if (obj[k] !== undefined && obj[k] !== '') parts.push(k + '=' + show_(obj[k]));
  });
  return parts.join(' | ');
}

function show_(v) {
  return (v !== null && typeof v === 'object') ? JSON.stringify(v) : String(v);
}
