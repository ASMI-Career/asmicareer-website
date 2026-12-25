# Executed by v2_patch.py (shares its globals: ROOT, A, E, re, os, btn, mark, put, BR ...).
# 1) builds new pages  2) defines extra(path, html) applied to every page.

SHELL = open(f'{ROOT}/colleges/medical/index.html', encoding='utf-8').read()   # depth-2 page as template
M0, M1 = SHELL.find('<main'), SHELL.find('</main>') + 7

DRAFT = '<p class="asmi-draft container" style="display:block">First draft for review: wording and figures to be confirmed by the ASMI team.</p>'
def page(path, title, body):
    if body.startswith(DRAFT):
        body = body[len(DRAFT):]; i = body.find('</section>') + 10; body = body[:i] + DRAFT + body[i:]
    s = SHELL[:M0] + f'<main id="main" tabindex="-1">{body}</main>' + SHELL[M1:]
    s = re.sub(r'<title>.*?</title>', f'<title>{title} – ASMI Career</title>', s, count=1, flags=re.S)
    s = s.replace(' aria-current="page"', '')
    os.makedirs(f'{ROOT}/{path}', exist_ok=True)
    open(f'{ROOT}/{path}/index.html', 'w', encoding='utf-8').write(s)

def hero(crumb, kicker, h1, hl, text, stats):
    return (f'<section class="ph"><div class="container"><nav class="ph__crumbs" aria-label="Breadcrumb"><a href="/v2/">Home</a>'
            f'<span aria-hidden="true">/</span>{crumb}</nav><div class="ph__grid ph__grid--side"><div class="ph__intro">'
            f'<p class="kicker">{kicker}</p><h1 class="ph__title">{h1} <span class="ph__hl">{hl}</span></h1><p class="ph__text">{text}</p>'
            f'<div class="ph__actions">{btn("/v2/book-free-session/", "Book free session", "btn btn--cta")}'
            f'<a class="ph__link" href="https://wa.me/917410019074" target="_blank" rel="noopener">WhatsApp 74100 19074</a></div></div>'
            '<ul class="ph__stats ph__stats--long">' + ''.join(
                f'<li class="ph-stat ph-stat--{c}"><strong>{a}</strong><span>{b}</span></li>'
                for c, (a, b) in zip(['teal', 'leaf', 'tint', 'white'], stats)) + '</ul></div></div></section>')

def cards(kicker, title, text, items, wash=False, cols=3):
    tones = ['leaf', 'tint', 'white']
    return (f'<section class="pcards{" pcards--wash" if wash else ""}"><div class="container"><header class="pcards__head">'
            f'<p class="kicker">{kicker}</p><h2 class="pcards__title">{title}</h2><p class="pcards__text">{text}</p></header>'
            f'<ul class="pcards__list pcards__list--{cols}">' + ''.join(
                f'<li class="ab-value ab-value--{tones[i % 3]}"><h3 class="ab-value__title">{t}</h3><p class="ab-value__text">{d}</p></li>'
                for i, (t, d) in enumerate(items)) + '</ul></div></section>')

