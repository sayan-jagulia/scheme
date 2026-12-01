# SchemeSeeker — Upgrade, Verification and Deployment Report

**Report date:** 2 December 2026  
**Production URL:** <https://govscheme-finder.vercel.app>  
**Repository:** <https://github.com/sayan-jagulia/scheme>  
**Branch:** `main`  
**Database:** TiDB Cloud Serverless 8.0.11 (MySQL-compatible), database `scheme_finder`

---

## 1. Executive summary

The existing Express/MySQL/Bootstrap application was audited and upgraded in
place. The stack and the working citizen features were preserved. The old
auto-scraped catalogue was replaced with a curated catalogue of **44 schemes**
(**24 Central Government**, **20 West Bengal**) and **11 categories**. Every
published record has an official HTTPS source URL, a verification status and a
next-review date. **33 records are verified** and **11 are partially verified**;
the unresolved fields on those 11 records display “Information not verified”.

The public site, eligibility engine, citizen accounts, saved schemes, admin
dashboard, CRUD, verification workflow, document evidence storage, audit trail,
trilingual interface, SEO metadata and Vercel deployment were rebuilt or
hardened. The production deployment is live and the read-only smoke test passes
against production.

---

## 2. What changed

### 2.1 Architecture and runtime

- Kept **Node.js/Express 4**, **MySQL 8-compatible/TiDB**, **mysql2**,
  **express-session**, **Bootstrap 5** and vanilla JavaScript.
- Added a serverless entry point at `api/index.js` and a Vercel configuration
  at `vercel.json`.
- Added a dedicated `scheme_finder` database instead of using the `sys`
  database.
- Added a database connection pool, TLS options, session pool, health check,
  graceful shutdown and transient TiDB error handling.
- Added a 30–60 second in-memory cache for public list, detail, statistics,
  category and eligibility-catalogue queries. Admin mutations clear the cache.
- Self-hosted Bootstrap CSS/JS and Bootstrap Icons under `public/vendor` to
  remove blocking CDN stylesheets. Fonts are loaded after page load.

### 2.2 Public experience

- Homepage hero heading is exactly
  **“Find Government Schemes You Are Eligible For”**.
- Added autocomplete search in the header and homepage, popular schemes,
  recently updated schemes, Central and West Bengal sections, category cards,
  statistics and a short “how it works” section.
- Added search by name, keyword, department, category, state, beneficiary group
  and eligibility term.
- Added filters for Central/State/West Bengal, category, state, beneficiary,
  scheme status and verification status, plus sorting by relevance, recently
  updated and alphabetical.
- Added loading, empty, error and “no results” states.
- Rebuilt scheme detail pages with eligibility, benefits, documents, application
  process, status, verification metadata, official links, FAQs, related schemes,
  save/share/print and official-application actions.
- Rebuilt the eligibility form and results page with eligible, potentially
  eligible and not eligible tabs, reasons, caveats, missing information,
  benefits and official links.
- Added English, Hindi and Bengali switching, including Bengali text rendering,
  localized dates/numbers and `?lang=hi|bn` links.
- Added mobile-first responsive layouts, visible focus, skip links, landmarks,
  labels, reduced-motion support and print styles.

### 2.3 Security and correctness

- Added Helmet, a per-request CSP nonce, HSTS, `nosniff`, frame protection,
  referrer policy and disabled `x-powered-by`.
- Added rate limiting for authentication, write and global API traffic.
- Added bcrypt password hashing, secure HttpOnly session cookies, role guards
  and same-origin checks for state-changing API requests.
- Parameterized all SQL. Search input such as `' OR 1=1 --` returns no rows.
- Eligibility API now rejects missing state, invalid age, invalid gender and
  negative income with HTTP 400.
- Unauthenticated admin API requests now return **JSON 401** instead of an HTML
  redirect.
- The eligibility form does not collect Aadhaar, bank account, card, password
  or document uploads. The government-final-approval disclaimer is shown on the
  form, results and detail pages.
- Secrets remain in `.env` locally and are not committed. `.vercelignore`
  prevents `.env` from being uploaded by the CLI.
- Updated `express` to 4.22.3, `qs` to 6.16.2 and `mysql2` to 3.26.0; an npm
  override keeps `express-mysql-session` on the patched mysql2. Production
  dependency audit is clean (`npm audit --omit=dev`: 0 vulnerabilities).

