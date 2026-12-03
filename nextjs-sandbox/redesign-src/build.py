#!/usr/bin/env python3
"""Generates the redesign preview pages. Run: python3 nextjs-sandbox/redesign-src/build.py"""
import os, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "redesign")
B = "/redesign"
PHONE = "+91 74100 19074"

BRANCHES = [("Mumbai","Silver Astra, J.B. Nagar, Andheri East","4.9"),("Pune","Business Guild Complex, Law College Road","4.9"),
 ("Thane","Shah Avenue, Gokhale Road, Thane West","5.0"),("Kolhapur","Muktashram Appt., 7th Lane, Rajarampuri","4.8"),
 ("Sangli","Satya Apartment, Vishrambag Chowk","4.8"),("Chh. Sambhajinagar","Shrinidhi Building, Shrey Nagar, Kalda Corner","5.0")]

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
    branches = "".join(f'<div><b style="color:#fff">Admission counselling in {c}</b><br>{a} [PIN]<br>{r} on Google &middot; [Phone] &middot; Directions</div>' for c,a,r in BRANCHES)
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

# ---------------- HOME ----------------
_n[0]=0
home = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">NEET and JEE admission counselling</div><h1>NEET and JEE admission counselling, so the seat you earned is the seat you get.</h1>'
 '<p class="lead">You did the hard part. Now come the rounds, quotas, deposits and deadlines. One ASMI counsellor plans every round with you, from rank day to reporting day.</p>'
 '<p><b>Which exam did you give?</b></p><a class="btn dark" href="'+B+'/medical/"><b>NEET</b> &middot; Medical counselling<br><small>MBBS, BDS, BAMS, BHMS and more</small></a> '
 '<a class="btn dark" href="'+B+'/engineering/"><b>JEE / CET</b> &middot; Engineering counselling<br><small>JoSAA, CSAB, MHT-CET CAP</small></a>'
 + STATS(("25,000+","admissions guided (confirm: 25,000+ or 40,000+)"),("AIR 1","student counselled"),("4.9","on Google"))+
 '</div><div class="ph tall vid">Hero video or photo: parent and student with a counsellor</div></div>', "hero",
 "Wireframe says 25,000+ admissions; ASMI says 40,000+ students since 2016. Pick one and keep it identical everywhere.")
home += sec("Rank lookup", finder("med").replace("medical colleges","colleges").replace("NEET rank","rank") , "mint",
 "On the home page one box serves both NEET and JEE. Alternative: two tabs (NEET | JEE).")
home += sec("Why ASMI / the problem",
 '<div class="cards c2" style="align-items:center"><div><div class="eyebrow">Why ASMI exists</div><h2>Every year, good ranks lose good seats. Not in the exam. In the counselling.</h2>'
 '<p>A deadline that closed in 48 hours. A deposit lost on an upgrade. A seat given up because the rules were unclear. We started because we saw this happen to families, and we wanted it to stop.</p><p><b>Founder note:</b> [name, short quote &mdash; to be supplied]</p></div>'
 + cards(["<h3>24 to 72 hrs</h3><p>to accept a seat or lose it</p>","<h3>&#8377;1 to 5 lakh</h3><p>at risk in a wrong deposit</p>","<h3>760+</h3><p>medical colleges to choose from</p>"],"c1") + '</div>', "",
 "Figures here are the wireframe's; ASMI to verify.")
home += sec("Common mistakes", '<h2>NEET and JEE counselling mistakes families fear most, and how we prevent each one</h2>' + mistakes([
 ("Private fees change every year. What will we really pay?","We show the full fee and bond before you choose."),
 ("Is this bond? What if she wants to leave?","We read the bond terms with you in plain language."),
 ("Freezing, floating, slide, state retention. Nobody explains these.","Each term explained with an example, then applied to your case."),
 ("We missed the registration last year.","WhatsApp alerts before every deadline."),
 ("Will we lose the deposit if we upgrade?","We check refund rules for each college first."),
 ("One wrong choice order and the seat is gone.","Your counsellor reviews the list before you lock it.")],"c3"), "ivory")