def table(kicker, title, text, head, rows):
    return (f'<section class="pcards"><div class="container"><header class="pcards__head"><p class="kicker">{kicker}</p>'
            f'<h2 class="pcards__title">{title}</h2><p class="pcards__text">{text}</p></header><div class="asmi-table-wrap"><table class="asmi-table">'
            '<thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' +
            ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div></div></section>')

def helps(title, items):
    return (f'<section class="asmi-sec asmi-help"><div class="container"><p class="kicker">How ASMI assists</p><h2 class="pcards__title">{title}</h2>'
            '<ol class="asmi-steps">' + ''.join(f'<li><strong>{t}</strong><span>{d}</span></li>' for t, d in items) + '</ol>'
            f'<p class="asmi-help__cta">{btn("/v2/book-free-session/", "Book free session")} {btn("/v2/services/", "See all services", "btn btn--sm asmi-btn-ghost")}</p></div></section>')

def crumbs(stream, name): return f'<a href="/v2/{stream}/">{stream.title()}</a><span aria-hidden="true">/</span><span aria-current="page">{name}</span>'

# ---------------- MEDICAL ----------------
page('medical/career', 'Medical careers after Class 12', DRAFT +
 hero(crumbs('medical', 'Career'), 'Medical · Career', 'Which medical career fits you,', 'before you choose a course',
      'MBBS is not the only way to become a doctor or work in healthcare. Here are the main courses you can take with NEET, how long they take, and where they lead.',
      [('8+', 'courses through NEET'), ('4.5 – 5.5 yrs', 'typical UG duration'), ('MD / MS', 'and super-speciality after'), ('Free', 'career guidance call')]) +
 cards('Courses', 'Courses you can take with NEET', 'Each one is a different career, with different fees, duration and scope.', [
    ('MBBS', 'Bachelor of Medicine and Surgery. 4.5 years + 1 year internship. Leads to practice as a doctor, then MD/MS/DNB.'),
    ('BDS', 'Bachelor of Dental Surgery. 4 years + 1 year internship. Dental practice, then MDS.'),
    ('BAMS', 'Ayurveda. 4.5 years + internship. Ayurvedic practice, hospitals, wellness and pharma; MD (Ayurveda) after.'),
    ('BHMS', 'Homoeopathy. 4.5 years + internship. Clinical practice and MD (Homoeopathy).'),
    ('BUMS', 'Unani medicine. 4.5 years + internship. Practice and PG in Unani.'),
    ('BPTh', 'Physiotherapy. 4 years + internship. Hospitals, sports, rehab clinics; MPTh after.'),
    ('BVSc &amp; AH', 'Veterinary science. 5.5 years including internship. Veterinary practice, government service, dairy and research.'),
    ('B.Sc Nursing and allied', 'Nursing, BOTh, BASLP and paramedical courses, many admitted through NEET or state processes.'),
    ('MD / MS / MDS', 'After graduation: NEET PG / MDS for specialisation; then DM / MCh super-speciality.')]) +
 cards('Things to weigh', 'How to compare medical careers', 'What families should look at before choosing a course.', [
    ('Your score and rank', 'Which courses and colleges are realistic for your NEET score and category.'),
    ('Total cost', 'Government vs private vs deemed fees, hostel, deposits and service bonds.'),
    ('Time to earning', 'UG + internship + PG: MBBS with specialisation is 9 – 11 years.'),
    ('Scope and demand', 'Clinical practice, government service, research, abroad options.'),
    ('Location', 'Home state quota advantages and other-state options.'),
    ('Your interest', 'Patient care, surgery, rehab, animals, or research: what suits you.')], wash=True) +
 helps('From confusion to a clear career choice', [
    ('ASMI Career Aptitude Test', 'Emotional quotient, orientation style, interest, personality and aptitude, analysed to find best-fit careers.'),
    ('One-on-one career session', 'A counsellor maps your score, budget and interest to courses and colleges.'),
    ('Backup options', 'Personalised discussion of backup options in various fields, so one result never ends the plan.'),
    ('Talk to students', 'Interaction with students already in the college to finalise your decision.')]))

page('medical/entrance', 'NEET UG entrance exam', DRAFT +
 hero(crumbs('medical', 'Entrance'), 'Medical · Entrance', 'NEET UG: one exam,', 'every medical seat in India',
      'NEET UG, conducted by NTA, is the single entrance for MBBS, BDS, AYUSH, BVSc and more. Here is what to know, and how ASMI keeps your application error-free.',
      [('1', 'exam for all medical seats'), ('720', 'marks · 180 questions'), ('+4 / −1', 'marking scheme'), ('22 lakh+', 'students appear')]) +
 cards('The exam', 'NEET UG at a glance', 'Check the official NTA information bulletin every year: rules change.', [
    ('Conducted by', 'National Testing Agency (NTA), once a year, usually in May. Pen and paper.'),
    ('Subjects', 'Physics, Chemistry and Biology (Botany and Zoology).'),
    ('Pattern', '180 questions, 720 marks, 3 hours; +4 for correct, −1 for wrong.'),
    ('Eligibility', 'Class 12 with Physics, Chemistry, Biology and English; minimum marks as per category.'),
    ('Application', 'Online on the NTA site, usually Feb – Mar, followed by a correction window.'),
    ('Result', 'All India Rank and category rank; state merit lists are made from this.')]) +
 cards('Mistakes to avoid', 'Where students lose marks before the exam', 'Small form errors can cost you a quota later.', [
    ('Wrong category or domicile', 'Category and state details in the form decide the quotas you can claim later.'),
    ('Missing the correction window', 'Errors not fixed in the correction window are very hard to fix later.'),
    ('Photo and document issues', 'Rejected uploads and mismatched names delay or block applications.'),
    ('Ignoring other exams', 'Some courses and institutes have separate processes; know them early.')], wash=True, cols=2) +
 helps('Entrance exam support from ASMI', [
    ('Entrance exam guidance', 'Detailed guidance about colleges in the exam, seats, general cutoffs and more.'),
    ('Entrance exam counselling', 'Personalised counselling on which entrance exams to take.'),
    ('Vigilant form filling', 'Exam forms filled and checked with you to avoid errors and rejections.'),
    ('Alerts', 'WhatsApp / SMS alerts for applications, corrections, admit cards and results.'),
    ('Mock tests', 'Mock test series for NEET and state exams, to see where you stand.')]))

page('medical/admission', 'NEET UG admission and counselling', DRAFT +
 hero(crumbs('medical', 'Admission'), 'Medical · Admission', 'After NEET, the real race:', 'rounds, quotas and deadlines',
      'Your seat is decided in counselling, not on result day. Multiple authorities, quotas and rounds run in parallel. One wrong choice can cost a seat or a deposit.',
      [('15% / 85%', 'All India / state quota'), ('4', 'rounds: R1, R2, R3, stray'), ('860', 'medical colleges'), ('1', 'ASMI counsellor for all')]) +
 table('Processes', 'Which counselling decides which seat', 'Most students should register in more than one process.',
       ['Process', 'Run by', 'Seats', 'Who can apply'], [
    ['All India Quota (AIQ)', 'MCC', '15% govt seats, AIIMS, JIPMER, central universities, ESIC, AFMC*', 'All NEET qualified students'],
    ['Deemed universities', 'MCC', '100% seats incl. NRI quota', 'All NEET qualified students'],
    ['Maharashtra state quota', 'State CET Cell', '85% govt seats, private and minority seats in MH', 'Maharashtra domicile (and as per rules)'],
    ['Other states', 'Each state authority', 'State quota, open private seats', 'As per each state (many private seats open to all)'],
    ['AYUSH (AIQ and state)', 'AACCC / state', 'BAMS, BHMS, BUMS seats', 'NEET qualified'],
    ['NRI / management', 'MCC / states / colleges', 'NRI quota in private and deemed colleges', 'NRI / NRI-sponsored as per rules']]) +
 cards('Where it goes wrong', 'Thousands of problems faced by students', 'From ASMI\'s experience of counselling since 2014.', [
    ('Security deposit lost', 'Every year 1000+ students lose ₹2 lakh MBBS security deposits due to improper preference filling.'),
    ('Earmarking and status retention', 'Students misunderstand these rules and lose the chance of upgradation.'),
    ('Mop-up, stray and institute rounds', 'Many applicants don\'t know these rounds or how to use them.'),
    ('Only MBBS/BDS registered', 'Students skip registering for BAMS, BPTh and other streams and lose backup options.'),
    ('Only govt colleges filled', 'Misconception that filling private colleges hurts govt chances.'),
    ('Document errors', 'Wrong category, missing certificates or domicile proof lead to rejection.')], wash=True) +
 helps('ASMI takes care of your admission process end to end', [
    ('Attend a session', 'Understand the admission process and cutoffs across India.'),
    ('One-on-one guidance', 'Your chances, colleges, budget and quotas with an expert counsellor.'),
    ('Document verification', 'We verify, scan and organise your documents into a PDF.'),
    ('Perfect preferences', 'A preference list tailored to your rank, goals and budget, for every round.'),
    ('Form filling', 'Registration and choice filling done with you, for every process.'),
    ('Every round, analysed', 'After each allotment: upgrade, keep or exit, decided with you.'),
    ('Admission secured', 'Fee structure, DD, documents and hostel for the final college.')]))

# ---------------- ENGINEERING ----------------
page('engineering/career', 'Engineering careers after Class 12', DRAFT +
 hero(crumbs('engineering', 'Career'), 'Engineering · Career', 'Admission you will get.', 'The question is which branch, and where.',
      'In engineering, getting a seat is not difficult; getting a good college with a suitable branch is. Here is how to think about branches and careers.',
      [('8,600+', 'engineering colleges'), ('50+', 'branches to choose from'), ('IIT · NIT · IIIT', 'and top state colleges'), ('Free', 'career guidance call')]) +
 cards('Branches', 'Popular branches and where they lead', 'Choose by interest and long-term demand, not only by the cutoff.', [
    ('Computer Science and IT', 'Software, product, data, cybersecurity. Highest demand and the highest cutoffs.'),
    ('AI, Data Science and ML', 'Newer specialisations of CS: analytics, ML engineering, research.'),
    ('Electronics and Communication', 'Semiconductors, embedded, telecom, and many software roles too.'),
    ('Electrical', 'Power, energy, EVs and core PSU jobs.'),
    ('Mechanical', 'Manufacturing, automotive, design, robotics.'),
    ('Civil', 'Infrastructure, construction, government and PSU jobs.'),
    ('Chemical', 'Process industries, energy, pharma.'),
    ('Architecture, Pharmacy, Pure sciences', 'B.Arch, B.Pharm, IISER / NISER / IISc: other paths for PCM / PCB students.'),
    ('Higher studies', 'M.Tech via GATE, MS abroad, MBA: plan your branch with these in mind.')]) +
 cards('Brand vs branch', 'College first or branch first?', 'The most common question we get, and there is no single right answer.', [
    ('College first', 'A top college with a lower branch gives brand, peers and placement access.'),
    ('Branch first', 'Your interest and career goal decide; pick the best college for that branch.'),
    ('Look at real data', 'Placement records, branch change rules, minor degrees and fees.')], wash=True) +
 helps('Choose the right branch with ASMI', [
    ('ASMI Career Aptitude Test', 'Find best-fit careers from your interest, personality and aptitude.'),
    ('One-on-one session', 'Branch and college options mapped to your rank, budget and goal.'),
    ('College insights', 'Fees, location, ranking, facilities, and interaction with current students.')]))

page('engineering/entrance', 'Engineering entrance exams', DRAFT +
 hero(crumbs('engineering', 'Entrance'), 'Engineering · Entrance', 'JEE, CET and many more:', 'which exams should you take?',
      'Unlike medical, engineering admission runs on many exams. The right mix of exams decides how many good options you have.',
      [('100+', 'exams tracked'), ('2', 'JEE Main sessions'), ('1', 'ASMI plan for all exams'), ('Free', 'exam strategy call')]) +
 table('Exams', 'Main engineering entrance exams', 'Dates and pattern: always confirm on the official website.',
       ['Exam', 'For', 'Conducted by', 'When (usually)'], [
    ['JEE Main', 'NITs, IIITs, GFTIs; qualifier for JEE Advanced', 'NTA', 'January and April (2 sessions)'],
    ['JEE Advanced', 'IITs', 'One of the IITs', 'May'],
    ['MHT CET (PCM)', 'Maharashtra engineering colleges', 'State CET Cell, Maharashtra', 'April – May'],
    ['COMEDK UGET', 'Karnataka private colleges', 'COMEDK', 'May'],
    ['BITSAT', 'BITS Pilani, Goa, Hyderabad', 'BITS', 'May – June'],
    ['MET', 'Manipal Institute of Technology', 'MAHE', 'April – May'],
    ['VITEEE', 'VIT Vellore, Chennai, AP, Bhopal', 'VIT', 'April'],
    ['SRMJEEE', 'SRM Institute of Science and Technology', 'SRM', 'April and June (phases)'],
    ['&amp; many more', 'State and private university exams', '', 'Tracked in the ASMI exam calendar']]) +
 helps('Entrance exam support from ASMI', [
    ('Which exams to take', 'Personalised counselling on the exams that fit your rank range and goals.'),
    ('Vigilant form filling', 'Exam forms filled and checked to avoid errors and rejections.'),
    ('Alerts for every exam', 'Application, correction, admit card and result alerts on WhatsApp.'),
    ('Mock tests', 'Mock test series for JEE Main, MHT-CET, VITEEE, BITSAT and more.')]))

page('engineering/admission', 'Engineering admission and counselling', DRAFT +
 hero(crumbs('engineering', 'Admission'), 'Engineering · Admission', 'JoSAA, CSAB, CAP:', 'one plan for every process',
      'Each exam has its own counselling with different rules, rounds and deposits. ASMI plans them together so one decision never costs you another seat.',
      [('6', 'JoSAA rounds'), ('3+', 'CAP rounds + institute level'), ('Freeze / float / slide', 'decided with you'), ('1', 'ASMI counsellor for all')]) +
 table('Processes', 'Which counselling decides which seat', 'Most students take part in two or more at the same time.',
       ['Process', 'Seats', 'Exam used'], [
    ['JoSAA', 'IITs, NITs, IIITs, GFTIs', 'JEE Advanced (IITs), JEE Main (others)'],
    ['CSAB special rounds', 'Vacant NIT, IIIT and GFTI seats after JoSAA', 'JEE Main'],
    ['Maharashtra CAP', 'COEP, VJTI, PICT, SPIT and all MH colleges', 'MHT CET / JEE Main'],
    ['Institute-level rounds', 'Vacant and management seats in MH colleges', 'MHT CET / JEE Main'],
    ['COMEDK', 'Karnataka private colleges', 'COMEDK UGET'],
    ['BITS, VIT, Manipal, SRM', 'Their own campuses', 'BITSAT, VITEEE, MET, SRMJEEE']]) +
 cards('Where it goes wrong', 'Thousands of problems faced by students', 'From ASMI\'s experience of counselling since 2014.', [
    ('Wrong option chosen', 'An IITian rejecting his seat by selecting the wrong option made the pitfalls evident.'),
    ('Documents', 'Thousands of students lose their seat due to missing documents and guidance.'),
    ('Rules nobody reads', 'More than 70% of students don\'t know the minute rules of the admission process.'),
    ('Category fee benefits', 'Some colleges don\'t give category fee benefits; students who can\'t pay are thrown out.'),
    ('Missed deadlines', 'Students who don\'t check websites regularly miss deadlines and are out of the process.')], wash=True) +
 helps('ASMI takes care of your engineering admission', [
    ('One plan', 'All your processes mapped with deadlines and deposits.'),
    ('Preference lists', 'College and branch list for every process and round.'),
    ('Form filling', 'Registration and choice filling with you, CAP to institute rounds.'),
    ('Every round', 'Freeze, float or slide; keep or upgrade; refunds tracked.'),
    ('Reporting', 'Fees, documents and hostel for your final college.')]))

# ---------------- SERVICES (restructured) ----------------
SERVICES = [
 ('Admission guidance', 'Start-to-end guidance for every admission process, with additional sessions before every round.'),
 ('One-on-one counselling', 'Personal sessions on your marks, reservation, budget, city and college quality. No limit on sessions.'),
 ('College preference list', 'A custom preference list for each process and every round, not just once.'),
 ('Round-wise cutoff data', 'College-wise and round-wise cutoffs, plus ASMI\'s own data, so you know where you stand.'),
 ('Admission form filling', 'Registration, preference and choice filling for every process, done with you.'),
 ('Document verification', 'Every certificate checked, scanned and organised into one PDF.'),
 ('WhatsApp / SMS alerts', 'Timelines, seat matrices, allotments and notices, sent instantly. Never miss a deadline.'),
 ('Post-allotment assistance', 'Keep, upgrade or exit after each round; fees, DD, hostel and reporting.'),
 ('Dedicated helpline', 'Student, father and mother numbers saved with us; priority answering on call and WhatsApp.'),
 ('Free seminars and webinars', 'Cutoffs, quotas and rounds explained, then your questions answered.'),
 ('Entrance exam guidance', 'Which exams to take, error-free exam forms, alerts and mock tests.'),
 ('Career Aptitude Test', 'Find best-fit careers before choosing a course or exam.')]
Y, N = '<span class="asmi-yes">✓</span>', '<span class="asmi-no">–</span>'
COMPARE = [
 ('Rank-to-college search and cutoffs', 'Top 3', 'Full', 'Full', 'Full'),
 ('Exam calendar, alerts and seminars', 'Calendar', Y, Y, Y),
 ('Preference list', N, 'Build your own', 'Built with counsellor, every round', 'Built with counsellor, every round'),
 ('One-on-one counsellor', N, N, Y, Y),
 ('Form filling (MCC + MH state)', N, N, Y, Y),
 ('Document verification', N, N, Y, 'NRI documents incl. sponsorship'),
 ('Post-allotment assistance', N, N, Y, Y),
 ('Dedicated helpline (3 family numbers)', N, N, Y, Y),
 ('NRI / management quota processes', N, N, N, Y),
 ('Deemed university and offline registrations', N, N, 'MCC deemed', 'All incl. offline')]
PKG = [('Free', '₹0', 'See where you stand.', '/v2/sign-up/'),
       ('Basic · full tool', '₹4,999', 'The full ASMI tool for the season.', '/v2/packages/'),
       ('Counsellor · 1-on-1', '₹35,000', 'A counsellor for every round.', '/v2/book-free-session/'),
       ('NRI / Management quota', '₹60,000', 'Flat fee · No deadline · Same price anytime.', 'https://wa.me/917410019074?text=Hi%2C%20I%20want%20to%20know%20about%20the%20NRI%2FManagement%20Quota%20package.')]
NRI = [('Medical admission guidance', 'Start-to-finish guidance for NRI and management quota admissions in private and deemed universities.'),
       ('One-to-one counselling', 'Seat planning under NRI / management quota, budget mapping and university selection.'),
       ('College preference list', 'Custom lists for deemed universities and private management seats, for every round.'),
       ('Round-wise cutoff data', 'Actual closing ranks and merit lists for NRI and management seats, in real time.'),
       ('WhatsApp admission alerts', 'NRI registration windows, eligibility changes and physical verification schedules.'),
       ('Admission form filling', 'Deemed universities, offline registrations and NRI eligibility applications.'),
       ('Document verification', 'NRI sponsorship letters, bank details and compliance certificates verified and organised.'),
       ('Dedicated helpline', 'Student, father and mother numbers saved with us; priority answering.')]
COVER = [('Medical', 'All India Quota (MBBS/BDS) · Maharashtra (MBBS/BDS/BAMS) · AIQ and MH AYUSH (BAMS/BHMS) · Veterinary (AIQ, MH) · Physiotherapy (MH, deemed) · Karnataka, Andhra Pradesh, Telangana, Uttar Pradesh, Kerala and other states · NRI / management · NEET PG (MD/MS)'),
         ('Engineering', 'JoSAA (IIT/NIT/IIIT) · CSAB · Maharashtra CAP and institute rounds · COMEDK · BITS · VIT · Manipal · SRM · IIIT Hyderabad and Bangalore'),
         ('Others', 'Architecture (JoSAA, MH, COMEDK) · Pharmacy (MH) · Pure sciences (IISER, NISER, IISc) · Agriculture and paramedical (MH)')]
SERVICES_MAIN = (
 '<section class="ph"><div class="container"><nav class="ph__crumbs" aria-label="Breadcrumb"><a href="/v2/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Services</span></nav>'
 '<div class="ph__grid ph__grid--side"><div class="ph__intro"><p class="kicker">Our services</p><h1 class="ph__title">Everything we do, <span class="ph__hl">how we do it, and what each package includes</span></h1>'
 '<p class="ph__text">From choosing a career to reporting at your college: guidance, counselling, preference lists, form filling, documents, alerts and post-allotment help, for medical, engineering and NRI admissions.</p>'
 f'<div class="ph__actions">{btn("#asmi-compare", "Compare packages", "btn btn--cta")}<a class="ph__link" href="/v2/book-free-session/">Book a free session</a></div></div>'
 '<ul class="ph__stats ph__stats--long"><li class="ph-stat ph-stat--teal"><strong>50,000+</strong><span>admissions since 2014</span></li><li class="ph-stat ph-stat--leaf"><strong>12</strong><span>services under one roof</span></li>'
 '<li class="ph-stat ph-stat--tint"><strong>30+</strong><span>admission processes covered</span></li><li class="ph-stat ph-stat--white"><strong>6</strong><span>offices + online across India</span></li></ul></div></div></section>'
 + cards('What we offer', 'Our services', 'Every service is part of one process: you just follow the plan and report to your allotted college.', SERVICES)
 + helps('How we offer it: your path with ASMI', [
    ('Kickstart your journey', 'Attend our session to understand the admission process and cutoffs across India.'),
    ('Expert advice, tailored for you', 'Talk to ASMI about your admission chances and enrol for full support.'),
    ('Stay in the loop', 'We add you to the ASMI group for real-time updates and immediate help.'),
    ('One-on-one guidance', 'A session with your counsellor on admissions, colleges, budget and more.'),
    ('Document verification', 'We verify, scan and give your documents as a PDF, with anything else required.'),
    ('Post-results action plan', 'Next steps in our expert seminar, plus a detailed cutoff booklet.'),
    ('Crafting perfect preferences', 'A preference list tailored to your goals and rank.'),
    ('Round 1 ready', 'Hands-on support for registration and choice filling.'),
    ('Analyse and strategise', 'After every result: reporting, upgrade and cutoff analysis.'),
    ('Support for every round', 'However many rounds, we refine preferences with you.'),
    ('Your admission, secured', 'Final college: fee structure and documents for reporting.')])
 + '<section class="pcards pcards--wash" id="asmi-compare"><div class="container"><header class="pcards__head"><p class="kicker">Packages</p><h2 class="pcards__title">What each package includes</h2>'
   '<p class="pcards__text">Same honest guidance in every plan; the difference is how much we do with you.</p></header><div class="asmi-pkgs">'
 + ''.join(f'<div class="asmi-pkg{" asmi-pkg--nri" if "NRI" in n else ""}"><h3>{n}</h3><p class="asmi-pkg__price">{pr}</p><p>{t}</p>{btn(h, "Choose " + n.split(" ")[0])}</div>' for n, pr, t, h in PKG)
 + '</div><div class="asmi-table-wrap"><table class="asmi-table asmi-table--compare"><thead><tr><th>Service</th>' + ''.join(f'<th>{n}</th>' for n, *_ in PKG) + '</tr></thead><tbody>'
 + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in COMPARE)
 + '</tbody></table></div><p class="asmi-note">Prices as on the finalised design / asmicareer.in; to be confirmed. Additional state form filling: ₹5,000 per state. All charges include GST.</p></div></section>'
 + cards('NRI / Management quota package · ₹60,000', 'Complete medical admission counselling for NRI and management seats', 'Flat fee · No deadline · Same price anytime.', NRI, cols=2)
 + table('Coverage', 'Admission processes we cover', 'If your process isn\'t listed, ask us: we track 100+ exams.', ['Stream', 'Processes'], [[a, b] for a, b in COVER]))

