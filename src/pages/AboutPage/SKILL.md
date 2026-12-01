---
name: investcount-about-guidelines
description: Standards for About Page layout, mission, and creator profile.
---

# About Page Guidelines

## 1. Page Header Pattern
- Pill eyebrow (`ℹ️ Tentang InvestCount`) with clean SVG icon.
- Display headline with brand green accent.
- Hero background: `bg-gradient-to-b from-white via-brand-50/20 to-slate-50`.

## 2. Core Values Grid
- 2x2 grid of responsive cards.
- Each value uses an icon pill badge in `bg-brand-50 text-brand-600`.
- Text is concise without filler words.

## 3. Creator Profile
- Rounded image with `border-2 border-brand-500` and explicit `width`/`height` attributes to prevent CLS.
- Social buttons link out with `Icon name="external-link"`.

## 4. SEO, E-E-A-T & GSC Compliance
- **Canonical & Schema Parity**: Canonical MUST be `/tentang/` (trailing slash). `useSEO()` MUST pass the `BreadcrumbList` + `AboutPage` JSON-LD array matching `scripts/prerender.js` so hydration never deletes `#dynamic-seo-schema`.
- **YMYL E-E-A-T**: Keep creator identity (`Syubban Fakhriya`), independence statement, and verifiable external links (`LinkedIn`, `GitHub`) visible and consistent with `Organization.founder` schema.
- **Legacy Route Rule**: `/about` and `/about/` permanently `301`-redirect to `/tentang/` in `public/_redirects`. Never link to `/about` anywhere in the codebase.
