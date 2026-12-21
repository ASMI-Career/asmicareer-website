# ASMI Career: Zoho Books invoicing + payment screenshot reading (Mumbai pilot)

A NEW, standalone Apps Script project. Do not reuse or touch the engineering, medical or inquiry/sales scripts.

## Files (paste each into the Apps Script project as its own file)
`Config.gs`, `Zoho.gs`, `Intake.gs`, `Screenshots.gs`, `Invoicing.gs`, `Main.gs`.
Delete the Step 0 file (`step0/Step0_ZohoDiscovery.gs`) from the project: it defines the same function names.
Set Project Settings > Time zone to Asia/Kolkata.

## What each step does
1. **Intake**: each new form response is copied to Registrations with a Reg ID (`MUM-2026-0001`). The response tab is never edited.
2. **Screenshots**: the Drive link(s) in the response's upload answer are read by Claude; a Payments row is created as *Pending verification*, mode UPI, with the link in Notes. Never set to Verified. Duplicate UTR = no new row, existing row flagged.
3. **Invoicing** (every 5 minutes): for each registration with a Verified payment and empty "Invoice no.": contact, invoice, payment(s), email, write-back. Failures put a plain reason in Notes, highlight the row and reset the Retry tick box.

## Setup (test copy first)
1. Make a COPY of the sheet. Put the copy's id in Script Property `SHEET_ID`.
2. Script Properties: `RESPONSE_TAB`, `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_ORG_ID`, `ZOHO_ITEM_ID`, and later `GEMINI_API_KEY` (or `ANTHROPIC_API_KEY`). Optional: `ZOHO_PLACE_OF_SUPPLY` (default `MH`).
3. New Self Client grant code with the write scopes listed at the top of `Zoho.gs`, saved as `ZOHO_GRANT_CODE`; run `exchangeGrantCode`.
4. Run `setupSettings` (adds rows to Lists), then on the Lists tab set **Screenshot provider** (`gemini` or `claude`) and the matching model value. Run `setupColumns` (adds Bill to company name, GSTIN, Retry).
5. Run `setupColumns()` once (adds "Response key"). No start pointer is needed: new responses are found by key.
6. Run `checkConnection`, then `runAll` by hand. Install the trigger with `installTrigger` only after the test passes.

## Assumptions to confirm
- Package amount is GST-INCLUSIVE (Lists setting "Prices include GST" = Yes). The sheet's GST column is the tax part and Total equals the amount; the invoice is sent to Zoho as tax-inclusive.
- Payments tab "Receipt / invoice no." is used as the marker that a payment is recorded in Zoho.
- GST group tax is picked by matching the Lists "GST rate" to a Zoho `GST` group tax.
- The Zoho contact keeps the Reg ID in its notes (custom fields are unavailable on the Free plan). Invoices show only the name.

## Tests
`node test/run_tests.js` checks the pure logic (GSTIN checksum, Reg IDs, header matching, JSON parsing). It does not call Zoho or Claude.

## Google Contacts (Contacts.gs)
On registration, saves Student / Father / Mother as `<Year> <Tag> <Stream> <Name> <Relation>` (e.g. `2027 R MED Devang Nar Student`). Year, tag and stream come from Lists settings `Contact year`, `Contact tag`, `Contact stream` (run `setupSettings()` to add them). Needs the **People API** advanced service enabled in Apps Script (Services +). People without a valid 10-digit mobile are skipped. Not tested against the real People API from this environment.
