# ASMI Career: Mumbai pilot automation, handoff report

Purpose: give this to another Claude so it can write the WhatsApp phase prompt. It describes what exists, how it fits together, the rules to keep, and what the WhatsApp phase can build on. It contains no secrets and no student data.

Status: Phase 2 (Zoho Books invoicing, payment screenshot reading, Google Contacts) is built, tested live in the Mumbai pilot, and the 5-minute trigger is being switched on. Code: `zoho-invoicing/` in repo ASMI-Career/asmicareer-website, draft PR #255, branch `claude/stoic-mccarthy-arzv6n`.

## 1. Business context
- ASMI Career: medical and engineering admission counselling, Maharashtra. Small team (under 10).
- Pilot: Mumbai branch, medical admission counselling, one package (35,000 rupees, GST included for Mumbai and Thane).
- End users: Class 12 / post-NEET students and their parents. Staff: counsellors (Anish, Devang) and accounts.

## 2. The system in one picture
1. Student/parent fills a Google Form, uploads a payment screenshot.
2. Form answers land in the sheet tab `Form Responses 1`.
3. A Google Apps Script (standalone project, runs every 5 minutes as `runAll`) does, in order:
   - **Intake:** copies each new response into `Registrations` with a Reg ID (MUM-2026-0001, 0002, ...).
   - **Google Contacts:** saves Student, Father, Mother as `2027 R MED <student name> <Student|Father|Mother>` (the student's name on all three).
   - **Screenshot reading:** reads the uploaded screenshot with Google Gemini (model set on Lists tab) and adds a `Payments` row with Status `Pending verification`. Never auto-verified.
   - **Invoicing:** when staff set a payment to `Verified`, creates the Zoho Books contact and invoice (GST handled), records the payment, emails the invoice from Zoho, writes the invoice number back.
4. Staff work in the sheet: fill Package and Package amount, check the payment in the bank/UPI app, set Status to Verified.

## 3. Google Sheet: `Registration_Sheet_v2`
Always map columns by HEADER NAME, never by column letter.

**Registrations** (one row per student): Reg ID, Registered on, Source, Branch, Stream, Coaching class, Package, Student name, Student mobile, Father name, Father mobile, Mother name, Mother mobile, Student email, Father email, Mother email, City, Counsellor, Package amount (incl. GST), GST, Total, Received, Remaining, Payment status, Invoice no., Invoice sent on, Main community, Personal group, Personal group link, Notes, Bill to company name, GSTIN, Retry, Response key.
- Formula columns, never write to them: GST, Total, Received, Remaining, Payment status.
- Script-written: Reg ID, Registered on, Source, Branch, names, mobiles (10 digits, no country code), emails, City, Coaching class, Response key, Invoice no., Invoice sent on, Notes (errors start with `[Invoice error] `).
- Staff-entered: Stream, Package, Package amount, Counsellor, Main community, Personal group, Personal group link, Bill to company name, GSTIN, Retry tick box.
- Existing WhatsApp-related columns (staff maintained today): `Main community` (Pending / Invite sent / Joined), `Personal group` (Pending / Created / Not needed), `Personal group link`.

**Payments** (one row per payment): Payment ID (PAY-0001...), Reg ID, Student (auto), Date, Amount, Mode, Reference (UTR), Cash held by, Received by, Status (Pending verification / Verified / Failed / Refunded), Instalment no. (auto), Receipt / invoice no., Notes.
- Formula columns: Student (auto), Instalment no. (auto).
- Screenshot rows put the Drive link and the reading (payer, payee, app, confidence) in Notes.
- A Verified payment whose "Receipt / invoice no." is empty means "not yet recorded in Zoho".

**Lists** (settings and dropdown sources): Branch with "GST applies?", Stream, Source, Payment mode, Payment status, Main community, Personal group, Package, Counsellor, plus Setting/Value pairs:
GST rate (18%), Default branch (Mumbai), Prices include GST (Yes), Screenshot provider (gemini), Gemini model, Claude model, Screenshot min confidence (0.8), Contact year (2027), Contact tag (R), Contact stream (MED).

**Form Responses 1:** read only by the script, never edited. New responses can appear at the TOP of the tab, so new rows are found by a key (timestamp + name + mobile) stored in Registrations "Response key", not by row position.

## 4. Script files (Apps Script project, copies of `zoho-invoicing/*.gs`)
- `Config.gs`: helpers (read tabs by header name), settings, setup functions (`setupSettings`, `setupColumns`), GSTIN check.
- `Zoho.gs`: Zoho Books API client (India data centre), OAuth refresh, rate/call counting.
- `Intake.gs`: form response to Registrations.
- `Contacts.gs`: Google Contacts via People API.
- `Screenshots.gs`: screenshot reading (Gemini or Claude), duplicate UTR check; `testGemini`, `retryLastScreenshot`.
- `Invoicing.gs`: invoices, payments, emails, error flags.
- `Main.gs`: `runAll`, `installTrigger`, `removeTrigger`, `checkConnection`.
- `Tools.gs` (user's own): `clearZohoTestLinks`, `resetTestState`, `listGeminiModels`.

Secrets and IDs live ONLY in Script Properties (names, no values): SHEET_ID, RESPONSE_TAB, ZOHO_ORG_ID, ZOHO_ITEM_ID, ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN, GEMINI_API_KEY. The script also keeps saved links as properties (CONTACT_*, ZB_CONTACT_*, daily call counter).

## 5. Rules the next phase must keep
- No student data (names, numbers, emails, rows) in logs, commit messages, error text or reports. Counts and Reg IDs only.
- Never write to formula columns. Map columns by header name.
- Secrets only in Script Properties, never in the sheet, code, logs or error messages.
- No placeholder or dummy code presented as working. If something cannot be done, say so plainly.
- Test with dummy students; do not run on real registrations until approved by the user.
- A screenshot is never proof of payment. Payments are only `Verified` by a person.
- Idempotent: running twice must not create duplicates (messages included, so a sent flag is needed).
- Failures: plain reason in Notes, highlight the row, `Retry` tick box to re-arm.
- The existing engineering, medical and inquiry/sales Apps Scripts and their URLs must not be touched or reused.

## 6. What was verified live, and what was not
Verified: intake, Google Contacts (3 per registration), Zoho invoice with GST-inclusive total, emailed invoice, second instalment on the same invoice, invalid GSTIN blocked, missing package blocked, screenshot reading of a real Google Pay screenshot, duplicate protection by Reg ID.
Not verified: valid-GSTIN company invoice, non-GST branch, duplicate-UTR flag, low-confidence screenshot, Zoho rate-limit stop, HEIC or very large screenshots.

Zoho Free plan: about 10 API calls per new invoice, about 3 per later instalment, daily cap in code 800 of 1,000. Custom fields are not available on the Free plan (Reg ID is stored in the Zoho contact notes).

## 7. Facts the WhatsApp phase can use
- Mobile numbers per registration: Student, Father, Mother (10 digits, no country code).
- Reg ID, student name, Branch, Counsellor, Package, amounts (Total, Received, Remaining), Payment status (Unpaid / Part paid / Paid), Invoice no., Invoice sent on.
- Per-payment status and instalment number on Payments.
- Existing group columns: Main community, Personal group, Personal group link.
- Google Contacts already hold each person under the naming format above.
- Time zone for all dates: Asia/Kolkata.

## 8. Limits to design around (please check them against current WhatsApp rules)
- WhatsApp does not let a script create groups or add people to groups automatically. Community and group steps will stay semi-manual unless the user's provider says otherwise.
- Business-initiated messages to parents normally need pre-approved templates on the WhatsApp Business platform; free-form text only works inside the customer-service window. Verify current Meta rules before designing.
- Apps Script can call a WhatsApp Business API with UrlFetchApp, but the user must provide the account, phone number, and access token (store it in Script Properties).
- Message sending needs opt-in handling and a "sent" marker per message to avoid duplicates.
- Apps Script cannot be run from the coding agent; the user runs and pastes functions. Test sends should use the user's own number first.

## 9. Open questions for the user (to settle in the WhatsApp prompt)
1. Which WhatsApp route: official Business Cloud API (Meta), a provider the team already uses, or manual click-to-chat links?
2. Which events send a message: registration received, payment received, invoice sent, payment reminder (Remaining above zero), deadline alerts?
3. Who receives it: student, father, mother, or a preferred contact?
4. Languages (English, Marathi, Hindi) and the exact message text per event.
5. Opt-in: how consent is captured on the form.
6. Group and community handling: what stays manual.