# ---------------- SERVICES x PACKAGES (merged page) ----------------
MCOLS = ['Free · ₹0', 'Basic · ₹4,999', 'Counsellor · ₹35,000', 'NRI / Mgmt · ₹60,000', 'Institutes']
MATRIX = [
 ('Admission guidance', 'How each admission process works, what to do and when.',
  ['Free seminars and webinars', 'Process videos for your exams', 'Start-to-end, with a session before every round', 'Start-to-end for NRI and management seats', 'Seminars at your institute']),
 ('One-on-one counselling', 'Your marks, category, budget, city and college quality, discussed personally.',
  [N, N, 'Your own counsellor · no limit on sessions', 'NRI specialist · no limit on sessions', 'On request']),
 ('College preference list', 'The ordered list of colleges you submit in each process.',
  [N, 'Build your own in the tool + PDF', 'Built with you, for every process and every round', 'Deemed + private management lists, every round', 'Tool for every student']),
 ('Round-wise cutoff data', 'Closing ranks by college, round and category.',
  ['Your count + top 3 colleges', 'Every college in India, with fees and bonds', 'Full data + ASMI cutoff booklet', 'NRI and management closing ranks', 'Full data']),
 ('Admission form filling', 'Registration, choice filling and locking on the official portals.',
  [N, 'Step-by-step form-filling videos (you fill)', 'Filled with you on screen share · MCC + Maharashtra', 'Deemed, offline and NRI eligibility forms', 'On request']),
 ('Document verification', 'Certificates checked before they cost you a seat.',
  [N, 'Document checklist', 'Checked, scanned and organised into one PDF', 'Including NRI sponsorship and bank documents', N]),
 ('WhatsApp / SMS alerts', 'Registration windows, seat matrices, results and reporting dates.',
  ['Exam calendar', 'Alerts for your processes', 'Alerts + ASMI group for instant help', 'NRI windows and verification schedules', Y]),
 ('Post-allotment assistance', 'After each round: keep, upgrade or exit; fees, DD, hostel and reporting.',
  [N, N, Y, Y, N]),
 ('Dedicated helpline', 'Someone who already knows your case.',
  [N, 'WhatsApp + AI doubt help', 'Priority line · student, father and mother numbers saved', 'Priority line · 3 family numbers', 'One contact person at ASMI']),
 ('Entrance exam guidance', 'Which exams to take and error-free exam forms.',
  ['Exam calendar', 'Exam alerts', 'Exam form check with your counsellor', N, 'Seminars']),
 ('Career Aptitude Test', 'Best-fit careers before choosing a course.',
  [N, N, 'On request', N, 'On request']),
]
MERGED = (
 '<section class="asmi-mx" id="services-in-packages"><div class="container"><header class="pcards__head"><p class="kicker">Services in each package</p>'
 '<h2 class="pcards__title">How every ASMI service is covered</h2><p class="pcards__text">Same honest guidance in every plan. The difference is how much we do <em>with</em> you: '
 'Basic gives you the tools to do it yourself; Counsellor and NRI have an ASMI counsellor doing it alongside you, every round.</p></header>'
 '<div class="asmi-table-wrap"><table class="asmi-table asmi-mx__table"><thead><tr><th>Service</th>' + ''.join(f'<th{" class=is-top" if "Counsellor" in c else ""}>{c}</th>' for c in MCOLS) + '</tr></thead><tbody>'
 + ''.join(f'<tr><th scope="row"><strong>{n}</strong><span>{d}</span></th>' + ''.join(f'<td{" class=is-top" if i == 2 else ""}>{v}</td>' for i, v in enumerate(vals)) + '</tr>' for n, d, vals in MATRIX)
 + '</tbody></table></div><p class="asmi-note">Additional state form filling: ₹5,000 per state. All charges include GST. Service-to-package mapping is a first draft for ASMI to confirm.</p></div></section>'
 + helps('How we deliver it: your path with a counsellor', [
    ('Kickstart your journey', 'Attend our session to understand the admission process and cutoffs across India.'),
    ('Expert advice, tailored for you', 'Talk to ASMI about your admission chances and enrol for full support.'),
    ('Stay in the loop', 'We add you to the ASMI group for real-time updates and immediate help.'),
    ('One-on-one guidance', 'A session with your counsellor on admissions, colleges, budget and more.'),
    ('Document verification', 'We verify, scan and give your documents as a PDF, with anything else required.'),
    ('Post-results action plan', 'Next steps in our expert seminar, plus a detailed cutoff booklet.'),
    ('Crafting perfect preferences', 'A preference list tailored to your goals and rank.'),
    ('Round 1 ready', 'Hands-on support for registration and choice filling.'),
    ('Analyse and strategise', 'After every result: reporting, upgrade and cutoff analysis.'),
    ('Support for every round', 'However many rounds, we refine preferences with you.'),
    ('Your admission, secured', 'Final college: fee structure and documents for reporting.')])
 + cards('NRI / Management quota package · ₹60,000', 'Complete medical admission counselling for NRI and management seats', 'Flat fee · No deadline · Same price anytime. ' + btn(PKG[3][3], 'Ask about the NRI package', 'btn btn--cta'), NRI, cols=2)
 + table('Coverage', 'Admission processes we cover', 'If your process isn\'t listed, ask us: we track 100+ exams.', ['Stream', 'Processes'], [[a, b] for a, b in COVER]))

