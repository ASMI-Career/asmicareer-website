#!/usr/bin/env python3
"""Generates the redesign preview pages. Run: python3 nextjs-sandbox/redesign-src/build.py"""
import os, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "redesign")
B = "/redesign"
import time
VER = str(int(time.time()))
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
        f = [("Course","MBBS / BDS","BAMS","BHMS"),("NEET score","e.g. 620"),("Home state","Maharashtra"),("Category","Open")]
        lab = ["Course","NEET score (out of 720)","Home state","Category"]
        title = "How many medical colleges can I get with my NEET score?"
        opts = ["<option>MBBS / BDS</option><option>BAMS</option><option>BHMS</option>", None,
                "<option>Maharashtra</option><option>Other state</option>", "<option>Open</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>"]
        rk = "e.g. 620"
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
            f'<form class="finder" data-flow="{kind}" action="#tool">{cells}<button class="btn primary" type="submit">Show my colleges</button></form>')

def cta_band(text, sub):
    return (f'<div class="cta"><div><h2>{text}</h2><p class="lead">{sub}</p></div>'
            f'<div><a class="btn primary" href="#">Book free session</a> <a class="btn" href="#" style="background:transparent;color:#fff;border-color:#fff">WhatsApp a counsellor</a></div></div>')

TOOLS = {
 "cm":("Cutoff Explorer (Medical)","Enter your NEET rank and see colleges with closing ranks, fees, state and type filters.","/tools/cutoff-explorer.html","med-predictor"),
 "ce":("Cutoff Explorer (Engineering)","Round-wise opening and closing ranks for JoSAA, Maharashtra CAP and CSAB, with category, state and branch filters. Part of the student dashboard.","/student","student-cutoff-eng")}
TOOL_KINDS = {"home":["cm","ce"],"med":["cm"],"eng":["ce"]}
VIDEO_ID = "DM7i7CBk6dI"
VIDEO = ('<div class="vwrap"><iframe src="https://www.youtube-nocookie.com/embed/'+VIDEO_ID+'" title="How ASMI helps students win" loading="lazy" '
         'allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>')
def short(vid, label):
    return ('<div class="card"><div class="swrap"><iframe src="https://www.youtube-nocookie.com/embed/'+vid+'?rel=0" title="'+label+'" loading="lazy" '
            'allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p style="margin-top:10px"><b>'+label+'</b></p></div>')
VIDEO_TESTI = '<div class="cards c2 vt">'+short("tZkb62DyiP0","A parent's experience with ASMI")+short("V_MDfAruuqw","A student's experience with ASMI")+'</div>'

def fld(label,inner): return f'<div><label>{label}</label>{inner}</div>'
CATM='<option value="OPEN">Open</option><option value="OBC">OBC</option><option value="EWS">EWS</option><option value="SC">SC</option><option value="ST">ST</option>'
def flow_med():
    return ('<div class="tflow" id="flow-med"><form class="tin tform">'
 +fld("NEET score (out of 720)",'<input name="score" type="number" min="0" max="720" placeholder="e.g. 620" required>')
 +fld("Home state",'<select name="state"><option value="MH">Maharashtra</option><option value="OTHER">Other state</option></select>')
 +fld("Category",'<select name="cat">'+CATM+'<option value="SEBC">SEBC (Maratha)</option><option value="VJ">VJ</option><option value="NT1">NT-1</option><option value="NT2">NT-2</option><option value="NT3">NT-3</option></select>')
 +fld("Total 5-year budget (private or deemed)",'<select name="bud"><option value="30">Up to 30 lakh</option><option value="60" selected>Up to 60 lakh</option><option value="100">Up to 1 crore</option><option value="150">Up to 1.5 crore</option></select>')
 +'<button class="btn primary" type="submit">Show my chances</button></form><div class="tout"></div></div>')
def flow_eng():
    return ('<div class="tflow" id="flow-eng"><form class="tin tform">'
 +fld("Exam",'<select name="exam"><option value="main">JEE Main (NITs, IIITs, GFTIs)</option><option value="adv">JEE Advanced (IITs)</option></select>')
 +fld("Rank (CRL for Open, category rank otherwise)",'<input name="rank" type="number" min="1" placeholder="e.g. 25000" required>')
 +fld("Category",'<select name="cat"><option value="OPEN">Open</option><option value="OBC-NCL">OBC-NCL</option><option value="EWS">EWS</option><option value="SC">SC</option><option value="ST">ST</option></select>')
 +fld("Preferred branch",'<select name="fam"></select>')
 +fld("What matters more?",'<select name="pri"><option value="brand">Best college, any good branch</option><option value="branch">My branch, best college I can get</option></select>')
 +'<button class="btn primary" type="submit">Show my options</button></form><div class="tout"></div></div>')
FLOWS={"cm":flow_med,"ce":flow_eng}

LAB = {"cm":"Medical (NEET score)","ce":"Engineering (JEE rank)"}
NOTES = {"med":"Medical flow: other states' quota and private management seat cutoffs (Maharashtra state quota is now included)",
         "eng":"Engineering flow: MHT-CET CAP, NIT home-state and private college cutoffs (draft uses JoSAA All India + NIT Other-State only)",
         "home":"Tool flows: state quota / private seats (medical) and MHT-CET CAP / home-state (engineering) not yet in the data"}
def flow_section(kind):
    """Interactive tool, placed right under the hero."""
    keys = TOOL_KINDS[kind]
    btns = "".join(f'<button class="{"on" if i==0 else ""}" data-k="{k}">{LAB[k]}</button>' for i,k in enumerate(keys)) if len(keys)>1 else ""
    panels = "".join(f'<div data-for="tp" data-k="{k}"{"" if i==0 else " hidden"}>{FLOWS[k]()}</div>' for i,k in enumerate(keys))
    lead = {"med":"Start from your NEET score.","eng":"Start from your rank. The real question is college versus branch.","home":"Pick your stream, enter your score or rank, and see your options."}[kind]
    tabs = ('<div class="tabs" data-tabs="tp">'+btns+'</div>') if btns else ''
    return ('<span id="tool"></span><div class="eyebrow">Free admission tool</div><h2>See where you stand in 60 seconds</h2>'
            '<p class="lead">'+lead+' Full lists unlock with a plan.</p>'+tabs+panels+'<p style="margin-top:10px">'+miss(NOTES[kind])+'</p>')

