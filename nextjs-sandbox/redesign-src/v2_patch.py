"""Apply asmicareer.in content on top of the /v2/ GoToClan copy.
Re-runnable: every block is wrapped in <!--asmi:NAME-->...<!--/asmi:NAME--> markers
or replaces original markup that only exists before the first run.
Run from nextjs-sandbox/:  python3 redesign-src/v2_patch.py
"""
import json, os, re, shutil, html
from datetime import date

ROOT = 'public/v2'
TODAY = date.today().isoformat()
E = html.escape

# ---------- shared assets from asmicareer.in ----------
os.makedirs(f'{ROOT}/asmi-in', exist_ok=True)
for d in ('testimonials', 'images_events'):
    shutil.copytree(f'public/{d}', f'{ROOT}/asmi-in/{d}', dirs_exist_ok=True)
A = '/v2/asmi-in'

# ---------- 1. events ticker ----------
evs = []
for f, stream in (('events.json', 'med'), ('engineeringEvents.json', 'eng')):
    for e in json.load(open(f'public/data/{f}')):
        d = (e.get('expiry_date') or e['date'])[:10]
        if d < TODAY:
            continue
        s = {'engineering': 'eng', 'medical': 'med'}.get(e.get('stream'), stream)
        if 'PCM' in e['title']: s = 'eng'
        if 'PCB' in e['title'] or 'NEET' in e['title']: s = 'med'
        evs.append((e['date'][:10], s, e))
evs.sort(key=lambda x: x[0])
def fmt(d):
    y, m, dd = d.split('-'); return f"{int(dd)} {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(m)-1]}"
items = ''.join(
    f'<a class="asmi-tick" href="{E(e.get("link") or "/v2/exam-calendar/")}" target="_blank" rel="noopener">'
    f'<span class="asmi-tag asmi-tag--{s}">{"Medical" if s=="med" else "Engineering"}</span>'
    f'<span class="asmi-tick__date">{fmt(d)}</span>{E(e["title"])}</a>'
    for d, s, e in evs)
TICKER = ('<span class="topbar__week asmi-ticker"><span class="topbar__label">Upcoming:</span>'
          f'<span class="asmi-ticker__vp"><span class="asmi-ticker__track">{items}{items.replace("<a ", "<a aria-hidden=\"true\" tabindex=\"-1\" ")}</span></span></span>')

# ---------- 3. branch numbers (asmicareer.in contact page) ----------
BR = {'Mumbai': '7410019077', 'Thane': '7410019075', 'Pune': '7410013458', 'Kolhapur': '7057575833',
      'Sangli': '7410019076', 'Chh. Sambhajinagar': '8484980032'}
def pretty(n): return f'+91 {n[:5]} {n[5:]}'

# ---------- 4. toppers + testimonials (asmicareer.in) ----------
TOP = [(1, 'Varunchakravarti Bora', 720, 'AIIMS Delhi', 'varunchakravarti-bora'),
       (52, 'Umayma Malbari', 715, 'KEM Mumbai', 'umayma-malbari'),
       (91, 'Soham Gaykar', 715, 'AIIMS Delhi', 'soham-gaykar'),
       (123, 'Maulik Patel', 715, 'KEM Mumbai', 'maulik-patel'),
       (208, 'Sammed Patil', 715, 'MAMC Delhi', 'sammed-patil'),
       (1053, 'Satyajit Jagtap', 700, 'AIIMS Raipur', 'satyajit-jagtap'),
       (1315, 'Kartik Satpute', 700, 'AIIMS Nagpur', 'kartik-satpute'),
       (1622, 'Amit Honmore', 700, 'AIIMS Bhopal', 'amit-honmore')]
def toppers(extra=''):
    return ''.join(
        f'<li class="topper{" topper--top" if air < 100 else ""}"{extra}>'
        f'<img class="topper__face" src="{A}/testimonials/{img}.jpg" width="48" height="48" alt="" loading="lazy">'
        f'<span class="topper__air">AIR {air}</span><span class="topper__name">{n}</span>'
        f'<span class="asmi-topper__meta">{sc}/720 · {c}</span></li>' for air, n, sc, c, img in TOP)