home += sec("Counselling process", '<h2>One counsellor. Official data. Every round. Parents in the loop.</h2>' + steps([
 ("Understand your options","Rank, category, state and budget."),("Get your plan","Ordered preference list."),("Fill forms together","Registration and choice filling on screen share."),
 ("Improve every round","Upgrade, float or freeze, decided with you."),("Report to college","Documents, fee and reporting checklist.")]))
home += sec("Product", tools_block("home"), "dark")
home += sec("Key figures", '<h2>Seats our students took, from AIIMS to IIT Bombay</h2>' + '<div class="stats" style="gap:50px">'+"".join(f'<div class="stat"><b>{a}</b><span>{b}</span></div>' for a,b in (("[###]+","AIIMS"),("400+","Govt MBBS seats"),("550+","Private MBBS seats"),("[100]+","IITs"),("[150]+","NITs"),("[###]+","COEP and VJTI")))+'</div>'
 '<div class="cards c3" style="margin-top:24px"><div class="ph vid">Student video testimonial</div><div class="ph vid">Student video testimonial</div><div class="ph vid">Parent video testimonial</div></div>', "mint",
 "Institution-wise figures requested from ASMI (MoM item 4). Video testimonials also pending.")
home += sec("Choose your situation", '<h2>Find your situation</h2>' + cards([
 "<h3>I just got my NEET result</h3><p>Rank to colleges, quotas, next dates.</p>","<h3>I'm a JEE or MHT-CET student</h3><p>JoSAA, CSAB and CAP in one plan.</p>",
 "<h3>I'm a parent and I want to understand</h3><p>Plain explanations, no jargon.</p>","<h3>My score is lower than I hoped</h3><p>Realistic options, including private and deemed.</p>",
 "<h3>I'm looking at abroad or non-NEET courses</h3><p>BAMS, BHMS, BPTh, nursing and allied.</p>","<h3>This is my second attempt</h3><p>Strategy for repeaters.</p>"],"c3"))
home += sec("Services", '<h2>Admission counselling services, online and in person, from rank to allotment letter</h2>' + cards([
 "<h3>Admission guidance</h3><p>[description to be supplied]</p>","<h3>1-on-1 counselling</h3><p>[description]</p>","<h3>Form filling</h3><p>[description]</p>","<h3>Updates and alerts</h3><p>[description]</p>","<h3>Post-admission support</h3><p>[description]</p>"],"c5"), "ivory",
 "List of services with descriptions is an input we are waiting for from ASMI.")
home += sec("Packages", PLANS_STRIP, "mint")
home += sec("Seminars and downloads", '<div class="cards c2"><div><h2>Free counselling seminars and webinars</h2>'+"".join(f'<div class="card" style="margin-bottom:10px"><b>[DD MMM]</b> &middot; {t} <a class="btn sm" style="float:right" href="#">Get invite</a></div>' for t in ("NEET cutoff review (Pune, Zoom, Marathi)","JoSAA and MHT-CET strategy","Parents webinar: fees, bonds, deposits"))+'</div>'
 '<div><h2>Free downloads</h2>'+cards(["<a href='#'>JEE / MHT-CET cutoffs 2026 (PDF)</a>","<a href='#'>NEET UG cutoff booklet (PDF)</a>","<a href='#'>Documents checklist (PDF)</a>"],"c1")+'</div></div>')
home += sec("FAQs", '<h2>Admission counselling FAQs</h2>' + faq([
 ("What is admission counselling and do I need it?","The counselling process is online and not easy to navigate. [Answer to be finalised with ASMI.]"),
 ("Can I start with ASMI for free?","Yes. Check your rank, calendar, seminars and downloads without paying."),
 ("Does ASMI only help Maharashtra students?","No. We guide students across India."),
 ("What do I get from the &#8377;4,999 plan?","Full tool access for the season. See the packages page."),
 ("Where should families contact you?","Book a free session or WhatsApp a counsellor.")]), "mint")