def tools_block(kind):
    """Looped demo of the full student dashboard (dark section further down)."""
    keys = TOOL_KINDS[kind]
    btns = "".join(f'<button class="{"on" if i==0 else ""}" data-k="{k}">{LAB[k]}</button>' for i,k in enumerate(keys)) if len(keys)>1 else ""
    demos = "".join(f'<div class="prev" data-for="tpd" data-k="{k}"{"" if i==0 else " hidden"}><div class="vdemo"><video autoplay muted loop playsinline preload="metadata" poster="{B}/assets/tools/demo-{"eng" if k=="ce" else "med"}.jpg" aria-label="{TOOLS[k][0]} demo"><source src="{B}/assets/tools/demo-{"eng" if k=="ce" else "med"}.mp4" type="video/mp4"><source src="{B}/assets/tools/demo-{"eng" if k=="ce" else "med"}.webm" type="video/webm"></video></div>'
        f'<div><h3>Your full student dashboard</h3><p>Preference list, round-wise cutoffs, institutes and documents in one place.</p><a class="btn primary" href="{TOOLS[k][2]}">Open the dashboard</a></div></div>' for i,k in enumerate(keys))
    tabs = ('<div class="tabs" data-tabs="tpd">'+btns+'</div>') if btns else ''
    return ('<div class="eyebrow">The ASMI admission tool</div><h2>After you sign up: everything in one dashboard</h2>'
            '<p class="lead">A looped demo of the student dashboard. Free to preview, full lists unlock with a plan.</p>'+tabs+demos+
            '<p style="margin-top:22px"><a class="btn primary" href="'+B+'/tools/">Try the free tool</a> <a class="btn" href="https://www.youtube.com/watch?v='+VIDEO_ID+'" style="background:transparent;color:#fff;border-color:#fff">Watch the 60-sec video</a></p>')

PLANS_STRIP = (
 '<h2>Start free. Unlock more only when you need it.</h2><p class="lead">Check your rank, then choose the full ASMI tool or a personal counsellor.</p>'
 '<a class="btn dark" href="'+B+'/packages/">See packages</a> <a class="btn" href="'+B+'/rank-result/">Find my colleges free</a>')

def page(path, title, desc, body, active=""):
    _n[0] = 0
    def nav(href,label,key):
        a = ' style="color:var(--teal);border-bottom:3px solid var(--y)"' if key and key==active else ""
        return f'<a href="{href}"{a}>{label}</a>'
    menu = (nav(B+"/medical/","Medical","med")+nav(B+"/engineering/","Engineering","eng")+nav(B+"/colleges/","Colleges","col")+nav(B+"/success-stories/","Success Stories","ss")+
            nav(B+"/tools/","Tools","tl")+nav(B+"/seminars/","Seminars","sem")+nav(B+"/resources/","Resources","res")+nav(B+"/about/","About","ab")+nav(B+"/packages/","Packages","pk"))
    stream = "med" if path=="medical" else ("eng" if path=="engineering" else "all")
    branches = "".join(f'<div><b style="color:#fff">Admission counselling in {c}</b><br>{a} <span class="miss">PIN?</span><br>{r} on Google &middot; <a href="tel:{ph}" style="display:inline;color:var(--y)">{ph}</a> &middot; <a href="{mp}" style="display:inline">Directions</a></div>' for c,a,r,ph,mp in BRANCHES)
    foot = f'''<footer class="footer"><div class="wrap"><div class="fgrid">
<div><h4>Medical</h4><a href="{B}/medical/">NEET UG counselling</a><a href="#">NEET PG counselling</a><a href="#">MBBS admission</a><a href="#">BDS, BAMS, BHMS, BPTh</a><a href="#">Maharashtra state quota</a><a href="/tools/cutoff-explorer.html">MBBS cutoffs</a></div>
<div><h4>Engineering</h4><a href="{B}/engineering/">JEE counselling</a><a href="#">JoSAA and CSAB</a><a href="#">MHT-CET CAP counselling</a><a href="#">BITSAT, VITEEE, NMIMS</a><a href="#">IIT, NIT, COEP, VJTI cutoffs</a></div>
<div><h4>ASMI</h4><a href="{B}/about/">About us</a><a href="{B}/success-stories/">Success stories</a><a href="{B}/packages/">Packages</a><a href="{B}/seminars/">Seminars</a><a href="/tools/branch-assessment/">Career assessment test</a></div>
<div><h4>Help</h4><a href="{B}/#s12">FAQs</a><a href="/medical/events">Exam and notification calendar</a><a href="{B}/resources/">Free downloads</a><a href="/student">Student login</a><a href="/privacy-policy">Privacy and terms</a></div></div>
<div class="branches" style="grid-template-columns:repeat(3,1fr)"><div style="grid-column:1/-1;color:#fff"><b>Branches &middot; Monday to Saturday, 10 am to 7 pm &middot; Counselling also on phone, WhatsApp and Zoom across India</b></div>{branches}</div>
<div class="disc">ASMI Youth Career Advisor LLP is a private admission counselling firm and is not affiliated with MCC, DGHS, NTA, JoSAA, CSAB or the State CET Cell. Seats are allotted only through official counselling. &copy; 2027 ASMI Career. <b>PREVIEW: design draft, figures and prices are placeholders where marked.</b></div></div></footer>'''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{B}/assets/styles.css?v={VER}"></head><body>
<div class="topbar"><div class="wrap"><div class="ticker" data-stream="{stream}" aria-label="Latest notifications"><div class="track"><span class="tkload">Loading latest notifications...</span></div></div><span class="tcall">Call {PHONE}</span></div></div>
<header class="nav"><div class="wrap"><a class="logo" href="{B}/"><img src="/asmi-logo.png" alt="ASMI Career"></a>
<nav class="menu" id="menu">{menu}</nav><div class="navcta"><a class="btn primary sm" href="/student">Sign Up / Login</a><a class="btn dark sm" href="#">Book free session</a></div><button class="burger" id="burger" aria-label="Menu">&#9776;</button></div></header>
{body}{foot}<a class="wa" href="https://wa.me/917410019074?text=Hi,%20I%20need%20assistance" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="30" height="30" fill="#fff"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88zM20.5 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.44-8.42z"/></svg></a><button class="rv" id="rv">Review mode</button><script src="{B}/assets/app.js?v={VER}"></script></body></html>'''

def write(rel, content):
    d = os.path.join(ROOT, rel); os.makedirs(d, exist_ok=True)
    if 'id="flow-' in content and 'assets/tools.js' not in content:
        content = content.replace("</body>", '<script src="'+B+'/assets/tools.js?v='+VER+'" defer></script></body>')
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
PLAN_FAQ_PRICE = ("How much does ASMI cost?","Free: &#8377;0. Digital full tool: &#8377;4,999. 1-on-1 counselling with a personal counsellor: &#8377;35,000. "+"<span class='miss'>DECISION PENDING: pricing not final. The live site lists &#8377;10,000 to &#8377;35,000 by branch and &#8377;60,000 for NRI/management quota</span>")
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

FOUNDERS = """<div class="founders">
<div class="card fc"><img class="sq" src="/images_events/Anish.jpg" alt="Anish Kulkarni"><b>Anish Kulkarni</b><small>Founder and Director</small><p>Founded ASMI Career in 2014 with one mission: honest, accurate guidance for every student, whatever their score or budget. Expert in MH State, MCC AIQ and open state counselling across 15+ states.</p></div>
<div class="card fc"><img class="sq" src="/images_events/Sharang.jpg" alt="Sharang Katti"><b>Sharang Katti</b><small>Director</small><p>An engineer by training, with deep expertise in JoSAA, COMEDK and state engineering counselling. He personally oversees quality across all ASMI branches.</p></div></div>
<p class="valueline">&ldquo;Transparency over promises. Accuracy over guesswork. Student interest over commissions.&rdquo;<small>ASMI values, from our About page. <span class="miss">OPTIONAL: a personal quote from Anish or Sharang</span></small></p>"""