### 2.4 Administration and verification

- Role-based admin authentication (`super_admin`, `admin`, `reviewer`).
- Dashboard overview, scheme search/filter, pagination, create, edit,
  unpublish/republish and permanent delete.
- Per-scheme verification status, verification notes, last-verified date and
  next-review date.
- Verification queue for stale or due records.
- Source checks record HTTP status, content hash, result and reviewer, and only
  queue `pending_updates` for human review. Public data is never changed
  automatically.
- Document evidence uploads (PDF/PNG/JPEG/WebP, 4 MB limit) stored in TiDB
  `scheme_documents` as `LONGBLOB`; administrator-only list/download/delete.
- Full change history with action, changed fields, old values, new values,
  timestamp and administrator.
- Citizen account management and audit log views.

---

## 3. Published scheme catalogue (44)

### 3.1 Central Government (24)

| # | Scheme | Status | Verification | Official source |
| --- | --- | --- | --- | --- |
| 1 | Atal Pension Yojana (APY) | active | verified | <https://www.npscra.nsdl.co.in/scheme-details.php> |
| 2 | Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY) | active | verified | <https://pmjay.gov.in/> |
| 3 | e-Shram Registration for Unorganised Workers | active | verified | <https://eshram.gov.in/> |
| 4 | Kisan Credit Card (KCC) | active | verified | <https://www.nabard.org/> |
| 5 | National Means-cum-Merit Scholarship (NMMSS) | active | verified | <https://scholarships.gov.in/> |
| 6 | PM Surya Ghar: Muft Bijli Yojana | active | verified | <https://pmsuryaghar.gov.in/> |
| 7 | PM Vishwakarma | active | verified | <https://pmvishwakarma.gov.in/> |
| 8 | Post-Matric Scholarship for SC Students | active | verified | <https://scholarships.gov.in/> |
| 9 | Pradhan Mantri Awas Yojana – Gramin (PMAY-G) | active | verified | <https://pmayg.nic.in/> |
| 10 | Pradhan Mantri Awas Yojana – Urban 2.0 (PMAY-U 2.0) | active | partially verified | <https://pmay-urban.gov.in/> |
| 11 | Pradhan Mantri Fasal Bima Yojana (PMFBY) | active | verified | <https://pmfby.gov.in/> |
| 12 | Pradhan Mantri Garib Kalyan Anna Yojana (PMGKAY) | active | partially verified | <https://dfpd.gov.in/> |
| 13 | Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY) | active | partially verified | <https://jansuraksha.gov.in/> |
| 14 | Pradhan Mantri Kisan Maandhan Yojana (PM-KMY) | active | verified | <https://maandhan.in/> |
| 15 | Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) | active | verified | <https://pmkisan.gov.in/> |
| 16 | Pradhan Mantri Matru Vandana Yojana (PMMVY) | active | verified | <https://pmmvy.wcd.gov.in/> |
| 17 | Pradhan Mantri Mudra Yojana (PMMY) | active | verified | <https://www.mudra.org.in/> |
| 18 | Pradhan Mantri Samajik Sahayata Yojana (PM-SSY) | active | verified | <https://www.pib.gov.in/PressReleasePage.aspx?PRID=2326529&reg=48&lang=1> |
| 19 | Pradhan Mantri Suraksha Bima Yojana (PMSBY) | active | verified | <https://jansuraksha.gov.in/> |
| 20 | Pradhan Mantri Ujjwala Yojana 2.0 | active | verified | <https://www.pmuy.gov.in/> |
| 21 | Prime Minister's Employment Generation Programme (PMEGP) | active | verified | <https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp> |
| 22 | Prime Minister's Internship Scheme (PMIS) | active | verified | <https://pminternship.mca.gov.in/> |
| 23 | Stand Up India Scheme | active | verified | <https://www.standupmitra.in/> |
| 24 | Sukanya Samriddhi Yojana (SSY) | active | verified | <https://www.nsiindia.gov.in/> |

### 3.2 West Bengal (20)

