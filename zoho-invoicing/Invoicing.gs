/**
 * Invoicing.gs: Step 2. For every registration with at least one Verified payment:
 *   find/create Zoho contact -> find/create invoice -> mark sent -> record payment(s) -> email -> write back.
 * Safe to re-run: nothing is created twice (see idempotency notes inline).
 *
 * Payments tab marker: "Receipt / invoice no." is filled with the Zoho invoice number once that payment
 * has been recorded in Zoho. A Verified payment with that cell empty is "not yet recorded".
 * A second instalment for the same Reg ID is recorded against the SAME invoice; no new invoice is issued.
 */

function runInvoicing_() {
  var reg = readTable_('Registrations');
  var pay = readTable_('Payments');

  var c = {
    regId: reg.col('Reg ID'), branch: reg.col('Branch'), pkg: reg.col('Package'),
    amount: reg.col('Package amount'), total: reg.col('Total'),
    student: reg.col('Student name'),
    fEmail: reg.col('Father email'), mEmail: reg.col('Mother email'), sEmail: reg.col('Student email'),
    invNo: reg.col('Invoice no.'), sentOn: reg.col('Invoice sent on'), notes: reg.col('Notes'),
    company: findCol_(reg.headers, ['Bill to company name'], true),
    gstin: findCol_(reg.headers, ['GSTIN'], true),
    retry: findCol_(reg.headers, ['Retry'], true)
  };
  var p = {
    id: pay.col('Payment ID'), regId: pay.col('Reg ID'), date: pay.col('Date'), amount: pay.col('Amount'),
    mode: pay.col('Mode'), ref: pay.col('Reference'), status: pay.col('Status'),
    receipt: pay.col('Receipt'), notes: pay.col('Notes')
  };

  // Verified payments grouped by Reg ID
  var verified = {};
  pay.rows.forEach(function (r, i) {
    if (norm_(r[p.status - 1]) !== 'verified') return;
    var id = String(r[p.regId - 1]).trim();
    if (!id) return;
    (verified[id] = verified[id] || []).push({
      row: i + 2, payId: String(r[p.id - 1]), date: r[p.date - 1], amount: r[p.amount - 1],
      mode: r[p.mode - 1], ref: r[p.ref - 1], recorded: String(r[p.receipt - 1]).trim() !== ''
    });
  });

  var work = [];
  reg.rows.forEach(function (r, i) {
    var regId = String(r[c.regId - 1]).trim();
    if (!regId || !verified[regId]) return;
    var invNo = String(r[c.invNo - 1]).trim();
    var unrecorded = verified[regId].filter(function (x) { return !x.recorded; });
    var notes = String(r[c.notes - 1]);
    var flagged = notes.indexOf(NOTE_PREFIX) === 0;
    var retry = c.retry ? r[c.retry - 1] === true : false;
    if (flagged && !retry) return;                       // waits for a human to tick Retry
    if (!invNo) work.push({ row: i + 2, vals: r, regId: regId, mode: 'invoice', pays: verified[regId] });
    else if (unrecorded.length) work.push({ row: i + 2, vals: r, regId: regId, mode: 'payments', pays: unrecorded });
  });

  if (!work.length) { log_('Invoicing: nothing to do.'); return; }

  var rate = parseRatePercent_(getSetting_('GST rate'));
  var branches = getBranches_();
  var done = 0, failed = 0;

  for (var w = 0; w < work.length && done + failed < MAX_INVOICES_PER_RUN; w++) {
    var job = work[w];
    try {
      if (job.mode === 'invoice') processNewInvoice_(reg, pay, c, p, job, rate, branches);
      else processExtraPayments_(reg, pay, c, p, job);
      done++;
      log_('Invoicing OK: ' + job.regId + ' (' + job.mode + ')');
    } catch (e) {
      if (e instanceof RateLimitError_) throw e;
      failed++;
      flagError_(reg, c, job.row, e.message);
      log_('Invoicing FAILED: ' + job.regId);   // reason is in Notes, not in the log
    }
  }
  log_('Invoicing: ' + done + ' done, ' + failed + ' flagged, ' + (work.length - done - failed) + ' left for next run. Zoho calls today: ' + callsToday_());
}