# ---------------- HOME ----------------
CUR[0]="home"; _n[0]=0
home = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">NEET and JEE admission counselling</div><h1>NEET and JEE admission counselling, so the seat you earned is the seat you get.</h1>'
 '<p class="lead">You did the hard part. Now come the rounds, quotas, deposits and deadlines. One ASMI counsellor plans every round with you, from rank day to reporting day.</p>'
 '<p><b>Which exam did you give?</b></p><a class="btn dark" href="'+B+'/medical/"><b>NEET</b> &middot; Medical counselling<br><small>MBBS, BDS, BAMS, BHMS and more</small></a> '
 '<a class="btn dark" href="'+B+'/engineering/"><b>JEE / CET</b> &middot; Engineering counselling<br><small>JoSAA, CSAB, MHT-CET CAP</small></a>'
 + STATS(("50,000+","admissions since 2014"),("AIR 1","NEET 2023, score 720"),("4.9","on Google")) +
 '</div>'+VIDEO+'</div>',"hero",
 "Confirmed: founded 2014, 50,000+ admissions. The live site still shows 25,000+, so update it at launch.")
home += sec("Admission tool", flow_section("home"), "mint",
 "The rank box is replaced by the interactive tool, with Medical and Engineering tabs.")
home += sec("Why ASMI exists",
 '<div class="cards c2" style="align-items:center"><div><div class="eyebrow">Why ASMI exists</div><h2>Every year, good ranks lose good seats. Not in the exam. In the counselling.</h2>'
 '<p>In 2014, founder Anish Kulkarni saw it first hand. The admission process was opaque, agents were charging &#8377;5 to 10 lakh for &ldquo;guaranteed&rdquo; seats that did not exist, and good scores ended up in the wrong colleges.</p>'
 '<p>ASMI was built to fix this, with real counsellors, verified data and a commitment to stay with every student until they report to their allotted college.</p></div>'
 '<div>'+FOUNDERS+'</div></div>'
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
 "Showing the student-dashboard Cutoff Explorer only, as requested.")
home += sec("Results", '<h2>Seats our students took, from AIIMS to IIT Bombay</h2>' + toppers(4) +
 '<h3 style="margin-top:26px">Colleges our students have joined</h3>' + joined() +
 '<div class="stats" style="gap:50px;margin-top:24px">'+"".join(f'<div class="stat"><b>{a}</b><span>{b}</span></div>' for a,b in (("50,000+","admissions guided"),("863","medical colleges mapped"),("8,600","engineering colleges mapped"),("2014","founded"),("6","branches")))+'</div>'
 '<p style="margin-top:18px">'+miss("Institution-wise counts (AIIMS, IIT, NIT, COEP, VJTI, Govt/Private MBBS seats)")+'</p>', "mint")
home += sec("Student stories", '<h2>In their own words</h2>' + VIDEO_TESTI +
 '<div class="tabs" style="margin-top:26px" data-tabs="hs"><button class="on" data-k="med">Medical students</button><button data-k="eng">Engineering students</button></div>'
 '<div data-for="hs" data-k="med">'+testi_cards(MED_TESTI)+'</div><div data-for="hs" data-k="eng" hidden>'+testi_cards(ENG_TESTI, True)+'</div>'
 '<p style="margin-top:14px"><a class="btn" href="'+B+'/success-stories/">See all success stories</a></p>', "",
 "Two YouTube shorts supplied (1 parent, 1 student), both Medical.")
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
 '<a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="#tool">See colleges for my rank</a>'
 + STATS(("AIR 1","NEET 2023, score 720"),("863","medical colleges covered"),("4.9","on Google")) + '</div>'+VIDEO+'</div>',"hero",
 "Wireframe said '400+ govt MBBS seats in 2025'. The live site has no such figure, so I removed it.")
med += sec("Admission tool", flow_section("med"), "mint")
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
 + '<div style="margin-top:24px">'+testi_cards(MED_TESTI)+'</div><h3 style="margin-top:24px">Hear it from a parent and a student</h3>'+VIDEO_TESTI+'<div class="card hl" style="margin-top:18px"><h3>AIR 1, NEET 2023 (720/720): Varunchakravarti Bora</h3><p>&ldquo;After scoring 720 in NEET, I mistakenly chose only the All India Quota. I contacted Anish Sir, and with his excellent guidance, we reset the quota and added AIIMS Delhi. I advise all NEET aspirants to undergo proper counselling with ASMI Career when applying for Medical Admission.&rdquo;</p></div>'
 '<p style="margin-top:14px">'+miss("More video testimonials (medical-specific)")+' '+miss("Google review link and review count")+'</p>', "")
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
 '<p style="margin-top:18px"><a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="#tool">See colleges for my rank</a></p>'
 + STATS(("50,000+","admissions since 2014 (all streams)"),("8,600","engineering colleges covered"),("4.9","on Google")) + '</div>'+VIDEO+'</div>',"hero",
 "Confirmed: 50,000+ total admissions, 8,600 engineering colleges. Engineering-only admission count is not confirmed, so it is not shown.")
eng += sec("Admission tool", flow_section("eng"), "mint")
eng += sec("Timeline", '<h2>In Class 12? The best engineering admissions start in October.</h2>' + steps([("Oct to Nov","Prepare: exam registrations, documents."),("Dec to Mar","JEE Main sessions, MHT-CET registration."),("Jan to May","Exams, results, JEE Advanced."),("Jun to Sep","JoSAA, CSAB and CAP rounds.")],"c4")
 + '<p style="margin-top:14px"><a class="btn dark" href="/engineering/events">Open the exam calendar</a> '+miss("Exact 12th-class timeline (wireframe content, not on live site)")+'</p>', "")
eng += sec("Counselling routes", '<h2>JoSAA, CSAB and MHT-CET CAP counselling, planned as one</h2><p class="lead">Accept a seat early in one process and you may lose a better one in another. We time every move across all of them.</p>' + cards([
 "<h3>JoSAA</h3><p>JEE Main and Advanced. IITs, NITs, IIITs and GFTIs. Rounds 1 to 6 tracked.</p>","<h3>CSAB special rounds</h3><p>Central Seat Allocation Board special rounds: who qualifies and what to do.</p>",
 "<h3>MHT-CET CAP</h3><p>Maharashtra state counselling with home state vs other state quota strategy.</p>","<h3>Other states and private</h3><p>KCET, TSEAMCET and 10+ state CETs; deemed, NRI and management quota.</p>"],"c4")
 + '<div class="cards c3" style="margin-top:18px"><div class="card"><h3>Freeze</h3><p>Lock the current allotted seat. No more upgrades.</p></div><div class="card"><h3>Float</h3><p>Keep the current seat, try for better options.</p></div><div class="card"><h3>Slide</h3><p>Upgrade only within the same institute.</p></div></div>', "ivory")
