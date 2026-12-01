---
name: investcount-transparency-guidelines
description: Standards for Data Transparency and Calculation Methodology page.
---

# Transparency Page Guidelines

## 1. Formula Display
- Mathematical calculation formulas must be wrapped in a monospace dark container (`bg-slate-900 font-mono text-slate-100`).
- Formula breakdown: Gross Interest -> Tax (PPh 20%) -> Net Interest.
- Include a concrete, practical IDR calculation example in a tinted callout.

## 2. Regulatory Data Sources
- Clearly cite official regulators (Bank Indonesia, OJK, LPS) with external link icons.
- List update frequency explicitly via `LPS_RATES.dataUpdatedLabel`.
- Include disclaimer card regarding bank rate fluctuations.

## 3. SEO, E-E-A-T & GSC Compliance
- **Canonical & Schema Parity**: Canonical MUST be `/sumber-data/` (trailing slash). `useSEO()` MUST pass the `BreadcrumbList` + `WebPage` JSON-LD array matching `scripts/prerender.js` so hydration never wipes `#dynamic-seo-schema`.
- **YMYL Trust Signals**: Keep formula explanations (`30/365`, PPh Final 20%, `≤ Rp7,5 jt` exemption) and TBP LPS rates synchronized with `src/constants/lpsRates.ts` and `public/llms.txt`.
- **Legacy Route Rule**: `/transparency` and `/transparency/` permanently `301`-redirect to `/sumber-data/` in `public/_redirects`. Never link to `/transparency` internally.