| # | Scheme | Status | Verification | Official source |
| --- | --- | --- | --- | --- |
| 1 | Annapurna Yojana (Annapurna Bhandar) | active | verified | <https://socialregistry.wb.gov.in/> |
| 2 | Banglar Yuva Sathi | closed | verified | <https://yubasathi.wb.gov.in/> |
| 3 | Jai Bangla Old Age Pension | active | partially verified | <https://jaibangla.wb.gov.in/> |
| 4 | Jai Bangla Widow Pension | active | partially verified | <https://jaibangla.wb.gov.in/> |
| 5 | Jai Johar | active | verified | <https://wb.gov.in/government-schemes-details-jai-johar-old-age-pensionfor-st-communities.aspx> |
| 6 | Kanyashree Prakalpa | active | verified | <https://kanyashree.wb.gov.in/> |
| 7 | Karma Sathi Prakalpa | replaced | verified | <https://bccs.wb.gov.in/> |
| 8 | Khadya Sathi | active | partially verified | <https://food.wb.gov.in/> |
| 9 | Krishak Bandhu (Natun) | active | verified | <https://krishakbandhu.wb.gov.in/> |
| 10 | Lakshmir Bhandar | replaced | partially verified | <https://socialsecurity.wb.gov.in/> |
| 11 | Manabik Pension Scheme | active | partially verified | <https://jaibangla.wb.gov.in/> |
| 12 | Mukhyamantri Krishak Samman Nidhi (MKSN) | active | partially verified | <https://agriculture.wb.gov.in/assets/uploads/notices/notice_6ae4822dba4ca.pdf> |
| 13 | OASIS Scholarship for SC/ST/OBC Students (West Bengal) | active | partially verified | <https://oasis.wb.gov.in/> |
| 14 | Rupashree Prakalpa | active | verified | <https://wbrupashree.gov.in/> |
| 15 | Sabooj Sathi Bicycle Scheme (reported rename: Sarathi) | active | partially verified | <https://wbsaboojsathi.gov.in/> |
| 16 | Swami Vivekananda Merit-cum-Means Scholarship (SVMCM) | active | verified | <https://svmcm.wb.gov.in/> |
| 17 | Swasthya Sathi | active | verified | <https://swasthyasathi.gov.in/> |
| 18 | Taposili Bandhu | active | verified | <https://wb.gov.in/government-schemes-details-taposili-bandhu-scheme.aspx> |
| 19 | West Bengal Bhabishyat Credit Card Scheme (WBBCCS) | active | verified | <https://bccs.wb.gov.in/> |
| 20 | West Bengal Student Credit Card Scheme | active | verified | <https://wbscc.wb.gov.in/> |

The detail pages are available at
`https://govscheme-finder.vercel.app/scheme/<slug>`; the slug is the lower-case
hyphenated form of the scheme name shown in the catalogue.

**Catalogue totals**

| Measure | Value |
| --- | --- |
| Published schemes | 44 |
| Central Government | 24 |
| West Bengal | 20 |
| Active | 41 |
| Replaced | 2 |
| Closed | 1 |
| Verified | 33 |
| Partially verified | 11 |
| Categories | 11 |
| Last verification date | 25 November 2026 |
| Next scheduled review | 25 February 2027 |

---

## 4. Partially verified records and “Information not verified” fields

These records are published as **partially verified**, not fully verified. The
detail page and API carry the verification note and the unresolved fields are
shown as “Information not verified”.

| Scheme | Unresolved / unverified specifics |
| --- | --- |
| Jai Bangla Old Age Pension | Last confirmed rate ₹1,000/month; a reported ₹1,500/month revision from August 2026 could not be confirmed from an official order. |
| Jai Bangla Widow Pension | Same rate revision limitation as the old-age pension. |
| Khadya Sathi | Per-kg rate and commodity mix have changed; current entitlement must be confirmed locally. |
| Lakshmir Bhandar | Replaced by Annapurna from 1 June 2026; historical category-wise rates are shown as a range. |
| Manabik Pension Scheme | 40% disability criterion and no income bar checked; reported rate revision not confirmed by an official order. |
| Mukhyamantri Krishak Samman Nidhi (MKSN) | Notification number/date checked; official PDF could not be parsed, so instalment split and individual eligibility remain unverified. |
| OASIS Scholarship (West Bengal) | Portal, categories and 2026–27 application status checked; category/course-wise amounts and income ceilings not individually verified. |
| Sabooj Sathi Bicycle Scheme | Original scheme documented; reported September 2026 rename to Sarathi and class VIII extension are not confirmed by an official source. |
| Pradhan Mantri Awas Yojana – Urban 2.0 | Framework and income bands checked; component-wise assistance amounts can change through guidelines and should be confirmed with the urban local body. |
| Pradhan Mantri Garib Kalyan Anna Yojana (PMGKAY) | Entitlement and extension checked; distribution is state-administered, so the current West Bengal monthly entitlement should be confirmed locally. |
| Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY) | Cover and eligibility checked; the ₹436 premium is the last notified rate and can be revised. |

