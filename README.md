# SchemeSeeker — Government Scheme Eligibility Finder

SchemeSeeker helps people in West Bengal discover Central Government and West
Bengal State Government welfare schemes, check their eligibility, understand
the benefits and documents required, and reach the official application portal.

The public catalogue is curated from official sources and carries verification
metadata for every record. A record is never shown as "verified" unless its
published fields were checked against an official source.

## Current catalogue (November 2026)

| Measure | Count |
| --- | --- |
| Published schemes | 44 |
| Central Government schemes | 24 |
| West Bengal schemes | 20 |
| Fully verified | 33 |
| Partially verified (specifics still unconfirmed) | 11 |
| Categories | 11 |
| Last data verification | 25 November 2026 |
| Next scheduled review | 25 February 2027 |

The 11 partially verified records display an "Information not verified" note for
fields that could not be confirmed. They are never described as fully verified.

## Features

- **Eligibility checker** — collects only state, age, gender, annual household
  income, occupation, education, social category, rural/urban residence,
  disability status and beneficiary status. It returns eligible, potentially
  eligible and not eligible schemes with reasons, missing information, caveats,
  benefits and official links.
- **No sensitive document collection** — the checker never asks for Aadhaar,
  bank account, card, password or uploads for eligibility.
- **Search and filters** — search by scheme name, keywords, department,
  category, state, beneficiary group or eligibility term; filter by Central,
  West Bengal and category; sort by relevance, recently updated or alphabetical.
- **Autocomplete** across the header and homepage.
- **Detailed scheme pages** — eligibility, benefits, documents, application
  process, status, verification metadata, official links, FAQs and related
  schemes, with save, share, print and official-application actions.
- **Citizen accounts** — register, sign in, update profile and save schemes.
- **Role-based administration** — create, edit, unpublish and permanently delete
  schemes; manage verification checks; review stale records and pending source
  changes; inspect the full audit trail; manage citizen accounts.
- **Verification documents** — administrators can upload PDF/PNG/JPEG/WebP
  evidence (up to 4 MB) to the database. Downloads are administrator-only.
- **Source monitoring** — automated source checks record HTTP status and a
  content hash. A changed source creates a human-review queue item; public data
  is never updated automatically by the checker.
- **Trilingual interface** — English, Hindi and Bengali, including correct
  Bengali font loading and localized date/number formatting.
- **Accessible, mobile-first UI** — keyboard navigation, visible focus, labels,
  landmarks, reduced-motion support, print styles and responsive layouts.
- **SEO** — per-page titles/descriptions, canonical URLs, Open Graph/Twitter
  metadata, JSON-LD for scheme pages, `robots.txt` and `sitemap.xml`.
- **Security** — Helmet CSP, secure session cookies, rate limiting, parameterized
  SQL, bcrypt password hashing, role guards, same-origin checks for API writes,
  and no secrets in the repository.

## Tech stack

- Node.js 18+ / Express 4
- MySQL 8-compatible database (tested with TiDB Cloud Serverless 8.0.11)
- `mysql2` with connection pooling; `express-mysql-session` for session storage
- Vanilla JavaScript, Bootstrap 5 and Bootstrap Icons (self-hosted)
- Inter, Noto Sans Bengali and Noto Sans Devanagari (loaded asynchronously)
- Helmet, compression, express-rate-limit, multer, bcryptjs

## Project structure

```
scheme/
  api/index.js              Vercel serverless entry point
  app.js                    Express app, routes, SEO, security, view rendering
  server.js                 Local HTTP server and graceful shutdown
  config/                   Database and TLS options
  middleware/auth.js        Citizen/admin guards
  routes/                   schemes, users and admin APIs + pages
  services/                 Queries, eligibility rules, input validation, cache
  db/schema.sql             Database schema
  db/catalog/               Curated Central and West Bengal scheme data
  scripts/db-setup.js       Create database, apply schema, seed catalogue
  scripts/smoke-test.js     Read-only end-to-end API/page smoke test
  scripts/check-links.js    Official-link checker
  scripts/source-check.js   Scheduled source hash check (human review required)
  views/                    HTML views and shared header/footer partials
  public/                   CSS, page scripts, self-hosted vendor assets
  docs/FINAL-REPORT.md      Upgrade, verification and deployment report
  vercel.json               Vercel function/rewrite configuration
  .vercelignore             Deployment upload exclusions
```

## Local setup

### 1. Prerequisites

- Node.js 18 or newer
- A MySQL 8-compatible database. TiDB Cloud Serverless works and requires TLS.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Copy `.env.example` to `.env` and fill in the values. Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Create the database and seed data

```bash
npm run db:setup
```

This creates the database named by `DB_NAME`, applies `db/schema.sql`, inserts
the 11 categories and 44 curated schemes (without duplicating existing rows),
and creates the first administrator from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

To overwrite existing catalogue rows with the current curated data:

```bash
npm run db:refresh
```

> `db:refresh` updates scheme content from the catalogue. Use it only after
> reviewing the curated changes; all admin edits should go through the dashboard
> so they are recorded in the audit trail.

### 5. Run locally

```bash
npm start
```

- Public site: <http://localhost:3000>
- Eligibility checker: <http://localhost:3000/form>
- Administration: <http://localhost:3000/admin>

For development with automatic restart:

