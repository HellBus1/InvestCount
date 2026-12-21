---
name: investcount-bank-calculator-guidelines
description: Standards for programmatic bank & BPR calculator spoke pages in InvestCount.
---

# Bank Calculator Spoke Page Guidelines

## 1. Data & Metadata Requirements (`src/data/bankCalculatorPages.ts`)
- Every bank spoke page MUST map to real, RIPLAY-audited tiers in `src/data/bankDepositos.json` (never thin/boilerplate pages).
- Metadata length limits (enforced by `test/services/seoAndBankPages.test.ts`):
  - `title`: `<= 60` characters, front-loading `Kalkulator Deposito <Bank>`.
  - `metaDescription`: `<= 156` characters with clear net-interest / LPS value proposition.
  - `faqs`: at least `3` bank-specific Q&As matching visible page content.

## 2. GSC & Technical SEO Compliance (`BankCalculatorPage.tsx`)
- **Trailing-Slash Canonical**: Always `/kalkulator-deposito/${slug}/`. Never link to the bare `/kalkulator-deposito/` path (which permanently `301`-redirects to `/`).
- **SSR & Hydration Schema Parity**: `useSEO()` MUST read the shared SEO contract emitting `BreadcrumbList` + `SoftwareApplication` (`inLanguage: 'id-ID'`) + `FAQPage`, matching prerender 1:1.
- **No Soft-404**: Unknown `bankSlug` values MUST set `noIndex: true` in `useSEO()`.
- **Static Prerendering & Sitemap**: Adding a new entry to `BANK_CALCULATOR_PAGES` automatically pre-renders `dist/kalkulator-deposito/<slug>/index.html` and adds it to `sitemap.xml` via `scripts/prerender.js`. Also add the new spoke to `public/llms.txt`.

## 3. Internal Linking & PageRank Flow
- Breadcrumb (`Beranda > Kalkulator Deposito [Bank]`) and bottom CTA MUST link directly to `/` (`RouteName.HOME`) to pass topical authority to the head-term homepage.
- Related bank links (`/kalkulator-deposito/${rel.slug}/`) and related blog links (`/blog/${guide.slug}/`) MUST end with `/`.