eng += sec("Product", tools_block("eng"), "dark", "Looped demo of the full student dashboard. The interactive tool now sits right under the hero.")
eng += sec("Preference list builder", '<div class="cards c2" style="align-items:center"><div><h2>Your preference list, built around what you want</h2><p>Some students want Computer Science anywhere. Some want COEP over any branch. Your counsellor ranks every choice by your priorities, your rank and cutoff trend.</p><a class="btn primary" href="#">Get my preference list</a></div>'
 '<table class="cmp"><tr><th>#</th><th>College and branch</th><th>Chance</th></tr><tr><td>1</td><td><span class="miss">sample row</span></td><td>Reach</td></tr><tr><td>2</td><td><span class="miss">sample row</span></td><td>Target</td></tr><tr><td>3</td><td><span class="miss">sample row</span></td><td>Target</td></tr><tr><td>4</td><td><span class="miss">sample row</span></td><td>Safe</td></tr></table></div>', "mint",
 "Real rows come from the cutoff data in a later phase.")
eng += sec("Common mistakes", '<h2>Engineering counselling mistakes we see every year</h2>' + mistakes([
 ("Wrong branch or college preference order.","Algorithm-optimised JoSAA preference list submitted before the deadline."),("JoSAA freeze, float and slide confusion.","A clear strategy explained for each round option."),
 ("Missing open state college options.","Complete state CET analysis: MH, KA, TS, AP and more."),("CSAB special round confusion.","Complete CSAB guidance: who qualifies and what to do."),
 ("Home state vs other state quota.","Clear domicile strategy for each state CET."),("Last-minute choice filling errors.","Real-time support during the choice filling window.")],"c3"))
eng += sec("Admission steps", '<h2>From JEE or CET rank to engineering seat</h2>' + steps([("JoSAA registration","Rank, category and priorities."),("Document upload","Checklist for engineering college reporting."),("Choice filling","Preference list, with a counsellor beside you."),("Seat allotment","Freeze, float or slide, decided with you."),("Institutional rounds","Last-chance institutional seat filling.")]), "ivory")
eng += sec("Success stories", '<h2>Students who got the branch they wanted</h2>' + testi_cards(ENG_TESTI, True)
 + '<p style="margin-top:14px">'+miss("Student photos for engineering testimonials")+' '+miss("Counts: IITs / NITs / COEP / VJTI admissions")+' '+miss("Video testimonials (engineering-specific)")+'</p>', "")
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
 '<div class="card plan dk"><span class="badge">Full personal support</span><h3>1-on-1 Counselling</h3><div class="price">&#8377;35,000</div><p>Everything in Digital, plus a personal counsellor who plans and fills every round with you.</p><a class="btn primary" href="#">Book free session</a></div></div><p><a href="'+B+'/packages/">Compare all packages</a></p>')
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
     '<div class="card plan dk"><span class="badge">Most families choose</span><h3>1-on-1 Counselling</h3><div class="price">&#8377;35,000</div><p>Full personalised experience. A personal counsellor plans and fills every round with you.</p><a class="btn primary" href="#">Book free session first</a><p style="font-size:13px;color:#cfd0e6;margin:8px 0 0">Pay online after your free session, or at a branch</p></div></div>')
pk = sec("Header", '<div style="text-align:center"><div class="eyebrow">NEET and JEE counselling packages</div><h1>Start free. Unlock the full tool. Or get a counsellor for every round.</h1><p class="lead" style="margin:0 auto 20px">One season of admissions, three ways to do it. Pay online with Razorpay, upgrade any time.</p>'
 '<div class="tabs" data-tabs="pk"><button class="on" data-k="med">Medical (NEET)</button><button data-k="eng">Engineering (JEE, CET)</button></div></div>', "hero",
 "Tab switch is a design placeholder. Assumes same prices for both streams; confirm.")
pk += sec("Plans for the 2027 season", '<h2>Plans for the 2027 season</h2><p class="lead">Agents ask lakhs for a &ldquo;guaranteed&rdquo; seat. Start free, and pay only for the help you need.</p><div data-for="pk" data-k="med">'+plan_cards("med")+'</div><div data-for="pk" data-k="eng" hidden>'+plan_cards("eng")+'</div>', "",
 "Prices decided: Free, Rs 4,999 Digital, Rs 35,000 1-on-1. Still to confirm: GST treatment, plan validity, refund and 'upgrade credit' rules.")
rows = [("Rank-to-college search","Count only","Full list, all India","Full list, all India"),("Cutoff explorer, fees and bonds","Sample","Yes","Yes"),("Preference list builder + PDF","No","Build your own","Built with your counsellor"),
 ("WhatsApp alerts and form-filling videos","Calendar only","Yes","Yes"),("AI doubt help","No","Yes","Yes"),("1-on-1 counsellor, every round","No","No","Yes"),("Form filling on screen share","No","No","Every round"),("Post-admission and refund tracking","No","No","Yes")]
pk += sec("Compare", '<h2>Compare all features</h2><table class="cmp"><tr><th>Feature</th><th>Free</th><th>Digital &#8377;4,999</th><th>1-on-1 &#8377;35,000</th></tr>'+"".join("<tr>"+"".join(f"<td>{c}</td>" for c in r)+"</tr>" for r in rows)+'</table>', "mint")
pk += sec("How payment works", '<h2>How payment works</h2><div class="flow">'+"".join(f'<div class="card"><small>Step {i+1}</small><h3>{t}</h3><p>{d}</p></div>' for i,(t,d) in enumerate((("Choose a plan",""),("Sign in with mobile OTP",""),("Pay with Razorpay","UPI, cards, net banking, EMI"),("Instant access","Receipt and login on WhatsApp and email"))))+'</div>', "",
 "Free and Digital check out directly. 1-on-1 goes through a free session first, then a Razorpay payment link.")
pk += sec("Not sure?", '<div class="cards c2" style="align-items:center"><div><h2>Not sure which one?</h2><p>Most families start free, try the tool, then decide. If you want someone to handle the rounds with you, book a free session first. You pay only if you go ahead.</p><a class="btn dark" href="'+B+'/rank-result/">Find my colleges free</a> <a class="btn" href="#">Book free session</a></div>'
 '<div class="card"><h3>Secure payments by Razorpay</h3><p>UPI, cards, net banking and EMI. GST invoice on email.</p><div class="ph" style="min-height:60px">'+miss("Razorpay / payment logos (add at integration)")+'</div></div></div>', "ivory")
