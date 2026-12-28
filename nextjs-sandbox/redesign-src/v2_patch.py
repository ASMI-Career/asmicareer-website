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
EXTRA_EVENTS = [('2026-12-23', 'eng', {'tag': 'APPLICATION', 'title': 'BITSAT 2027 — Application form live by 23 Dec 2026 (tentative)',
                 'date': '2026-12-23', 'display_date': '23rd December 2026 (tentative)', 'link': 'https://admissions.bits-pilani.ac.in/FD/FD.html'})]
evs += [e for e in EXTRA_EVENTS if e[0] >= TODAY or True]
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
WA_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.9 9.9 0 0 1 9.88 9.9c0 5.45-4.43 9.88-9.89 9.88M20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45c6.56 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42"/></svg>'
def pretty(n): return f'+91 {n[:5]} {n[5:]}'

# ---------- 4. toppers + testimonials (asmicareer.in) ----------
TOP = [(1, 'Varunchakravarti Bora', 720, 'AIIMS Delhi', 'varunchakravarti-bora'),
       (52, 'Umayma Malbari', 715, 'KEM Mumbai', 'umayma-malbari'),
       (91, 'Soham Gaykar', 715, 'AIIMS Delhi', 'soham-gaykar'),
       (123, 'Maulik Patel', 715, 'KEM Mumbai', 'maulik-patel'),
       (208, 'Sammed Patil', 715, 'MAMC Delhi', 'sammed-patil'),
       (1053, 'Satyajit Jagtap', 700, 'AIIMS Raipur', 'satyajit-jagtap'),
       (1315, 'Kartik Satpute', 700, 'AIIMS Nagpur', 'kartik-satpute'),
       (1622, 'Amit Honmore', 700, 'AIIMS Bhopal', 'amit-honmore'),
       # from ASMI brochures 2021-2023
       (6, 'Rishi Balse', 710, 'KEM Mumbai', 'toppers/rishi-balse.webp'),
       (53, 'Shaun DSouza', 710, 'KEM Mumbai', 'toppers/shaun-dsuza.webp'),
       (82, 'Harshkumar Singh', 706, 'AIIMS Delhi', 'toppers/harshkumar-singh.webp'),
       (94, 'Palak Shah', 705, 'AIIMS Delhi', 'toppers/palak-shah.webp'),
       (364, 'Uzair Rulani', 697, 'AIIMS Bhopal', 'toppers/uzair-rulani.webp'),
       (406, 'Anushka Thakur', 695, 'KEM Mumbai', 'toppers/anushka-thakur.webp'),
       (433, 'Gauri Bendre', 695, 'KEM Mumbai', 'toppers/gauri-bendre.webp'),
       (484, 'Kaushik Thakur', 695, 'BJ Pune', 'toppers/kaushik-thakur.webp'),
       ('NEET', 'Aditya Rasal', 707, 'AIIMS Delhi', 'toppers/aditya-rasal.webp'),
       ('NEET', 'Juzer Malbari', 700, 'KEM Mumbai', 'toppers/juzer-malbari.webp'),
       ('NEET', 'Varad Jadhav', 700, 'AIIMS Delhi', 'toppers/varad-jadhav.webp'),
       ('NEET', 'Tanya Talreja', 697, 'KEM Mumbai', 'toppers/tanya-talreja.webp'),
       ('NEET', 'Aadya Deshpande', 692, 'KEM Mumbai', 'toppers/aadya-deshpande.webp'),
       ('NEET', 'Rajesh Madvaikar', 685, 'AFMC Pune', 'toppers/rajesh-madvaikar.webp'),
       ('NEET', 'Viraj Mohite', 675, 'KEM Mumbai', 'toppers/viraj-mohite.webp')]
TOP.sort(key=lambda t: (not isinstance(t[0], int), t[0] if isinstance(t[0], int) else -t[2]))
ENG_TOP = [('IIT Bombay', 'Atharv Kurde', 'toppers/atharv-kurde.webp'), ('IIT Bombay', 'Gayatri Moghe', 'toppers/gayatri-moghe.webp'),
           ('IIT Delhi', 'Ishaan Lakhotia', 'toppers/ishaan-lakhotia.webp'), ('IIT Madras', 'Naseer Jamadar', 'toppers/naseer-jamadar.webp')]