```bash
npm run dev
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Recommended | `production` enables secure cookies and asset caching. |
| `PORT` | No | Local port, default `3000`. |
| `SITE_URL` | Recommended | Public origin used for canonical URLs, sitemap and share links. On Vercel, `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` are used if this is absent or points at localhost. |
| `DB_HOST` | Yes | Database host. |
| `DB_PORT` | No | Database port, default `3306` (`4000` for TiDB). |
| `DB_USER` | Yes | Database user. |
| `DB_PASSWORD` | Yes | Database password. Never commit it. |
| `DB_NAME` | Yes | Database name, e.g. `scheme_finder`. |
| `DB_SSL` | No | `true` enables TLS for TiDB/Cloud MySQL. |
| `DB_SSL_REJECT_UNAUTHORIZED` | No | Set `true` once a CA certificate is configured. |
| `DB_CA_PATH` | No | Absolute path to the database CA certificate for strict TLS verification. |
| `DB_POOL_SIZE` | No | Application connection pool size, default `10`. |
| `SESSION_SECRET` | Yes | Random secret of at least 32 characters. |
| `ADMIN_SETUP_KEY` | Yes | One-time key for the optional `/api/admin/setup` endpoint. |
| `ADMIN_EMAIL` | Yes | Initial administrator email used by `db:setup`. |
| `ADMIN_PASSWORD` | Yes | Initial administrator password used by `db:setup`. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the production/local server. |
| `npm run dev` | Starts with nodemon. |
| `npm run db:setup` | Creates the database, applies the schema and seeds missing data. |
| `npm run db:refresh` | Applies schema and updates existing catalogue rows. |
| `npm test` | Runs the read-only smoke test against a running server. Set `SMOKE_BASE_URL` to test a deployment. |
| `npm run check` | Checks every published official source/application URL. Add `-- --strict` to exit non-zero on broken links. |
| `npm run source-check` | Runs due source hash checks and queues changes for human review. Supports `-- --limit=N`, `-- --id=N`, `-- --dry-run`. |

### Scheduled source checks

`npm run source-check` is designed for a daily or weekly cron job. It only:

1. fetches each due scheme's official source page,
2. records the HTTP status and SHA-256 content hash in `verification_checks`,
3. writes a `scheme_history` entry, and
4. creates a `pending_updates` item when the source changed.

An administrator must then review the queue and update the scheme through the
dashboard. The job never edits public scheme data. If a portal blocks automated
requests, the check is recorded as unreachable for manual follow-up.

## Verification model

- `verified` — the published fields were checked against the listed official
  source; remaining published conditions are shown as caveats.
- `partially_verified` — the scheme exists and core details were confirmed, but
  one or more specific fields (amounts, deadlines, local eligibility details)
  could not be confirmed. Those fields display "Information not verified".
- `unverified` / `stale` — hidden from public lists until reviewed.
- Every scheme stores `last_verified_at`, `next_review_at`, `data_version`,
  verification notes, source checks, document evidence and audit history.

Government approval is always final. SchemeSeeker is an informational tool, not
an approval service.

## Vercel deployment

- Production URL: <https://govscheme-finder.vercel.app>
- Vercel project: `scheme-finder`
- Serverless entry point: `api/index.js`

1. Push the repository to GitHub. The Vercel Git integration deploys the
   `main` branch.
2. The included `vercel.json` routes requests to `api/index.js` and bundles
   `views/`, `public/` and `db/`. `includeFiles` must be a single glob string
   (the current Vercel config validator rejects an array with
   `INVALID_VERCEL_CONFIG`).
3. Add the environment variables from the table above in **Project → Settings →
   Environment Variables**. Use the production origin for `SITE_URL`, for
   example `https://govscheme-finder.vercel.app`. Set `NODE_ENV=production`.
4. Point the database variables at the TiDB cluster used by this project. The
   original Vercel deployment was configured for an older Aiven database; those
   values must be replaced or every API request will fail with `ENOTFOUND`.
   Keep `DB_SSL=true` and `DB_SSL_REJECT_UNAUTHORIZED=false` until a CA
   certificate is configured.
5. Deploy. Because TiDB Cloud is reachable over the public internet, no VPC
   setup is required.
6. Verify:
   - `/api/health` returns `{"status":"OK","database":"connected"}`
   - `/api/schemes/stats` returns 44 schemes
   - `/`, `/form`, `/results` and a scheme detail page load
   - `/sitemap.xml` and `/robots.txt` use the production origin
   - Admin sign-in works at `/admin`
7. Run `SMOKE_BASE_URL=https://govscheme-finder.vercel.app npm test` from a
   machine with the production admin credentials in `.env`.

`includeFiles` uses brace expansion (`"{views,public,db}/**"`). If Vercel
changes the schema again, run `npx vercel deploy --temporary --yes` locally to
validate `vercel.json` before pushing.

Do not commit `.env`. Rotate any credential that has ever been pasted into a
public issue, chat or commit.

## Known limitations

- Some government portals block automated clients (HTTP 403/429) or are not
  reachable from every network. `npm run check` lists these for manual review;
  it does not prove a scheme is unavailable.
- The Bharosa successor scheme is not published as a separate verified record
  until an official notification is available; its status is noted on the
  Banglar Yuva Sathi record.
- `npm audit --omit=dev` reports **0 production vulnerabilities**. The full
  audit reports 2 moderate advisories in the development-only
  `nodemon`/`minimatch` tree. `express` is on 4.22.3, `qs` on 6.16.2 and
  `mysql2` on 3.26.0 (enforced for `express-mysql-session` with an npm
  override). Do not run `npm audit fix --force` without testing.
- Strict TiDB TLS certificate verification requires `DB_CA_PATH`; until the CA
  file is supplied, `DB_SSL_REJECT_UNAUTHORIZED=false` is used because the
  connection is still encrypted but the chain is not pinned.

## Documentation

- `docs/FINAL-REPORT.md` — upgrade summary, scheme list, verification notes,
  database changes, deployment steps and remaining issues.
- `docs/PROJECT_DOCUMENTATION.md` — original pre-upgrade project documentation,
  retained for historical reference. It describes the earlier prototype.