def extra(p, s):
    rel = os.path.relpath(p, ROOT)
    # exam cards on home
    s = s.replace('MBBS, BDS, AYUSH, BPTh, Vet, NEET PG', 'MBBS, BDS, BAMS, BHMS, BPTH, BVSC, MD/MS')
    s = s.replace('JoSAA, CSAB, MHT-CET CAP, 100+ exams', 'JEE Mains, JEE Advanced, MHT CET, COMEDK, BITSAT, MET, VITEEE, SRMJEE &amp; many more')
    # nav dropdowns
    for stream in ('medical', 'engineering'):
        sub = ''.join(f'<li><a href="/v2/{stream}/{k}/">{k.title()}</a></li>' for k in ('career', 'entrance', 'admission'))
        s = re.sub(rf'<li class="nav__item"><a class="nav__link" href="([^"]*?){stream}/index\.html"([^>]*)>({stream.title()})</a></li>',
                   lambda m: (f'<li class="nav__item has-sub"><a class="nav__link" href="{m.group(1)}{stream}/index.html"{m.group(2)}>{m.group(3)}</a>'
                              f'<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-sub-{stream}"><span class="screen-reader-text">{m.group(3)}: show sub-menu</span>'
                              '<svg class="icon icon-chevron-down" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'
                              f'<ul class="nav__sub" id="nav-sub-{stream}"><li><a href="{m.group(1)}{stream}/index.html">{m.group(3)} overview</a></li>{sub}</ul></li>'), s)
    # videos
    VID = {'Why ASMI exists': 'https://youtu.be/nXFCWw24UdU',
           'How NEET counselling works': 'https://www.youtube.com/watch?v=DM7i7CBk6dI',
           'How engineering counselling works': 'https://youtu.be/l9Vj2-zJYb8'}
    for t, u in VID.items():
        s = s.replace(f'data-video="" data-video-title="{t}"', f'data-video="{u}" data-video-title="{t}"')
    SHORTS = {'Varunchakravarti Bora': ('CZViC--CRWs', 'Varunchakravarti Bora', 'NEET AIR 1 · AIIMS Delhi'),
              'Arinjay Desai': ('CZViC--CRWs', 'Varunchakravarti Bora', 'NEET AIR 1 · AIIMS Delhi'),
              'A parent, Sangli': ('tZkb62DyiP0', 'Parent feedback', 'Medical admission with ASMI'),
              'Vanshika Shah': ('ZNcJNQWsN_0', 'Rishi Balse', 'NEET AIR 6 · KEM Mumbai'),
              'Hriday Mathreja': ('CE_SeMFXMGE', 'Palak Shah', 'NEET AIR 94 · AIIMS Delhi')}
    def vid(m):
        li = m.group(0); t = re.search(r'data-video-title="([^"]*)"', li)
        hit = next((v for v in SHORTS.values() if v[0] in li), None)
        if t and t.group(1) in SHORTS and not hit: hit = SHORTS[t.group(1)]
        if not hit: return li
        if hit[0] == 'ZNcJNQWsN_0': hit = SHORTS['Vanshika Shah']
        if hit[0] == 'CE_SeMFXMGE': hit = SHORTS['Hriday Mathreja']
        vid_, name, sub = hit
        cover = 'https://i.ytimg.com/vi/' + vid_ + '/oardefault.jpg" onerror="this.onerror=null;this.src=&#39;https://i.ytimg.com/vi/' + vid_ + '/hqdefault.jpg&#39;"'
        li = re.sub(r'(<img class="proof-video__cover" src=")[^"]*"(?: onerror="[^"]*")?', lambda m: m.group(1) + cover, li)
        li = re.sub(r'data-video="[^"]*" data-video-title="[^"]*"', f'data-video="https://youtube.com/shorts/{vid_}" data-video-title="{name}"', li)
        li = re.sub(r'Play video: [^<]*', f'Play video: {name}', li)
        return re.sub(r'<p class="proof-video__caption">.*?</p>', f'<p class="proof-video__caption"><strong>{name}</strong><span>{sub}</span></p>', li, flags=re.S)
    s = re.sub(r' onerror="this\.onerror=null;this\.src=\\\'[^"]*"', '', s)
    s = re.sub(r'<li class="proof-video".*?</li>', vid, s, flags=re.S)
    # names fixed after the first run (titles changed by an earlier run)
    s = s.replace('data-video-title="Medical topper"', 'data-video-title="Medical topper"')
    # Why ASMI exists: cover from the video itself
    s = re.sub(r'(<div class="why-film"[^>]*>\s*<img src=")[^"]*("[^>]*?)(?: style="[^"]*")?>', r'\1https://i.ytimg.com/vi/nXFCWw24UdU/hqdefault.jpg\2 style="object-fit:cover">', s)
    # rank result page
    if rel == 'rank-result/index.html' and 'asmi-rr.js' not in s:
        s = s.replace('</body>', '<script src="/v2/asmi-in/asmi-rr.js?v=2" defer></script></body>')
    # exam calendar from asmicareer.in
    if rel.startswith('exam-calendar/'):
        which = rel.split('/')[1] if rel.count('/') == 2 else 'all'
        s = put(s, 'cal', r'(?<=<div class="ec__list" data-ec-pane="list">).*?(?=</div>\s*<template data-ecal-tpl>)', calendar(which))
        s = re.sub(r'<template data-ecal-tpl>.*?</template>', lambda m: calendar_grid(which), s, flags=re.S)
        if '<template data-ecal-tpl>' not in s:
            s = s.replace('<!--/asmi:cal--></div>', '<!--/asmi:cal--></div>' + calendar_grid(which), 1)
    s = s.replace('₹15,999', '₹35,000').replace('15999', '35000')
    # services page body
    if rel == 'services/index.html':   # merged into packages
        s = re.sub(r'<head>', '<head><meta http-equiv="refresh" content="0; url=/v2/packages/#services-in-packages"><link rel="canonical" href="/v2/packages/">', s, count=1) if 'http-equiv="refresh"' not in s else s
        s = put(s, 'services', r'(?<=<main id="main" tabindex="-1">).*?(?=<section class="proof")',
                '<section class="ph"><div class="container"><p>Services and packages are now on one page. <a href="/v2/packages/#services-in-packages">Open Services &amp; packages</a>.</p></div></section>')
    if rel == 'packages/index.html':
        s = put(s, 'merged', r'<section class="cmp".*?</section>', MERGED)
        s = s.replace('<span aria-current="page">Packages</span>', '<span aria-current="page">Services &amp; packages</span>')
        s = s.replace('>NEET and JEE counselling packages<', '>Services and packages<')
        s = re.sub(r'<title>[^<]*</title>', '<title>Services &amp; packages · NEET and JEE counselling – ASMI Career</title>', s, count=1)
    # nav + footer labels
    s = re.sub(r'(<a[^>]*href="[^"]*packages/(?:index\.html)?"[^>]*>)Packages<', r'\1Services &amp; Packages<', s)
    s = re.sub(r'href="([^"]*?)services/index\.html"', r'href="\1packages/index.html#services-in-packages"', s)
    return s

