# ASMI Career website redesign: plan (Phases 1-3)

Source: MoM of 2 Dec 2026 + five wireframes (Home, Medical, Engineering, Rank Result, Packages).

## Scope
Phases 1-3 only: plan, design system, static page layouts. NO live OTP, Razorpay, analytics or real data.
Purpose: see how it looks, then decide what to change / add / remove.

## Keeping live and new separate
- Live site (asmicareer.in) = `main` + `nextjs-sandbox/`. Untouched.
- New site = `nextjs-sandbox/public/redesign/` folder, plain HTML/CSS. Opens at `/redesign/` on the branch preview link.
- Every redesign page is `noindex` and `nextjs-sandbox/public/_headers` adds X-Robots-Tag, so Google ignores it.
- NEVER run `nextjs-sandbox` `npm run deploy` from this branch (it publishes to production).

## Decisions made
| Item | Decision |
|---|---|
| Grey Black | #222344 confirmed |
| Plans | Free / Digital Rs 4,999 (no personal touch) / 1-on-1 Rs 30,000 (fully personalised) |
| Hosting | Cloudflare Pages branch previews |

## Design system (from MoM)
Poppins (headings) + Source Sans Pro (body, served as "Source Sans 3"). Yellow #FEDF2C = CTAs/highlights only.
Teal #006167, Grey Black #222344, Ivory #FCFFEB, Mint Cream #F8FFF4 soft backgrounds, dark text.

## How the new pages are made
`nextjs-sandbox/redesign-src/build.py` holds shared header/footer + each page; run `python3 nextjs-sandbox/redesign-src/build.py`.
Add `?review=1` to any page (or press the "Review mode" button) to show a numbered tag on every section,
so the team can say "remove section 4 on Medical".

## Reusable from the current repo (later phases)
Cutoff data (`data/`, `colleges.json`, `rank_db.json`), chance thresholds (Safe/Likely/Borderline),
tools/, sitemap/robots, events data + Apps Script lead pipeline, student photos, branch details.

## Open items / placeholders
- Hero stats: wireframe says 25,000+ admissions; company says 40,000+ students guided. Confirm which.
- Branch PIN codes and phone numbers (wireframe placeholders).
- Institution-wise figures, testimonials, 60-90s video, services list: awaiting from ASMI (MoM section 4).
- Refund policy, plan validity, GST wording: to confirm before launch.
- Phase 4+ (not started): OTP, Razorpay, server-side locked list, GA/Meta Pixel, SEO files, redirects.

## Gap list
See `REDESIGN_GAPS.md` (auto-generated). On the preview, every missing item is an amber MISSING / DECISION tag.