**Other status notes**

- **Banglar Yuva Sathi** is marked **closed**. The Bharosa successor scheme is
  noted in its status notes but is **not published as a separate verified
  scheme** because no official notification was available.
- **Karma Sathi Prakalpa** is marked **replaced** and points to the current
  Bhabishyat Credit Card portal.
- **Lakshmir Bhandar** is marked **replaced** by Annapurna Yojana.
- **Sukanya Samriddhi Yojana** originally linked to a 404 India.gov.in spotlight
  page. It now links to the official National Savings Institute page and the
  India Post portal. India Post returned HTTP 200; the NSI page requires manual
  browser confirmation because the automated checker rejects its certificate
  chain from this network.

---

## 5. Database changes

The schema is in `db/schema.sql` and is applied by `scripts/db-setup.js`.

### 5.1 New / rebuilt tables

| Table | Purpose |
| --- | --- |
| `scheme_categories` | Localized category names, icons, descriptions and ordering. |
| `schemes` | Full scheme content, eligibility rules, status, verification metadata and audit foreign keys. |
| `users` | Citizen accounts with optional profile fields used for saved schemes and pre-filling. |
| `admins` | Administrator accounts with `super_admin` / `admin` / `reviewer` roles. |
| `saved_schemes` | Citizen saved-scheme links with cascading deletes. |
| `scheme_history` | Audit trail with changed fields, previous values, new values, note, admin and timestamp. |
| `verification_checks` | Per-scheme source checks: URL, HTTP status, SHA-256 content hash, result, reviewer and next review. |
| `scheme_documents` | Admin-only verification evidence stored as `LONGBLOB`, with MIME type, size, SHA-256 and uploader. |
| `pending_updates` | Human-review queue for source changes; never auto-published. |
| `sessions` | Server-side session store created by `express-mysql-session`. |

### 5.2 Important new fields on `schemes`

- Localized content: `name_hi`, `name_bn`, `description_hi`, `description_bn`,
  `department_hi`, `department_bn`.
- Eligibility: `eligibility_rules` JSON, `beneficiary_status` JSON,
  `beneficiary_types` JSON, `tags` JSON, `documents_required` JSON.
- Scheme lifecycle: `scheme_status` (`active`, `closed`, `announced`,
  `replaced`, `suspended`, `discontinued`), `status_notes`, `launched_on`,
  `deadline`.
- Verification: `verification_status` (`verified`, `partially_verified`,
  `unverified`, `stale`), `verification_notes`, `last_verified_at`,
  `next_review_at`, `data_version`.
- Application/source: `application_url`, `source_url`, `source_type`.
- Operations: `is_featured`, `is_active`, `created_by`, `updated_by`.
- Indexes for scope/state, category, status, verification, updated date, next
  review and featured status.

### 5.3 Migration / seeding

```bash
npm run db:setup     # create DB, apply schema, seed missing data, create first admin
npm run db:refresh   # apply schema and update existing catalogue rows from db/catalog
```

`db:setup` printed: 11 categories, 44 schemes, 33 verified, 11 partial. The
initial administrator is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

---

## 6. API and feature summary

### 6.1 Public APIs

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Database health check. |
| GET | `/api/schemes` | List/search/filter/sort/paginate schemes. |
| GET | `/api/schemes/stats` | Catalogue totals. |
| GET | `/api/schemes/popular` | Popular/featured schemes. |
| GET | `/api/schemes/recent` | Recently updated schemes. |
| GET | `/api/schemes/suggest?q=` | Autocomplete suggestions. |
| GET | `/api/schemes/filters` | Available filter options. |
| GET | `/api/schemes/categories/all` | Categories. |
| GET | `/api/schemes/:idOrSlug` | Scheme detail plus related schemes and history. |
| GET | `/api/schemes/:id/related` | Related schemes. |
| POST | `/api/schemes/find` | Eligibility evaluation. |