MED_T = [('Varunchakravarti Bora', 'NEET 2023 AIR 1 · AIIMS Delhi', 'varunchakravarti-bora',
          'After scoring 720 in NEET, I mistakenly chose only the All India Quota. I contacted Anish Sir, and with his excellent guidance, we reset the quota and added AIIMS Delhi. I advise all NEET aspirants to undergo proper counselling with ASMI Career when applying for Medical Admission.'),
         ('Renuka Bhandari', 'Armed Forces Medical College, Pune', 'renuka-bhandari',
          'I owe my success in securing admission to AFMC, Pune, to the unwavering support of ASMI Career and Sharang Sir. Their tailored guidance during the interview and test preparation, along with connections to seniors, played a pivotal role.'),
         ('Aditi Sawant', 'AIIMS Delhi', 'aditi-sawant',
          "Navigating the AIIMS admission process as an OCI student was daunting. However, ASMI Career and Sharang Sir's expertise in eligibility requirements and document verification ensured I overcame every hurdle to earn my spot at AIIMS Delhi."),
         ('Shivansh Siingh', 'Seth GS Medical College, Mumbai', 'shivansh-siingh',
          "Achieving a NEET score of 691 was great, but figuring out the right college was another challenge. Thanks to Anish Sir's insightful advice and ASMI's meticulous handling of paperwork and updates, I secured Seth GS Medical College.")]
ENG_T = [('Harsh Raju Ahire', 'B.Tech Mechanical · IIT Bombay · JEE Advanced 2025', None,
          'Getting into IIT Bombay was a dream come true. ASMI Career played a crucial role with their timely guidance, clear strategy, and focused counselling, making the entire process smooth and stress-free.'),
         ('Aditya Rajkumar Patil', 'B.Tech Civil · IIT Madras · JEE Advanced 2025', None,
          'ASMI Career provided structured and timely guidance throughout my preparation and counselling journey. Their clarity in choice filling and continuous support helped me secure Civil Engineering at IIT Madras with confidence.'),
         ('Aditya Vikram Farate', 'B.Tech CS & Engineering · COEP Pune · MHT-CET 2025', None,
          "ASMI Career's expert counselling helped me make the right decision at the right time. Their deep understanding of cut-offs and preferences guided me to CSE at COEP.")]
STAR = '<svg class="icon icon-star" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95z"/></svg>'
def reviews(lst, stream):
    out = ''
    for n, sub, img, q in lst:
        face = (f'<img class="review__face" src="{A}/testimonials/{img}.jpg" alt="" loading="lazy" style="object-fit:cover">' if img
                else f'<span class="review__face" aria-hidden="true">{"".join(w[0] for w in n.split()[:2])}</span>')
        out += (f'<li class="review"><span class="review__mark" aria-hidden="true">“</span>'
                f'<blockquote class="review__text"><p>{E(q)}</p></blockquote><p class="review__by">{face}'
                f'<span class="review__who"><strong>{E(n)}</strong><span class="asmi-review__sub">{E(sub)}</span>'
                f'<span class="review__stars" aria-label="5 stars">{STAR*5}</span></span>'
                f'<span class="asmi-tag asmi-tag--{stream}">{"Medical" if stream=="med" else "Engineering"}</span></p></li>')
    return out

RESULTS = [(n, f'NEET AIR {a} · {sc}/720', c, '2023' if a == 1 else '') for a, n, sc, c, _ in TOP] + [
    ('Renuka Bhandari', 'NEET', 'Armed Forces Medical College, Pune', ''), ('Aditi Sawant', 'NEET (OCI)', 'AIIMS Delhi', ''),
    ('Shivansh Siingh', 'NEET · 691/720', 'Seth GS Medical College, Mumbai', ''),
    ('Harsh Raju Ahire', 'JEE Advanced', 'IIT Bombay, Mechanical', '2025'), ('Aditya Rajkumar Patil', 'JEE Advanced', 'IIT Madras, Civil', '2025'),
    ('Aditya Vikram Farate', 'MHT-CET', 'COEP Pune, Computer Science', '2025')]

