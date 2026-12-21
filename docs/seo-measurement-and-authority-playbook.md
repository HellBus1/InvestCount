# InvestCount SEO Measurement Log & Authority Playbook

> **Scope:** 8-week repeatable SEO measurement, performance verification, and organic authority playbook for `https://investtcount.mattrmost.com/`.
> **Tooling:** 100% free workflow using **Google Search Console (GSC)**, **PageSpeed Insights (PSI)**, and repo-retained markdown logs. No paid SEO tools or code changes required.

---

## 1. Baseline Snapshot (2026-09-20 – 2026-12-19)

Source: `indexing-issues/investtcount.mattrmost.com-Performance-on-Search-2026-12-21.xlsx` (exported `2026-12-21`, 90-day Search Console window).

### 1.1 Overall & Device Split

| Segment | Clicks | Impressions | CTR | Avg. Position | Share of Impressions |
|---|---:|---:|---:|---:|---:|
| **All Devices** | 60 | 9,760 | 0.61% | ~11.5 | 100.0% |
| **Mobile** | 50 | 7,514 | 0.67% | 8.69 | 77.0% |
| **Desktop** | 10 | 2,196 | 0.46% | 21.02 | 22.5% |
| **Tablet** | 0 | 50 | 0.00% | 7.34 | 0.5% |

### 1.2 Top Pages (Baseline)

| Page | Clicks | Impressions | CTR | Avg. Position | Cohort / Role |
|---|---:|---:|---:|---:|---|
| `/kalkulator-deposito/krom-bank/` | 11 | 1,465 | 0.75% | 7.37 | CTR Cohort 1 |
| `/kalkulator-deposito/bank-jago/` | 2 | 1,449 | 0.14% | 8.33 | CTR Cohort 1 |
| `/blog/deposito-aro-vs-non-aro/` | 8 | 1,404 | 0.57% | 6.72 | CTR Cohort 1 |
| `/kalkulator-deposito/bca/` | 5 | 878 | 0.57% | 8.36 | CTR Cohort 1 |
| `/kalkulator-deposito/seabank/` | 3 | 810 | 0.37% | 8.19 | CTR Cohort 1 |
| `/` (Homepage) | 5 | 684 | 0.73% | 37.57 | Hub |
| `/kalkulator-deposito/ocbc/` | 6 | 219 | 2.74% | 8.40 | Benchmark CTR |
| `/kalkulator-deposito/bni/` | 4 | 181 | 2.21% | 7.96 | CTR Cohort 1 |

### 1.3 Top Queries (Baseline)

| Query | Clicks | Impressions | CTR | Avg. Position | Intent / Target |
|---|---:|---:|---:|---:|---|
| `kalkulator deposito` | 0 | 206 | 0.00% | 40.33 | Hub (`/`) |
| `simulasi deposito` | 0 | 125 | 0.00% | 45.62 | Hub (`/`) |
| `simulasi deposito bank jago` | 1 | 86 | 1.16% | 8.33 | `/kalkulator-deposito/bank-jago/` |
| `simulasi deposito krom bank` | 1 | 74 | 1.35% | 6.81 | `/kalkulator-deposito/krom-bank/` |
| `bunga deposito bank danamon 2026 terbaru` | 0 | 57 | 0.00% | 8.47 | `/kalkulator-deposito/danamon/` |
| `perbedaan aro dan non aro` | 1 | 48 | 2.08% | 7.56 | `/blog/deposito-aro-vs-non-aro/` |
| `kalkulator bunga deposito` | 0 | 45 | 0.00% | 44.44 | Hub (`/`) |
| `bunga deposito krom bank` | 0 | 35 | 0.00% | 6.77 | `/kalkulator-deposito/krom-bank/` |
| `bunga deposito ocbc 2026` | 0 | 35 | 0.00% | 8.43 | `/kalkulator-deposito/ocbc/` |
| `bunga deposito bpr supra` | 0 | 6 | 0.00% | 7.67 | `/kalkulator-deposito/bpr-supra/` |
| `simulasi deposito berjangka` | 0 | 6 | 0.00% | 16.00 | `/blog/simulasi-deposito-berjangka-2026/` |
| `bunga deposito bpr lestari 2026` | 0 | 4 | 0.00% | 26.75 | `/kalkulator-deposito/bpr-lestari/` |

---

## 2. 8-Week KPI Targets (Leading & Lagging)

