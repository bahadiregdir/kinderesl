# AdSense Re-Review Checklist (`kinderesl.com`)

## 1. TODO(owner) Items Requiring Dashboard / Owner Action
- **Google Funding Choices (CMP for EEA/UK/CH):**
  1. Sign in to Google AdSense → **Privacy & messaging** → **European regulations (GDPR)** and **US state regulations**.
  2. Create and publish your consent message for `kinderesl.com` (IAB TCF v2.3).
  3. Add the **Privacy settings** footer link / Funding Choices trigger only after publishing the Funding Choices message in AdSense (do not build a custom cookie banner).
- **AdSense Settings & `ads.txt`:**
  - Confirm `ads.txt` remains `Authorized` in AdSense.
  - Keep `adsense.enabled = false` in Admin → Settings until re-review passes, and keep pre-download / rewarded ad hooks disabled.
- **Contact Email Verification:**
  - Verify `hello@kinderesl.com` (or your active `NEXT_PUBLIC_CONTACT_EMAIL`) is actively receiving mail.

## 2. Pre-Reapply Technical & Content Checks
- [ ] **No placeholder text:** Confirm `scripts/audit-pages.mjs` reports `0` occurrences of `coming soon`, `lorem`, `TODO`, `undefined`, or `Loading` across all sitemap URLs.
- [ ] **Word count & uniqueness:**
  - All indexable sitemap pages `>= 300` words (except `/contact`, `/terms`, `/cookie-policy`, `/privacy-policy`, `/about` where `/about` is `>= 500` words).
  - All worksheet detail pages `>= 650` words via `buildWorksheetInsights()`.
  - All 16 teaching guides published (`10` existing + `6` new long-form guides).
- [ ] **Thin hubs excluded:** Topics/months/activities/subjects with `< 5` worksheets return `noindex` and are omitted from `sitemap.xml`.
- [ ] **Trust pages accurate:** Privacy Policy lists Vercel, Neon PostgreSQL, GTM/GA4, Pinterest, newsletter/requests, and Google AdSense opt-out links in present tense.

## 3. Search Console & Re-Review Schedule
1. Deploy `feat/adsense-content-pass` to production.
2. Resubmit `https://kinderesl.com/sitemap.xml` in Google Search Console and spot-check 5–10 updated URLs with **URL Inspection → Test Live URL**.
3. Wait 5–7 days after deployment for Googlebot to recrawl the updated pages and drop `noindex` thin hubs from the index before clicking **Request Review** in AdSense.