pk += sec("FAQs", '<h2>Payment and package FAQs</h2>' + faq([("Can I upgrade from Digital to a counsellor later?","Yes. "+miss("DECISION: is the Digital fee adjusted against the 1-on-1 fee?")),("How long does Digital access last?",miss("DECISION: Digital plan validity (2027 season?)")),("Is there a refund?",miss("DECISION: refund policy")),("Do you guarantee a seat?","No. No one can legitimately guarantee a seat. We guide you through official counselling."),("Can I pay at a branch instead?","Yes, for 1-on-1 counselling."),("Will I get a GST invoice?","Yes, on email. "+miss("DECISION: confirm GST treatment"))]))
pk += sec("Closing CTA", cta_band("Still deciding? Ask us anything first.","Free 30-minute session. No payment needed."), "dark")
write("packages", page("packages","Packages: Free, Digital and 1-on-1 (preview) | ASMI Career","Preview of the Packages page.", pk, "pk"))
print("built 5 pages")


# ---------------- COLLEGES ----------------
CUR[0]="colleges"; _n[0]=0
def col_panel(k, label, url):
    return (f'<div data-for="col" data-k="{k}"{"" if k=="med" else " hidden"}><div class="colctl" data-college="{url}">'
            f'<div><label>Search</label><input class="cq" placeholder="College or city"></div>'
            f'<div><label>State</label><select class="cs"><option value="">All states</option></select></div>'
            f'<div><label>Type</label><select class="ct"><option value="">All types</option></select></div></div>'
            f'<p class="ccount" style="margin:14px 0;color:var(--muted)">Loading {label}...</p><div class="cards c3 clist" data-college-list="{url}"></div>'
            f'<p style="text-align:center;margin-top:16px"><button class="btn cmore" type="button">Show more</button></p></div>')
col = sec("Colleges", '<div class="eyebrow">College directory</div><h1>Medical and engineering colleges across India</h1><p class="lead">Search the same data our counsellors use. Switch between medical and engineering.</p>'
 '<div class="tabs" data-tabs="col"><button class="on" data-k="med">Medical</button><button data-k="eng">Engineering</button></div>'
 + col_panel("med","medical colleges","/data/colleges.json") + col_panel("eng","engineering colleges","/data/engineering-colleges.json"), "hero",
 "Combined from the two live directories (medical: colleges.json, engineering: engineering-colleges.json). Photos load lazily as small thumbnails. Only IIT Bombay and MAMC open a detail page for now; the live site has separate medical and engineering listings.")
col += sec("Closing CTA", cta_band("Not sure which college fits your rank?","Free 30-minute session with a counsellor. No payment, no obligation."), "dark")
write("colleges", page("colleges","Colleges (preview) | ASMI Career","Preview of the combined colleges directory.", col, "col"))

# ---------------- SUCCESS STORIES ----------------
CUR[0]="success-stories"; _n[0]=0
ss = sec("Intro", '<div class="eyebrow">Success stories</div><h1>Real students. Real ranks. Real colleges.</h1><p class="lead">From AIIMS Delhi to IIT Bombay, these are families who planned every round with ASMI.</p>' + STATS(("50,000+","admissions since 2014"),("AIR 1","NEET 2023, score 720"),("4.9","on Google")), "hero")
ss += sec("Stories by stream", '<div class="tabs" data-tabs="ss"><button class="on" data-k="med">Medical</button><button data-k="eng">Engineering</button></div>'
 '<div data-for="ss" data-k="med"><h2>Hear it from a parent and a student</h2>'+VIDEO_TESTI+'<h2 style="margin-top:30px">NEET toppers and families</h2>'+toppers(8)
 +'<div class="card hl" style="margin:24px 0"><h3>AIR 1, NEET 2023 (720/720): Varunchakravarti Bora</h3><p>&ldquo;After scoring 720 in NEET, I mistakenly chose only the All India Quota. I contacted Anish Sir, and with his excellent guidance, we reset the quota and added AIIMS Delhi. I advise all NEET aspirants to undergo proper counselling with ASMI Career when applying for Medical Admission.&rdquo;</p></div>'
 + testi_cards(MED_TESTI)+'</div>'
 '<div data-for="ss" data-k="eng" hidden><h2>Students who got the branch they wanted</h2>'+testi_cards(ENG_TESTI, True)
 +'<p style="margin-top:14px">'+miss("Student photos for engineering stories")+' '+miss("More engineering stories (NIT, IIIT, COEP, VJTI)")+'</p></div>', "mint")
ss += sec("Colleges joined", '<h2>Colleges our students have joined</h2>'+joined(), "")
ss += sec("Closing CTA", cta_band("Want your own success story?","Free 30-minute session with a counsellor. No payment, no obligation."), "dark")
write("success-stories", page("success-stories","Success stories (preview) | ASMI Career","Preview of the success stories page.", ss, "ss"))

# ---------------- SEMINARS ----------------
CUR[0]="seminars"; _n[0]=0
sm = sec("Intro", '<div class="eyebrow">Free seminars and webinars</div><h1>Understand cutoffs, quotas and strategy before your rank day</h1><p class="lead">Free NEET counselling seminars by ASMI counsellors. Medical seminars shown for now.</p>'
 '<p><a class="btn primary" href="https://chat.whatsapp.com/IukRVFifsfS2yiFiA80HOu" target="_blank" rel="noopener">Join the WhatsApp community</a> <a class="btn" href="https://www.youtube.com/@ASMICareervideo" target="_blank" rel="noopener">Watch on YouTube</a></p>', "hero",
 "Uses the Medical seminars data for now, as agreed. Engineering seminars to be added.")
sm += sec("Upcoming seminars", '<h2>Seminar schedule</h2><div class="cards c2" id="sem-list"><div class="card">Loading seminars...</div></div><p style="margin-top:14px">'+miss("2027 seminar schedule (latest in the data is July 2026)")+'</p>', "")
sm += sec("What you learn", '<h2>What you will learn</h2>' + cards([
 "<h3>College cutoff analysis</h3><p>Real NEET cutoffs for government, private and deemed colleges, explained simply.</p>","<h3>Counselling roadmap</h3><p>MCC AIQ, MH State CAP rounds and how to apply for your rank.</p>",
 "<h3>Live Q&amp;A</h3><p>Ask your rank, category, home state and best-option questions live.</p>","<h3>Fee structure clarity</h3><p>Government, management and NRI quota fees, so you can plan a budget.</p>",
 "<h3>Category strategies</h3><p>OBC, SC/ST, EWS, NRI: how your category changes your options.</p>","<h3>1:1 follow-up</h3><p>Book a free personal session with an ASMI expert after the seminar.</p>"],"c3"), "mint")
sm += sec("From our seminars", '<h2>From our seminars</h2><div class="cards c4">'+"".join(f'<img class="photo" src="/images_events/seminar-{i:02d}.{"jpg" if i<=3 else "jpeg"}" alt="ASMI seminar" loading="lazy">' for i in range(1,9))+'</div>', "")
sm += sec("Closing CTA", cta_band("Can't attend? Talk to a counsellor.","Free 30-minute session. No payment needed."), "dark")
write("seminars", page("seminars","Seminars (preview) | ASMI Career","Preview of the seminars page.", sm, "sem"))