def toppers(extra=''):
    return ''.join(
        f'<li class="topper{" topper--top" if isinstance(air,int) and air < 100 else ""}"{extra}>'
        f'<img class="topper__face" src="{A}/{img if '/' in img else 'testimonials/'+img+'.jpg'}" width="48" height="48" alt="" loading="lazy">'
        f'<span class="topper__air">{"AIR "+str(air) if isinstance(air,int) else "NEET "+YEAR.get(n,"")}</span><span class="topper__name">{n}</span>'
        f'<span class="asmi-topper__meta">{sc}/720 · {c}{" · " + YEAR[n] if n in YEAR else ""}</span></li>' for air, n, sc, c, img in TOP)
MED_T = [('Varunchakravarti Bora', 'NEET 2023 AIR 1 · AIIMS Delhi', 'varunchakravarti-bora',
          'After scoring 720 in NEET, I mistakenly chose only the All India Quota. I contacted Anish Sir, and with his excellent guidance, we reset the quota and added AIIMS Delhi. I advise all NEET aspirants to undergo proper counselling with ASMI Career when applying for Medical Admission.'),
         ('Renuka Bhandari', 'Armed Forces Medical College, Pune', 'renuka-bhandari',
          'I owe my success in securing admission to AFMC, Pune, to the unwavering support of ASMI Career and Sharang Sir. Their tailored guidance during the interview and test preparation, along with connections to seniors, played a pivotal role.'),
         ('Aditi Sawant', 'AIIMS Delhi', 'aditi-sawant',
          "Navigating the AIIMS admission process as an OCI student was daunting. However, ASMI Career and Sharang Sir's expertise in eligibility requirements and document verification ensured I overcame every hurdle to earn my spot at AIIMS Delhi."),
         ('Shivansh Siingh', 'Seth GS Medical College, Mumbai', 'shivansh-siingh',
          "Achieving a NEET score of 691 was great, but figuring out the right college was another challenge. Thanks to Anish Sir's insightful advice and ASMI's meticulous handling of paperwork and updates, I secured Seth GS Medical College.")]
MED_T += [(n, c, None, q) for n, c, q in [
    ('Manasi Gaud', 'Seth G.S. Medical College, Mumbai', 'ASMI was there for me every step of the way. I was about to fill my retention form in LTMMC, and ASMI advised me to wait, and their advice helped me get into Seth GSMC & KEMH. I am very grateful for their help and patience throughout the journey.'),
    ('Ekantika Bajaj', 'Kasturba Medical College, Manipal', 'Our entire family had a very pleasant experience being part of ASMI. Every person from the ASMI team is a thorough professional and they deal with students with lot of patience and understanding. We are very impressed with Anish Kulkarni sir for his guidance.'),
    ('Manasi Boraste', 'Apollo Medical College, Hyderabad', 'The admission process in Telangana is different than Maharashtra. ASMI guided us through entire process, documents required etc. ASMI also handled & helped registration form & various timelines. Team ASMI visited the colleges personally and helped us choose the college.'),
    ('Anushka Khokale', 'AIIMS, Nagpur', 'Individual & proper interaction with parents & candidate. Impressive scheduling to avoid overcrowding. Confirm & true information delivered. Cooperative counsellors. Good guidance while choice selection. I hope there should be more ASMI branches everywhere.'),
    ('Sakshi Sharma', 'Subharti Medical College, Meerut, UP', 'With my score it was not possible to get admission in Maharashtra private colleges. At that situation Anish sir guided me about UP state procedure. UP form filling & security deposit rules were difficult to understand but due to ASMI I got MBBS seat without donation.'),
    ('Aditya Ranade', 'Seth G.S. Medical College, Mumbai', 'NEET Counselling procedure is very complicated. One mistake & you waste your whole year. ASMI Provided me valuable assistance & guidance so that the procedure could be completed smoothly right from form filling till the end of admission process.')]]