function processNewInvoice_(reg, pay, c, p, job, ratePct, branches) {
  var v = job.vals;
  var regId = job.regId;
  var branch = branches[norm_(v[c.branch - 1])];
  if (!branch) throw new Error('Branch is blank or not on the Lists tab.');
  var pkgName = String(v[c.pkg - 1]).trim();
  if (!pkgName) throw new Error('Package is blank.');
  var amount = toNum_(v[c.amount - 1]);
  if (!(amount > 0)) throw new Error('Package amount is blank or not a number.');
  var student = String(v[c.student - 1]).trim();
  if (!student) throw new Error('Student name is blank.');

  // Billing identity: student by default; company only when BOTH company name and GSTIN are filled
  var company = c.company ? String(v[c.company - 1]).trim() : '';
  var gstin = c.gstin ? String(v[c.gstin - 1]).trim().toUpperCase() : '';
  var billName = student, gstNo = '', gstTreatment = 'consumer';
  if (company || gstin) {
    if (!company || !gstin) throw new Error('Fill both "Bill to company name" and "GSTIN", or leave both blank.');
    if (!validateGstin_(gstin)) throw new Error('GSTIN is not valid (format or check character). Correct it, then tick Retry.');
    billName = company; gstNo = gstin; gstTreatment = 'business_gst';
  }

  var email = billingEmail_(v[c.fEmail - 1], v[c.mEmail - 1], v[c.sEmail - 1]);
  if (!email) throw new Error('No valid email (father, mother or student). Add one, then tick Retry.');

  validatePayments_(job.pays);

  var inclusive = norm_(getSetting_('Prices include GST')) === 'yes';   // package amount already contains GST
  var place = prop_('ZOHO_PLACE_OF_SUPPLY', true) || 'MH';
  var taxId = branch.gst ? gstTaxId_(ratePct) : '';

  // 1. contact (idempotent: looked up by Reg ID before anything is created)
  var contactId = findContactId_(regId) ||
    createContact_({ name: billName, email: email, gstTreatment: gstTreatment, gstNo: gstNo, placeOfContact: place, regId: regId });

  // 2. invoice (idempotent: matched on reference number = Reg ID before anything is created)
  var inv = findInvoice_(contactId, regId) ||
    createInvoice_({
      customerId: contactId, regId: regId, date: fmtDate_(new Date()),
      itemId: prop_('ZOHO_ITEM_ID'), lineName: pkgName, rate: amount, taxId: taxId,
      gstTreatment: gstTreatment, gstNo: gstNo, placeOfSupply: place, inclusive: inclusive
    });
  if (inv.status === 'void') throw new Error('The Zoho invoice for this Reg ID is void. Resolve it in Zoho, then Retry.');

  // 3. the invoice total must match the sheet total, or a human looks before money is recorded
  var sheetTotal = toNum_(v[c.total - 1]);
  if (!isNaN(sheetTotal) && Math.abs(Number(inv.total) - sheetTotal) > 1) {
    throw new Error('Zoho invoice total (' + inv.total + ') differs from the sheet total (' + sheetTotal + '). Invoice left unsent; check GST settings, then Retry.');
  }

  // 4. open the invoice so payments can be applied
  if (inv.status === 'draft') markInvoiceSent_(inv.invoice_id);

  // 5. record each verified payment not yet recorded
  recordPending_(pay, p, job.pays, contactId, inv);

  // 6. email from Zoho
  emailInvoice_(inv.invoice_id, email);

  // 7. write back only now that everything succeeded
  setCell_(reg.sheet, job.row, c.invNo, inv.invoice_number);
  // written as India-time text so it is right whatever time zone the Apps Script project is set to
  setCell_(reg.sheet, job.row, c.sentOn, fmtDate_(new Date(), 'dd-MMM-yyyy HH:mm'));
  clearError_(reg, c, job.row);
}

function processExtraPayments_(reg, pay, c, p, job) {
  validatePayments_(job.pays);
  var contactId = findContactId_(job.regId);
  if (!contactId) throw new Error('Zoho contact for this Reg ID was not found.');
  var inv = findInvoice_(contactId, job.regId);
  if (!inv) throw new Error('Zoho invoice for this Reg ID was not found.');
  if (inv.status === 'void') throw new Error('The Zoho invoice is void. Resolve it in Zoho, then Retry.');
  if (inv.status === 'draft') markInvoiceSent_(inv.invoice_id);
  recordPending_(pay, p, job.pays, contactId, inv);
  clearError_(reg, c, job.row);
}

function validatePayments_(pays) {
  pays.forEach(function (x) {
    if (!(toNum_(x.amount) > 0)) throw new Error('Verified payment ' + x.payId + ' has no valid amount.');
  });
}

/** Records payments in Zoho, then stamps the invoice number on that Payments row (the "recorded" marker). */
function recordPending_(pay, p, pays, contactId, inv) {
  pays.forEach(function (x) {
    if (x.recorded) return;
    var d = toDate_(x.date) || new Date();
    recordPayment_(contactId, inv.invoice_id, toNum_(x.amount), fmtDate_(d), x.mode, x.ref, 'Payment ' + x.payId);
    setCell_(pay.sheet, x.row, p.receipt, inv.invoice_number);
    x.recorded = true;
  });
}

/* ---------- failure handling ---------- */

function flagError_(reg, c, row, message) {
  var cell = reg.sheet.getRange(row, c.notes);
  var existing = String(cell.getValue());
  if (existing.indexOf(NOTE_PREFIX) === 0) existing = existing.replace(/^\[Invoice error\][^\n]*\n?/, '');
  cell.setValue(NOTE_PREFIX + String(message).replace(/\n/g, ' ') + (existing ? '\n' + existing : ''));
  reg.sheet.getRange(row, 1, 1, reg.sheet.getLastColumn()).setBackground('#f4cccc');
  if (c.retry) reg.sheet.getRange(row, c.retry).setValue(false);   // tick box for the human to re-arm
}

function clearError_(reg, c, row) {
  var cell = reg.sheet.getRange(row, c.notes);
  var existing = String(cell.getValue());
  if (existing.indexOf(NOTE_PREFIX) === 0) {
    cell.setValue(existing.replace(/^\[Invoice error\][^\n]*\n?/, ''));
    reg.sheet.getRange(row, 1, 1, reg.sheet.getLastColumn()).setBackground(null);
  }
  if (c.retry) reg.sheet.getRange(row, c.retry).setValue(false);
}