### 6.2 Citizen APIs

`POST /api/users/register`, `POST /api/users/login`, `POST /api/users/logout`,
`GET/PUT /api/users/profile`, `PUT /api/users/password`,
`GET /api/users/saved-schemes`, `POST /api/users/save-scheme`,
`DELETE /api/users/save-scheme/:id`.

### 6.3 Admin APIs

Login/logout/me, dashboard stats, categories, users, audit, scheme list/detail,
create/edit/delete, verification, history, verification queue, source check,
pending updates review, and document upload/list/download/delete.

---

## 7. Environment variables

Set these locally in `.env` and in Vercel **Project → Settings → Environment
Variables**. Never commit `.env` or paste secrets into chat or issues.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Yes (production) | `production` enables secure cookies and asset caching. |
| `PORT` | No | Local port, default `3000`. |
| `SITE_URL` | Yes | Public origin, e.g. `https://govscheme-finder.vercel.app`. Used for canonical URLs, sitemap and share links. |
| `DB_HOST` | Yes | TiDB/MySQL host. |
| `DB_PORT` | Yes | `4000` for TiDB; `3306` for local MySQL. |
| `DB_USER` | Yes | Database user. |
| `DB_PASSWORD` | Yes | Database password. Secret. |
| `DB_NAME` | Yes | `scheme_finder`. |
| `DB_SSL` | Yes for TiDB | `true`. |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | `false` until a CA certificate is configured. |
| `DB_CA_PATH` | No | Absolute path to the CA file for strict TLS verification. |
| `DB_POOL_SIZE` | No | Application pool size, default `10`. |
| `SESSION_SECRET` | Yes | Random secret of at least 32 characters. |
| `ADMIN_SETUP_KEY` | Yes | One-time key for `POST /api/admin/setup`. |
| `ADMIN_EMAIL` | Yes | Initial administrator email used by `db:setup`. |
| `ADMIN_PASSWORD` | Yes | Initial administrator password used by `db:setup`. |

The production health check confirms that the deployed function can reach the
TiDB database and that the database contains the 44-scheme catalogue. Rotate any
credential that has been exposed outside `.env`.

---

## 8. Deployment

### 8.1 Vercel configuration

`vercel.json` uses the modern rewrite/function configuration:

```json
{
  "functions": {
    "api/index.js": {
      "includeFiles": "{views,public,db}/**"
    }
  },
  "rewrites": [
    { "source": "/(.*)", "destination": "/api/index.js" }
  ]
}
```

`includeFiles` must be a **single glob string** in the current Vercel config
schema. An array produces `INVALID_VERCEL_CONFIG` and the deployment fails
before build. `{views,public,db}/**` bundles the views, static assets and
catalogue data into the serverless function.

`.vercelignore` excludes `.env`, `.env.*` (except `.env.example`), `.git`,
`node_modules`, coverage, logs and docs from CLI uploads.

### 8.2 Deployment steps

1. Ensure `main` contains the latest commit and push to GitHub.
2. In Vercel, confirm the project is connected to
   `sayan-jagulia/scheme` and the production branch is `main`.
3. Set the environment variables from section 7. `DB_*` must point to the TiDB
   cluster used by this project, not the old Aiven database. Set
   `SITE_URL=https://govscheme-finder.vercel.app` and `NODE_ENV=production`.
4. Deploy. The Git integration builds `api/index.js`.
5. Run database setup once against the production database if it is empty:
   `npm run db:setup` (with production `DB_*` values in the local `.env` or a
   secure CI environment).
6. Verify:
   ```bash
   curl https://govscheme-finder.vercel.app/api/health
   curl https://govscheme-finder.vercel.app/api/schemes/stats
   SMOKE_BASE_URL=https://govscheme-finder.vercel.app npm test
   ```
7. Optional scheduled source checks: run `npm run source-check` daily or weekly
   from a scheduler with the same environment. It queues changes for human
   review and never publishes automatically.