# ---------- 5. seminars (asmicareer.in /medical/events) ----------
WA_COMM = 'https://chat.whatsapp.com/IukRVFifsfS2yiFiA80HOu'
YT = 'https://www.youtube.com/@ASMICareervideo'
PAST = [('5', 'Jul', 'Sun', 'ASMI Career — Vile Parle Seminar', 'Vile Parle, Mumbai'),
        ('12', 'Jul', 'Sun', 'ASMI NEET Counselling Seminar: Maharashtra Cutoffs, College Options &amp; Admission Strategy',
         "Bharatiya Vidya Bhavan's Sulochana Natu Vidya Mandir, Shivajinagar, Pune · 11:00 AM – 1:00 PM")]
def btn(href, label, cls='btn btn--cta btn--sm'):
    return (f'<a class="{cls}" href="{href}" target="_blank" rel="noopener"><span class="btn__label"><span class="roll">'
            f'<span class="roll__a">{label}</span><span class="roll__b" aria-hidden="true">{label}</span></span></span></a>')
THANKS = ('<div class="asmi-thanks"><h3>Thank You — See You Online</h3>'
          '<p>Thank you to everyone who attended our seminars this year! Any further sessions will be conducted online — '
          'please join our WhatsApp Community to stay updated.</p><p class="asmi-thanks__btns">'
          + btn(WA_COMM, 'Join WhatsApp Community') + btn(YT, 'Subscribe on YouTube', 'btn btn--sm asmi-btn-ghost') + '</p></div>')
HOME_SEM = ''.join(
    f'<li class="sem-event"><span class="sem-event__date"><strong>{d}</strong><span>{m}</span></span>'
    f'<span class="sem-event__info"><strong>{t}</strong><span>{v} · 2026 · Held</span></span></li>' for d, m, w, t, v in PAST)
PAGE_SEM = ''.join(
    f'<li class="sm-event"><span class="sm-event__date"><strong>{d}</strong><span>{m}</span><em>{w}</em></span>'
    f'<div class="sm-event__body"><p class="sm-event__kind">Seminar · 2026 · Held</p><h3 class="sm-event__title">{t}</h3>'
    f'<p class="sm-event__meta"><span>{v}</span></p></div></li>' for d, m, w, t, v in PAST)
PHOTOS = sorted(os.listdir(f'public/images_events'))
PHOTOS = [p for p in PHOTOS if p.startswith('seminar-')]
GALLERY = ('<section class="asmi-sec" id="asmi-seminar-photos"><div class="container">'
           '<p class="kicker">Why attend?</p><h2 class="sm__title">Give 2 Hours To Get The Right College</h2>'
           '<p class="sm__text">The exam is over — but the next 60 days will decide where you spend the next 5 years. Most students leave this to chance. The smart ones prepare now.</p>'
           '<div class="asmi-gallery">' + ''.join(f'<img src="{A}/images_events/{p}" alt="ASMI seminar" loading="lazy">' for p in PHOTOS) + '</div>'
           '<ul class="asmi-why">' + ''.join(f'<li><strong>{t}</strong><span>{d}</span></li>' for t, d in [
               ('Know Exactly Where You Stand', 'Your expected score matched to real colleges, real cutoffs, real chances.'),
               ('Understand The System Before It Confuses You', 'Counselling rounds, quota types, deadlines — simplified in one session.'),
               ('More Options Than You Walked In With', 'These options exist at every rank — the difference is knowing where to look.'),
               ('Spend Smart, Not Just Big', 'Which colleges give you the career, not just the degree.'),
               ('Your Question Is The Last Agenda Item', "We don't close until every doubt in the room is answered.")]) + '</ul>'
           '<h2 class="sm__title" style="margin-top:48px">Meet The Counsellors Guiding This Session</h2>'
           '<p class="sm__text">Real experts. 12+ years of combined experience. No sales pitch — just clarity.</p><div class="asmi-people">'
           + ''.join(f'<figure><img src="{A}/images_events/{i}" alt="{n}" loading="lazy"><figcaption><strong>{n}</strong><span>{r}</span></figcaption></figure>'
                     for n, r, i in [('Anish Kulkarni', 'Founder &amp; Director', 'Anish.jpg'), ('Sharang Katti', 'Director', 'Sharang.jpg')])
           + '</div></div></section>')
STATS = ''.join(f'<li class="ph-stat ph-stat--{c}"><strong>{a}</strong><span>{b}</span></li>' for c, a, b in [
    ('teal', '1,000+', 'Seminars Conducted'), ('leaf', '25,000+', 'Students Guided'),
    ('tint', '100%', 'FREE Entry'), ('white', '6', 'Cities in Maharashtra')])