# ---------------- RESOURCES ----------------
CUR[0]="resources"; _n[0]=0
def res_item(t, d, href=None):
    link = f'<a class="btn sm" href="{href}">Open</a>' if href else miss("file or page to link")
    return f'<div class="card"><h3>{t}</h3><p>{d}</p><p style="margin-top:10px">{link}</p></div>'
res_med = cards_raw = '<div class="cards c3">'+"".join([
 res_item("Rank Predictor","Estimate your All India Rank from your NEET score.","/tools/rank-predictor.html"),
 res_item("Cutoff Explorer (Med Predictor)","Round-wise closing ranks for medical colleges.","/tools/cutoff-explorer.html"),
 res_item("Documents Checklist","Category-aware checklist of documents for MH State, AIQ and management quota.","/tools/documents-checklist.html"),
 res_item("College Search","Compare medical colleges by state, course and fees.","/tools/college-search.html"),
 res_item("ASMI Career Cutoff Booklet (PDF)","Closing ranks and cutoff scores for medical colleges.",TOOL_LINKS["book"]),
 res_item("MH State MBBS Admission Guide","CAP rounds, registration, preference filling, reporting."),
 res_item("MCC AIQ Counselling Guide","Registration, fee payment, choice filling on mcc.nic.in."),
 res_item("Medical fees guide","State-wise fees for government, private and deemed MBBS colleges."),
 res_item("Open state quota guide","How to apply to Karnataka, UP, Telangana, AP, Tamil Nadu and more as a Maharashtra student.")])+'</div>'
res_eng = '<div class="cards c3">'+"".join([
 res_item("Branch Assessment","31 questions, AI report on your best-fit branches.","/tools/branch-assessment/"),
 res_item("Documents Checklist","Documents for JoSAA and CET.","/tools/documents-checklist.html"),
 res_item("Engineering cutoffs and exam notices","Exam dates, notices and calendar.","/engineering/events"),
 res_item("JoSAA Round-wise Cutoff PDF 2025","All IIT, NIT, IIIT cutoffs, round by round."),
 res_item("JEE Rank vs Branch: The Real Tradeoffs","Which branches are worth the rank drop."),
 res_item("How to build your JoSAA preference list","Step-by-step walkthrough (video, 12 min 40 sec)."),
 res_item("JoSAA, IIT, NIT, IIIT, GFTI guide","Rounds, registration, preference filling, freeze and float."),
 res_item("Maharashtra engineering counselling guide","Registration, option form filling, reporting."),
 res_item("Engineering fees guide 2025","State-wise fees across government, private and deemed colleges.")])+'</div>'
rs = sec("Intro", '<div class="eyebrow">Resources</div><h1>Tools, guides and data, free</h1><p class="lead">SAMPLE PAGE. Tools link to live pages. Guides without a file show an amber tag until the document is supplied.</p>', "hero",
 "Built from the live Medical and Engineering Resources pages. Tell us which items to keep, drop or add.")
rs += sec("Resources by stream", '<div class="tabs" data-tabs="rs"><button class="on" data-k="med">Medical</button><button data-k="eng">Engineering</button></div>'
 '<div data-for="rs" data-k="med">'+res_med+'</div><div data-for="rs" data-k="eng" hidden>'+res_eng+'</div>', "")
rs += sec("Videos", '<h2>Videos and webinars</h2>' + VIDEO + '<p style="margin-top:14px"><a class="btn" href="https://www.youtube.com/@ASMICareervideo" target="_blank" rel="noopener">ASMI Career on YouTube</a> <a class="btn" href="https://www.youtube.com/live/Q7tRqpv0H-c" target="_blank" rel="noopener">JEE Form Filling 2027 seminar</a></p>', "mint")
rs += sec("Closing CTA", cta_band("Need personalised guidance?","Tools give you data. Counsellors give you a strategy."), "dark")
write("resources", page("resources","Resources (preview) | ASMI Career","Preview of the resources page.", rs, "res"))

# ---------------- ABOUT ----------------
import json as _json
CUR[0]="about"; _n[0]=0
ab = sec("Hero", '<div class="eyebrow">About ASMI</div><h1>We\'ve lived this journey. That\'s why we do this.</h1><p class="lead">Founded in 2014 by someone who faced the chaos of medical admissions personally. ASMI Career exists so no student loses a seat to confusion, misinformation or a missed deadline.</p>'
 +STATS(("2014","Founded"),("50,000+","Admissions"),("6","Cities across Maharashtra"))+'<p style="margin-top:14px">4.9 on Google &middot; 1,000+ seminars conducted</p>', "hero",
 "Content ported from the live About Us page and restyled. Numbers use the figures you confirmed (2014, 50,000+). The live page still says 25,000+ and 11+ years.")
ab += sec("Founders", '<div class="eyebrow">Our founders</div><h2>The people behind ASMI</h2>'+FOUNDERS.split('<p class="valueline">')[0], "mint")
ab += sec("Vision, mission, values", '<div class="cards c3">'
 '<div class="card"><h3>Our vision</h3><p>To empower every aspiring doctor with transparent and accurate guidance, with the knowledge and support to navigate admissions confidently and begin a medical career on a strong foundation.</p></div>'
 '<div class="card"><h3>Our mission</h3><p>To simplify admissions with step-by-step guidance and personalised, data-driven support, so every student secures a seat confidently and stress-free, whatever their rank or background.</p></div>'
 '<div class="card"><h3>Our values</h3><p>Transparency over promises. Accuracy over guesswork. Student interest over commissions. We have never taken referral fees from colleges. Our only loyalty is to the student.</p></div></div>', "")
ab += sec("Our story", '<div class="grid" style="display:grid;grid-template-columns:1.2fr .8fr;gap:36px"><div><div class="eyebrow">Our story</div><h2>Why ASMI was started</h2>'
 '<p>Every year, thousands of students lose their seat, not because the score was too low, but because they filled the wrong preference, missed a deadline or trusted the wrong agent.</p>'
 '<p>In 2014, Anish Kulkarni saw this first-hand. The process was opaque, agents charged lakhs for "guaranteed" seats that did not exist, and students with good scores landed in the wrong colleges.</p>'
 '<p>ASMI was built to fix this. Not with chatbots, but with real counsellors, verified data and a commitment to stay with every student until they report to their allotted college.</p></div>'
 '<div class="tl">'+"".join(f'<div><b>{y}</b><span>{t}</span></div>' for y,t in (("2014","ASMI founded in Mumbai"),("2016","Expanded to Pune and Kolhapur"),("2019","Crossed 10,000 admissions"),("2021","Opened Sangli and Thane branches"),("2023","Chh. Sambhajinagar franchise launched"),("2024","Crossed 25,000 admissions"),("2025","ASMI Digital platform launched")))+'</div></div>'
 '<p style="margin-top:14px">'+miss("Timeline milestones for 2025-2026 on the new 50,000+ basis (live page shows 25,000 in 2024)")+'</p>', "ivory")