---

## 9. Verification and test results

### 9.1 Automated smoke test

`npm test` (read-only) covers public pages, health, statistics, categories,
search/filters, popular/recent feeds, detail pages, eligibility results,
validation, security headers, unauthenticated admin API and authenticated
read-only admin APIs. It also fetches **all 44 published detail APIs** and
checks each one for an official HTTPS source URL.

- Local run after the final fixes: **20/20 checks passed**.
- Production deployment `d938ae2`: **19/19 checks passed**. The 20th check and
  the `jai-bangla-widow-pension` detail API fix are in the final local commit;
  re-run the production test after that commit is deployed.
- Eligibility standard profile (West Bengal, 35, female, ₹1.2 lakh,
  homemaker, class 10, general, rural, no disability, woman):
  **10 eligible / 4 potentially eligible / 30 not eligible (44 total)**.

### 9.2 Browser/UI checks

Tested in headless Microsoft Edge at 390 × 844 and desktop widths:

- Homepage hero heading matches exactly; no horizontal overflow at 320, 390,
  768 or 1440 px.
- Bengali switch renders the Bengali heading with Noto Sans Bengali and no
  overflow.
- Header search overlay returns autocomplete suggestions for “kanya”.
- Eligibility form submits and redirects to the results page; result counts and
  government-approval disclaimer render.
- Scheme detail page renders eligibility, benefits, documents, application,
  status/verification, FAQs, related schemes and official links.
- All 11 partially verified detail pages display “Information not verified”,
  render without errors and have no horizontal overflow at 390 px.
- Admin login page renders and the admin login API works.
- `/form`, `/results`, `/login`, `/register`, `/about`, `/privacy`,
  `/disclaimer`, `/admin` and scheme detail pages return 200 without overflow
  at 390 px.
- All pages tested had no console exceptions.

### 9.3 API/security checks

- `/api/health` returns `{"status":"OK","database":"connected"}`.
- `/api/schemes/stats` returns 44 schemes (24 Central, 20 West Bengal, 33
  verified, 11 partially verified).
- Unauthenticated `/api/admin/schemes` returns **401 JSON**, not a redirect.
- Invalid eligibility input returns **400 JSON** with a clear message.
- Cross-site POST to `/api/schemes/find` returns **403**.
- SQL-injection-style search returns no rows, confirming parameterized queries.
- `limit=999` is clamped to 50; negative page numbers are clamped to 1.
- CSP, HSTS, `X-Content-Type-Options: nosniff`, frame protection and referrer
  policy are present; `x-powered-by` is absent.
- All 44 detail APIs and pages were exercised locally with 200 responses and
  HTTPS official source URLs. The automated smoke test now repeats the detail
  API check for every published scheme, so this cannot regress silently.
- Scheme history parsing was hardened so a malformed or already-parsed
  `changed_fields` value cannot break a public detail page.

### 9.4 Official-link check

`npm run check` checked **42 unique official URLs** from 44 published schemes:

- 19 returned HTTP 200.
- 2 returned HTTP 403 to automated clients (PM Surya Ghar and PMMVY); open
  these manually in a browser to confirm.
- 21 were unreachable from the verification network because of DNS failures,
  legacy TLS renegotiation, certificate-chain issues or timeouts. Examples:
  `socialregistry.wb.gov.in`, `jaibangla.wb.gov.in`,
  `yubasathi.wb.gov.in`, `pmjay.gov.in`, `pmkisan.gov.in`,
  `jansuraksha.gov.in`, `nsap.gov.in`, `nsiindia.gov.in` and several other
  West Bengal portals.
- No URL returned a final 404 in this run. The earlier India.gov.in Sukanya
  Samriddhi spotlight 404 was replaced by the official National Savings
  Institute and India Post pages; India Post returned 200 and the NSI page
  still needs a manual browser check because its certificate chain is rejected
  by the automated checker.

“Unreachable from this network” is **not** proof that a scheme is unavailable.
The link checker reports these for manual review.

---

## 10. Preserved functionality

- Express server, MySQL/TiDB data layer, Bootstrap layout and existing route
  structure.
- Citizen registration, login, profile editing, password change, logout and
  saved schemes.