home += sec("Closing CTA", cta_band("Got your rank? Talk to us before you fill a single choice.","Free 30-minute session with a counsellor. No payment, no obligation."), "dark")
write("", page("", "ASMI Career: NEET and JEE admission counselling (preview)", "Preview of the redesigned ASMI Career homepage.", home))

# ---------------- MEDICAL ----------------
_n[0]=0
med = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">NEET UG and PG counselling</div><h1>NEET counselling for MBBS, BDS and AYUSH: your score took two years, your seat takes the right choices.</h1>'
 '<p class="lead">We turn your NEET rank into a clear plan: which quota, which colleges, in what order, at what cost. Then we go through every round with you until you report to college.</p>'
 '<a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="'+B+'/rank-result/">See colleges for my rank</a>'
 + STATS(("AIR 1","NEET 2025 counselled"),("400+","govt MBBS seats in 2025"),("4.9","on Google")) + '</div><div class="ph tall vid">Video: a parent and student on their seat</div></div>',"hero")
med += sec("Rank lookup", finder("med"), "mint")
med += sec("Courses", '<h2>Not just MBBS. Every course your NEET score can open.</h2>' + cards(
 [f"<h3>{c}</h3><p>{d}</p>" for c,d in (("MBBS","Govt, private, deemed, AIIMS, JIPMER"),("BDS","Dental colleges across India"),("BAMS","Ayurveda"),("BHMS","Homeopathy"),("BUMS","Unani"),("BPTh","Physiotherapy"),("BVSc","Veterinary"),("Nursing and allied","B.Sc Nursing, paramedical"))],"c4"))
med += sec("Product", tools_block("med"), "dark")
med += sec("Quotas", '<h2>State quota, All India quota and open states, explained simply</h2><p class="lead">Most students qualify for more than one process. Registering for the right ones, in the right order, is where seats are won or lost.</p>' + cards([
 "<h3>Maharashtra state quota (85%)</h3><p>For Maharashtra students. Government and private colleges in the state, via the State CET Cell.</p>","<h3>All India quota (MCC, 15%)</h3><p>15% of government seats, plus AIIMS, JIPMER, central and deemed universities.</p>",
 "<h3>Open states</h3><p>Some states, such as Karnataka, admit students from other states to private colleges. Often a better option for low ranks.</p>","<h3>Private, deemed and NRI or management quota</h3><p>Higher fees, more seats. We help you weigh the money and the long-term value.</p>"],"c4"), "ivory")
med += sec("Common mistakes", '<h2>Why NEET counselling goes wrong, and how we stop it</h2>' + mistakes([
 ("We lost the security deposit last time.","We check the refund rule for every college before you choose it."),("Government, private or deemed? The names all look the same.","A plain list of what each type means for fees and bonds."),
 ("Some private colleges give few concessions. Do we qualify?","We show concession eligibility upfront."),("One missing certificate at reporting.","A document checklist, verified with you before the date."),
 ("An agent promised a seat for ₹40 lakh.","No one can guarantee a seat. We only work through official counselling."),("Is earmarking? Status retention?","We explain each term with a real example.")]), "")
med += sec("Admission steps", '<h2>Your NEET admission, from rank to reporting, in 5 steps</h2>' + steps([
 ("Rank and budget analysis","Colleges you can reach."),("Personal preference list","Ordered, with safe and reach choices."),("Form filling on screen share","With your counsellor."),("Rounds 1 to 3, then stray","Upgrade, float or freeze."),("Allotment letter and refunds","Documents, reporting, refund tracking.")])
 + '<div class="cards c3" style="margin-top:18px"><div class="card"><h3>For parents</h3><p>Your counsellor explains each step in plain language.</p></div><div class="card"><h3>Defence families</h3><p>Special quotas and categories handled correctly.</p></div><div class="card"><h3>Families abroad</h3><p>Remote counselling by phone and Zoom.</p></div></div>', "mint")
