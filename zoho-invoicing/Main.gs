/**
 * Main.gs: the 5-minute entry point and trigger setup.
 *
 * Order each run: intake (new form responses + screenshots) -> invoicing.
 * A script lock stops two runs overlapping. A rate-limit stop ends the run cleanly and logs it.
 */

function runAll() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { log_('Another run is still going. Skipping this one.'); return; }
  try {
    try { runIntake_(); } catch (e) { if (e instanceof RateLimitError_) { log_('STOPPED (limit): ' + e.message); return; } log_('Intake error: ' + String(e.message).substr(0, 120)); }
    try { runInvoicing_(); } catch (e) { if (e instanceof RateLimitError_) { log_('STOPPED (limit): ' + e.message); return; } log_('Invoicing error: ' + String(e.message).substr(0, 120)); }
  } finally {
    lock.releaseLock();
  }
}

/** Creates the 5-minute time trigger (and removes any earlier copy so it never doubles up). */
function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'runAll') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('runAll').timeBased().everyMinutes(5).create();
  log_('Trigger installed: runAll every 5 minutes.');
}

function removeTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'runAll') ScriptApp.deleteTrigger(t);
  });
  log_('Trigger removed.');
}

/** One-call health check: shows the Zoho org name and plan, and today's call count. No data is changed. */
function checkConnection() {
  var r = zoho_('GET', '/organizations/' + prop_('ZOHO_ORG_ID'));
  if (!r.ok) throw zohoFail_('Reading the organisation', r);
  log_('Zoho OK. Organisation reachable and active: ' + (r.body.organization.is_org_active === true) + '. Calls today: ' + callsToday_() + ' of ' + DAILY_ZOHO_CALL_CAP + ' allowed by this script.');
}