TYPES = {'APPLICATION DEADLINE': ('application', 'Application'), 'APPLICATION': ('application', 'Application'), 'CORRECTION WINDOW': ('application', 'Correction'),
         'REGISTRATION DEADLINE': ('application', 'Registration'), 'ADMIT CARD': ('admitcard', 'Admit card'), 'EXAM DATE': ('exam', 'Exam'),
         'ALLOTMENT': ('result', 'Allotment'), 'MERIT LIST': ('result', 'Merit list'), 'SEAT MATRIX': ('counselling', 'Seat matrix'),
         'NOTICE': ('counselling', 'Notice'), 'ASMI SEMINAR': ('counselling', 'ASMI seminar')}
MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
def cal_rows(which):
    start = TODAY[:8] + '01'
    rows = []
    for f, stream in (('events.json', 'med'), ('engineeringEvents.json', 'eng')):
        for e in json.load(open(f'public/data/{f}')):
            if (e.get('expiry_date') or e['date'])[:10] < start: continue
            st = {'engineering': 'eng', 'medical': 'med'}.get(e.get('stream'), stream)
            if 'PCM' in e['title']: st = 'eng'
            if 'PCB' in e['title']: st = 'med'
            rows.append((e['date'][:10], st, e))
    rows += [r for r in EXTRA_EVENTS if r[0] >= start]
    if which != 'all': rows = [r for r in rows if r[1] == which[:3]]
    return sorted(rows, key=lambda r: r[0])