med += sec("Testimonials", '<h2>NEET toppers and families we counselled</h2>' + cards([f"<h3>{r}</h3><p>[Name, college]</p>" for r in ("AIR 1","AIR 52","AIR 91","AIR 123","AIR 208")],"c5")
 + '<div class="cards c3" style="margin-top:18px"><div class="ph vid">Video testimonial</div><div class="ph vid">Video testimonial</div><div class="ph vid">Video testimonial</div></div><h3 style="margin-top:18px">4.9 on Google &middot; <a href="#">Read all reviews</a></h3>', "",
 "Real names, ranks and videos to be supplied by ASMI. Nothing here is a real testimonial.")
med += sec("Packages", PLANS_STRIP, "mint")
med += sec("Cutoffs", '<h2>MBBS cutoffs and college guides</h2><p class="lead">Round-wise closing ranks, fees and bonds from official data.</p>' + cards(["<a href='#'>"+t+"</a>" for t in ("MBBS cutoff Maharashtra state quota","MCC All India quota cutoff","AIIMS cutoff","KLM Mumbai cutoff","Government Medical College cutoffs","BAMS cutoff Maharashtra","BDS cutoffs in Mumbai and Pune","NEET PG cutoffs")],"c4")
 + '<p><a class="btn dark" href="/mcc-cutoff">Open medical cutoffs</a></p>')
med += sec("FAQs", '<h2>NEET counselling FAQs</h2>' + faq([("What is NEET counselling?","[Answer to be finalised.]"),("Should I register for both MCC and Maharashtra state quota?","Usually yes. [To be confirmed.]"),
 ("What is the difference between state quota and All India quota?","State quota is for state residents; AIQ is 15% of government seats open to all."),("Can I get a government MBBS seat at my rank?","Depends on rank, category and state. Check your rank above."),("What if I don't get a seat after passing?","We outline backup options.")]), "mint")
med += sec("Closing CTA", cta_band("Got your NEET rank? Let's plan your rounds before registration opens.","Free 30-minute session with a medical counsellor. No payment, no obligation."), "dark")
write("medical", page("medical","NEET counselling for MBBS, BDS and AYUSH (preview) | ASMI Career","Preview of the Medical page.", med, "med"))

# ---------------- ENGINEERING ----------------
_n[0]=0
eng = sec("Hero",
 '<div class="grid"><div><div class="eyebrow">JEE, JEE Advanced and MHT-CET counselling</div><h1>JEE and MHT-CET counselling: every rank has a right college. We help you find yours.</h1>'
 '<p class="lead">Branch or college? Home city or NIT? We plan JoSAA, CSAB and MHT-CET CAP together, so one plan covers every route to a seat.</p>'
 '<p><b>What are you interested in?</b></p><a class="btn dark sm" href="#">Book free</a> <a class="btn sm" href="#">College tier</a> <a class="btn sm" href="#">Stay near home</a> <a class="btn sm" href="#">Lowest fees</a>'
 '<p style="margin-top:18px"><a class="btn primary" href="#">Book free counselling</a> <a class="btn" href="'+B+'/rank-result/">See colleges for my rank</a></p>'
 + STATS(("12,000+","engineering admissions (confirm)"),("IIT Bombay, IIT Madras, COEP","through us"),("4.9","on Google")) + '</div><div class="ph tall vid">Video: a student on getting their branch</div></div>',"hero",
 "Statistics shown in the wireframe are placeholders. Confirm real numbers.")
eng += sec("Rank lookup", finder("eng"), "mint")
eng += sec("Timeline", '<h2>In Class 12? The best engineering admissions start in October.</h2>' + steps([("Oct to Nov","Prepare. Register for exams, documents."),("Dec to Mar","JEE Main sessions, MHT-CET registration."),("Jan to May","Exams, then results, JEE Advanced."),("Jun to Sep","JoSAA, CSAB and CAP rounds.")],"c4")
 + '<p style="margin-top:14px"><a class="btn dark" href="#">Open the 12th calendar</a></p>', "")