### 2.1 Leading Indicators (Weeks 1–4)
- **Indexing & Sitemap Parity:** 100% of canonical trailing-slash URLs in `sitemap.xml` indexed, `0` unintended soft-404s, and `0` non-slash canonical duplicates.
- **CTR Cohort 1 Lift:** Raise aggregate CTR of Cohort 1 (`/kalkulator-deposito/krom-bank/`, `/kalkulator-deposito/bank-jago/`, `/kalkulator-deposito/bca/`, `/kalkulator-deposito/seabank/`, `/kalkulator-deposito/bni/`, `/blog/deposito-aro-vs-non-aro/`) from `~0.55%` toward **`>= 1.50%`**.
- **Core Web Vitals (Mobile PSI):** `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms` across homepage, top bank spoke, and top blog guide.
- **Owned-Channel Publishing:** At least 1 GitHub release/changelog note, 2 LinkedIn posts, and 1 Medium article published with clean UTM tags.

### 2.2 Lagging Indicators (Weeks 5–8)
- **28-Day Organic Clicks:** Grow from baseline daily pace (~2–3 clicks/day in Dec) to **`>= 150–250` clicks / 28 days**.
- **Site-Wide Mobile CTR:** Lift from `0.67%` to **`>= 1.50%`**.
- **Head-Term & Spoke Rankings:**
  - `kalkulator deposito` / `simulasi deposito` / `kalkulator bunga deposito`: move from positions 40–45 toward **page 2 (positions 11–20)**.
  - Priority bank spokes (`krom-bank`, `bank-jago`, `bca`, `seabank`, `bni`) and `deposito-aro-vs-non-aro`: sustain **top 5–7** average positions.
- **New-Page Traction:** Non-zero impressions and initial clicks on `/kalkulator-deposito/bpr-supra/`, `/kalkulator-deposito/bpr-lestari/`, and `/blog/simulasi-deposito-berjangka-2026/`.

---

## 3. Weekly Google Search Console (GSC) Checklist

Run every **Monday** (15–20 minutes) in Google Search Console (`https://investtcount.mattrmost.com/`):