ab += sec("Branches", '<div class="eyebrow">Our presence</div><h2>6 cities. One mission.</h2><div class="cards c3">'+"".join(f'<div class="card"><h3>{c}</h3><p>{a}</p><p>{r} on Google &middot; <a href="tel:{ph}">{ph}</a> &middot; <a href="{mp}">Directions</a></p></div>' for c,a,r,ph,mp in BRANCHES)+'</div>', "")
ab += sec("Closing CTA", cta_band("Ready to work with us?","Book a free counselling session. No payment. No obligation."), "dark")
write("about", page("about","About ASMI Career (preview)","Preview of the About page in the new design.", ab, "ab"))

# ---------------- COLLEGE DETAIL ----------------
def _load(p): return _json.load(open(os.path.join(ROOT,"..","data",p),encoding="utf-8"))
def _find(lst,slug): return next(c for c in lst if c.get("slug")==slug)
def lakh(v): return "₹{:,}".format(int(v))
def kvs(items): return '<div class="kv">'+"".join(f'<div><b>{a}</b><span>{b}</span></div>' for a,b in items if a)+'</div>'

# Medical: Maulana Azad Medical College
CUR[0]="college: MAMC"; _n[0]=0
_med=_find(_load("colleges.json"),"maulana-azad-medical-college-new-delhi")
_mc=next(c for c in _load("cutoffs/MCC/2025/GOVT_MBBS/OPEN.json")["colleges"] if c["code"]==_med["cutoff_mcc_code"])
_rows=""
for rn,v in _mc["rounds"].items():
    _rows+=f'<tr><td>{rn}</td><td>{v["Intake"] if v["Intake"] else "-"}</td><td>{"{:,}".format(v["AIR"]) if v["AIR"] else "-"}</td></tr>'
md = sec("Hero", f'<div class="grid"><div><div class="eyebrow">Medical &middot; MBBS &middot; Government</div><h1>{_med["name"]}</h1><p class="lead">{_med["address"]}</p>'
 +kvs([(str(_med["seats"]),"MBBS seats"),("₹{:,}".format(_med["annual_fees"])+"/yr","Annual fees"),("#"+str(_med["nirf_rank"]),"NIRF rank"),(str(_med["established_year"]),"Established"),("5.0 / 5","ASMI pulse score")])
 +f'<p style="margin-top:16px"><a class="btn primary" href="{B}/rank-result/">Check my chances here</a> <a class="btn" href="{_med["google_location"]}">Directions</a></p></div>'
 f'<div><img src="/images/colleges/{_med["slug"]}.jpg" alt="{_med["name"]}" fetchpriority="high"></div></div>', "dhero",
 "Medical college detail in the new design. Content from the live medical college page and the 2025 MCC cutoff file. Other colleges would use the same template.")
md += sec("At a glance", '<h2>What you should know</h2>'+kvs([(str(_med["hospital_beds"]),"Hospital beds"),("{:,}".format(_med["opd_daily"]),"Daily OPD patients"),(f'{_med["bond_years"]} year / ₹15 lakh',"Service bond"),(_med["hostel_available"],"Hostel"),(_med["pg_courses_availability"],"PG courses available"),(_med["affiliated_university"],"Affiliated to")])
 +'<div class="cards c2" style="margin-top:20px"><div class="card"><h3>Attached hospitals</h3><p>'+_med["attached_hospital"]+'</p></div><div class="card"><h3>Getting there</h3><p>'+_med["nearby_airport"]+'<br>'+_med["nearby_railway_station"]+'</p></div></div>', "")
md += sec("Cutoffs", '<h2>2025 MCC AIQ cutoff: Government MBBS, Open category</h2><p class="lead">Closing All India Rank by round. Lower is harder.</p><table class="ctbl"><tr><th>Round</th><th>Seats in round</th><th>Closing AIR</th></tr>'+_rows+'</table>'
 '<p style="margin-top:12px;font-size:14px">Source: MCC 2025 round-wise data in our cutoff files. For State, OBC, SC/ST, EWS and PwD ranks, use the full cutoff tool.</p>'
 '<p><a class="btn primary" href="/tools/cutoff-explorer.html">Open full Cutoff Explorer</a></p>', "mint")
md += sec("ASMI view", '<h2>ASMI view</h2><div class="cards c2"><div class="card"><h3>ASMI recommended</h3><p>Pulse score 5.0 out of 5. One of the most sought-after government seats in India.</p></div><div class="card"><h3>Contact</h3><p>'+_med["contact_phone"]+'<br>'+_med["contact_email"]+'<br><a href="'+_med["website"]+'">'+_med["website"]+'</a></p></div></div>'
 '<p style="margin-top:14px">'+miss("MAMC: ASMI verdict / written review (field is empty in the data)")+' '+miss("MAMC: eligibility, documents and stray-round notes from the live page, if wanted here")+'</p>', "")
md += sec("Closing CTA", cta_band("Think you can reach this seat?","A counsellor will check your rank against every round and quota, free for the first session."), "dark")
write("college/"+_med["slug"], page("college/"+_med["slug"],_med["name"]+" (preview) | ASMI Career","College detail preview.", md, "col"))

# Engineering: IIT Bombay
CUR[0]="college: IIT Bombay"; _n[0]=0
_eng=_find(_load("engineering-colleges.json"),"iit-bombay")
_ec=[c for c in _load("cutoffs/JOSAA/2025/all-india/OPEN/all.json")["colleges"] if "Bombay" in c["name"] and "Indian Institute of Technology" in c["name"]]
def _last(c):
    r=[(k,v) for k,v in c["rounds"].items() if v.get("AIR")]
    return r[-1][1] if r else {}
_ec.sort(key=lambda c:(_last(c).get("AIR") or 10**9))
_er="".join(f'<tr><td>{c["program"].split(" (")[0]}</td><td>{"{:,}".format(_last(c)["Opening"]) if _last(c).get("Opening") else "-"}</td><td>{"{:,}".format(_last(c)["AIR"]) if _last(c).get("AIR") else "-"}</td></tr>' for c in _ec[:12])
ed = sec("Hero", f'<div class="grid"><div><div class="eyebrow">Engineering &middot; B.Tech &middot; IIT</div><h1>{_eng["name"]}</h1><p class="lead">{_eng["city"]}, {_eng["state"]}</p>'
 +kvs([("{:,}".format(_eng["seats"]),"Seats (all programmes)"),(lakh(_eng["annual_fees"])+"/yr","Approx. annual fees"),("5.0 / 5","ASMI pulse score"),("JEE Advanced","Admission through")])
 +f'<p style="margin-top:16px"><a class="btn primary" href="{B}/rank-result/">Check my chances here</a></p></div>'
 f'<div class="card"><h3>Photo</h3><p>No photo in the engineering directory data.</p><p style="margin-top:8px">'+miss("IIT Bombay: campus photo")+'</p></div></div>', "dhero",
 "Engineering college detail in the new design. The engineering directory data is thinner than medical (no photo, address or description), so several blocks are flagged as missing.")
