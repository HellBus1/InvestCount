---
name: investcount-homepage-guidelines
description: Homepage layout, section conventions, and design patterns for InvestCount.
---

# Homepage Design Guidelines

## 1. Section Structure & Alternating Backgrounds
- Sections alternate subtly between `bg-slate-50`, `bg-white`, and `bg-slate-100/60` with clean borders (`border-slate-200/80`).
- Vertical padding standard: `py-16 md:py-24`.
- All section content is wrapped in `.layout` (`max-width: 72rem`).

## 2. Calculator & Signature Element
- **DepositTypeSelector**: Segmented tab control with `Non-ARO`, `ARO`, and `ARO+` options.
- **DepositRateResult**: Signature card with gradient accent border (`from-brand-500 to-brand-400`), large rupiah text, and clean breakdown.

## 3. Trust Badges & LPS Section
- Use SVG icons (`src/components/Icon/Icon.tsx`) instead of emojis.
- Cards must use `rounded-2xl`, `border border-slate-200`, and subtle `shadow-card`.

## 4. Rate Comparison Section
- Uses `recharts` responsive bar chart styled with `BRAND_COLOR` (`#059669`).
- Filters default to sorting by highest interest rate (`rate`) for optimal user utility.

## 5. UX Onboarding & Section Guides (`v1.8.3`)
- **Non-Blocking Hero Onboarding**: `Hero.tsx` renders the 3-step *"Baru pertama kali?"* goal cards (`Langkah 1` -> `Langkah 2` -> `Langkah 3`) with `initial={false}` so SSR paints at `opacity: 1` and Googlebot sees zero interstitial overlays.
- **Section Step Badges & Lazy GIF Modals**: `DepositSection`, `DepositRateComparisonSection`, and `BudgetPlannerSection` render `<SectionGuideHeaderMeta sectionId="..." />` above `<h2>`. Modals use `<SectionGuideModal>` (`<h2>` title, native `<dialog>`, lazy-mounted GIF only when opened so initial LCP pays 0 KB).
- **Cross-Section Simulation Handoff**: `HomePage.tsx` coordinates `calculatorPrefill` state so clicking `Simulasikan` inside `DepositRateComparisonSection` populates the Calculator and smoothly scrolls to `#kalkulator-deposito`.

## 6. SEO, Heading Hierarchy & GSC Compliance
- **Single `<h1>`, Strict Hierarchy**: Keep exactly one `<h1>` in `Hero.tsx`; use `<h2>` for major sections (each opening with a 40–60 word direct answer for Featured Snippets / AI Overviews) and `<h3>` for subtopics.
- **LCP & SSR Paint**: `Hero.tsx` MUST use `initial={false}` so static HTML renders at `opacity: 1` immediately without waiting for JS hydration.
- **Schema Parity**: `HomePage.tsx` `useSEO()` `@graph` (`WebSite`, `Organization`, `SoftwareApplication`, `HowTo`, `FAQPage`) comes from the shared SEO contract in `src/seo/seoContract.ts`, which also feeds `scripts/prerender.js`.
- **Canonical & Internal Links**: Root canonical is `https://investtcount.mattrmost.com/`. All outbound links in `SEOContentSection.tsx` and `src/data/faqs.ts` MUST end with `/` and never point to `/kalkulator-deposito/` (which `301`-redirects to `/`).