- Scheme browsing, search, filters, sorting, detail pages and official links.
- Eligibility checking and result grouping.
- Administrator login, dashboard, scheme management, user management and
  pending-update review.
- Existing environment-variable configuration, now with documented defaults and
  TLS options.
- Vercel deployment, now using the current `rewrites` + `functions` format.

Legacy artefacts that conflicted with the new deployment were removed:
root `index.html`, the old scraped `all_schemes.json`, `database.sql`,
`db/database.sql`, the old West Bengal scrape files and `public/js/main.js`.
The historical `docs/PROJECT_DOCUMENTATION.md` is retained for reference.

---

## 11. Remaining issues and limitations

1. **11 records remain partially verified.** Their unresolved amounts,
   entitlements or 2026 changes are marked “Information not verified”; they
   must not be described as fully verified until an official order or portal
   update is checked.
2. **Bharosa is not published separately.** It is mentioned in Banglar Yuva
   Sathi’s status notes only; no official notification was available.
3. **Some official portals block automated checks** (HTTP 403) or fail from
   this network (legacy TLS, DNS, timeout). Manual browser verification is
   still required for those links.
4. **TiDB TLS is encrypted but not certificate-pinned.** `DB_CA_PATH` is still a
   placeholder; set it and `DB_SSL_REJECT_UNAUTHORIZED=true` when the CA file is
   available.
5. **`npm audit --omit=dev` reports 0 production vulnerabilities.** The full
   audit reports 2 moderate advisories in the development-only
   `nodemon`/`minimatch` tree. `express` is on 4.22.3, `qs` on 6.16.2 and
   `mysql2` on 3.26.0 (enforced for `express-mysql-session` with an npm
   override). Do not run `npm audit fix --force` without testing; it proposes a
   breaking session-store downgrade.
6. **TiDB serverless can return transient `ETIMEDOUT`/`ECONNRESET`.** The app
   logs and retries some session operations, but occasional 503s are still
   possible during database cold starts.
7. **Vercel configuration is schema-sensitive.** Keep `includeFiles` as a
   single glob string; validate `vercel.json` with a temporary deployment before
   changing it.
8. **Production environment variables must stay configured.** The deployed
   function depends on the TiDB `DB_*` values, `SESSION_SECRET` and admin
   credentials. The health check currently reports a connected database.
9. **No production mutation test was run.** Admin CRUD, verification, document
   upload/download and audit history were tested locally; production admin
   testing was limited to login and read-only dashboard APIs to avoid altering
   live data.
10. **Final commit must be deployed.** Production currently runs `d938ae2`.
    The final local fix for the `jai-bangla-widow-pension` detail API and the
    new all-scheme smoke check are uncommitted. Push the final commit and
    re-run `SMOKE_BASE_URL=https://govscheme-finder.vercel.app npm test` to
    confirm 20/20 on production.
11. **Government approval is always final.** SchemeSeeker is an informational
    tool, not an approval service.

---

## 12. Key files

| File | Purpose |
| --- | --- |
| `app.js` | Express app, CSP, sessions, partial injection, SEO, sitemap, static assets. |
| `server.js` | Local HTTP server and graceful shutdown. |
| `api/index.js` | Vercel serverless entry point. |
| `vercel.json` | Vercel function and rewrite configuration. |
| `.vercelignore` | Prevents secrets and development files from CLI uploads. |
| `db/schema.sql` | Full TiDB/MySQL schema. |
| `db/catalog/` | Curated Central and West Bengal scheme data. |
| `services/schemes.js` | Cached public queries, search/filter/sort, detail. |
| `services/eligibility.js` | Eligibility rules, caveats, validation and result grouping. |
| `routes/admin.js` | Admin CRUD, verification, documents, source checks and audit. |
| `scripts/smoke-test.js` | Read-only 20-check smoke test, including all 44 detail APIs. |
| `scripts/check-links.js` | Official-link checker. |
| `scripts/source-check.js` | Human-review source hash checker. |
| `public/js/common.js` | Shared i18n, header/session UI, search, cards and helpers. |
| `docs/PROJECT_DOCUMENTATION.md` | Historical pre-upgrade documentation. |

---

*Prepared after implementation, database seeding, local smoke tests, production
deployment and production smoke tests. No dummy scheme records were published;
unverified fields are labelled as such.*
