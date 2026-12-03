#!/usr/bin/env python3
"""Generates the redesign preview pages. Run: python3 nextjs-sandbox/redesign-src/build.py"""
import os, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "redesign")
B = "/redesign"
PHONE = "+91 74100 19074"

BRANCHES = [("Mumbai","42, 4th Floor, A Wing, Silver Astra, J.B. Nagar, Andheri East","4.9","7410019077","https://maps.app.goo.gl/1UQpxoTs4msmVXiH8"),
 ("Pune","Business Guild Complex, Office No. 302, 3rd Floor, Law College Road","4.9","7410013458","https://maps.app.goo.gl/F47RuGGUSPM7GdFC6"),
 ("Thane","411, 4th Floor, Shah Avenue, Gokhale Road, Naupada, Thane West","5.0","7410019075","https://maps.app.goo.gl/9va5LoADHXwLUwBq9"),
 ("Kolhapur","B-203, Muktashram Appt., 7th Lane, Rajarampuri","4.8","7057575833","https://maps.app.goo.gl/jSrHArpXM68qnW8"),
 ("Sangli","Flat No. 6, Satya Apartment, Vishrambag Chowk","4.8","7410019076","https://maps.app.goo.gl/Qp7eRwXWpkiqRSSq5"),
 ("Chh. Sambhajinagar","Shrinidhi Building, Plot No. 95, Shrey Nagar, Kalda Corner","5.0","8484980032","https://maps.app.goo.gl/CWfPiaVhi7tL7cSx9")]
GAPS = []
CUR = [""]
def miss(label, who="ASMI"):
    GAPS.append((CUR[0], label, who))
    return f'<span class="miss">MISSING: {label}</span>'

_n = [0]
def sec(name, body, cls="", note=""):
    _n[0] += 1
    n = f'<div class="note">Review note: {note}</div>' if note else ""
    return (f'<section class="s {cls}" id="s{_n[0]}"><span class="tag">{_n[0]}. {name}</span><div class="wrap">{body}{n}</div></section>\n')

def faq(items):
    return '<div class="faq">' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in items) + "</div>"

def cards(items, cols="c3", cls=""):
    return f'<div class="cards {cols}">' + "".join(f'<div class="card {cls}">{i}</div>' for i in items) + "</div>"

def steps(items, cols="c5"):
    return f'<div class="cards {cols}">' + "".join(f'<div class="card"><span class="num">{i+1}</span><h3>{t}</h3><p>{d}</p></div>' for i,(t,d) in enumerate(items)) + "</div>"

def mistakes(items, cols="c2"):
    return f'<div class="cards {cols}">' + "".join(f'<div class="card mistake"><small>Worried</small><h3>&ldquo;{q}&rdquo;</h3><p>{a}</p></div>' for q,a in items) + "</div>"

def finder(kind):
    if kind == "med":
        f = [("Course","MBBS / BDS","BAMS","BHMS"),("NEET rank","e.g. 45000"),("Home state","Maharashtra"),("Category","Open")]
        lab = ["Course","NEET rank","Home state","Category"]
        title = "How many medical colleges can I get with my NEET rank?"
        opts = ["<option>MBBS / BDS</option><option>BAMS</option><option>BHMS</option>", None,
                "<option>Maharashtra</option><option>Other state</option>", "<option>Open</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>"]
        rk = "NEET All India Rank"
    else:
        lab = ["Exam","Rank","Home state","Category"]
        title = "Which engineering colleges can I get with my rank?"
        opts = ["<option>JEE Main</option><option>JEE Advanced</option><option>MHT-CET</option>", None,
                "<option>Maharashtra</option><option>Other state</option>", "<option>Open</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>"]
        rk = "Your rank"
    cells = ""
    for l,o in zip(lab,opts):
        field = f'<input placeholder="{rk}" inputmode="numeric">' if o is None else f"<select>{o}</select>"
        cells += f"<div><label>{l}</label>{field}</div>"
    return (f'<h2>{title}</h2><p class="lead">Free. See the count, then unlock names, cutoffs and fees.</p>'
            f'<form class="finder" onsubmit="location.href=\'{B}/rank-result/\';return false">{cells}<button class="btn primary" type="submit">Show my colleges</button></form>')

def cta_band(text, sub):
    return (f'<div class="cta"><div><h2>{text}</h2><p class="lead">{sub}</p></div>'
            f'<div><a class="btn primary" href="#">Book free session</a> <a class="btn" href="#" style="background:transparent;color:#fff;border-color:#fff">WhatsApp a counsellor</a></div></div>')

def tools_block(kind):
    items = ["<h3>Rank to colleges</h3><p>See every college your rank can reach.</p>",
             "<h3>Cutoff explorer</h3><p>Round-wise closing ranks, quotas and fees.</p>",
             "<h3>Preference list builder</h3><p>Order your choices and download a PDF.</p>",
             "<h3>Alerts and tutorials</h3><p>Deadlines on WhatsApp and form-filling videos.</p>"]
    return ('<div class="cards c2" style="align-items:center"><div><div class="eyebrow">The ASMI admission tool</div><h2>See your colleges, cutoffs and choices in one place. Start free.</h2>'
            + "".join(f'<div class="card" style="margin-bottom:10px">{i}</div>' for i in items)
            + '<a class="btn primary" href="' + B + '/rank-result/">Try it free</a> <a class="btn" href="#" style="background:transparent;color:#fff;border-color:#fff">Watch a 60-sec demo</a></div>'
            '<div class="ph tall">Visual: product screenshot (laptop + phone)</div></div>')

PLANS_STRIP = (
 '<h2>Start free. Unlock more only when you need it.</h2><p class="lead">Check your rank, then choose the full ASMI tool or a personal counsellor.</p>'
 '<a class="btn dark" href="'+B+'/packages/">See packages</a> <a class="btn" href="'+B+'/rank-result/">Find my colleges free</a>')