- [ ] **Performance Comparison (28d vs previous 28d & 7d vs previous 7d):** Record total Clicks, Impressions, CTR, and Avg. Position, plus Mobile vs Desktop split.
- [ ] **Target Queries Review:** Check position and CTR movement for head terms (`kalkulator deposito`, `simulasi deposito`, `simulasi deposito berjangka`) and high-impression bank/ARO queries.
- [ ] **Top Pages Review:** Export or note top 10 pages by impressions; flag any page with high impressions (`>= 200`) and low CTR (`< 0.8%`).
- [ ] **CTR Cohort 1 Check:** Compare CTR and position before/after title + meta description updates on the 6 Cohort 1 URLs.
- [ ] **Indexing Status (`Indexing > Pages`):** Confirm indexed page count matches `sitemap.xml` canonical count.
- [ ] **Redirect Validation (`Page with redirect`):** Confirm only expected legacy/non-slash redirects appear; **do not** click "Validate Fix" on intentional 301/308 redirects.
- [ ] **404s & Soft-404s (`Not found (404)`):** Verify no live internal link points to a 404 URL; confirm retired URLs return real HTTP 404 or 301 as intended.
- [ ] **Sitemap Status (`Indexing > Sitemaps`):** Confirm `https://investtcount.mattrmost.com/sitemap.xml` shows `Success` with the expected discovered URL count.
- [ ] **Log Snapshot:** Append a row to the [Weekly Measurement Log](#6-release--outreach-annotation-log) below.

---

## 4. Monthly / Post-Release PageSpeed Insights (PSI) Mobile Checklist

Run **monthly** and after every production release affecting bundles, fonts, images, or SSR HTML on [pagespeed.web.dev](https://pagespeed.web.dev/) (**Mobile** tab first, Desktop secondary):

### 4.1 Representative URLs to Test
1. `https://investtcount.mattrmost.com/` (Homepage / Calculator Hub)
2. `https://investtcount.mattrmost.com/kalkulator-deposito/krom-bank/` (Top Bank Spoke)
3. `https://investtcount.mattrmost.com/blog/deposito-aro-vs-non-aro/` (Top Blog Guide)

### 4.2 Metrics & Pass Thresholds
- [ ] **LCP (Largest Contentful Paint):** `<= 2.5s` (Good) — check hero heading/above-the-fold font loading (`inter-var-latin.woff2`).
- [ ] **CLS (Cumulative Layout Shift):** `<= 0.1` (Good) — verify no shift from bank logos, charts, or deferred fonts.
- [ ] **INP (Interaction to Next Paint):** `<= 200ms` (Good) — verify slider/nominal input and bank switcher responsiveness.
- [ ] **Diagnostics Check:** Note any newly flagged render-blocking resources, unused JS regressions, or oversized images.

### 4.3 Manual Fallback (If PSI Rate-Limits or Fails)
If `pagespeed.web.dev` is temporarily unavailable or throttled:
1. Open the target URL in an incognito Chrome window.
2. Open **Chrome DevTools > Lighthouse**, select **Mobile** + **Performance**, and run a local audit.
3. Record the result in the log with `(Lighthouse fallback)` noted in the Notes column.

---

## 5. Authority & Distribution Playbook (Owned Channels & Community)

Because `investtcount.mattrmost.com` competes against high-authority `.co.id` bank domains, organic authority must be built steadily through transparent, genuinely helpful content—never shortcuts.

### 5.1 Owned-Channel Cadence
| Channel | Cadence | Content Focus | Primary Link Target |
|---|---|---|---|
| **GitHub** (`HellBus1/InvestCount`) | Per release / monthly | Release notes, RIPLAY data audit updates (TBP LPS & 35 bank rates), open-source methodology transparency. | Homepage `/` and `/sumber-data/` |
| **LinkedIn** | Bi-weekly (2×/month) | Short data-backed breakdowns: net yield after PPh Final 20%, LPS 3.75% vs BPR 6.25% comparison, ARO vs ARO+ compounding math. | Relevant blog guide or bank spoke |
| **Medium** | Monthly (1×/month) | Deep-dive Indonesian personal finance / engineering case studies (e.g., how `30/365` deposit interest & LPS rules work in practice), with canonical/reference link back to InvestCount. | Matching `/blog/<slug>/` guide |

### 5.2 Transparent Community Participation Rules
- **Where:** Indonesian personal finance forums, developer communities, Reddit/X/LinkedIn threads where users explicitly ask about *bunga deposito*, *pajak PPh 20%*, *ARO vs Non-ARO*, or *jaminan LPS*.
- **Value-First:** Always answer the user's question directly in the comment (with exact math) before sharing a link.
- **Full Disclosure:** Disclose affiliation clearly (e.g., *"Saya bangun kalkulator gratis tanpa iklan di InvestCount untuk bantu hitung ini..."*).
- **Strict No-Paid / No-Spam Policy:**
  - **No** paid backlinks, link exchanges, PBNs, or sponsored directory blasts.
  - **No** automated commenting, copy-paste self-promotion, or posting links in unrelated threads.
  - **No** deceptive claims—always cite the RIPLAY audit date and official TBP LPS period (`1 Oktober 2026 – 31 Januari 2027`).

### 5.3 UTM & Link-Tracking Conventions
Use consistent lowercase UTM parameters on outbound social/community links (never on internal site links):
- `utm_source`: `github` | `linkedin` | `medium` | `community`
- `utm_medium`: `referral` | `social` | `article`
- `utm_campaign`: `seo-8wk-<topic>` (e.g., `seo-8wk-aro-guide`, `seo-8wk-bpr-lps`, `seo-8wk-release-1-9`)

Example:
`https://investtcount.mattrmost.com/blog/deposito-aro-vs-non-aro/?utm_source=linkedin&utm_medium=social&utm_campaign=seo-8wk-aro-guide`

---

## 6. Release & Outreach Annotation Log

### 6.1 Weekly GSC Measurement Log

| Week / Date | Window | Clicks | Impressions | CTR | Mobile Pos | Desktop Pos | Cohort 1 CTR | Indexed / Sitemap | Notes / Annotations |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| Baseline (`2026-12-21`) | 90d (`Sep 20–Dec 19`) | 60 | 9,760 | 0.61% | 8.69 | 21.02 | ~0.55% | Baseline audit | Pre-1.9.0 SEO growth plan baseline |
| Week 1 (`YYYY-MM-DD`) | 28d | — | — | — | — | — | — | — | — |

### 6.2 Monthly / Post-Release PSI Mobile Log

| Date | Release / Commit | URL Tested | LCP | CLS | INP | Perf Score | Notes |
|---|---|---|---|---:|---:|---:|---|
| `YYYY-MM-DD` | `1.9.0` | `/` | — | — | — | — | — |
| `YYYY-MM-DD` | `1.9.0` | `/kalkulator-deposito/krom-bank/` | — | — | — | — | — |
| `YYYY-MM-DD` | `1.9.0` | `/blog/deposito-aro-vs-non-aro/` | — | — | — | — | — |

### 6.3 Release & Outreach Annotation Template

| Date | Type (`Release` / `Outreach` / `Data Audit`) | Channel / Scope | Summary | Target URL(s) | UTM Campaign (if any) |
|---|---|---|---|---|---|
| `2026-12-21` | `Release` | `1.9.0` | SEO growth plan: SSR parity, CTR cohort 1, bank/blog refreshes, BPR Supra & Lestari spokes, Simulasi Deposito Berjangka 2026 guide | Site-wide | — |
| `YYYY-MM-DD` | `Outreach` | `LinkedIn` | `<Post topic & angle>` | `<URL>` | `seo-8wk-<topic>` |
