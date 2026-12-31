/* Engineering cutoff rules shared by the static counsellor page (/engineering-counsellor).
 * This is a plain-script copy of the rules in app/student/lib/engCutoff.js (the student Cutoff Explorer). The two must give the same
 * answers: tests/engCounsellorRules.test.mjs runs both over the real data files and fails if they ever differ.
 * Sources: JoSAA 2026 Information Bulletin sections 11-13 (home state rules).
 */
(function (root) {
  'use strict';
  var R = {};
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  var normState = function (s) { return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z]+/g, ' ').trim(); };
  R.normName = norm; R.normState = normState;

  R.ARCH = /architecture/i;
  R.isArchitecture = function (program) { return R.ARCH.test(String(program || '')); };

  // Which institute types sit in which quota (checked against the data files by the tests).
  R.QUOTA_TYPES = {
    JOSAA: { combined: ['IIT', 'IIIT', 'GFTI', 'NIT'], 'all-india': ['IIT', 'IIIT', 'GFTI'], 'home-state': ['NIT', 'GFTI'], 'other-state': ['NIT', 'GFTI'], goa: ['NIT'], jk: ['NIT'], ladakh: ['NIT'] },
    CSAB: { 'all-india': ['NIT', 'IIIT', 'GFTI'], 'home-state': ['NIT', 'GFTI'], 'other-state': ['NIT', 'GFTI'], goa: ['NIT'], jk: ['NIT'], ladakh: ['NIT'], 'dasa-ciwg': ['NIT', 'IIIT', 'GFTI'], 'dasa-non-ciwg': ['NIT', 'IIIT', 'GFTI'] }
  };
  R.typesForQuota = function (cs, quota) { var m = R.QUOTA_TYPES[cs]; return (m && m[quota]) || null; };
  R.quotasForType = function (cs, type) {
    var m = R.QUOTA_TYPES[cs]; if (!m || !type || type === 'ALL') return null;
    return Object.keys(m).filter(function (q) { return q !== 'combined' && m[q].indexOf(type) >= 0; });
  };

  // Four JoSAA names are spelled differently in engineering-colleges.json (same as lib/engCollegeNameMap.json).
  R.buildStateIndex = function (colleges, nameMap) {
    var by = {};
    (colleges || []).forEach(function (c) { by[norm(c.name)] = c.state; });
    Object.keys(nameMap || {}).forEach(function (slug) {
      var col = (colleges || []).filter(function (c) { return c.slug === slug; })[0], alt = nameMap[slug] && nameMap[slug].name;
      if (col && alt) by[norm(alt)] = col.state;
    });
    return by;
  };

  R.pickRank = function (cs, type, reserved, r, program) {
    if (cs === 'COMEDK') return r.comedk == null ? null : r.comedk;   // COMEDK UGET rank
    if (R.isArchitecture(program) && type !== 'IIT') { var p = reserved ? r.p2Cat : r.p2Crl; return p == null ? null : p; }
    var v;
    if (cs === 'CSAB') v = r.mainCrl;
    else if (type === 'IIT') v = reserved ? r.advCat : r.advCrl;
    else v = reserved ? r.mainCat : r.mainCrl;
    return v == null ? null : v;
  };
  R.chanceFor = function (rank, closing) {
    if (rank == null || closing == null || !(rank > 0)) return null;
    if (rank <= closing * 0.88) return { key: 'safe', label: 'Safe' };
    if (rank <= closing) return { key: 'likely', label: 'Likely' };
    if (rank <= closing * 1.12) return { key: 'borderline', label: 'Borderline' };
    return { key: 'out_of_reach', label: 'Out of Reach' };
  };

  // ── Home State rules (bulletin sections 11-13); see app/student/lib/engCutoff.js for the full notes ──
  var MALDA_HOME = ['arunachal pradesh', 'assam', 'nagaland', 'manipur', 'meghalaya', 'mizoram', 'sikkim', 'tripura'];
  var UT_HOME_NIT = {
    'andaman and nicobar islands': 'technology puducherry', lakshadweep: 'technology goa', 'daman and diu': 'technology goa',
    'dadra and nagar haveli': 'technology goa', 'dadra and nagar haveli and daman and diu': 'technology goa', chandigarh: 'technology delhi', ladakh: 'technology srinagar'
  };
  R.SUPERNUMERARY_UTS = {
    'andaman and nicobar islands': 'NIT Durgapur', lakshadweep: 'NIT Calicut', 'daman and diu': 'SVNIT Surat', 'dadra and nagar haveli': 'SVNIT Surat', 'dadra and nagar haveli and daman and diu': 'SVNIT Surat'
  };
  R.isHomeCandidate = function (c, hs, stateOf) {
    var nm = norm(c.name);
    if (nm.indexOf('ghani khan') >= 0) return MALDA_HOME.indexOf(hs) >= 0;
    if (normState(stateOf(c)) === hs) return true;
    var frag = UT_HOME_NIT[hs];
    return !!frag && c.type === 'NIT' && nm.indexOf(frag) >= 0;
  };
  R.applyHomeState = function (records, homeState, stateOf) {
    var hs = normState(homeState); if (!hs) return records;
    var own = { goa: 'goa', jk: 'jammu and kashmir', ladakh: 'ladakh' };
    return records.filter(function (c) {
      var q = c._quota;
      if (q === 'home-state') return R.isHomeCandidate(c, hs, stateOf);
      if (q === 'other-state') return !R.isHomeCandidate(c, hs, stateOf);
      if (own[q]) return hs === own[q];
      return true;
    }).map(function (c) {
      var home = c._quota === 'home-state' || c._quota === 'goa' || c._quota === 'jk' || c._quota === 'ladakh';
      return home ? Object.assign({}, c, { _home: true }) : c;
    });
  };
  // Which quota files to load for one selection. "combined" = All India + Other State (+ the home-state files when the student's home state is known).
  R.partsFor = function (cs, quota, withHome) {
    if (cs === 'JOSAA' && quota === 'combined') return withHome ? ['all-india', 'other-state', 'home-state', 'goa', 'jk', 'ladakh'] : ['all-india', 'other-state'];
    return [quota];
  };
  R.branchFamilyOf = function (program, families) {
    var p = String(program || '').toLowerCase();
    if (R.isArchitecture(p)) return 'architecture';
    var f = (families || []).filter(function (x) { return x.id !== 'others' && (x.keywords || []).some(function (k) { return p.indexOf(k) >= 0; }); })[0];
    return f ? f.id : 'others';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  root.EngRules = R;
})(typeof window !== 'undefined' ? window : globalThis);