ENG_T = [('Harsh Raju Ahire', 'B.Tech Mechanical · IIT Bombay · JEE Advanced 2025', None,
          'Getting into IIT Bombay was a dream come true. ASMI Career played a crucial role with their timely guidance, clear strategy, and focused counselling, making the entire process smooth and stress-free.'),
         ('Aditya Rajkumar Patil', 'B.Tech Civil · IIT Madras · JEE Advanced 2025', None,
          'ASMI Career provided structured and timely guidance throughout my preparation and counselling journey. Their clarity in choice filling and continuous support helped me secure Civil Engineering at IIT Madras with confidence.'),
         ('Aditya Vikram Farate', 'B.Tech CS & Engineering · COEP Pune · MHT-CET 2025', None,
          "ASMI Career's expert counselling helped me make the right decision at the right time. Their deep understanding of cut-offs and preferences guided me to CSE at COEP."),
         ('Aaditya Deshpande', 'IIT, Indore', None, 'Getting into premier institutes like IIT was my dream. Preparing for entrance exams of these institutes is important but, I feel the choice filling after the results is also equally important. Anish Sir, Sharang Sir and entire team of ASMI has helped me for this.'),
         ('Omar Raza', 'D. J. Sanghvi COE, Mumbai', None, 'I was not aware about Maharashtra Engg. Procedure before. After I met Sharang sir, he guided me about Institute level rounds & helped me in form filling from CAP to Institute rounds. I was able to get in D. J. Sanghavi even after scoring less than CAP cut-off without donation.'),
         ('Shashwat Singh', 'ICT, Mumbai (B.Pharm)', None, 'Getting admission into ICT Mumbai was my dream. Registration and choice filling part was complicated. Thanks to Anish sir who helped me in filling all online applications so that I could able to get the best Pharmacy institute in India. I recommend ASMI to everyone!')]
STAR = '<svg class="icon icon-star" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95z"/></svg>'
def reviews(lst, stream):
    out = ''
    for n, sub, img, q in lst:
        face = (f'<img class="review__face" src="{A}/testimonials/{img}.jpg" alt="" loading="lazy" style="object-fit:cover">' if img
                else f'<span class="review__face" aria-hidden="true">{"".join(w[0] for w in n.split()[:2])}</span>')
        out += (f'<li class="review"><span class="review__mark" aria-hidden="true">“</span>'
                f'<blockquote class="review__text"><p>{E(q)}</p></blockquote><p class="review__by">{face}'
                f'<span class="review__who"><strong>{E(n)}</strong><span class="asmi-review__sub">{E(sub)}{" · " + YEAR[n] if n in YEAR and YEAR[n] not in sub else ""}</span>'
                f'<span class="review__stars" aria-label="5 stars">{STAR*5}</span></span>'
                f'<span class="asmi-tag asmi-tag--{stream}">{"Medical" if stream=="med" else "Engineering"}</span></p></li>')
    return out

YEAR = {}
for y, names in {'2024': ['Umayma Malbari', 'Soham Gaykar', 'Maulik Patel', 'Sammed Patil', 'Satyajit Jagtap', 'Kartik Satpute', 'Amit Honmore', 'Renuka Bhandari', 'Aditi Sawant', 'Shivansh Siingh'],
                 '2023': ['Varunchakravarti Bora', 'Shaun DSouza', 'Harshkumar Singh', 'Palak Shah', 'Uzair Rulani', 'Anushka Thakur', 'Gauri Bendre', 'Kaushik Thakur'],
                 '2022': ['Rishi Balse', 'Juzer Malbari', 'Varad Jadhav', 'Rajesh Madvaikar', 'Viraj Mohite', 'Gayatri Moghe', 'Ishaan Lakhotia'],
                 '2021': ['Manasi Gaud', 'Ekantika Bajaj', 'Manasi Boraste', 'Anushka Khokale', 'Sakshi Sharma', 'Aditya Ranade', 'Aaditya Deshpande', 'Omar Raza', 'Shashwat Singh'],
                 '2020': ['Aditya Rasal', 'Tanya Talreja', 'Aadya Deshpande', 'Atharv Kurde', 'Naseer Jamadar']}.items():
    for n in names: YEAR[n] = y