def page(path, title, desc, body, active=""):
    _n[0] = 0
    def nav(href,label,key):
        a = ' style="color:var(--teal);border-bottom:3px solid var(--y)"' if key and key==active else ""
        return f'<a href="{href}"{a}>{label}</a>'
    menu = (nav(B+"/medical/","Medical","med")+nav(B+"/engineering/","Engineering","eng")+nav("#","Colleges","")+nav("#","Success Stories","")+
            nav("#","Seminars","")+nav("#","Resources","")+nav("#","About","")+nav(B+"/packages/","Packages","pk"))
    branches = "".join(f'<div><b style="color:#fff">Admission counselling in {c}</b><br>{a} <span class="miss">PIN?</span><br>{r} on Google* &middot; <a href="tel:{ph}" style="display:inline;color:var(--y)">{ph}</a> &middot; <a href="{mp}" style="display:inline">Directions</a></div>' for c,a,r,ph,mp in BRANCHES)
    foot = f'''<footer class="footer"><div class="wrap"><div class="fgrid">
<div><h4>Medical</h4><a href="#">NEET UG counselling</a><a href="#">NEET PG counselling</a><a href="#">MBBS admission</a><a href="#">BDS, BAMS, BHMS, BPTh</a><a href="#">Maharashtra state quota</a><a href="#">MBBS cutoffs</a></div>
<div><h4>Engineering</h4><a href="#">JEE counselling</a><a href="#">JoSAA and CSAB</a><a href="#">MHT-CET CAP counselling</a><a href="#">BITSAT, VITEEE, NMIMS</a><a href="#">IIT, NIT, COEP, VJTI cutoffs</a></div>
<div><h4>ASMI</h4><a href="#">About us</a><a href="#">Success stories</a><a href="{B}/packages/">Packages</a><a href="#">Seminars</a><a href="#">Career assessment test</a></div>
<div><h4>Help</h4><a href="#">FAQs</a><a href="#">Exam and notification calendar</a><a href="#">Free downloads</a><a href="#">Student login</a><a href="#">Privacy and terms</a></div></div>
<div class="branches" style="grid-template-columns:repeat(3,1fr)"><div style="grid-column:1/-1;color:#fff"><b>Branches &middot; Monday to Saturday, 10 am to 7 pm &middot; Counselling also on phone, WhatsApp and Zoom across India</b></div>{branches}</div>
<div class="disc">ASMI Youth Career Advisor LLP is a private admission counselling firm and is not affiliated with MCC, DGHS, NTA, JoSAA, CSAB or the State CET Cell. Seats are allotted only through official counselling. &copy; 2027 ASMI Career. <b>PREVIEW: design draft, figures and prices are placeholders where marked.</b></div></div></footer>'''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{B}/assets/styles.css"></head><body>
<div class="topbar"><div class="wrap"><span>This week: JEE Main session 1 correction &middot; KLEEE last date 2 Dec &middot; <a href="#">Exam and notification calendar</a></span><span>Call {PHONE} &middot; <a href="#">WhatsApp</a></span></div></div>
<header class="nav"><div class="wrap"><a class="logo" href="{B}/"><img src="/asmi-logo.png" alt="ASMI Career"></a>
<nav class="menu" id="menu">{menu}</nav><div class="navcta"><a class="login" href="#">Student login</a><a class="btn dark sm" href="#">Book free session</a></div><button class="burger" id="burger" aria-label="Menu">&#9776;</button></div></header>
{body}{foot}<button class="rv" id="rv">Review mode</button><script src="{B}/assets/app.js"></script></body></html>'''

def write(rel, content):
    d = os.path.join(ROOT, rel); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(content)

STATS = lambda a,b,c: '<div class="stats">' + "".join(f'<div class="stat"><b>{x}</b><span>{y}</span></div>' for x,y in (a,b,c)) + "</div>"

# ---------------- shared real content (from the live site source) ----------------
TOPPERS = [("AIR 1","Varunchakravarti Bora","NEET 2023, score 720","varunchakravarti-bora"),("AIR 52","Umayma Malbari","KEM Mumbai","umayma-malbari"),
 ("AIR 91","Soham Gaykar","AIIMS Delhi","soham-gaykar"),("AIR 123","Maulik Patel","KEM Mumbai","maulik-patel"),("AIR 208","Sammed Patil","MAMC Delhi","sammed-patil"),
 ("AIR 1053","Satyajit Jagtap","AIIMS Raipur","satyajit-jagtap"),("AIR 1315","Kartik Satpute","AIIMS Nagpur","kartik-satpute"),("AIR 1622","Amit Honmore","AIIMS Bhopal","amit-honmore")]
def toppers(n=8, cols="c4"):
    return f'<div class="cards {cols}">' + "".join(f'<div class="card tc"><img class="av" src="/testimonials/{img}.jpg" alt="{nm}"><div><b>{air}</b><br>{nm}<small>{col}</small></div></div>' for air,nm,col,img in TOPPERS[:n]) + '</div>'
MED_TESTI = [("Renuka Bhandari","Armed Forces Medical College, Pune","renuka-bhandari","I owe my success in securing admission to AFMC, Pune, to the unwavering support of ASMI Career and Sharang Sir. Their tailored guidance during the interview and test preparation, along with connections to seniors, played a pivotal role."),
 ("Aditi Sawant","AIIMS Delhi","aditi-sawant","Navigating the AIIMS admission process as an OCI student was daunting. However, ASMI Career and Sharang Sir's expertise in eligibility requirements and document verification ensured I overcame every hurdle to earn my spot at AIIMS Delhi."),
 ("Shivansh Siingh","Seth GS Medical College, Mumbai","shivansh-siingh","Achieving a NEET score of 691 was great, but figuring out the right college was another challenge. Thanks to Anish Sir's insightful advice and ASMI's meticulous handling of paperwork and updates, I secured Seth GS Medical College.")]
ENG_TESTI = [("Harsh Raju Ahire","B.Tech Mechanical, IIT Bombay (JEE Advanced 2025)","Getting into IIT Bombay was a dream come true. ASMI Career played a crucial role with their timely guidance, clear strategy, and focused counselling, making the entire process smooth and stress-free."),
 ("Aditya Rajkumar Patil","B.Tech Civil, IIT Madras","ASMI Career provided structured and timely guidance throughout my preparation and counselling journey. Their clarity in choice filling and continuous support helped me secure Civil Engineering at IIT Madras with confidence."),
 ("Aditya Vikram Farate","B.Tech CSE, COEP Pune","ASMI Career's expert counselling helped me make the right decision at the right time. Their deep understanding of cut-offs and preferences guided me to CSE at COEP.")]
def testi_cards(rows, eng=False):
    out=""
    for r in rows:
        if eng:
            nm,col,q=r; av='<div class="av">'+"".join(w[0] for w in nm.split()[:2])+'</div>'
        else:
            nm,col,img,q=r; av=f'<img class="av" src="/testimonials/{img}.jpg" alt="{nm}">'
        out+=f'<div class="card tc">{av}<div><b>{nm}</b><small>{col}</small><q>&ldquo;{q}&rdquo;</q></div></div>'
    return f'<div class="cards c3">{out}</div>'
COLLEGES_JOINED = ["AIIMS Delhi","Seth GS Medical Mumbai","Grant Medical College","KMC Manipal","DY Patil Pune","Kasturba Medical","JIPMER","BHU Medical","GMC Nagpur","AIIMS Nagpur","Maulana Azad","AFMC Pune","KEM Mumbai","AIIMS Raipur","AIIMS Bhopal","IIT Bombay","IIT Madras","COEP Pune"]
def joined(): return '<div class="chips">'+"".join(f"<span>{c}</span>" for c in COLLEGES_JOINED)+'</div>'
MED_FAQ = [("What is NEET counselling and how does ASMI help?","NEET counselling is the process of selecting and filling college preferences after your NEET result. ASMI assigns you a dedicated counsellor who builds your personalised preference list, tracks every deadline, and guides you through every round (MCC AIQ, MH State quota and open states) until you are admitted."),
 ("How is ASMI different from free YouTube advice?","YouTube gives general information for a general student. ASMI gives you a personalised strategy built on your specific rank, category, state domicile, budget and target colleges, with a real counsellor available on WhatsApp throughout the process."),
 ("Does ASMI cover both Maharashtra State quota and All India quota?","Yes. MH State quota (85% seats), MCC All India quota (15% seats), deemed university counselling, and open state counselling for Karnataka, Kerala, Telangana, Uttar Pradesh, Tamil Nadu and more."),
 ("What is the difference between MH State quota and All India quota?","85% of seats in Maharashtra government colleges are reserved for Maharashtra domicile students under MH State quota, run by the State CET Cell. The remaining 15% are All India Quota seats filled by MCC and open to students from any state. AIQ cutoffs are typically higher. ASMI helps you decide which to prioritise."),
 ("What if I don't get a seat after paying?","No counsellor can honestly guarantee a seat, because your rank is the primary factor. What ASMI provides is a complete, counsellor-built strategy for your rank, category and preferences."),
 ("Can parents stay updated throughout the process?","Yes. Parents receive WhatsApp updates at every stage: round results, deadline reminders, document checklists, seat matrix releases, allotment results and reporting date alerts."),
 ("Does ASMI help with open state colleges outside Maharashtra?","Yes. ASMI has detailed data on open state counselling in Karnataka, Kerala, Telangana, Andhra Pradesh, Uttar Pradesh, Tamil Nadu and more. If your Maharashtra options are limited at your rank, open states can widen your choices.")]
ENG_FAQ = [("What is JoSAA counselling?","JEE counselling is the process of filling preferences for engineering colleges through JoSAA after your JEE result. ASMI supports you end to end across JoSAA, CSAB and state CET rounds."),
 ("How is ASMI different from YouTube advice?","YouTube gives general advice. ASMI gives personalised guidance based on your exact rank, branch preference, domicile and budget. Counsellors track every JoSAA round for you and alert you in real time."),
 ("Can I take part in JoSAA and state CET counselling together?","Yes. We cover JoSAA for JEE Main and Advanced, CSAB, MHT-CET, KCET, TSEAMCET and 10+ other state CETs in one plan."),
 ("What if I don't get my preferred college in the first round?","We guide you through every available round including CSAB and institutional rounds, and help you evaluate upgrade options and alternative branches."),
 ("Can parents stay updated?","Yes. We send WhatsApp updates to both student and parents after every JoSAA round.")]
PLAN_FAQ_PRICE = ("How much does ASMI cost?","Free: &#8377;0. Digital full tool: &#8377;4,999. 1-on-1 counselling with a personal counsellor: &#8377;30,000. "+"<span class='miss'>CHECK: the live site lists &#8377;10,000 to &#8377;30,000 by branch and &#8377;60,000 for NRI/management quota</span>")
SERVICES = [("Medical admission guidance","Start-to-end guidance, detailed college information (fees, location, ranking), Mop-Up and Stray Vacancy round guidance, seminars on MH State and AIQ rules."),
 ("One-on-one personalised counselling","Sessions on your rank, category, domicile, fees and goals. Backup options across MBBS, BDS, BAMS, BHMS, BPTh. Separate sessions for parents."),
 ("Personalised preference list","Built for every round, not a one-time template. Category-wise and round-wise cutoff mapping. Updated after each result."),
 ("Form filling","MH State CET Cell registration and preferences, MCC AIQ registration and preferences, Stray Vacancy forms. Extra states charged separately."),
 ("Document verification","Every certificate checked, a category-wise checklist, scanned PDF of each certificate, help obtaining missing certificates (caste validity, domicile)."),
 ("Alerts and helpline","Instant WhatsApp alerts for registration, seat matrix and allotment; deadline reminders 48 and 24 hours ahead; direct WhatsApp access to your counsellor; central helpline 7410019074."),
 ("Post-allotment support","Advice on accepting, upgrading or waiting; reporting process; hostel information; bond and stipend details; final document check.")]
def photos(n):
    return '<div class="cards c3">'+"".join(f'<img class="photo" src="/images_events/seminar-0{i}.jpg" alt="ASMI seminar">' for i in range(1,n+1))+'</div>'
TOOL_LINKS = {"cut":"/tools/cutoff-explorer","rank":"/tools/rank-predictor/","docs":"/tools/documents-checklist/","book":"/ASMI_Career_Cutoff_Booklet.pdf"}

# ---------------- HOME ----------------
CUR[0]="home"; _n[0]=0
home = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">NEET and JEE admission counselling</div><h1>NEET and JEE admission counselling, so the seat you earned is the seat you get.</h1>'
 '<p class="lead">You did the hard part. Now come the rounds, quotas, deposits and deadlines. One ASMI counsellor plans every round with you, from rank day to reporting day.</p>'
 '<p><b>Which exam did you give?</b></p><a class="btn dark" href="'+B+'/medical/"><b>NEET</b> &middot; Medical counselling<br><small>MBBS, BDS, BAMS, BHMS and more</small></a> '
 '<a class="btn dark" href="'+B+'/engineering/"><b>JEE / CET</b> &middot; Engineering counselling<br><small>JoSAA, CSAB, MHT-CET CAP</small></a>'
 + STATS(("25,000+","admissions (live site figure)"),("AIR 1","NEET 2023, score 720"),("4.9","on Google")) +
 '</div><div class="ph tall vid">'+miss("60-90 sec ASMI intro video")+'</div></div>',"hero",
 "Live site says 25,000+ admissions (medical) and 10,000+ (engineering), 11+ years, founded 2014. Your team said 40,000+ since 2016. Pick one set of numbers.")
home += sec("Rank lookup", finder("med").replace("medical colleges","colleges").replace("NEET rank","rank"), "mint",
 "One box for both NEET and JEE. Alternative: two tabs.")
home += sec("Why ASMI exists",
 '<div class="cards c2" style="align-items:center"><div><div class="eyebrow">Why ASMI exists</div><h2>Every year, good ranks lose good seats. Not in the exam. In the counselling.</h2>'
 '<p>In 2014, founder Anish Kulkarni saw it first hand. The admission process was opaque, agents were charging &#8377;5 to 10 lakh for &ldquo;guaranteed&rdquo; seats that did not exist, and good scores ended up in the wrong colleges.</p>'
 '<p>ASMI was built to fix this, with real counsellors, verified data and a commitment to stay with every student until they report to their allotted college.</p></div>'
 '<div><img class="photo" style="height:260px;object-position:top" src="/images_events/Anish.jpg" alt="Anish Kulkarni"><p style="margin-top:10px"><b>Anish Kulkarni</b>, Founder and Director<br><span class="miss">OPTIONAL: short founder quote</span></p></div></div>'
 + '<div class="cards c4" style="margin-top:22px">'+"".join(f'<div class="card"><h3>{a}</h3><p>{b}</p></div>' for a,b in (("24 to 72 hrs","deadlines close fast, with no extension"),("&#8377;1 to 5 lakh","deposit lost on a wrong cancellation"),("&#8377;5 to 10 lakh","asked by agents for a &ldquo;guaranteed&rdquo; seat"),("6 branches","across Maharashtra, counselling all India")))+'</div>', "")
home += sec("Common mistakes", '<h2>NEET and JEE counselling mistakes families fear most, and how we prevent each one</h2>' + mistakes([
 ("Wrong preference order and the seat is lost forever.","Counsellor-built preference list, right colleges, right order, submitted on time."),
 ("Deadlines close in 24 to 72 hours.","WhatsApp alerts for every round deadline, sent the moment it opens."),
 ("An agent asked &#8377;5 to 10 lakh for a guaranteed seat.","Only verified official portals. No middlemen. Transparent pricing."),
 ("Cancelling a deposit can cost &#8377;1 to 5 lakh.","Full guidance on bonds, deposits and refund eligibility upfront."),
 ("We did not know about open state colleges.","Complete open state analysis: Karnataka, Kerala, Telangana, UP, Tamil Nadu and more."),
 ("A wrong or missing document at reporting.","Document verification, with a scanned PDF of every certificate.")],"c3"), "ivory")
home += sec("Counselling process", '<h2>One counsellor. Official data. Every round. Parents in the loop.</h2>' + steps([
 ("Free session","We analyse your rank, category, domicile and budget, and show your honest options."),("Documents verified","Every certificate checked before the process begins."),
 ("Personal preference list","Built for you and rebuilt every round."),("Forms filled and verified","MH State, MCC AIQ and open states. No errors, no rejections."),
 ("Allotment to reporting","Upgrade or lock, then we stay until you report to college.")]))
home += sec("Product", tools_block("home"), "dark",
 "Live tools exist today: Cutoff Explorer, Rank Predictor, Documents Checklist. Product screenshot and 60-sec demo video still needed.")
home += sec("Results", '<h2>Seats our students took, from AIIMS to IIT Bombay</h2>' + toppers(4) +
 '<h3 style="margin-top:26px">Colleges our students have joined</h3>' + joined() +
 '<div class="stats" style="gap:50px;margin-top:24px">'+"".join(f'<div class="stat"><b>{a}</b><span>{b}</span></div>' for a,b in (("25,000+","admissions guided"),("10,000+","engineering admissions"),("11+","years"),("6","branches")))+'</div>'
 '<p style="margin-top:18px">'+miss("Institution-wise counts (AIIMS, IIT, NIT, COEP, VJTI, Govt/Private MBBS seats)")+' '+miss("Video testimonials from students or parents")+'</p>', "mint")
home += sec("Student stories", '<h2>In their own words</h2>' + testi_cards(MED_TESTI))
home += sec("Choose your situation", '<h2>Find your situation</h2>' + cards([
 "<h3>I just got my NEET result</h3><p>Rank to colleges, quotas, next dates.</p>","<h3>I'm a JEE or MHT-CET student</h3><p>JoSAA, CSAB and CAP in one plan.</p>",
 "<h3>I'm a parent and I want to understand</h3><p>Plain explanations, no jargon.</p>","<h3>My score is lower than I hoped</h3><p>Realistic options, including private, deemed and open states.</p>",
 "<h3>I'm looking at BAMS, BHMS, BDS or BPTh</h3><p>All streams covered in one plan.</p>","<h3>This is my second attempt</h3><p>Strategy for repeaters.</p>"],"c3"), "ivory",
 "Wireframe content; no equivalent exists on the live site.")
home += sec("Services", '<h2>Admission counselling services, from rank to allotment letter</h2>' + cards([f"<h3>{t}</h3><p>{d}</p>" for t,d in SERVICES[:6]],"c3"), "",
 "Taken from the live Services page. MoM asked for a short description of each: please trim or approve.")
home += sec("Packages", PLANS_STRIP, "mint")
home += sec("Seminars and downloads", '<div class="cards c2"><div><h2>Free counselling seminars and webinars</h2>'
 '<div class="card" style="margin-bottom:10px"><b>28 Jun 2026</b> &middot; Thane seminar <span class="miss">past</span></div><div class="card" style="margin-bottom:10px"><b>5 Jul 2026</b> &middot; Vile Parle seminar <span class="miss">past</span></div>'
 '<p>'+miss("2027 seminar and webinar schedule")+'</p></div>'
 '<div><h2>Free downloads</h2>'+cards(["<a href='"+TOOL_LINKS["book"]+"'>ASMI Career Cutoff Booklet (PDF)</a>","<a href='"+TOOL_LINKS["docs"]+"'>Documents checklist (interactive)</a>","<a href='"+TOOL_LINKS["cut"]+"'>Cutoff Explorer</a>","<span>JoSAA round-wise cutoff PDF 2025 "+miss("JoSAA round-wise cutoff PDF 2025 (file)")+"</span>"],"c1")+'</div></div>'
 '<h3 style="margin-top:22px">From our seminars</h3>'+photos(3))
home += sec("FAQs", '<h2>Admission counselling FAQs</h2>' + faq(MED_FAQ[:5]+[PLAN_FAQ_PRICE]), "mint")
home += sec("Closing CTA", cta_band("Got your rank? Talk to us before you fill a single choice.","Free 30-minute session with a counsellor. No payment, no obligation."), "dark")
write("", page("", "ASMI Career: NEET and JEE admission counselling (preview)", "Preview of the redesigned ASMI Career homepage.", home))

# ---------------- MEDICAL ----------------
CUR[0]="medical"; _n[0]=0
med = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">NEET UG and PG counselling</div><h1>NEET counselling for MBBS, BDS and AYUSH: your score took two years, your seat takes the right choices.</h1>'
 '<p class="lead">We turn your NEET rank into a clear plan: which quota, which colleges, in what order, at what cost. Then we go through every round with you until you report to college.</p>'
 '<a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="'+B+'/rank-result/">See colleges for my rank</a>'
 + STATS(("AIR 1","NEET 2023, score 720"),("25,000+","admissions guided"),("4.9","on Google")) + '</div><div class="ph tall vid">'+miss("Hero video: parent and student")+'</div></div>',"hero",
 "Wireframe said '400+ govt MBBS seats in 2025'. The live site has no such figure, so I removed it.")
med += sec("Rank lookup", finder("med"), "mint")
med += sec("Courses", '<h2>Not just MBBS. Every course your NEET score can open.</h2>' + cards(
 [f"<h3>{c}</h3><p>{d}</p>" for c,d in (("MBBS","Govt, private, deemed, AIIMS, JIPMER"),("BDS","Dental colleges across India"),("BAMS","Ayurveda"),("BHMS","Homeopathy"),("BUMS","Unani"),("BPTh","Physiotherapy"),("BVSc","Veterinary"),("Nursing and allied",miss("confirm: does ASMI counsel for Nursing?")))],"c4"),"",
 "BAMS, BHMS, BDS, BPTh, BVSc are confirmed on the live site. BUMS and Nursing come from the wireframe.")
med += sec("Product", tools_block("med"), "dark")
med += sec("Quotas", '<h2>State quota, All India quota and open states, explained simply</h2><p class="lead">Most students qualify for more than one process. Registering for the right ones, in the right order, is where seats are won or lost.</p>' + cards([
 "<h3>Maharashtra state quota (85%)</h3><p>85% of seats in Maharashtra government colleges for Maharashtra domicile students, run by the State CET Cell. Also covers private and deemed colleges in the state.</p>",
 "<h3>All India quota (MCC, 15%)</h3><p>15% of government seats, filled by MCC and open to every state. Cutoffs are typically higher. Includes AIIMS (20 campuses) and JIPMER.</p>",
 "<h3>Open states</h3><p>Karnataka, Kerala, Telangana, Andhra Pradesh, UP, Tamil Nadu, Haryana, Bihar and more. Can widen your choices if Maharashtra options are limited.</p>",
 "<h3>Deemed, NRI and management quota</h3><p>Private deemed university counselling, including management and NRI quota seats.</p>"],"c4"), "ivory")
med += sec("Common mistakes", '<h2>Why NEET counselling goes wrong, and how we stop it</h2>' + mistakes([
 ("Wrong preference order and the seat is lost forever.","Algorithm-optimised preference list submitted before the deadline."),("Deadlines close in 24 to 72 hours.","WhatsApp alerts for every round deadline, instantly."),
 ("Fake agents charge &#8377;5 to 10 lakh for guaranteed seats.","Only verified portals. No middlemen. Transparent pricing."),("Deposit cancellations can cost &#8377;1 to 5 lakh.","Guidance on bonds, deposits and refund eligibility upfront."),
 ("We missed open state college options.","Complete open state analysis: KA, KL, TS, UP, TN and more."),("Not understanding AIQ vs State quota.","Clear quota strategy based on score, category and domicile."),
 ("Wrong documents at reporting.","Complete document checklist and verification support.")],"c3"))
med += sec("Admission steps", '<h2>Your NEET admission, from rank to reporting, in 5 steps</h2>' + steps([
 ("Understand real cutoffs","Admission cutoffs and trends across India, before you decide anything."),("Chance assessment","A counsellor assesses your chances and you enrol for personalised support."),
 ("Documents and forms","Every certificate checked and scanned. Registration and preference forms filled for each round."),("Final college list","Built on rank, budget, city and course, counsellor-verified."),("Every round to reporting","Full support until your seat is confirmed and documents are submitted.")])
 + '<div class="cards c3" style="margin-top:18px"><div class="card"><h3>For parents</h3><p>Parent WhatsApp group and separate sessions for parents\' questions.</p></div><div class="card"><h3>Defence families</h3><p>'+miss("Defence quota content")+'</p></div><div class="card"><h3>Families abroad (OCI/NRI)</h3><p>Eligibility and document verification, remote counselling by phone and Zoom.</p></div></div>', "mint")
med += sec("Testimonials", '<h2>NEET toppers and families we counselled</h2>' + toppers(8)
 + '<div style="margin-top:24px">'+testi_cards(MED_TESTI)+'</div><div class="card hl" style="margin-top:18px"><h3>AIR 1, NEET 2023 (720/720): Varunchakravarti Bora</h3><p>&ldquo;After scoring 720 in NEET, I mistakenly chose only the All India Quota. I contacted Anish Sir, and with his excellent guidance, we reset the quota and added AIIMS Delhi. I advise all NEET aspirants to undergo proper counselling with ASMI Career when applying for Medical Admission.&rdquo;</p></div>'
 '<p style="margin-top:14px">'+miss("Video testimonials")+' '+miss("Google review link and review count")+'</p>', "")
med += sec("Packages", PLANS_STRIP, "mint")
med += sec("Cutoffs", '<h2>MBBS cutoffs and college guides</h2><p class="lead">Closing ranks by state, category, quota and college type, from official counselling data.</p>' + cards([
 "<a href='/tools/cutoff-explorer'>MBBS Cutoff Explorer (2025 data)</a>","<a href='/tools/rank-predictor/'>NEET Rank Predictor</a>","<a href='/medical/colleges'>Medical colleges directory</a>","<a href='/mcc-cutoff'>MCC All India quota cutoffs</a>","<a href='/mcc-seat-matrix'>MCC seat matrix</a>","<a href='/mcc-rank-allotment'>Rank-wise allotments</a>","<a href='/tools/documents-checklist/'>Documents checklist</a>","<a href='"+TOOL_LINKS["book"]+"'>Cutoff booklet (PDF)</a>"],"c4"),"",
 "These link to the live tools. Individual SEO pages (e.g. 'AIIMS cutoff') do not exist yet.")
med += sec("FAQs", '<h2>NEET counselling FAQs</h2>' + faq(MED_FAQ), "mint")
med += sec("Closing CTA", cta_band("Got your NEET rank? Let's plan your rounds before registration opens.","Free 30-minute session with a medical counsellor. No payment, no obligation."), "dark")
write("medical", page("medical","NEET counselling for MBBS, BDS and AYUSH (preview) | ASMI Career","Preview of the Medical page.", med, "med"))

# ---------------- ENGINEERING ----------------
CUR[0]="engineering"; _n[0]=0
eng = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">JEE, JEE Advanced and MHT-CET counselling</div><h1>JEE and MHT-CET counselling: every rank has a right college. We help you find yours.</h1>'
 '<p class="lead">Branch or college? Home city or NIT? We plan JoSAA, CSAB and MHT-CET CAP together, so one plan covers every route to a seat.</p>'
 '<p style="margin-top:18px"><a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="'+B+'/rank-result/">See colleges for my rank</a></p>'
 + STATS(("10,000+","engineering admissions"),("11+","years"),("4.9","on Google")) + '</div><div class="ph tall vid">'+miss("Hero video: engineering student")+'</div></div>',"hero",
 "Wireframe numbers replaced with live-site figures (10,000+ engineering admissions, 11+ years).")
eng += sec("Rank lookup", finder("eng"), "mint")
eng += sec("Timeline", '<h2>In Class 12? The best engineering admissions start in October.</h2>' + steps([("Oct to Nov","Prepare: exam registrations, documents."),("Dec to Mar","JEE Main sessions, MHT-CET registration."),("Jan to May","Exams, results, JEE Advanced."),("Jun to Sep","JoSAA, CSAB and CAP rounds.")],"c4")
 + '<p style="margin-top:14px"><a class="btn dark" href="/engineering/events">Open the exam calendar</a> '+miss("Exact 12th-class timeline (wireframe content, not on live site)")+'</p>', "")
eng += sec("Counselling routes", '<h2>JoSAA, CSAB and MHT-CET CAP counselling, planned as one</h2><p class="lead">Accept a seat early in one process and you may lose a better one in another. We time every move across all of them.</p>' + cards([
 "<h3>JoSAA</h3><p>JEE Main and Advanced. IITs, NITs, IIITs and GFTIs. Rounds 1 to 6 tracked.</p>","<h3>CSAB special rounds</h3><p>Central Seat Allocation Board special rounds: who qualifies and what to do.</p>",
 "<h3>MHT-CET CAP</h3><p>Maharashtra state counselling with home state vs other state quota strategy.</p>","<h3>Other states and private</h3><p>KCET, TSEAMCET and 10+ state CETs; deemed, NRI and management quota.</p>"],"c4")
 + '<div class="cards c3" style="margin-top:18px"><div class="card"><h3>Freeze</h3><p>Lock the current allotted seat. No more upgrades.</p></div><div class="card"><h3>Float</h3><p>Keep the current seat, try for better options.</p></div><div class="card"><h3>Slide</h3><p>Upgrade only within the same institute.</p></div></div>', "ivory")
eng += sec("Product", tools_block("eng"), "dark", "Live today: Branch Assessment (31 questions, AI report). JoSAA Cutoff Explorer, College Comparator and Rank Predictor show 'coming soon' on the live site.")
eng += sec("Preference list builder", '<div class="cards c2" style="align-items:center"><div><h2>Your preference list, built around what you want</h2><p>Some students want Computer Science anywhere. Some want COEP over any branch. Your counsellor ranks every choice by your priorities, your rank and cutoff trend.</p><a class="btn primary" href="#">Get my preference list</a></div>'
 '<table class="cmp"><tr><th>#</th><th>College and branch</th><th>Chance</th></tr><tr><td>1</td><td><span class="miss">sample row</span></td><td>Reach</td></tr><tr><td>2</td><td><span class="miss">sample row</span></td><td>Target</td></tr><tr><td>3</td><td><span class="miss">sample row</span></td><td>Target</td></tr><tr><td>4</td><td><span class="miss">sample row</span></td><td>Safe</td></tr></table></div>', "mint",
 "Real rows come from the cutoff data in a later phase.")
eng += sec("Common mistakes", '<h2>Engineering counselling mistakes we see every year</h2>' + mistakes([
 ("Wrong branch or college preference order.","Algorithm-optimised JoSAA preference list submitted before the deadline."),("JoSAA freeze, float and slide confusion.","A clear strategy explained for each round option."),
 ("Missing open state college options.","Complete state CET analysis: MH, KA, TS, AP and more."),("CSAB special round confusion.","Complete CSAB guidance: who qualifies and what to do."),
 ("Home state vs other state quota.","Clear domicile strategy for each state CET."),("Last-minute choice filling errors.","Real-time support during the choice filling window.")],"c3"))
eng += sec("Admission steps", '<h2>From JEE or CET rank to engineering seat</h2>' + steps([("JoSAA registration","Rank, category and priorities."),("Document upload","Checklist for engineering college reporting."),("Choice filling","Preference list, with a counsellor beside you."),("Seat allotment","Freeze, float or slide, decided with you."),("Institutional rounds","Last-chance institutional seat filling.")]), "ivory")
eng += sec("Success stories", '<h2>Students who got the branch they wanted</h2>' + testi_cards(ENG_TESTI, True)
 + '<p style="margin-top:14px">'+miss("Student photos for engineering testimonials")+' '+miss("Counts: IITs / NITs / COEP / VJTI admissions")+' '+miss("Video testimonials")+'</p>', "")
eng += sec("Packages", PLANS_STRIP, "mint")
eng += sec("Cutoffs", '<h2>IIT, NIT, COEP and VJTI cutoffs</h2><p class="lead">Round-wise opening and closing ranks, by branch and category.</p>' + cards([
 "<a href='/tools/cutoff-explorer.html'>Engineering Cutoff Explorer (JoSAA rounds, 2025 compare)</a>","<a href='/engineering/colleges'>Engineering colleges directory</a>","<a href='/engineering/resources'>JoSAA round-wise cutoff PDF 2025</a>","<a href='/engineering/events'>Exam notices and dates</a>"],"c4")
 + '<p style="margin-top:12px">'+miss("Individual cutoff pages: IIT Bombay, COEP, VJTI, etc. (SEO pages)")+'</p>')
eng += sec("FAQs", '<h2>JEE and MHT-CET counselling FAQs</h2>' + faq(ENG_FAQ+[PLAN_FAQ_PRICE]), "mint")
eng += sec("Closing CTA", cta_band("Got your JEE or CET result? Let's plan before registration opens.","Free 30-minute session with an engineering counsellor. No payment, no obligation."), "dark")
write("engineering", page("engineering","JEE and MHT-CET counselling (preview) | ASMI Career","Preview of the Engineering page.", eng, "eng"))

# ---------------- RANK RESULT ----------------
CUR[0]='rank-result'; _n[0]=0
rk = ('<div class="wrap"><div class="crumb">Home / Your college matches &nbsp;&middot;&nbsp; <b>Your details:</b> MBBS / BDS &middot; Rank 45,000 &middot; Maharashtra &middot; OBC &nbsp; <a href="'+B+'/medical/">Edit details</a></div></div>')
rk += sec("Result summary",
 '<div class="grid"><div><div class="eyebrow">Your result, based on last year\'s official closing ranks</div><h1>Good news. With rank 45,000 you have a real chance at about 120 colleges in 34 cities across 11 states.</h1>'
 '<div class="cards c3" style="margin:20px 0"><div class="card"><h3>18</h3><p>Government</p></div><div class="card"><h3>64</h3><p>Private</p></div><div class="card"><h3>38</h3><p>Deemed</p></div></div>'
 '<div class="cards c3"><div class="card hl"><h3>42</h3><p>through Maharashtra state quota</p></div><div class="card hl"><h3>31</h3><p>through All India quota (MCC)</p></div><div class="card hl"><h3>47</h3><p>in open states</p></div></div>'
 '<p style="margin-top:20px"><b>Your chances</b></p><div class="bar"><i style="width:33%;background:var(--teal)"></i><i style="width:46%;background:var(--y)"></i><i style="width:21%;background:#c9cfd9"></i></div><p style="font-size:14px;color:var(--muted)">40 strong chance &middot; 55 possible &middot; 25 reach</p></div>'
 '<div class="ph tall">Visual: India map shaded by matching colleges (no names) <span class="miss">Design asset to be made</span></div></div>', "hero",
 "SAMPLE DATA. Free result shows counts only, never college names, cutoffs or fees. Engineering variant: colleges and branches split by JoSAA, CSAB, CAP.")
rk += sec("Locked list", '<h2>Your 120 colleges</h2><p style="color:var(--muted)">Sorted by your chance</p><div class="locked">' + "".join('<div class="row"><span>%d</span><span>Government Medical College, ██████████</span><span>State quota &middot; ₹ ██,███</span><span>Closing ██████</span><span>Locked</span></div>'%i for i in range(1,7))
 + '<div class="gate"><h3>See every college: names, cutoffs, fees and bonds</h3><p style="color:var(--muted)">Unlock your full list, round-wise cutoffs and the preference list builder for the whole season.</p><a class="btn dark" href="#unlock">Unlock my full list</a> <a class="btn" href="#">Talk to a counsellor free</a><p style="font-size:13px;color:var(--muted);margin:12px 0 0">Takes 1 minute: sign in with your mobile number, then pay securely with Razorpay.</p></div></div>', "mint",
 "Rows are blurred dummy text, not real colleges. Counsellor option is for parents who won't pay online. If few matches, show 'Fewer MBBS options at this rank, but 60+ BAMS, BHMS and BPTh colleges match'.")
rk += sec("Plans", '<h2>Choose how you want to continue</h2>' + '<div class="cards c3">'
 '<div class="card plan"><h3>Free</h3><div class="price">&#8377;0</div><p>This summary, exam calendar, seminars and downloads.</p><span style="color:var(--muted)">You are here</span></div>'
 '<div class="card plan hl"><h3>Digital &middot; full tool</h3><div class="price">&#8377;4,999</div><p>Full college list with cutoffs, fees and bonds. Preference list builder and PDF. Alerts. AI doubt help. No personal counsellor.</p><a class="btn primary" href="#unlock">Unlock for &#8377;4,999</a></div>'
 '<div class="card plan dk"><span class="badge">Full personal support</span><h3>1-on-1 Counselling</h3><div class="price">&#8377;30,000</div><p>Everything in Digital, plus a personal counsellor who plans and fills every round with you.</p><a class="btn primary" href="#">Book free session</a></div></div><p><a href="'+B+'/packages/">Compare all packages</a></p>')
rk += sec("What happens after Unlock", '<h2 id="unlock">What happens after &ldquo;Unlock&rdquo;</h2><div class="cards c3">'
 '<div class="card"><small>Step 1 &middot; Sign in</small><h3>Save your result</h3><label>Mobile number</label><input placeholder="+91" disabled><label style="margin-top:10px">Student name</label><input disabled><p style="margin-top:12px"><a class="btn dark" href="#" onclick="return false">Send OTP</a></p><small>Your details and this result are saved to your account.</small></div>'
 '<div class="card"><small>Step 2 &middot; Pay</small><h3>Digital &middot; full tool</h3><p>&#8377;4,999 &middot; GST included</p><a class="btn dark" href="#" onclick="return false">Pay with Razorpay</a><p style="margin-top:10px"><small>UPI, cards, net banking, EMI.</small></p></div>'
 '<div class="card"><small>Step 3 &middot; Done</small><h3>Your full list is open</h3><p>Straight into the tool with your 120 colleges. Receipt and login link sent on WhatsApp and email.</p><a class="btn" href="#" onclick="return false">Open my colleges</a></div></div>', "ivory",
 "DESIGN ONLY: OTP and payment buttons do nothing yet (built in a later phase). Login is asked only at unlock, to avoid drop-offs. Every OTP sign-in becomes a lead with rank, state and category, even if they don't pay.")
rk += sec("Closing CTA", cta_band("Not ready to pay? Talk to a counsellor first.","Free 30-minute session. We'll walk you through your options for this rank."), "dark")
write("rank-result", page("rank-result","Your college matches (preview) | ASMI Career","Preview of the Rank Result page.", rk))

# ---------------- PACKAGES ----------------
CUR[0]='packages'; _n[0]=0
def plan_cards(kind):
    return ('<div class="cards c3">'
     '<div class="card plan"><h3>Free</h3><div class="price">&#8377;0</div><p>Rank-to-college count, exam calendar, seminars, downloads.</p><a class="btn" href="'+B+'/rank-result/">Start free</a><p style="font-size:13px;color:var(--muted);margin:8px 0 0">No card needed</p></div>'
     '<div class="card plan hl"><h3>Digital &middot; full tool</h3><div class="price">&#8377;4,999</div><p>The complete ASMI tool for the whole season. Your data, your decisions. No personal counsellor.</p><a class="btn primary" href="#">Pay &#8377;4,999 and unlock</a><p style="font-size:13px;color:var(--muted);margin:8px 0 0">Secure payment by Razorpay &middot; UPI, cards, EMI</p></div>'
     '<div class="card plan dk"><span class="badge">Most families choose</span><h3>1-on-1 Counselling</h3><div class="price">&#8377;30,000</div><p>Full personalised experience. A personal counsellor plans and fills every round with you.</p><a class="btn primary" href="#">Book free session first</a><p style="font-size:13px;color:#cfd0e6;margin:8px 0 0">Pay online after your free session, or at a branch</p></div></div>')
pk = sec("Header", '<div style="text-align:center"><div class="eyebrow">NEET and JEE counselling packages</div><h1>Start free. Unlock the full tool. Or get a counsellor for every round.</h1><p class="lead" style="margin:0 auto 20px">One season of admissions, three ways to do it. Pay online with Razorpay, upgrade any time.</p>'
 '<div class="tabs" data-tabs="pk"><button class="on" data-k="med">Medical (NEET)</button><button data-k="eng">Engineering (JEE, CET)</button></div></div>', "hero",
 "Tab switch is a design placeholder. Assumes same prices for both streams; confirm.")
pk += sec("Plans for the 2027 season", '<h2>Plans for the 2027 season</h2><p class="lead">Agents ask lakhs for a &ldquo;guaranteed&rdquo; seat. Start free, and pay only for the help you need.</p><div data-for="pk" data-k="med">'+plan_cards("med")+'</div><div data-for="pk" data-k="eng" hidden>'+plan_cards("eng")+'</div>', "",
 "Prices decided: Free, Rs 4,999 Digital, Rs 30,000 1-on-1. Still to confirm: GST treatment, plan validity, refund and 'upgrade credit' rules.")
rows = [("Rank-to-college search","Count only","Full list, all India","Full list, all India"),("Cutoff explorer, fees and bonds","Sample","Yes","Yes"),("Preference list builder + PDF","No","Build your own","Built with your counsellor"),
 ("WhatsApp alerts and form-filling videos","Calendar only","Yes","Yes"),("AI doubt help","No","Yes","Yes"),("1-on-1 counsellor, every round","No","No","Yes"),("Form filling on screen share","No","No","Every round"),("Post-admission and refund tracking","No","No","Yes")]
pk += sec("Compare", '<h2>Compare all features</h2><table class="cmp"><tr><th>Feature</th><th>Free</th><th>Digital &#8377;4,999</th><th>1-on-1 &#8377;30,000</th></tr>'+"".join("<tr>"+"".join(f"<td>{c}</td>" for c in r)+"</tr>" for r in rows)+'</table>', "mint")
pk += sec("How payment works", '<h2>How payment works</h2><div class="flow">'+"".join(f'<div class="card"><small>Step {i+1}</small><h3>{t}</h3><p>{d}</p></div>' for i,(t,d) in enumerate((("Choose a plan",""),("Sign in with mobile OTP",""),("Pay with Razorpay","UPI, cards, net banking, EMI"),("Instant access","Receipt and login on WhatsApp and email"))))+'</div>', "",
 "Free and Digital check out directly. 1-on-1 goes through a free session first, then a Razorpay payment link.")
pk += sec("Not sure?", '<div class="cards c2" style="align-items:center"><div><h2>Not sure which one?</h2><p>Most families start free, try the tool, then decide. If you want someone to handle the rounds with you, book a free session first. You pay only if you go ahead.</p><a class="btn dark" href="'+B+'/rank-result/">Find my colleges free</a> <a class="btn" href="#">Book free session</a></div>'
 '<div class="card"><h3>Secure payments by Razorpay</h3><p>UPI, cards, net banking and EMI. GST invoice on email.</p><div class="ph" style="min-height:60px">'+miss("Razorpay / payment logos (add at integration)")+'</div></div></div>', "ivory")
pk += sec("FAQs", '<h2>Payment and package FAQs</h2>' + faq([("Can I upgrade from Digital to a counsellor later?","Yes. "+miss("DECISION: is the Digital fee adjusted against the 1-on-1 fee?")),("How long does Digital access last?",miss("DECISION: Digital plan validity (2027 season?)")),("Is there a refund?",miss("DECISION: refund policy")),("Do you guarantee a seat?","No. No one can legitimately guarantee a seat. We guide you through official counselling."),("Can I pay at a branch instead?","Yes, for 1-on-1 counselling."),("Will I get a GST invoice?","Yes, on email. "+miss("DECISION: confirm GST treatment"))]))
pk += sec("Closing CTA", cta_band("Still deciding? Ask us anything first.","Free 30-minute session. No payment needed."), "dark")
write("packages", page("packages","Packages: Free, Digital and 1-on-1 (preview) | ASMI Career","Preview of the Packages page.", pk, "pk"))
print("built 5 pages")

# ---------------- gap list ----------------
manual=[("all","Branch PIN codes for all 6 branches (footer)","ASMI"),("home","Optional: short founder quote from Anish Kulkarni","ASMI"),("all","DECISION: headline numbers. Live site: 25,000+ admissions, 10,000+ engineering, 11+ years, founded 2014. Team notes: 40,000+ since 2016. Use one set everywhere","ASMI"),
("all","DECISION: college count. Live site says 820+ in some places and 1,000+ in others","ASMI"),
("packages","DECISION: live site pricing (Rs 10,000 to 30,000 by branch, Rs 60,000 NRI, Rs 10-25k engineering, Rs 50,000 BITS/VIT) vs new Free / 4,999 / 30,000. Confirm the old branch pricing is retired","ASMI"),
("all","Google rating per branch (4.9/4.9/5.0/4.8/4.8/5.0) comes from the wireframe, not the live site. Confirm","ASMI"),
("rank-result","Sample numbers only. Real rank-to-college counts need the rank_db / cutoff data wired in (Phase 4)","Dev"),
("all","Counsellor price shown as Rs 30,000 for both Medical and Engineering. Confirm same price for both","ASMI")]
seen=set();rows=[]
for p,l,w in manual+GAPS:
    k=(p,l)
    if k in seen: continue
    seen.add(k);rows.append((p,l,w))
with open(os.path.join(ROOT,"..","..","..","REDESIGN_GAPS.md"),"w",encoding="utf-8") as f:
    f.write("# Redesign preview: what is still missing\n\nAuto-generated by `nextjs-sandbox/redesign-src/build.py`. On the preview, every gap is an amber MISSING / DECISION tag.\n\n| Page | What is needed | From |\n|---|---|---|\n")
    for p,l,w in rows: f.write(f"| {p} | {l} | {w} |\n")
print(len(rows),"gaps")