eng += sec("Counselling routes", '<h2>JoSAA, CSAB and MHT-CET CAP counselling, planned as one</h2><p class="lead">Accept a seat early in one process and you may lose a better one in another. We time every move across all of them.</p>' + cards([
 "<h3>JoSAA</h3><p>IITs, NITs, IIITs and GFTIs through JEE Main and Advanced. Freeze, float and slide explained.</p>","<h3>CSAB special rounds</h3><p>Vacant IIT, NIT and IIIT seats after JoSAA. Who qualifies and when to join.</p>",
 "<h3>MHT-CET CAP</h3><p>Maharashtra state seats in COEP, VJTI, PICT, IIT Pune and 350+ colleges. Home university quota rules.</p>","<h3>Other states and private</h3><p>COMEDK, KCET, BITSAT, VITEEE, MU-NMIMS and institution quotas.</p>"],"c4")
 + '<div class="cards c3" style="margin-top:18px"><div class="card"><h3>Freeze</h3><p>Keep this seat and stop.</p></div><div class="card"><h3>Float</h3><p>Keep it, try for a better one in the next round.</p></div><div class="card"><h3>Slide</h3><p>Upgrade branch in the same college.</p></div></div>', "ivory")
eng += sec("Product", tools_block("eng"), "dark")
eng += sec("Preference list builder", '<div class="cards c2" style="align-items:center"><div><h2>Your preference list, built around what you want</h2><p>Some students want Computer Science anywhere. Some want COEP over any branch. Your counsellor ranks every choice by your priorities, your rank and cutoff trend.</p><a class="btn primary" href="#">Get my preference list</a></div>'
 '<table class="cmp"><tr><th>#</th><th>College and branch</th><th>Chance</th></tr><tr><td>1</td><td>[College] Computer Science</td><td>Reach</td></tr><tr><td>2</td><td>[College] AI and ML</td><td>Target</td></tr><tr><td>3</td><td>[College] Computer</td><td>Target</td></tr><tr><td>4</td><td>[College] Civil</td><td>Safe</td></tr></table></div>', "mint",
 "Sample table. Real college names to be added only from real data.")
eng += sec("Common mistakes", '<h2>Engineering counselling mistakes we see every year</h2>' + mistakes([("Should I freeze or float? Everyone says something different.","We show the effect of each choice on your case."),("Is outside Maharashtra or COEP at home better?","Compared on fees, placements and branch."),("Does home university quota help? Other university?","We explain the quota rules for your university."),
 ("We missed the JEE form date.","Alerts for every date."),("Is CSAB worth it? Do I qualify?","We check eligibility first."),("Last-minute choice filling, 11 pm, site crashing.","Fill early, with a counsellor on screen share.")],"c3"))
eng += sec("Admission steps", '<h2>From JEE or CET rank to engineering seat, in 5 steps</h2>' + steps([("Rank and priority analysis","Branch vs college, budget."),("Personal preference list","JoSAA, CSAB and CAP in one order."),("Form filling on screen share","Documents ready."),("Round by round","Freeze, float, slide."),("Reporting","Fee, documents, hostel.")]), "ivory")
eng += sec("Success stories", '<h2>Students who got the branch they wanted</h2><div class="stats" style="gap:50px">'+"".join(f'<div class="stat"><b>{a}</b><span>{b}</span></div>' for a,b in (("[100]+","IITs"),("[150]+","NITs"),("[###]+","COEP"),("[###]+","VJTI")))+'</div><div class="cards c3" style="margin-top:20px"><div class="ph vid">Student video</div><div class="ph vid">Student video</div><div class="ph vid">Student video</div></div>', "",
 "Numbers and videos pending from ASMI.")