def calendar_grid(which):
    import calendar as _c
    rows = cal_rows(which)
    months = sorted({r[0][:7] for r in rows})
    if not months: return ''
    by = {}
    for r in rows: by.setdefault(r[0][:7], []).append(r)
    out = '<template data-ecal-tpl><div class="ecal" data-ec-pane="calendar" data-ecal hidden><div class="ecal__bar">'
    out += '<button class="ecal__step" type="button" data-ecal-step="-1" aria-label="Previous month">‹</button><ol class="ecal__months" aria-label="Months">'
    for i, ym in enumerate(months):
        y, m = ym.split('-')
        out += (f'<li><button class="ecal__mon has-dates" type="button" data-ecal-go="{ym}" aria-pressed="{"true" if i == 0 else "false"}">'
                f'<span class="ecal__mon-name">{MON[int(m)-1][:3]}</span><span class="ecal__mon-year">{y if i == 0 or m == "01" else ""}</span>'
                f'<span class="ecal__mon-n">{len(by[ym])} date{"s" if len(by[ym]) > 1 else ""}</span></button></li>')
    out += '</ol><button class="ecal__step" type="button" data-ecal-step="1" aria-label="Next month">›</button></div>'
    for i, ym in enumerate(months):
        y, m = map(int, ym.split('-'))
        days = {}
        for d, st, e in by[ym]: days.setdefault(int(d[8:]), []).append(e)
        out += (f'<div class="ecal__page" data-ecal-month="{ym}" aria-labelledby="ecal-{ym}"{"" if i == 0 else " hidden"}>'
                f'<h2 class="ecal__title" id="ecal-{ym}">{MON[m-1]} {y}' + (' <span class="ec-month__now">This month</span>' if ym == TODAY[:7] else '') + '</h2>'
                '<div class="ecal__grid" aria-hidden="true">' + ''.join(f'<span class="ecal__wd">{w}</span>' for w in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')))
        first, n = _c.monthrange(y, m)
        out += '<span class="ecal__day is-off"></span>' * first
        for d in range(1, n + 1):
            today = f'{ym}-{d:02d}' == TODAY
            if d in days:
                chips = ''.join(f'<span class="ecal-chip ecal-chip--{TYPES.get(e["tag"], ("counselling",))[0]}" title="{E(e["title"])}">{E(e["title"])}</span>' for e in days[d][:2])
                more = f'<span class="ecal-chip">+{len(days[d]) - 2} more</span>' if len(days[d]) > 2 else ''
                out += f'<span class="ecal__day has-dates{" is-today" if today else ""}" data-ecal-day="{d}"><span class="ecal__num">{d}</span>{chips}{more}</span>'
            else:
                out += f'<span class="ecal__day{" is-today" if today else ""}"><span class="ecal__num">{d}</span></span>'
        out += '<span class="ecal__day is-off"></span>' * ((7 - (first + n) % 7) % 7)
        out += ('</div><ul class="ecal__legend" aria-hidden="true">' + ''.join(f'<li><i class="ecal__dot ecal__dot--{k}"></i>{v}</li>' for k, v in
                (('application', 'Application'), ('admitcard', 'Admit card'), ('exam', 'Exam'), ('result', 'Result / allotment'), ('counselling', 'Counselling'))) + '</ul><ul class="ecal__agenda">')
        for d, st, e in by[ym]:
            cls, lab = TYPES.get(e['tag'], ('counselling', e['tag'].title()))
            tent = 'tentative' in (e['title'] + e.get('display_date', '')).lower()
            out += (f'<li class="ecal-ag ecal-ag--{cls}" data-ecal-day="{int(d[8:])}"><span class="ecal-ag__when">{int(d[8:])} {MON[m-1][:3]}</span><div class="ecal-ag__body">'
                    f'<p class="ec-item__meta"><span class="ec-item__type">{lab}</span><span class="ec-item__stream">{"Medical" if st == "med" else "Engineering"}</span>'
                    f'<span class="ec-item__status {"is-expected" if tent else "is-official"}">{"Tentative" if tent else "Confirmed"}</span></p>'
                    f'<h3 class="ecal-ag__title">{E(e["title"])}</h3><p class="ec-item__text">{E(e.get("display_date") or "")}</p></div></li>')
        out += '</ul></div>'
    return out + '</div></template>'

def calendar(which):
    start = TODAY[:8] + '01'
    rows = []
    for f, stream in (('events.json', 'med'), ('engineeringEvents.json', 'eng')):
        for e in json.load(open(f'public/data/{f}')):
            d = (e.get('expiry_date') or e['date'])[:10]
            if d < start: continue
            st = {'engineering': 'eng', 'medical': 'med'}.get(e.get('stream'), stream)
            if 'PCM' in e['title']: st = 'eng'
            if 'PCB' in e['title']: st = 'med'
            rows.append((e['date'][:10], st, e))
    rows += [r for r in EXTRA_EVENTS if r[0] >= start]
    if which != 'all': rows = [r for r in rows if r[1] == which[:3]]
    rows.sort(key=lambda r: r[0])
    out, cur = '', None
    for d, st, e in rows:
        ym = d[:7]
        if ym != cur:
            if cur: out += '</ul></div>'
            y, m = ym.split('-'); now = ym == TODAY[:7]
            out += (f'<div class="ec-month"><h2 class="ec-month__title" id="ec-{ym}">{MON[int(m)-1]} {y}'
                    + (' <span class="ec-month__now">This month</span>' if now else '') + '</h2><ul class="ec-month__list">')
            cur = ym
        cls, lab = TYPES.get(e['tag'], ('counselling', e['tag'].title()))
        tent = 'tentative' in (e['title'] + e.get('display_date', '')).lower()
        link = e.get('link') or ''
        if link.startswith('/'): link = 'https://asmicareer.in' + link
        y, m, dd = d.split('-')
        out += (f'<li class="ec-item ec-item--{cls}"><span class="ec-item__icon" aria-hidden="true"></span><div class="ec-item__body">'
                f'<p class="ec-item__meta"><span class="ec-item__type">{lab}</span><span class="ec-item__stream">{"Medical" if st == "med" else "Engineering"}</span></p>'
                f'<h3 class="ec-item__title">{E(e["title"])}</h3><p class="ec-item__text">{E(e.get("display_date") or "")}'
                + (f' · <a href="{E(link)}" target="_blank" rel="noopener">Official link</a>' if link else '')
                + (f' · <a href="{E(e["pdf"])}" target="_blank" rel="noopener">Notice PDF</a>' if e.get('pdf') else '')
                + f'</p></div><div class="ec-item__when"><strong>{int(dd)} {MON[int(m)-1][:3]} {y}</strong>'
                f'<span class="ec-item__status {"is-expected" if tent else "is-official"}">{"Tentative" if tent else "Confirmed"}</span></div></li>')
    return out + ('</ul></div>' if cur else '<p class="ec__note">No upcoming dates yet. New notifications are added as they come out.</p>')

EXTRA_CSS = '''
.asmi-mx{padding:72px 0}
.asmi-mx__table th[scope=row]{min-width:230px;text-align:left}
.asmi-mx__table th[scope=row] span{display:block;font-weight:400;font-size:13px;opacity:.7;margin-top:2px}
.asmi-mx__table td{font-size:14px;min-width:150px;vertical-align:top}
.asmi-mx__table .is-top{background:rgba(0,95,90,.07)}
.asmi-mx__table thead th.is-top{background:#0b5b57;color:#fff}

.asmi-draft{margin:12px auto 0;padding:8px 14px;border-radius:10px;background:#FFF6D6;border:1px dashed #d9b400;font-size:13px;color:#6b5600}
.asmi-table-wrap{overflow-x:auto;margin-top:24px;border-radius:16px;border:1px solid rgba(0,0,0,.08);background:#fff}
.asmi-table{width:100%;border-collapse:collapse;font-size:15px}
.asmi-table th,.asmi-table td{padding:12px 16px;text-align:left;border-bottom:1px solid rgba(0,0,0,.06);vertical-align:top}
.asmi-table thead th{background:#006167;color:#fff;font-family:var(--f-head,Poppins);font-weight:600}
.asmi-table td:first-child{font-weight:600;color:#222344}
.asmi-table--compare td:not(:first-child),.asmi-table--compare th:not(:first-child){text-align:center}
.asmi-yes{color:#0a8f5a;font-weight:700}.asmi-no{color:#aaa}
.asmi-steps{list-style:none;counter-reset:s;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:24px 0}
.asmi-steps li{counter-increment:s;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:18px 18px 18px 62px;position:relative}
.asmi-steps li:before{content:counter(s);position:absolute;left:16px;top:16px;width:32px;height:32px;border-radius:50%;background:#FEDF2C;color:#222344;display:grid;place-items:center;font-weight:700}
.asmi-steps strong{display:block;color:#006167;margin-bottom:4px}
.asmi-help__cta{display:flex;gap:10px;flex-wrap:wrap}
.asmi-pkgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:24px}
.asmi-pkg{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:18px;padding:20px}
.asmi-pkg h3{margin:0;font-size:17px}.asmi-pkg__price{font-family:var(--f-head,Poppins);font-size:28px;font-weight:700;color:#006167;margin:6px 0}
.asmi-pkg--nri{border:2px solid #006167;background:#F8FFF4}
.asmi-note{font-size:13px;opacity:.7;margin-top:10px}
'''
