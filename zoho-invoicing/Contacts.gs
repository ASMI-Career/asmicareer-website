/**
 * Contacts.gs: saves Student / Father / Mother to Google Contacts when a registration is created.
 * Name format:  <Year> <Tag> <Stream> <STUDENT name> <Relation>   e.g.  2027 R MED Devang Nar Student / ... Father / ... Mother
 * All three contacts carry the STUDENT's name, so a parent's saved name tells you whose parent it is.
 * Year, Tag and Stream come from the Lists tab settings: "Contact year", "Contact tag", "Contact stream".
 *
 * Needs the Google "People API" advanced service switched on (Apps Script: Services + > People API).
 * Saves into the Google account that owns the script. A person with no mobile number is skipped.
 * Safe to run twice: each saved contact is remembered (Script Property CONTACT_<RegID>_<Relation>).
 */

function contactName_(year, tag, stream, personName, relation) {
  return [String(year).trim(), String(tag).trim(), String(stream).trim(),
          String(personName).replace(/\s+/g, ' ').trim(), relation].filter(function (x) { return x; }).join(' ');
}

function saveContacts_(regId) {
  var year = String(getSetting_('Contact year', true) || '').trim();
  var tag = String(getSetting_('Contact tag', true) || '').trim();
  var stream = String(getSetting_('Contact stream', true) || '').trim();
  if (!year || !stream) { log_('Contacts: set "Contact year" and "Contact stream" on the Lists tab. Skipped ' + regId); return; }

  var reg = readTable_('Registrations');
  var c = { id: reg.col('Reg ID'), s: reg.col('Student name'), sm: reg.col('Student mobile'),
            f: reg.col('Father name'), fm: reg.col('Father mobile'), m: reg.col('Mother name'), mm: reg.col('Mother mobile') };
  var rowData = null;
  reg.rows.forEach(function (r) { if (String(r[c.id - 1]).trim() === regId) rowData = r; });
  if (!rowData) { log_('Contacts: ' + regId + ' not found in Registrations.'); return; }

  var people = [
    ['Student', rowData[c.s - 1], rowData[c.sm - 1]],
    ['Father', rowData[c.f - 1], rowData[c.fm - 1]],
    ['Mother', rowData[c.m - 1], rowData[c.mm - 1]]
  ];
  var p = PropertiesService.getScriptProperties();
  var saved = 0, skipped = 0;
  people.forEach(function (x) {
    var rel = x[0], ownName = String(x[1] || '').trim(), mobile = cleanMobile_(x[2]);
    var name = String(people[0][1] || '').trim();        // the student's name goes on every contact
    var key = 'CONTACT_' + regId + '_' + rel;
    if (p.getProperty(key)) return;                       // already saved
    if (!ownName || !name || mobile.length !== 10) { skipped++; return; }
    var res = People.People.createContact({
      names: [{ givenName: contactName_(year, tag, stream, name, rel) }],
      phoneNumbers: [{ value: '+91' + mobile, type: 'mobile' }]
    });
    p.setProperty(key, res.resourceName);
    saved++;
  });
  log_('Contacts ' + regId + ': ' + saved + ' saved, ' + skipped + ' skipped (no name or valid mobile).');
}