eng += sec("Packages", PLANS_STRIP, "mint")
eng += sec("Cutoffs", '<h2>IIT, NIT, COEP and VJTI cutoffs</h2><p class="lead">Round-wise opening and closing ranks, by branch and category.</p>' + cards(["<a href='/tools/cutoff-explorer.html'>"+t+"</a>" for t in ("IIT Bombay cutoff","IIT Madras cutoff","IIT Delhi cutoff","COEP cutoff","VJTI Mumbai cutoff","NIT Trichy cutoff","ICT Mumbai cutoff","All 340 engineering colleges")],"c4"))
eng += sec("FAQs", '<h2>JEE and MHT-CET counselling FAQs</h2>' + faq([("What is JoSAA counselling?","[Answer to be finalised.]"),("Can I take part in JoSAA and MHT-CET CAP together?","Yes. They are separate processes with separate rules."),("What do freeze, float and slide mean?","See the routes section above."),("What is home university quota in MHT-CET?","[To be finalised.]"),("Is it worth taking counselling for a lower rank?","[To be finalised.]")]), "mint")
eng += sec("Closing CTA", cta_band("Got your JEE or CET result? Let's plan before registration opens.","Free 30-minute session with an engineering counsellor. No payment, no obligation."), "dark")
write("engineering", page("engineering","JEE and MHT-CET counselling (preview) | ASMI Career","Preview of the Engineering page.", eng, "eng"))

# ---------------- RANK RESULT ----------------
_n[0]=0
rk = ('<div class="wrap"><div class="crumb">Home / Your college matches &nbsp;&middot;&nbsp; <b>Your details:</b> MBBS / BDS &middot; Rank 45,000 &middot; Maharashtra &middot; OBC &nbsp; <a href="'+B+'/medical/">Edit details</a></div></div>')
rk += sec("Result summary",
 '<div class="grid"><div><div class="eyebrow">Your result, based on last year\'s official closing ranks</div><h1>Good news. With rank 45,000 you have a real chance at about 120 colleges in 34 cities across 11 states.</h1>'
 '<div class="cards c3" style="margin:20px 0"><div class="card"><h3>18</h3><p>Government</p></div><div class="card"><h3>64</h3><p>Private</p></div><div class="card"><h3>38</h3><p>Deemed</p></div></div>'
 '<div class="cards c3"><div class="card hl"><h3>42</h3><p>through Maharashtra state quota</p></div><div class="card hl"><h3>31</h3><p>through All India quota (MCC)</p></div><div class="card hl"><h3>47</h3><p>in open states</p></div></div>'
 '<p style="margin-top:20px"><b>Your chances</b></p><div class="bar"><i style="width:33%;background:var(--teal)"></i><i style="width:46%;background:var(--y)"></i><i style="width:21%;background:#c9cfd9"></i></div><p style="font-size:14px;color:var(--muted)">40 strong chance &middot; 55 possible &middot; 25 reach</p></div>'
 '<div class="ph tall">Visual: India map, states shaded by number of matching colleges (no college names)</div></div>', "hero",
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
_n[0]=0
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
 '<div class="card"><h3>Secure payments by Razorpay</h3><p>UPI, cards, net banking and EMI. GST invoice on email.</p><div class="ph" style="min-height:60px">[Razorpay and payment logos]</div></div></div>', "ivory")
pk += sec("FAQs", '<h2>Payment and package FAQs</h2>' + faq([("Can I upgrade from Digital to a counsellor later?","Yes. [Confirm with ASMI: whether the Digital fee is adjusted against the counsellor fee.]"),("How long does Digital access last?","[Confirm: valid for the 2027 season?]"),("Is there a refund?","[Refund policy to be confirmed.]"),("Do you guarantee a seat?","No. No one can legitimately guarantee a seat. We guide you through official counselling."),("Can I pay at a branch instead?","Yes, for 1-on-1 counselling."),("Will I get a GST invoice?","Yes, on email.")]))
pk += sec("Closing CTA", cta_band("Still deciding? Ask us anything first.","Free 30-minute session. No payment needed."), "dark")
write("packages", page("packages","Packages: Free, Digital and 1-on-1 (preview) | ASMI Career","Preview of the Packages page.", pk, "pk"))
print("built 5 pages")