def mark(name, body): return f'<!--asmi:{name}-->{body}<!--/asmi:{name}-->'
def put(s, name, pattern, body, flags=re.S):
    """Replace an earlier marked block, else the first match of the original pattern."""
    m = re.search(rf'<!--asmi:{name}-->.*?<!--/asmi:{name}-->', s, re.S)
    if m: return s[:m.start()] + mark(name, body) + s[m.end():]
    return re.sub(pattern, lambda _: mark(name, body), s, count=1, flags=flags)

CSS_LINK = '<link rel="stylesheet" href="/v2/asmi-in/asmi.css?v=' + str(int(os.path.getmtime(__file__))) + '">'
changed = 0
for d, _, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(d, f); s0 = s = open(p, encoding='utf-8').read()
        s = re.sub(r'<link rel="stylesheet" href="/v2/asmi-in/asmi\.css[^"]*">', '', s)
        s = s.replace('</head>', CSS_LINK + '</head>', 1)
        s = s.replace('91XXXXXXXXXX', '917410019074')
        s = put(s, 'ticker', r'<span class="topbar__week">.*?</span>\s*</span>(?=\s*<a class="topbar__calendar")', TICKER)
        for city, n in BR.items():
            s = re.sub(rf'(<a class="branch__phone" href="tel:)\+91\d+("[^>]*data-track-place="{re.escape(city)}"[^>]*>)[^<]*',
                       rf'\g<1>+91{n}\g<2>{pretty(n)}', s)
        s = put(s, 'toppers-mq', r'(?<=<div class="marquee">\s)\s*<ul class="marquee__track">.*?</ul>',
                f'<ul class="marquee__track">{toppers()}</ul>')
        s = put(s, 'toppers-ss', r'<ul class="ss-toppers"[^>]*>.*?</ul>',
                f'<ul class="ss-toppers">{toppers()}</ul>')
        s = re.sub(r'(<h2 class="ss-block__title">NEET toppers we counselled</h2>)', r'\1', s)
        if 'marquee--reviews' in s or '<!--asmi:rev-med-->' in s:
            s = put(s, 'rev-med', r'(?<=<div class="marquee marquee--reviews">)\s*<ul class="marquee__track">.*?</ul>',
                    f'<ul class="marquee__track">{reviews(MED_T, "med")}</ul>')
            s = put(s, 'rev-eng', r'(?<=<div class="marquee marquee--reviews marquee--reverse">)\s*<ul class="marquee__track">.*?</ul>',
                    f'<ul class="marquee__track">{reviews(ENG_T, "eng")}</ul>')
            s = s.replace('<p class="proof__label" data-reveal>What families say on Google</p>',
                          '<p class="proof__label" data-reveal>Straight from our students</p>')
        if '<ul class="ss-reviews"' in s or '<!--asmi:ss-rev-->' in s:
            s = put(s, 'ss-rev', r'<ul class="ss-reviews"[^>]*>.*?</ul>',
                    '<ul class="ss-reviews">' + reviews(MED_T, 'med') + reviews(ENG_T, 'eng') + '</ul>')
            s = s.replace('<h2 class="ss-block__title">What families say</h2>', '<h2 class="ss-block__title">Straight from our students</h2>')
        s = put(s, 'ss-table', r'<tbody>.*?</tbody>', '<tbody>' + ''.join(
            f'<tr data-row-year="{y}"><th scope="row">{n}</th><td>{ex}</td><td>{c}</td><td>{y or "–"}</td></tr>' for n, ex, c, y in RESULTS) + '</tbody>') if 'ss-results__table' in s else s
        s = put(s, 'home-sem', r'<ul class="sem__events"[^>]*>.*?</ul>',
                f'<ul class="sem__events">{HOME_SEM}</ul>{THANKS}')
        s = put(s, 'home-sem-photo', r'<img src="[^"]*seminar-photo\.webp"[^>]*>',
                f'<img src="{A}/images_events/seminar-01.jpg" width="720" height="900" alt="" loading="lazy" style="object-fit:cover;width:100%;height:100%">')
        if p.endswith('seminars/index.html') and p.count('/') == 3:
            s = put(s, 'sem-list', r'<nav class="ss-tabs sm__cities".*?</nav>\s*<ul class="sm__list".*?</ul>',
                    f'<ul class="sm__list">{PAGE_SEM}</ul>{THANKS}')
            s = re.sub(r'<p class="kicker" data-reveal>Upcoming</p>', '<p class="kicker" data-reveal>Seminars 2026</p>', s)
            s = s.replace('>Upcoming seminars and webinars<', '>ASMI Career Free Counselling Seminars 2026<')
            s = s.replace('>Pick one and get a free ticket. We call to confirm your seat and send the venue or Zoom link on WhatsApp.<',
                          '>Attend a live session with our NEET counselling experts. Understand cutoffs, college options, and your strategy — before the rush begins. Seats are limited and entry is completely free.<')
            s = put(s, 'sem-stats', r'(?<=<ul class="ph__stats ph__stats--long">).*?(?=</ul>)', STATS)
            s = put(s, 'sem-gallery', r'(?=<section class="pcards pcards--wash" id="what-we-cover")', GALLERY)
        if s != s0:
            open(p, 'w', encoding='utf-8').write(s); changed += 1
