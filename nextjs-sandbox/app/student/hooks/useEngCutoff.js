import { useState, useEffect, useRef } from 'react';
import { JOSAA, MH, CSAB, COMEDK, cfgFor, defaultCategory, buildMhCurve, fetchCutoffRecords, fetchMhManifest, typesForQuota, quotasForType, buildStateIndex } from '../lib/engCutoff';
import nameMap from '../../../lib/engCollegeNameMap.json';

// State and data for the engineering Cutoff Explorer tab. Lives in the page (like the other hooks), so filters survive tab
// switches. Files are fetched only after the student opens the tab. A no-op for streams without config.engineeringCutoff.
export default function useEngCutoff({ config, studentCategory, active }) {
  const enabled = !!(config && config.engineeringCutoff);
  const [counselling, setCounselling] = useState('JOSAA');
  const [quota, setQuota] = useState('combined');
  const [category, setCategory] = useState('');
  const [gender, setGender] = useState('all');
  const [itype, setItype] = useState('ALL');
  const [round, setRound] = useState(JOSAA.defaultRound);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'close', dir: 'asc' });   // click a column header to sort; the same header again flips the direction
  const [showOpen, setShowOpen] = useState(false);       // opening ranks stay hidden until asked for
  const [compare, setCompare] = useState(false);         // show 2025 closing ranks next to 2026 (JoSAA only)
  const [prev, setPrev] = useState({ loading: false, colleges: [] });
  const [stateFilter, setStateFilter] = useState('ALL');
  const [branch, setBranch] = useState('ALL');
  const [homeState, setHomeState] = useState('');        // from the profile
  const [includeArch, setIncludeArch] = useState(false); // B.Arch outside the IITs: needs the JEE Main Paper 2 rank
  const [p2Crl, setP2Crl] = useState('');
  const [p2Cat, setP2Cat] = useState('');
  const [stateIdx, setStateIdx] = useState(null);        // institute name -> state
  const [families, setFamilies] = useState([]);
  const [pwd, setPwd] = useState(false);
  const [mainRank, setMainRank] = useState('');     // JEE Main CRL
  const [advRank, setAdvRank] = useState('');       // JEE Advanced CRL
  const [mainCatRank, setMainCatRank] = useState('');   // JEE Main category rank
  const [advCatRank, setAdvCatRank] = useState('');     // JEE Advanced category rank
  const [comedkRank, setComedkRank] = useState('');   // COMEDK UGET rank
  const [mhMerit, setMhMerit] = useState('');       // MHT-CET state merit number
  const [pMode, setPMode] = useState('percentile');   // Predictor: 'percentile' or 'rank'
  const [mainPct, setMainPct] = useState('');        // Predictor: JEE Main percentile
  const [mhPct, setMhPct] = useState('');            // Predictor: MHT-CET percentile
  const [mhCurve, setMhCurve] = useState(null);      // percentile -> merit pairs from last year's Maharashtra results
  const [visible, setVisible] = useState(40);
  const [manifest, setManifest] = useState(null);
  const [intake, setIntake] = useState({});
  const [data, setData] = useState({ loading: false, error: false, colleges: [] });
  const seq = useRef(0);
  const touched = useRef(false);   // the student changed the category themselves
  const rankTouched = useRef(false);   // the student typed their own rank: the profile no longer overwrites it
  const advTouched = useRef(false);
  const profRanks = useRef({});        // from the profile: { mainCrl, mainCat, advCrl, advCat }
  const [profTick, setProfTick] = useState(0);

  // State of every institute and the branch families: two small static files, loaded once when the tab is first opened.
  useEffect(() => {
    if (!enabled || !active || stateIdx) return;
    let live = true;
    fetch('/data/engineering-colleges.json').then(r => r.json()).then(j => { if (live) setStateIdx(buildStateIndex(j, nameMap)); }).catch(() => { if (live) setStateIdx(new Map()); });
    fetch('/data/branchFamilies.json').then(r => r.json()).then(j => { if (live) setFamilies(j || []); }).catch(() => {});
    return () => { live = false; };
  }, [enabled, active, stateIdx]);

  // Maharashtra needs its manifest (quotas, categories, rounds, institute types) before it can show anything.
  useEffect(() => {
    if (!enabled || !active || counselling !== 'MH' || manifest) return;
    let live = true;
    fetchMhManifest().then(m => { if (live) setManifest(m); })
      .catch(() => { if (live) setData({ loading: false, error: true, colleges: [] }); });
    fetch(MH.intake).then(r => (r.ok ? r.json() : {})).then(j => { if (live) setIntake(j || {}); }).catch(() => {});
    return () => { live = false; };
  }, [enabled, active, counselling, manifest]);

  // Predictor only: last year's Open (state level) results give the percentile -> merit relation for Maharashtra.
  useEffect(() => {
    if (!enabled || !active || counselling !== 'MH' || mhCurve) return;
    let live = true;
    fetch(`${MH.base}/state-level/OPEN/all.json`).then(r => r.json()).then(j => { if (live) setMhCurve(buildMhCurve(j.colleges)); }).catch(() => {});
    return () => { live = false; };
  }, [enabled, active, counselling, mhCurve]);

  const mhQuota = manifest ? manifest.quotas.find(q => q.key === quota) : null;
  const mhCategories = mhQuota ? mhQuota.categories : [];
  const mhGenders = (() => { const c = mhCategories.find(x => x.key === category); return c ? c.genders : ['all']; })();

  // Pick the student's own category the first time, and whenever the options change underneath the current choice.
  useEffect(() => {
    if (!enabled) return;
    const keys = counselling === 'MH' ? mhCategories.map(c => c.key) : cfgFor(counselling).categories.map(c => c.key);
    if (counselling === 'MH' && !manifest) return;
    const want = defaultCategory(counselling, studentCategory, keys);
    if (!touched.current) { if (category !== want) setCategory(want); }
    else if (!keys.includes(category)) setCategory(want);
    if (counselling === 'MH' && !mhGenders.includes(gender)) setGender('all');
  }, [enabled, counselling, manifest, quota, studentCategory, category, gender, mhCategories.length, mhGenders.join('|')]);

  // Load the file for the current selection.
  useEffect(() => {
    if (!enabled || !active || !category) return;
    if (counselling === 'MH' && !manifest) return;
    const id = ++seq.current;
    setData(d => ({ ...d, loading: true, error: false }));
    fetchCutoffRecords(counselling, quota, category, gender, { withHome: counselling === 'JOSAA' && !!homeState })
      .then(colleges => {
        if (id !== seq.current) return;
        setData({ loading: false, error: false, colleges }); setVisible(40);
        // COMEDK published GM for Rounds 1, 3, 4 and KKR for Rounds 1, 2: start on the last round that has numbers for this seat category.
        if (counselling === 'COMEDK') {
          const have = COMEDK.rounds.filter(r => colleges.some(c => c.rounds && c.rounds[r] && c.rounds[r].AIR != null));
          if (have.length) setRound(cur => (have.includes(cur) ? cur : have[have.length - 1]));
        }
      })
      .catch(() => { if (id === seq.current) setData({ loading: false, error: true, colleges: [] }); });
  }, [enabled, active, counselling, quota, category, gender, manifest, homeState]);

  // 2025 closing ranks for the compare box: the same files one year back. Only JoSAA has them.
  const canCompare = counselling === 'JOSAA';
  useEffect(() => {
    if (!enabled || !active || !compare || !canCompare || !category) { setPrev({ loading: false, colleges: [] }); return; }
    let live = true;
    setPrev(p => ({ ...p, loading: true }));
    fetchCutoffRecords('JOSAA', quota, category, gender, { year: 2025, withHome: !!homeState })
      .then(colleges => { if (live) setPrev({ loading: false, colleges }); })
      .catch(() => { if (live) setPrev({ loading: false, colleges: [] }); });
    return () => { live = false; };
  }, [enabled, active, compare, canCompare, quota, category, gender, homeState]);

  const switchCounselling = (key) => {
    if (key === counselling) return;
    touched.current = false;
    setCounselling(key); setQuota(key === 'MH' ? MH.defaultQuota : key === 'CSAB' ? CSAB.defaultQuota : key === 'COMEDK' ? COMEDK.defaultQuota : 'combined'); setCategory(''); setGender('all'); setItype('ALL');
    setRound(key === 'MH' ? (manifest ? manifest.rounds[manifest.rounds.length - 1] : 'Round 1') : cfgFor(key).defaultRound);
    setPwd(false); setStateFilter('ALL'); setBranch('ALL'); setVisible(40);
  };
  // Once the Maharashtra manifest arrives, start on its last round.
  useEffect(() => { if (counselling === 'MH' && manifest && !manifest.rounds.includes(round)) setRound(manifest.rounds[manifest.rounds.length - 1]); }, [counselling, manifest, round]);

  // Profile prefill: only the values the student has filled in are passed; nothing else is touched. The category follows studentCategory.
  const prefill = (v) => {
    profRanks.current = { mainCrl: v.mainCrl || '', mainCat: v.mainCat || '', advCrl: v.advCrl || '', advCat: v.advCat || '' }; setProfTick(t => t + 1);
    if (v.mainPct !== undefined) setMainPct(v.mainPct);
    if (v.mhPct !== undefined) setMhPct(v.mhPct);
    if (v.mhMerit !== undefined) setMhMerit(v.mhMerit);
    if (v.pwd) setPwd(true);
    if (v.homeState !== undefined) setHomeState(v.homeState);
  };
  // Profile ranks fill the JEE Main CRL and category rank boxes; which one is compared is decided per college (see pickRank).
  useEffect(() => {
    if (!enabled) return;
    const { mainCrl = '', mainCat = '', advCrl = '', advCat = '' } = profRanks.current;
    if (!rankTouched.current && (mainCrl || mainCat)) { setMainRank(mainCrl); setMainCatRank(mainCat); }
    if (!advTouched.current && (advCrl || advCat)) { setAdvRank(advCrl); setAdvCatRank(advCat); }
  }, [enabled, profTick]);

  return {
    ecPrefill: prefill, ecEnabled: enabled, ecCounselling: counselling, ecSwitch: switchCounselling,
    // Quota and Institute type keep each other valid: pick IIT and only All India is left; pick a quota an institute type is not in and the type resets.
    ecQuota: quota, setEcQuota: (v) => { touched.current = false; setQuota(v); setCategory(''); const t = typesForQuota(counselling, v); if (t && itype !== 'ALL' && !t.includes(itype)) setItype('ALL'); },
    ecCategory: category, setEcCategory: (v) => { touched.current = true; setCategory(v); },
    ecGender: gender, setEcGender: setGender, ecItype: itype, setEcItype: (v) => {
      setItype(v); setVisible(40);
      const q = quotasForType(counselling, v);
      if (q && !q.includes(quota)) { touched.current = false; setQuota(q.includes('other-state') ? 'other-state' : q[0]); setCategory(''); }
    },
    ecRound: round, setEcRound: setRound, ecSearch: search, setEcSearch: (v) => { setSearch(v); setVisible(40); },
    ecSort: sort, setEcSort: (key) => setSort(s => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })),
    ecShowOpen: showOpen, setEcShowOpen: setShowOpen, ecCompare: compare, setEcCompare: setCompare, ecCanCompare: canCompare, ecPrev: prev,
    ecStateFilter: stateFilter, setEcStateFilter: (v) => { setStateFilter(v); setVisible(40); }, ecBranch: branch, setEcBranch: (v) => { setBranch(v); setVisible(40); },
    ecHomeState: homeState, ecStateIdx: stateIdx, ecFamilies: families,
    ecIncludeArch: includeArch, setEcIncludeArch: setIncludeArch, ecP2Crl: p2Crl, setEcP2Crl: setP2Crl, ecP2Cat: p2Cat, setEcP2Cat: setP2Cat, ecPwd: pwd, setEcPwd: setPwd,
    ecMainRank: mainRank, setEcMainRank: (v) => { rankTouched.current = true; setMainRank(v); }, ecAdvRank: advRank, setEcAdvRank: (v) => { advTouched.current = true; setAdvRank(v); },
    ecMainCatRank: mainCatRank, setEcMainCatRank: (v) => { rankTouched.current = true; setMainCatRank(v); }, ecAdvCatRank: advCatRank, setEcAdvCatRank: (v) => { advTouched.current = true; setAdvCatRank(v); }, ecMhMerit: mhMerit, setEcMhMerit: setMhMerit,
    ecComedkRank: comedkRank, setEcComedkRank: setComedkRank,
    ecPMode: pMode, setEcPMode: setPMode, ecMainPct: mainPct, setEcMainPct: setMainPct, ecMhPct: mhPct, setEcMhPct: setMhPct, ecMhCurve: mhCurve,
    ecVisible: visible, ecShowMore: () => setVisible(v => v + 40),
    ecManifest: manifest, ecIntake: intake, ecData: data, ecMhCategories: mhCategories, ecMhGenders: mhGenders,
  };
}
