"""Compact data for the /v2/rank-result/ page, built from asmicareer.in's own 2026 cutoff files.
Run from nextjs-sandbox/: python3 redesign-src/make_rank_data.py"""
import json, os, re, glob
C = 'public/data/cutoffs'
OUT = 'public/v2/asmi-in/rank'
os.makedirs(OUT, exist_ok=True)

def lakh(f):
    if not f: return None
    n = re.sub(r'[^\d]', '', str(f).split('/')[0])
    return round(int(n) / 1e5, 2) if n else None
def maxair(rounds):
    # regular rounds only: stray / mop-up rounds close far deeper and would overstate a student's chances
    v = [r.get('AIR') for k, r in (rounds or {}).items() if isinstance(r, dict) and isinstance(r.get('AIR'), (int, float))
         and not re.search(r'stray|mop', k, re.I)]
    return int(max(v)) if v else None

# ---------- medical ----------
med = {}
for inst in ["AIIMS_MBBS", "JIPMER_MBBS", "GOVT_MBBS", "CENTRAL_MBBS", "DEEMED_MBBS", "GOVT_BDS", "DEEMED_BDS", "CENTRAL_BDS"]:
    for cat in ["OPEN", "OBC", "EWS", "SC", "ST"]:
        f = f'{C}/MCC/2026/{inst}/{cat}.json'
        if not os.path.exists(f): continue
        for r in json.load(open(f))['colleges']:
            cl = maxair(r.get('rounds'))
            if not cl: continue
            kind = 'Deemed' if inst.startswith('DEEMED') else 'Government'
            m = med.setdefault(('mcc', r['code'], inst), {'n': r['name'], 's': r.get('state') or '', 'k': kind, 'c': 'BDS' if 'BDS' in inst else 'MBBS',
                               'p': 'Deemed' if kind == 'Deemed' else 'All India quota', 'f': lakh(r.get('fees')), 'x': {}})
            m['x'][cat] = max(m['x'].get(cat, 0), cl)
for qd in ["GOVT_MBBS", "PRIVATE_MBBS", "GOVT_BDS", "PRIVATE_BDS"]:
    for cdir in sorted(glob.glob(f'{C}/MH/2026/{qd}/*')):
        cat = os.path.basename(cdir); f = f'{cdir}/GENERAL.json'
        if not os.path.exists(f): continue
        for r in json.load(open(f))['colleges']:
            cl = maxair(r.get('rounds'))
            if not cl: continue
            m = med.setdefault(('mh', r['code'], qd), {'n': r['name'], 's': 'Maharashtra', 'k': 'Government' if qd.startswith('GOVT') else 'Private',
                               'c': 'BDS' if 'BDS' in qd else 'MBBS', 'p': 'State quota', 'f': lakh(r.get('fees')), 'x': {}, 'mh': 1})
            m['x'][cat] = max(m['x'].get(cat, 0), cl)
OPENQ = {'MQ', 'MGT', 'MGMT_UR', 'MANAGEMENT_QUOTA', 'UR_PVT', 'OPEN', 'OTH'}
for f in glob.glob(f'{C}/OPEN/2026/*/*.json'):
    q = os.path.basename(f)[:-5]
    if q not in OPENQ: continue
    j = json.load(open(f))
    for r in j['colleges']:
        a = maxair(r.get('rounds'))
        if not a: continue
        k = ('open', j['state'], r['name'])
        m = med.setdefault(k, {'n': r['name'], 's': j['state'].replace('Pondicherry', 'Puducherry'), 'k': 'Private',
                               'c': 'MBBS', 'p': 'Open states', 'f': lakh(r.get('fees')), 'x': {}})
        m['x']['ALL'] = max(m['x'].get('ALL', 0), a)
FIX = {'Tamilnadu': 'Tamil Nadu', 'Jammu And Kashmir': 'Jammu and Kashmir', 'Pondicherry': 'Puducherry',
       'Dadra Nagar Haveli': 'Dadra and Nagar Haveli', 'Andaman Nicobar': 'Andaman and Nicobar Islands'}
MED = [[m['n'], FIX.get(m['s'], m['s']), m['k'], m['c'], m['p'], m['f'], m['x'], m.get('mh', 0)] for m in med.values()]
json.dump({'rows': MED, 'score': json.load(open('public/data/neet_2026_rank_score.json'))},
          open(f'{OUT}/medical.json', 'w'), separators=(',', ':'))

# ---------- JoSAA ----------
jo = {}
for quota in ('all-india', 'other-state'):
    for cat in ('OPEN', 'OBC-NCL', 'EWS', 'SC', 'ST'):
        p = f'{C}/JOSAA/2026/{quota}/{cat}/all.json'
        if not os.path.exists(p): continue
        for r in json.load(open(p))['colleges']:
            if (r['type'] == 'NIT') != (quota == 'other-state'): continue
            a = maxair(r['rounds'])
            if not a: continue
            k = (r['name'], r['program'])
            jo.setdefault(k, {'t': r['type'], 'x': {}})['x'][cat] = a
JO = [[n, re.sub(r'\s*\(.*', '', pr), v['t'], v['x']] for (n, pr), v in jo.items()]
json.dump({'rows': JO}, open(f'{OUT}/josaa.json', 'w'), separators=(',', ':'))

# ---------- MHT-CET CAP (state level) ----------
cet = {}
for cat in ('OPEN', 'OBC', 'EWS', 'SC', 'ST', 'SEBC', 'VJ', 'NT1', 'NT2', 'NT3'):
    p = f'{C}/MH_ENGG/2026/state-level/{cat}/all.json'
    if not os.path.exists(p): continue
    for r in json.load(open(p))['colleges']:
        rs = [x for x in r['rounds'].values() if isinstance(x, dict) and x.get('AIR')]
        if not rs: continue
        merit = max(x['AIR'] for x in rs); pct = min(x['pct'] for x in rs if x.get('pct') is not None) if any(x.get('pct') is not None for x in rs) else None
        k = (r['name'], r['program'])
        cet.setdefault(k, {'t': r.get('type', ''), 'x': {}})['x'][cat] = [merit, round(pct, 3) if pct else None]
CET = [[n, pr, v['t'], v['x']] for (n, pr), v in cet.items()]
json.dump({'rows': CET}, open(f'{OUT}/mhtcet.json', 'w'), separators=(',', ':'))
for f in os.listdir(OUT): print(f, os.path.getsize(f'{OUT}/{f}') // 1024, 'KB')
print('med rows', len(MED), 'josaa', len(JO), 'cet', len(CET))