for p in [f'{ROOT}/wp-content/themes/asmi-career/assets/js/main.js']:
    s = open(p).read(); open(p, 'w').write(s.replace('91XXXXXXXXXX', '917410019074'))

open(f'{ROOT}/asmi-in/asmi.css', 'w').write('''
.topbar__dates{flex:1;flex-wrap:nowrap}
.topbar__week.asmi-ticker{display:flex;align-items:center;gap:10px;min-width:0;flex:1;overflow:hidden}
.asmi-ticker__vp{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
.asmi-ticker__track{display:inline-flex;gap:32px;white-space:nowrap;animation:asmiTick 90s linear infinite;padding-left:8px}
.asmi-ticker:hover .asmi-ticker__track{animation-play-state:paused}
@keyframes asmiTick{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.asmi-ticker__track{animation:none}}
.asmi-tick{display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:none}
.asmi-tick:hover{text-decoration:underline}
.asmi-tick__date{font-weight:600;color:#FEDF2C}
.asmi-tag{display:inline-block;font-size:10px;line-height:1;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:4px 7px;border-radius:999px}
.asmi-tag.asmi-tag--med,.topbar .asmi-tag.asmi-tag--med{background:#FCE4EC!important;color:#AD1457!important;padding:4px 8px!important;border-radius:999px!important}
.asmi-tag.asmi-tag--eng,.topbar .asmi-tag.asmi-tag--eng{background:#E3F2FD!important;color:#1565C0!important;padding:4px 8px!important;border-radius:999px!important}
@media (max-width:760px){.topbar__week.asmi-ticker{display:flex}.topbar__week.asmi-ticker .topbar__label{display:none}}
.asmi-topper__meta{font-size:12px;opacity:.85}
.topper--top .asmi-topper__meta{color:rgba(255,255,255,.8)}
.asmi-review__sub{display:block;font-size:12px;opacity:.75;margin-bottom:2px}
.review .asmi-tag{margin-left:auto;align-self:flex-start}
.review__text p{font-size:.95rem}
.asmi-thanks{margin-top:20px;padding:20px 22px;border-radius:18px;background:#E8F5F1;border:1px solid rgba(0,97,103,.15)}
.asmi-thanks h3{margin:0 0 6px;font-family:var(--f-head,Poppins);color:#006167}
.asmi-thanks p{margin:0 0 12px}
.asmi-thanks__btns{display:flex;flex-wrap:wrap;gap:10px;margin:0!important}
.asmi-btn-ghost{background:#fff;border:1px solid #006167;color:#006167}
.asmi-sec{padding:72px 0}
.asmi-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin:24px 0}
.asmi-gallery img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:14px}
.asmi-why{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.asmi-why li{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:14px;padding:16px}
.asmi-why strong{display:block;color:#006167;margin-bottom:4px}
.asmi-people{display:flex;gap:24px;flex-wrap:wrap;margin-top:20px}
.asmi-people figure{margin:0;width:220px;text-align:center}
.asmi-people img{width:160px;height:160px;border-radius:50%;object-fit:cover}
.asmi-people figcaption strong{display:block;margin-top:10px}
.asmi-people figcaption span{font-size:14px;opacity:.7}
''')
print('pages changed', changed, '| ticker events', len(evs))
