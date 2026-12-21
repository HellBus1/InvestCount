# InvestCount — SEO, PageRank & Web Performance Strategy & Guidelines

**Date:** November 25, 2026 *(Updated: December 1, 2026)*  
**Target Primary Keyword:** `kalkulator deposito`  
**Live Domain:** `https://investtcount.mattrmost.com/`  
**Shipped In:** `v1.8.0` (PR #47 / #48), `v1.8.1` hotfix (PR #49 / #50), `v1.8.2` (PR #51 / #52), & `v1.8.3` UX Onboarding & Interactive Guides  
**Reusable New-Project Blueprint (for AI):** [`docs/plan.md`](./plan.md)

---

## 1. Executive Diagnosis & GSC Baseline

### Google Search Console Snapshot (Oct 26 – Nov 22, 2026)
- **Total Impressions:** `866`
- **Total Clicks:** `3` (`0.3%` average CTR)
- **Average Position:** `20.8` overall — **Mobile `11.54`** vs. **Desktop `30.02`** (nearly 3× stronger on mobile)
- **Primary Keyword (`kalkulator deposito`):** Position `43.12` (`92` impressions / 28d)

### Why Banks Shadow `/` on `kalkulator deposito`
- **SERP Reality:** The top 9 results and Google AI Overview are dominated by high-authority `.co.id` bank domains (`Universal BPR`, `BNI`, `BPR Lestari`, `Mandiri Taspen`, `BRI`, `BCA`). Meanwhile, `investtcount.mattrmost.com` is a subdomain with low referring-domain authority and a double-`t` spelling (`investtcount`).
- **Immediate GSC Goldmines Already Showing Traction:**
  - `/blog/deposito-aro-vs-non-aro/`: **Position `6.98`**, **`392` impressions**, only `0.26%` CTR (highest-impression page; prime target for CTR optimization and inbound link equity to `/`).
  - `kalkulator deposito bpr`: **Position `6`** (already Page 1).
  - `simulasi deposito berjangka`: **Position `14.67`**.
  - `kalkulator deposito online`: **Position `15`**.
  - `kalkulator deposito krom bank`: **Position `16`**.

### Critical Technical SEO & CWV Leaks Identified in the Audit
1. **Deleted URL Bleeding 120 Impressions (404):** `/blog/simulasi-deposito-lengkap/` was the 3rd highest-impression page in GSC (`120` impressions, Pos `32.89`), but was removed in `v1.7.0` without a `301` redirect in `public/_redirects`.
2. **Trailing-Slash Canonical Mismatch:** Cloudflare Pages serves pre-rendered folder routes with trailing slashes (`/blog/deposito-aro-vs-non-aro/`), while `scripts/prerender.js` previously emitted canonicals and `sitemap.xml` without trailing slashes — causing duplicate entries in GSC.
3. **Homepage Self-Cannibalization:** `/` and `/kalkulator-deposito` rendered identical content with separate self-referencing canonicals, splitting PageRank.
4. **Duplicate & Conflicting JSON-LD Schema:** `index.html` hardcoded `WebSite`, `SoftwareApplication` (with invalid top-level `"price": "0"`), and an outdated 3-question `FAQPage`, while `scripts/prerender.js` appended a second set of overlapping schemas.
5. **Core Web Vitals (CWV) Bottlenecks:**
   - Monolithic **886 kB** (`252 kB` gzip) client JS bundle loading Recharts, Motion, and all 6 MDX blog posts eagerly on `/`.
   - Render-blocking Google Fonts stylesheet in `index.html` despite local `/fonts/inter-var-latin.woff2` already existing.
   - Dead `G-PLACEHOLDER` Google Analytics script running on every production page load.
6. **Stale AI/GEO Metadata:** `public/llms.txt` listed outdated LPS rates (`4,25%` / `6,75%` instead of `3,75%` / `6,25%`), and `public/robots.txt` omitted `Google-Extended`.

---

## 2. Strategic Decisions Agreed Upon

1. **Domain Strategy:** Stay on `https://investtcount.mattrmost.com/` for now to maximize technical SEO, content depth, and authority first; keep the architecture ready for a clean `301` domain migration (e.g., `investcount.id` / `.com`) once organic traffic scales past ~500+ monthly clicks.
2. **Ranking Strategy (Hybrid Attack):** Optimize the homepage (`/`) for the head term `kalkulator deposito`, add a People Also Ask (PAA) nominal simulation matrix directly on `/`, and build **12 programmatic bank & BPR calculator spoke pages** that capture high-intent bank queries and funnel PageRank back to `/`.
3. **Metadata Selection:** Adopted the recommended front-loaded title and CTA-driven meta description for `/` and `/blog/deposito-aro-vs-non-aro/`.
4. **Release Structure:** Shipped the full SEO, content, and performance overhaul in `v1.8.0` and followed up with SSR/hydration hardening in `v1.8.1`.

---

## 3. Seven-Rule SEO & Content Architecture Blueprint

### Rule 1: Search Intent & Information Gain Moat
- **Primary Intent:** **Transactional / Tool-first + Quick Informational.** Users searching `kalkulator deposito` want an immediate calculator above the fold, followed by fast verification of real net returns (after 20% PPh Final) for common amounts (`Rp1 jt`, `Rp5 jt`, `Rp10 jt`, `Rp100 jt`, `Rp1 M`, `Rp3 M`).
- **Why Competitor Bank Pages Are Vulnerable:** Every Page 1 bank calculator only simulates its own single product and hides cross-bank comparison or LPS guarantee risk.
- **InvestCount's Information Gain Moat:**
  1. **Independent 35-product cross-bank comparison** (`21` digital, `7` konvensional, `7` BPR) audited manually from official RIPLAY documents.
  2. **Live 2026 TBP LPS Guarantee Audit** (`3,75%` Bank Umum/Digital · `6,25%` BPR · `Rp2 M` cap) explicitly flagging high-yield digital banks that are **not** insured by LPS.
  3. **Instant PAA Nominal Simulation Matrix** on `/` answering Google's "People Also Ask" queries (`1 jt`, `5 jt`, `10 jt`, `100 jt`, `1 M`, `2 M`, `3 M`), including the `≤ Rp7,5 jt` PPh exemption and `> Rp2 M` LPS cap warning.

### Rule 2: Semantic & Entity Optimization
Weave these verified Indonesian banking entities and secondary keywords naturally across headings, body copy, table headers, and FAQs:
- **Secondary Queries:** `simulasi deposito`, `kalkulator bunga deposito`, `kalkulator deposito online`, `simulasi deposito berjangka`, `hitung bunga deposito bersih`, `kalkulator deposito bpr`, `bunga deposito per bulan`, `deposito 100 juta 1 bulan dapat berapa`.
- **Core Entities (NLP / Knowledge Graph):** `PPh Final Pasal 4 ayat (2)`, `PP No. 131 Tahun 2000`, `Lembaga Penjamin Simpanan (LPS)`, `Tingkat Bunga Penjaminan (TBP LPS)`, `Syarat 3T LPS`, `Otoritas Jasa Keuangan (OJK)`, `Bank Indonesia (BI-Rate)`, `RIPLAY`, `Non-ARO`, `ARO (Automatic Roll Over)`, `ARO+ (Compounding)`, `Bank Umum Konvensional`, `Bank Digital`, `Bank Perekonomian Rakyat (BPR)`.

### Rule 3: Homepage Heading Hierarchy & Featured Snippet / AI Overview Structure
Every `<h2>` section opens with a **40–60 word direct, self-contained answer** before interactive UI or deeper explanation:

```text
H1: Kalkulator Deposito: Hitung Bunga Bersih & Bandingkan 35 Bank
  ├── [Above-the-fold interactive calculator: Non-ARO / ARO / ARO+]
  ├── H2: Simulasi Cepat Bunga Deposito per Bulan (Rp1 Juta – Rp3 Miliar)
  │     ├── 45-word direct answer (0% PPh ≤ Rp7,5 jt, 20% PPh > Rp7,5 jt, Rp2 M LPS cap)
  │     └── Comparison table: Nominal × 3,75% (Bank Umum LPS) × 5,50% (Digital/BPR) × 6,25% (BPR LPS)
  ├── H2: Perbandingan Bunga Deposito Bank & BPR 2026 (35 Produk)
  │     └── Searchable Recharts bar chart + LPS lines + RIPLAY list + 12-bank calculator hub grid
  ├── H2: Rencana Anggaran Bulanan dari Bunga Deposito
  ├── H2: Batas Penjaminan LPS Terbaru (Periode 1 Okt 2026 – 31 Jan 2027)
  ├── H2: Cara Menghitung Bunga Deposito Setelah Pajak 20%
  │     ├── Direct 45-word formula block (aligned with Google AI Overview structure)
  │     ├── H3: Bunga Bersih Setelah PPh Final 20% (PP No. 131/2000)
  │     ├── H3: Cek Status Penjaminan LPS & Syarat 3T
  │     └── H3: Simulasi ARO, ARO+, dan Anggaran Bulanan
  └── H2: Pertanyaan yang Sering Diajukan (FAQ)   (upgraded from H3 → H2; covers all 4 SERP PAA queries)
```

### Rule 4: E-E-A-T Signals
- **Audit & Freshness Bar:** `"Data 35 produk bank & BPR diaudit manual dari RIPLAY resmi — Diperbarui 23 November 2026"` linking directly to `/sumber-data/`.
- **Author Attribution & Accountability:** `"Disusun & diaudit oleh Syubban Fakhriya"` linking to `/tentang/` + methodology link to `/sumber-data/` across `/`, blog articles, and bank calculator pages.
- **Authoritative Citations:** Inline references to `lps.go.id` (TBP LPS), `ojk.go.id` (RIPLAY & licensing), and `PP No. 131 Tahun 2000` (20% PPh Final & `Rp7,5 jt` exemption threshold).
- **First-Hand Data Proof:** Explicitly cite the audited finding (*"13 dari 21 bank digital saat ini menawarkan bunga di atas TBP LPS 3,75%"*).

### Rule 5: Internal Link Equity (PageRank Sculpting)
**7 Outbound Contextual Links from `/` → Pillar & Cluster Pages:**
1. `"rumus hitung bunga deposito bulanan dan harian"` → `/blog/cara-menghitung-bunga-deposito/`
2. `"aturan pajak bunga deposito 20% dan batas bebas pajak Rp7,5 juta"` → `/blog/pajak-deposito-20-persen/`
3. `"perbedaan deposito ARO, Non-ARO, dan ARO+"` → `/blog/deposito-aro-vs-non-aro/`
4. `"perbandingan deposito BPR vs Bank Umum (dijamin LPS 6,25%)"` → `/blog/deposito-bpr-vs-bank-umum/`
5. `"daftar bunga deposito bank tertinggi 2026"` → `/blog/bunga-deposito-bank-indonesia-2026/`
6. `"return riil deposito terhadap inflasi"` → `/blog/inflasi-dan-deposito/`
7. **12-Bank Calculator Hub Grid** on `/` linking directly to all 12 programmatic bank pages under `/kalkulator-deposito/:slug/`.

**Inbound Link Equity Passing PageRank *Into* `/`:**
1. **`/blog/deposito-aro-vs-non-aro/`** (`392` imp, Pos `6.98`): Early contextual CTA box linking `"hitung bunga ARO+ di kalkulator deposito"` → `/`.
2. **`/blog/bunga-deposito-bank-indonesia-2026/`** (`41` imp, Pos `12.02`, `2.44%` CTR): Contextual links into `/` (`"kalkulator deposito semua bank"`) and to the 12 bank spoke pages.
3. **`/blog/cara-menghitung-bunga-deposito/`** (`67` imp) & **`/blog/pajak-deposito-20-persen/`** (`31` imp): Above-the-fold callout boxes linking into `/` (`"simulasi langsung di kalkulator deposito"`).
4. **All 12 Programmatic Bank Pages** (`/kalkulator-deposito/:slug/`): Breadcrumb (`Beranda > Kalkulator Deposito > [Bank]`) + `"Bandingkan [Bank] dengan 34 bank lainnya di Kalkulator Deposito"` pointing straight to `/`.

### Rule 6: On-Page Metadata
#### Homepage (`/`) — Primary Keyword: `kalkulator deposito`
- **Active Title Tag (56 chars):** `Kalkulator Deposito 2026: Hitung Bunga Bersih & 35 Bank`
  - *Alternatives considered:* `Kalkulator Deposito Online: Pajak 20%, LPS & 35 Bank 2026` (57 chars) · `Kalkulator Deposito Indonesia – Bunga Bersih & Cek LPS` (54 chars)
- **Active Meta Description (151 chars):** `Hitung bunga deposito bersih setelah PPh 20% dan cek status LPS dari 35 bank & BPR (BCA, Mandiri, SeaBank, Krom). Gratis tanpa iklan — coba sekarang.`
  - *Alternatives considered:* `Simulasi deposito 1–12 bulan, ARO+, dan anggaran bulanan secara instan. Bandingkan rate resmi 35 bank Indonesia & batas LPS 2026. Mulai hitung gratis.` (149 chars)

#### High-Impression Blog CTR Upgrade (`/blog/deposito-aro-vs-non-aro/`)
- **Active Title Tag (55 chars):** `Deposito ARO vs Non-ARO & ARO+: Bedanya & Simulasi 2026`
- **Active Meta Description (153 chars):** `Pahami beda deposito ARO, Non-ARO, dan ARO+ lengkap dengan simulasi bunga bersih 3 tahun (selisih Rp700 rb+ setelah pajak 20%) & cara ubah tanpa penalti.`

#### CTR Cohort 1 Baseline (Issue #59 — Rollout: 2026-12-21, Measurement Window: 2–3 Weeks)
Measure GSC impressions, clicks, CTR, and average position for these 6 pages over 2–3 weeks (target review: **2027-01-04 – 2027-01-11**) before rolling out broader metadata updates. Body copy is intentionally unchanged during this window to isolate metadata CTR impact.

| Route | Baseline Title | Updated Title (≤ 60 chars) | Updated Description (≤ 156 chars) |
|---|---|---|---|
| `/kalkulator-deposito/krom-bank/` | `Kalkulator Deposito Krom Bank 2026: Bunga 7,5% & LPS` (52) | `Simulasi Deposito Krom Bank 2026: Bunga 7,5% & Cek LPS` (54) | `Hitung bunga bersih deposito Krom Bank 6,75%–7,50% p.a. setelah pajak 20% mulai Rp100 rb. Cek hasil per bulan, tenor 1–12 bln, dan status Non-LPS.` (146) |
| `/kalkulator-deposito/bank-jago/` | `Kalkulator Deposito Bank Jago 2026: Bunga Bersih & LPS` (54) | `Simulasi Deposito Bank Jago 2026: Bunga 5%–6,25% & LPS` (54) | `Hitung bunga bersih Kantong Deposito Bank Jago 5%–6,25% p.a. setelah pajak 20% sesuai tier Rp1 jt–Rp1 M. Lihat simulasi bulanan & status Non-LPS.` (145) |
| `/kalkulator-deposito/bca/` | `Kalkulator Deposito BCA 2026: Bunga Bersih & Pajak 20%` (54) | `Simulasi Deposito BCA 2026: Bunga 2,5%–3,1% & Pajak 20%` (55) | `Hitung bunga bersih deposito BCA (2,50%–3,10% p.a., dijamin LPS) & blu by BCA Digital setelah PPh 20%. Cek simulasi 10 jt–1 M & tenor 1–12 bulan.` (145) |
| `/kalkulator-deposito/seabank/` | `Kalkulator Deposito SeaBank 2026: Bunga 6% & Cek LPS` (52) | `Simulasi Deposito SeaBank 2026: Bunga 4,75%–6% & Cek LPS` (56) | `Hitung bunga bersih deposito SeaBank 4,75%–6,00% p.a. setelah pajak 20% mulai Rp1 jt. Cek estimasi bulanan, tenor 1–12 bln, & status Non-LPS.` (141) |
| `/kalkulator-deposito/bni/` | `Kalkulator Deposito BNI 2026: Bunga Bersih & Wondr` (50) | `Simulasi Deposito BNI & Wondr 2026: Bunga 2,75% & LPS` (53) | `Hitung bunga bersih deposito BNI & Wondr (2,25%–2,75% p.a., dijamin LPS) serta Hibank setelah PPh 20%. Cek tabel tenor 1–12 bulan mulai Rp5 juta.` (145) |
| `/blog/deposito-aro-vs-non-aro/` | `Perbedaan Deposito ARO, Non-ARO & ARO+ (Simulasi 2026)` (54) | `Deposito ARO vs Non-ARO & ARO+: Bedanya & Simulasi 2026` (55) | `Pahami beda deposito ARO, Non-ARO, dan ARO+ lengkap dengan simulasi bunga bersih 3 tahun (selisih Rp700 rb+ setelah pajak 20%) & cara ubah tanpa penalti.` (153) |

### Rule 7: Deduplicated `@graph` JSON-LD Schema Strategy
Every route emits **exactly one** clean `<script type="application/ld+json">` `@graph` via `scripts/prerender.js` (and synchronized in `src/hooks/useSEO.ts`):
- **Homepage (`/`):** `WebSite` (`inLanguage: "id-ID"`), `Organization`, `SoftwareApplication` (`FinanceApplication`, valid `offers`, `featureList`), `HowTo` (3 steps matching visible content), `FAQPage` (unified list including PAA answers).
- **Bank Spoke Pages (`/kalkulator-deposito/:slug/`):** `BreadcrumbList` + `SoftwareApplication` + `FAQPage` (bank-specific FAQs).
- **Blog Posts (`/blog/:slug/`):** `BreadcrumbList` + `BlogPosting` (with author credentials and `dateModified`).

---

## 4. Programmatic Bank & BPR Calculator Spokes (12 Pages)

All 12 spoke pages are statically pre-rendered (expanding the total SSG build to **22 HTML routes**), each with real audited multi-tier rates, an interactive pre-filled calculator, a Rp5 jt – Rp2 M monthly payout table, LPS guarantee verdict, competitor comparisons, and bank-specific FAQs:

| URL | Target Keyword | Unique Value / Positioning |
|---|---|---|
| `/kalkulator-deposito/bca/` | `kalkulator deposito bca` | BCA & blu rates, LPS insured verdict (`≤ 3,75%`), 10jt–1M table |
| `/kalkulator-deposito/mandiri/` | `kalkulator deposito mandiri` | Mandiri & Livin' rates, LPS insured verdict, net monthly table |
| `/kalkulator-deposito/bri/` | `kalkulator deposito bri` | BRI & BRImo rates, tier comparison, PPh 20% breakdown |
| `/kalkulator-deposito/bni/` | `kalkulator deposito bni` | BNI & Wondr rates, Hibank comparison, LPS check |
| `/kalkulator-deposito/seabank/` | `kalkulator deposito seabank` | 4,75%–6,00% rates + Non-LPS warning vs. BPR alternative |
| `/kalkulator-deposito/krom-bank/` | `kalkulator deposito krom bank` | Already GSC Pos 16; 6,75%–7,50% rates + Non-LPS risk analysis |
| `/kalkulator-deposito/superbank/` | `kalkulator deposito superbank` | 7,50% highest digital rate + Non-LPS breakdown |
| `/kalkulator-deposito/bank-jago/` | `kalkulator deposito bank jago` | 5,00%–5,50% rates + flexibility vs. LPS ceiling |
| `/kalkulator-deposito/cimb-niaga/` | `kalkulator deposito cimb niaga` | Octo 3,00%–3,75% rates (right at LPS threshold) |
| `/kalkulator-deposito/danamon/` | `kalkulator deposito danamon` | D-Bank Pro 3,50%–4,00% rates + tenor LPS crossing alert |
| `/kalkulator-deposito/ocbc/` | `kalkulator deposito ocbc` | 3,25%–3,75% LPS-safe conventional benchmark |
| `/kalkulator-deposito/bpr/` | `kalkulator deposito bpr` | Already GSC Pos 6; hub comparing all 7 BPRs insured up to `6,25%` |

---

## 5. Technical Implementation Summary (`v1.8.0` & `v1.8.1`)

### Implemented in `v1.8.0` (PR #47 / #48)
- **301 Redirects (`public/_redirects`):**
  - `/kalkulator-deposito` & `/kalkulator-deposito/` → `/` (`301`)
  - `/blog/simulasi-deposito-lengkap` & `/` → `/` (`301`) *(recovers 120 GSC impressions)*
  - `/blog/kalkulator-deposito-panduan` & `/` → `/` (`301`)
  - `/blog/deposito-vs-tabungan` & `/` → `/blog/cara-menghitung-bunga-deposito/` (`301`)
  - `/blog/strategi-tangga-deposito` & `/` → `/blog/deposito-aro-vs-non-aro/` (`301`)
- **Canonical, Hreflang & Sitemap Standardization:** All 22 routes normalized to trailing-slash URLs across `<link rel="canonical">`, `og:url`, schema `@id`, and `public/sitemap.xml`, with `hreflang="id-ID"` and `hreflang="x-default"` to curb non-Indonesian query bleed.
- **Core Web Vitals & Font Delivery:**
  - Client-side route-level `lazy` code-splitting (`src/routes.tsx` + `src/main.tsx` preload hydration) separated from synchronous SSR routes (`src/routes.ssr.tsx`).
  - Self-hosted & preloaded `Inter` (`/fonts/inter-var-latin.woff2` with `crossorigin`), deferred `Plus Jakarta Sans` & `JetBrains Mono` asynchronously, and removed the dead `G-PLACEHOLDER` GA4 script.
  - Applied `content-visibility: auto; contain-intrinsic-size: auto 720px` (`.below-fold-section`) strictly to off-screen below-the-fold sections.
- **Tax Calculation Consistency:** Updated `DepositInputSection` and `DepositRateResult` to apply **0% PPh Final** automatically for deposits `≤ Rp7,5 juta` (PP No. 131/2000) and accept Indonesian comma decimals.
- **AI/GEO Files:** Updated `public/llms.txt` with 2026 TBP LPS (`3,75%` / `6,25%` / `2,00%`) and added `Google-Extended` to `public/robots.txt`.
- **Automated SEO Tests:** Added `test/services/seoAndBankPages.test.ts` validating `<60`-char titles, `<156`-char descriptions, trailing-slash canonicals, tax thresholds, and all 12 bank page configs.

### Production Blank-Screen Post-Mortem & Hardening (`v1.8.1` — PR #49 / #50)
Immediately after deploying `v1.8.0` to Cloudflare Pages, the site rendered blank due to two interacting issues — both fixed and verified in `v1.8.1`:
1. **Circular Rollup Chunk TDZ Crash:** Custom `manualChunks` in `vite.config.ts` split `recharts` into `vendor-charts` while shared CommonJS helpers remained in the entry chunk, throwing `Uncaught ReferenceError: Cannot access 'T' before initialization` before `main.tsx` could execute.
   - **Fix & Rule:** Removed custom `manualChunks` in `vite.config.ts` while retaining safe React Router route-level `lazy` splitting.
2. **Above-the-Fold SSR `opacity: 0`:** `Hero.tsx` used `initial="hidden"`, pre-rendering inline `opacity: 0` in static HTML (hurting LCP and leaving the page invisible if JS fails).
   - **Fix & Rule:** Changed to `initial={false}` so the Hero paints immediately at `opacity: 1` from static HTML.
3. **Zero-Error SSR Hydration:** Removed `window.location.origin` from `getImagePath`, enforced `minimumFractionDigits: 0, maximumFractionDigits: 0` in `getRupiahFormat` (matching Node and Chrome `Intl.NumberFormat('id-ID')`), wrapped `src/entry-server.tsx` in `<React.StrictMode>`, and passed trailing-slash paths during `scripts/prerender.js`.
   - **Verification:** Audited in Headless Chrome across 6 routes (`/`, `/kalkulator-deposito/bca/`, `/kalkulator-deposito/bpr/`, `/blog/deposito-aro-vs-non-aro/`, `/tentang/`, `/sumber-data/`) with **0 runtime exceptions and 0 React hydration errors**.

### GSC Indexing Audit & Compliance Hardening (`v1.8.2`)
Following the December 1, 2026 Google Search Console Coverage audits (*"Halaman dengan pengalihan"* — 14 URLs; *"Halaman alternatif dengan tag kanonis yang tepat"* — 1 URL), we eliminated all remaining internal redirect leaks, hydration SEO regressions, and soft-404s:
1. **Zero Non-Trailing-Slash Internal Links:**
   - Updated `src/constants/RouteName.ts` (`ABOUT: '/tentang/'`, `TRANSPARENCY: '/sumber-data/'`, `BLOG: '/blog/'`) and normalized trailing slashes in `Navbar.tsx`'s `isActive()` so every page's header, footer, and quick-nav link directly to `200 OK` canonical URLs instead of triggering Cloudflare Pages `HTTP 308` redirects.
   - Updated hardcoded `/blog` links in `BlogPost.tsx` and `NotFoundPage.tsx`, plus all **21** internal cross-article links across `src/content/blog/*.mdx`.
2. **SSR-to-Hydration SEO & Schema Parity:**
   - Updated `useSEO.ts` with `noIndex?: boolean` and `DEFAULT_ROBOTS_CONTENT` (`index, follow, max-image-preview:large, max-snippet:-1`), and updated `MetaTagController.tsx` so hydration preserves full `robots` directives and respects `data-route-noindex="true"`.
   - Synchronized client-side `useSEO()` `@graph` JSON-LD schemas (with `BreadcrumbList` and trailing-slash URLs) in `BlogPost.tsx`, `BlogPage.tsx`, `AboutPage.tsx`, `TransparencyPage.tsx`, and `BankCalculatorPage.tsx` to match `scripts/prerender.js` 1:1.
3. **Genuine `HTTP 404` via Static `dist/404.html`:**
   - Pre-rendered `dist/404.html` in `scripts/prerender.js` (`noindex, follow`, no canonical/hreflang, excluded from `sitemap.xml`, guarded with `data-ssg-not-found="true"` in `src/main.tsx`) so Cloudflare Pages returns `HTTP 404` on unknown paths instead of soft-404 `HTTP 200` homepage HTML.
4. **Automated Regression Guards:**
   - Extended `test/services/seoAndBankPages.test.ts` to enforce trailing slashes on all `RouteName` constants and all internal Markdown links in `src/content/blog/*.mdx`.
   - Embedded mandatory GSC & SEO compliance rules in every folder's `SKILL.md` (`src/`, `constants/`, `components/`, and all page folders).

### UX Onboarding & Interactive Guides (`v1.8.3`)
1. **Non-Blocking Hero Feature Navigator:** Added 3-step *"Mulai dari Mana?"* goal cards inside `Hero.tsx` (`initial={false}` so SSR paints at `opacity: 1` with zero interstitials blocking Googlebot or hurting LCP).
2. **Lazy-Loaded `"Cara Pakai"` GIF Modals:** Added `<SectionGuideHeaderMeta>` step badges and native `<dialog>` modals (`<h2>` title so single `<h1>` per page is preserved) across `DepositSection`, `DepositRateComparisonSection`, and `BudgetPlannerSection`. Demo GIFs (`public/assets/guides/*.gif`) mount only when the modal opens (`0 KB` initial load impact).
3. **Cross-Section Simulation Flow & Quick Chips:** Connected `DepositRateComparisonSection` rows (`Simulasikan`) directly to the Calculator via `HomePage.tsx` state, added 1-click nominal/tenor chips, and added live LPS threshold hints in `DepositRateResult.tsx`.

---

## 6. GSC Operations & Interpretation Rules

- **Filter by Submitted Sitemap First:** Always evaluate indexation health in GSC under **Pages → All submitted pages (`sitemap.xml`)**, not *All known pages* (which includes historical non-slash and retired URLs).
- **Do NOT Click "Validate Fix" on Expected Redirects:** *"Page with redirect"* (*Halaman dengan pengalihan*) for non-trailing-slash URLs (`308`) and retired slugs (`301` in `public/_redirects`) is **expected behavior**. Clicking Validate Fix tells Google those URLs should stop redirecting and will always fail.
- **Do NOT Click "Validate Fix" on Expected Alternates:** *"Alternate page with proper canonical tag"* (*Halaman alternatif dengan tag kanonis yang tepat*) confirms Google respected your canonical and avoided duplicate indexing; once a `301` is recrawled, it naturally drains to `0`.
- **Pre-Deploy Verification Gate:** Before deploying any release, run `npx jest --watchman=false && npm run lint && npm run build` and confirm `0` non-trailing-slash internal links, valid JSON-LD on all 22 routes, and valid `dist/404.html`.

---

## 7. Off-Page Authority & Backlink Playbook

Technical and on-page SEO can lift `kalkulator deposito` from Pos 43 → Page 1–2 and push `kalkulator deposito bpr`, `krom bank`, and `aro vs non aro` into the **Top 3**. To consistently outrank `.co.id` banks (`BCA`, `BNI`, `BRI`) for the head term, pair the codebase with steady off-page authority:

1. **Publish the Original "Audit 35 Deposito Bank & BPR 2026" Data Story** (LinkedIn, `r/finansial`, Medium/Substack, Indonesian personal-finance forums):
   - Lead hook: *"13 dari 21 bank digital di Indonesia menawarkan bunga deposito di atas batas penjaminan LPS 3,75% — ini daftar lengkap & alternatif BPR 6,25% yang dijamin LPS."*
   - Link directly to `https://investtcount.mattrmost.com/` and `/kalkulator-deposito/bpr/`.
2. **Digital PR & Finance Creator Outreach** (10–15 Indonesian micro-bloggers, YouTube finance channels, and newsletter writers):
   - Offer InvestCount as an ad-free, RIPLAY-audited calculator they can cite in video descriptions (YouTube descriptions and transcripts are heavily cited by Google AI Overviews).
3. **Open-Source & Developer Directories:**
   - Submit InvestCount to Indonesian open-source/fintech awesome lists on GitHub, Product Hunt, IndieHackers, and developer showcases to earn clean referring domains.
4. **Future Domain Upgrade Readiness:**
   - Once organic traffic crosses ~500+ monthly clicks, register a clean brand domain without the double-`t` (e.g., `investcount.id` / `.com`), deploy wildcard `301` redirects from `investtcount.mattrmost.com/*` → `newdomain/:splat`, and submit Google Search Console's Change of Address tool.

---

## 8. Ongoing SEO & Post-Deploy Checklist

- [ ] Re-submit `https://investtcount.mattrmost.com/sitemap.xml` in Google Search Console.
- [ ] Filter GSC **Pages** by **All submitted pages** to verify all 22 canonical trailing-slash URLs are indexed cleanly.
- [ ] Run **URL Inspection → Request Indexing** on:
  - `/`
  - `/blog/deposito-aro-vs-non-aro/`
  - `/kalkulator-deposito/bpr/`
  - `/kalkulator-deposito/krom-bank/`
  - `/kalkulator-deposito/bca/`
- [ ] Verify live `https://investtcount.mattrmost.com/nonexistent-test` returns `HTTP 404` with `noindex, follow`.
- [ ] Validate `/` and `/kalkulator-deposito/bca/` in **Google Rich Results Test** (confirm single `@graph` with zero errors) and **PageSpeed Insights**.
- [ ] Before every future SSG release, run `npm run build` and verify the built `dist/` for `0` non-trailing-slash internal links, `0` runtime errors, and `0` React hydration warnings.
- [ ] Re-audit bank rates & TBP LPS quarterly (next LPS evaluation period: after **31 Januari 2027**) and update `src/constants/lpsRates.ts`, `public/llms.txt`, `bankCalculatorPages.ts`, and `SEOContentSection.tsx` together.
- [ ] Follow the 8-week weekly GSC, monthly PSI, and owned-channel authority cadence in [SEO Measurement Log & Authority Playbook](./seo-measurement-and-authority-playbook.md).