ed += sec("Cutoffs", '<h2>2025 JoSAA closing ranks: All India, Open category, gender-neutral</h2><p class="lead">Final round opening and closing JEE Advanced rank for the 12 most competitive programmes (of '+str(len(_ec))+' at this institute).</p><table class="ctbl"><tr><th>Programme</th><th>Opening rank</th><th>Closing rank</th></tr>'+_er+'</table>'
 '<p style="margin-top:12px;font-size:14px">Source: JoSAA 2025 round-wise data in our cutoff files. Other categories, quotas and female-only seats are in the Cutoff Explorer.</p><p><a class="btn primary" href="/student">Open Cutoff Explorer</a></p>', "mint")
ed += sec("About the institute", '<h2>About the institute</h2><p style="margin-top:6px">'+miss("IIT Bombay: description, campus, hostel, placements and fee break-up (live engineering detail page has these for some colleges, not in the directory feed)")+' '+miss("IIT Bombay: address, website, nearest airport and railway")+' '+miss("IIT Bombay: ASMI verdict / written review")+'</p>', "")
ed += sec("Closing CTA", cta_band("Think your JEE Advanced rank fits?","A counsellor will map your rank to every branch and round, free for the first session."), "dark")
write("college/iit-bombay", page("college/iit-bombay","IIT Bombay (preview) | ASMI Career","College detail preview.", ed, "col"))

# ---------------- TOOLS (flow mock-ups) ----------------
CUR[0]="tools"; _n[0]=0
tl = sec("Hero", '<div class="eyebrow">Free admission tools</div><h1>Know where you stand in 60 seconds</h1><p class="lead">Two short flows built on our 2025 cutoff data. Medical starts from your score. Engineering starts from your rank, because the real question is college versus branch.</p>'
 '<div class="tabs" data-tabs="tl"><button class="on" data-k="med">Medical (NEET)</button><button data-k="eng">Engineering (JEE)</button></div>', "hero",
 "Clickable mock-ups using real data, calculated in the browser. The report gate does not send anything. Flow logic is a first draft for your review.")
tl += sec("Medical flow", '<div data-for="tl" data-k="med"><div class="tflow" id="flow-med"><form class="tin tform">'
 +fld("NEET score (out of 720)",'<input name="score" type="number" min="0" max="720" placeholder="e.g. 620" required>')
 +fld("Category",'<select name="cat">'+CATM+'</select>')
 +fld("Total 5-year budget (private or deemed)",'<select name="bud"><option value="30">Up to 30 lakh</option><option value="60" selected>Up to 60 lakh</option><option value="100">Up to 1 crore</option><option value="150">Up to 1.5 crore</option></select>')
 +'<button class="btn primary" type="submit">Show my chances</button></form><div class="tout"></div></div>'
 '<p style="margin-top:14px">'+miss("Medical flow: other states' quota and private management seat cutoffs (Maharashtra state quota is now included)")+' '+miss("Medical flow: category-wise rank tables (the score-to-rank table is for the General merit list)")+'</p></div>'
 '<div data-for="tl" data-k="eng" hidden><div class="tflow" id="flow-eng"><form class="tin tform">'
 +fld("Exam",'<select name="exam"><option value="main">JEE Main (NITs, IIITs, GFTIs)</option><option value="adv">JEE Advanced (IITs)</option></select>')
 +fld("Rank (CRL for Open, category rank otherwise)",'<input name="rank" type="number" min="1" placeholder="e.g. 25000" required>')
 +fld("Category",'<select name="cat"><option value="OPEN">Open</option><option value="OBC-NCL">OBC-NCL</option><option value="EWS">EWS</option><option value="SC">SC</option><option value="ST">ST</option></select>')
 +fld("Preferred branch",'<select name="fam"></select>')
 +fld("What matters more?",'<select name="pri"><option value="brand">Best college, any good branch</option><option value="branch">My branch, best college I can get</option></select>')
 +'<button class="btn primary" type="submit">Show my options</button></form><div class="tout"></div></div>'
 '<p style="margin-top:14px">'+miss("Engineering flow: MHT-CET CAP, home-state quota and private college cutoffs (this draft uses JoSAA All India quota plus NIT Other-State quota only; NIT home-state seats are not included)")+' '+miss("Engineering flow: JEE Main percentile to rank step")+'</p></div>', "")
tl += sec("Closing CTA", cta_band("Want a counsellor to check the result?","Free 30-minute session. No payment, no obligation."), "dark")
write("tools", page("tools","Admission tools (preview) | ASMI Career","Preview of the tool flows.", tl, "tl").replace("</body>",'<script src="'+B+'/assets/tools.js?v='+VER+'" defer></script></body>'))

# ---------------- gap list ----------------
manual=[("all","Branch PIN codes for all 6 branches (footer)","ASMI"),("home","Optional: personal quote from Anish or Sharang (none exists on the About page; the 'values' line is used instead)","ASMI"),
("packages","DECISION PENDING: pricing. Old live-site pricing (Rs 10,000-30,000 by branch, Rs 60,000 NRI, Rs 10-25k engineering, Rs 50,000 BITS/VIT) vs new Free / 4,999 / 35,000. Is the old pricing retired?","ASMI"),
("all","Counsellor price Rs 35,000 is a uniform placeholder for both Medical and Engineering until pricing is decided","ASMI"),
("engineering","Engineering-only admission count (if wanted; live site says 10,000+, which does not fit the new 50,000+ total)","ASMI"),
("all","Live site (Next.js) still shows 25,000+ / 11+ years / 820+ colleges. Update at launch","Dev"),
("colleges","College counts: you confirmed 863 medical / 8,600 engineering. The directory data holds 860 medical (close) and only 543 engineering colleges. Need the fuller engineering dataset, or adjust the claim","ASMI + Dev"),
("colleges","Only IIT Bombay and Maulana Azad Medical College have detail pages in the preview; other cards are not linked yet. Engineering directory data has no photos, addresses or descriptions","Dev"),
("all","Header: Sign Up / Login links to the existing /student page (old design); login flow comes with Phase 4","Dev"),
("all","Top ticker reads the live events feeds. Medical feed (events.json) ends Aug 2026, so it shows past items until refreshed","ASMI"),
("seminars","Seminar data is Medical only and from 2026; engineering seminars and 2027 dates needed","ASMI"),
("rank-result","Sample numbers only. Real rank-to-college counts need the rank_db / cutoff data wired in (Phase 4)","Dev")]
seen=set();rows=[]
for p,l,w in manual+GAPS:
    k=(p,l)
    if k in seen: continue
    seen.add(k);rows.append((p,l,w))
with open(os.path.join(ROOT,"..","..","..","REDESIGN_GAPS.md"),"w",encoding="utf-8") as f:
    f.write("# Redesign preview: what is still missing\n\nAuto-generated by `nextjs-sandbox/redesign-src/build.py`. On the preview, every gap is an amber MISSING / DECISION tag.\n\n| Page | What is needed | From |\n|---|---|---|\n")
    for p,l,w in rows: f.write(f"| {p} | {l} | {w} |\n")
print(len(rows),"gaps")