for n in ('Harsh Raju Ahire', 'Aditya Rajkumar Patil', 'Aditya Vikram Farate'): YEAR[n] = '2025'
RESULTS = [(n, (f'NEET AIR {a}' if isinstance(a, int) else 'NEET') + f' · {sc}/720', c, YEAR.get(n, '')) for a, n, sc, c, _ in TOP] + [(n, 'JEE', c, '') for c, n, _ in ENG_TOP] + [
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

exec(open(os.path.join(os.path.dirname(__file__), 'v2_pages.py'), encoding='utf-8').read())
CSS_LINK = '<link rel="stylesheet" href="/v2/asmi-in/asmi.css?v=' + str(int(os.path.getmtime(__file__))) + '">'
# ---------- WhatsApp prefilled messages (CRM matches on exact wording; edit only here) ----------
from urllib.parse import quote
def encodeURIComponent(t): return quote(t, safe="-_.!~*'()")   # same output as JavaScript's encodeURIComponent
WA_NUMBER = '917410019074'          # main ASMI WhatsApp number (all other buttons)
CRM_TEST_NUMBER = '918591219077'    # CRM test number, LOCAL TESTING ONLY
USE_CRM_TEST_NUMBER = False         # switch back: set to False (or set CRM_TEST_NUMBER = WA_NUMBER)
TEST_BUTTONS_NUMBER = CRM_TEST_NUMBER if USE_CRM_TEST_NUMBER else WA_NUMBER
WA_MESSAGES = {
    'float': 'Hi ASMI, I visited your website and need help with admissions.',
    'downloads_updates': 'Hi ASMI, I want free exam updates on WhatsApp.',
    'neet_booklet': 'Hi ASMI, please send me the free NEET cutoff booklet, round-wise.',
    'exam_updates': 'Hi ASMI, I want free exam updates on WhatsApp.',
    'general': 'Hi ASMI, I visited your website and need help with admissions.',
}
# reminder / update buttons whose old text is replaced by WA_MESSAGES['exam_updates'] (CRM Reminders flow)
WA_TO_EXAM_UPDATES = [
    'Hi ASMI, please send me counselling date reminders.',                                  # "Get reminders"
    'Hi ASMI, please send me new medical cutoff PDFs and lists after every round.',         # downloads/medical "WhatsApp me updates"
    'Hi ASMI, please send me new engineering cutoff PDFs and lists after every round.',     # downloads/engineering "WhatsApp me updates"
    'Hi ASMI, please send me exam and counselling date reminders.',                         # exam-calendar "WhatsApp reminders"
    'Hi ASMI, please send me medical exam and counselling date reminders.',
    'Hi ASMI, please send me engineering exam and counselling date reminders.',
    'Hi ASMI, please send me new NEET / JEE notices and dates on WhatsApp.',                # news "Get alerts on WhatsApp"
]
def wa_link(number, msg): return f'https://wa.me/{number}?text={encodeURIComponent(msg)}'
def wa_messages(rel, s):
    # floating button on every page
    s = re.sub(r'<a class="wa-float" href="https://wa\.me/\d+(?:\?text=[^"]*)?"',
               lambda m: f'<a class="wa-float" href="{wa_link(TEST_BUTTONS_NUMBER, WA_MESSAGES["float"])}"', s)
    # message-only changes (numbers kept as they are)
    for old_msg in WA_TO_EXAM_UPDATES:
        s = re.sub(r'(href="https://wa\.me/\d+)\?text=' + re.escape(encodeURIComponent(old_msg)) + '"',
                   lambda m: f'{m.group(1)}?text={encodeURIComponent(WA_MESSAGES["exam_updates"])}"', s)
    # every WhatsApp button with no prefilled text gets the general message
    s = re.sub(r'(href="https://wa\.me/\d+)"', lambda m: f'{m.group(1)}?text={encodeURIComponent(WA_MESSAGES["general"])}"', s)
    # TEST: every WhatsApp button goes to the CRM test number (messages untouched)
    if USE_CRM_TEST_NUMBER:
        s = re.sub(r'https://wa\.me/\d+', f'https://wa.me/{CRM_TEST_NUMBER}', s)
    else:   # put any test-number links back on the main number (branch links are added later)
        s = s.replace(f'https://wa.me/{CRM_TEST_NUMBER}', f'https://wa.me/{WA_NUMBER}')
    if rel == 'downloads/index.html':   # /downloads/ only
        # "WhatsApp me updates" button
        s = re.sub(r'(<a class="btn btn--cta btn--on-dark" href=")https://wa\.me/\d+(?:\?text=[^"]*)?("[^>]*data-track-place="downloads">)',
                   lambda m: f'{m.group(1)}{wa_link(TEST_BUTTONS_NUMBER, WA_MESSAGES["downloads_updates"])}{m.group(2)}', s)
        # "NEET cutoff booklet, round-wise" resource button (message unchanged)
        neet_q = '?text=' + encodeURIComponent(WA_MESSAGES['neet_booklet'])
        s = re.sub(r'(class="dl-item__wa" href=")https://wa\.me/\d+' + re.escape(neet_q) + '"',
                   lambda m: f'{m.group(1)}{wa_link(TEST_BUTTONS_NUMBER, WA_MESSAGES["neet_booklet"])}"', s)
    return s

changed = 0
for d, _, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(d, f); s0 = s = open(p, encoding='utf-8').read()
        s = re.sub(r'<link rel="stylesheet" href="/v2/asmi-in/asmi\.css[^"]*">', '', s)
        s = s.replace('</head>', CSS_LINK + '</head>', 1)
        s = s.replace('91XXXXXXXXXX', '917410019074')
        s = extra(p, s)
        s = wa_messages(os.path.relpath(p, ROOT).replace(os.sep, '/'), s)
        s = put(s, 'ticker', r'<span class="topbar__week">.*?</span>\s*</span>(?=\s*<a class="topbar__calendar")', TICKER)
        s = re.sub(r'<a class="asmi-branch-wa"[^>]*>.*?</a>', '', s, flags=re.S)
        for city, n in BR.items():
            def fix(m, n=n, city=city):
                inner = re.sub(r'\+91 [\d ]+\d', '', m.group(3))
                return (f'{m.group(1)}+91{n}{m.group(2)}{inner}{pretty(n)}</a>'
                        f'<a class="asmi-branch-wa" href="https://wa.me/91{n}?text={city.replace(" ", "%20")}%20branch%3A%20I%20need%20admission%20guidance" '
                        f'target="_blank" rel="noopener" aria-label="WhatsApp {city} branch">{WA_ICON}WhatsApp</a>')
            s = re.sub(rf'(<a class="branch__phone" href="tel:)\+91\d+("[^>]*data-track-place="{re.escape(city)}"[^>]*>)(.*?)</a>', fix, s, flags=re.S)
            slug = city.lower().replace('. ', '-').replace(' ', '-')
            s = re.sub(rf'(<a href="tel:)\+91\d+("[^>]*data-track-place="contact-{slug}"[^>]*>)(.*?)</a>', fix, s, flags=re.S)
        s = put(s, 'toppers-mq', r'(?<=<div class="marquee">\s)\s*<ul class="marquee__track">.*?</ul>',
                f'<ul class="marquee__track">{toppers()}</ul>')
        s = put(s, 'toppers-ss', r'<ul class="ss-toppers"[^>]*>.*?</ul>',
                f'<ul class="ss-toppers">{toppers()}</ul>')
        s = re.sub(r'(<h2 class="ss-block__title">NEET toppers we counselled</h2>)', r'\1', s)
        if 'marquee--reviews' in s or '<!--asmi:rev-med-->' in s:
            rel = os.path.relpath(p, ROOT).split(os.sep)[0]
            A1, A2 = (MED_T[:5], MED_T[5:]) if rel == 'medical' else (ENG_T[:3], ENG_T[3:]) if rel == 'engineering' else (MED_T, ENG_T)
            s1, s2 = ('med', 'med') if rel == 'medical' else ('eng', 'eng') if rel == 'engineering' else ('med', 'eng')
            s = put(s, 'rev-med', r'(?<=<div class="marquee marquee--reviews">)\s*<ul class="marquee__track">.*?</ul>',
                    f'<ul class="marquee__track">{reviews(A1, s1)}</ul>')
            s = put(s, 'rev-eng', r'(?<=<div class="marquee marquee--reviews marquee--reverse">)\s*<ul class="marquee__track">.*?</ul>',
                    f'<ul class="marquee__track">{reviews(A2, s2)}</ul>')
            s = s.replace('<p class="proof__label" data-reveal>What families say on Google</p>',
                          '<p class="proof__label" data-reveal>Straight from our students</p>')
        if '<ul class="ss-reviews"' in s or '<!--asmi:ss-rev-->' in s:
            s = put(s, 'ss-rev', r'<ul class="ss-reviews"[^>]*>.*?</ul>',
                    '<ul class="ss-reviews">' + ('' if '/engineering/' in p else reviews(MED_T, 'med')) + ('' if '/medical/' in p else reviews(ENG_T, 'eng')) + '</ul>')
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
a.asmi-branch-wa{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:#25D366;color:#fff!important;font-size:13px;font-weight:600;text-decoration:none}
a.asmi-branch-wa:hover{background:#1ebe5a}
.branch__meta{flex-wrap:wrap;gap:8px}
.asmi-topper__meta{font-size:12px;opacity:.85}
.proof__toppers .marquee__track{animation-duration:160s!important}
.ss-toppers{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.ss-toppers .topper{width:auto!important;max-width:none!important}
.topper--top a.asmi-branch-wa{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:#25D366;color:#fff!important;font-size:13px;font-weight:600;text-decoration:none}
a.asmi-branch-wa:hover{background:#1ebe5a}
.branch__meta{flex-wrap:wrap;gap:8px}
.asmi-topper__meta{color:rgba(255,255,255,.8)}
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
open(f'{ROOT}/asmi-in/asmi.css', 'a').write(EXTRA_CSS)
print('pages changed', changed, '| ticker events', len(evs))
