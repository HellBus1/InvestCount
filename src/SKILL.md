---
name: investcount-src-guidelines
description: Core frontend design and architectural standards for InvestCount source code.
---

# InvestCount Source Code Standards

## 1. Design Tokens & Colors
- **Single Source of Truth**: All design tokens are defined in `src/theme.ts` and mapped in `tailwind.config.js`.
- **Allowed Palette**:
  - Primary Brand Green: `brand-50` through `brand-900` (Main: `brand-600` / `#059669`).
  - Slate Neutrals: `slate-50` through `slate-900` (Main text: `slate-900`, body: `slate-600`).
  - Never introduce random ad-hoc hex colors or raw pastel gradients without updating tokens.

## 2. Typography
- Headings: Use font class `font-display` (`Plus Jakarta Sans`) with tight tracking.
- Body: Use `font-sans` (`Inter`).
- Formulas / Data: Use `font-mono` (`JetBrains Mono`).

## 3. Icons vs Emoji
- **Strict Rule**: Do NOT use raw emoji (e.g. 🏦, 🔒, 🚫) as UI icons.
- Always use the `<Icon name="..." />` component located in `src/components/Icon/Icon.tsx`.

## 4. Animations
- Import motion variants from `src/constants/animations.ts` (`containerVariants`, `childVariants`, `badgeVariants`).
- Avoid creating duplicate inline Framer Motion variants in individual components.

## 5. Copy & Text Density
- Keep copy concise, human, and direct. Avoid repeating the same explanation across multiple sections.
- Prioritize high breathing room, clean padding, and responsive touch targets.

## 6. Technical SEO & Google Search Console (GSC) Compliance
- **Trailing-Slash URL Contract**: Cloudflare Pages serves pre-rendered folder routes (`dist/<route>/index.html`) with trailing slashes and issues `HTTP 308` on non-slash requests. Every internal `<Link>`, Markdown link, `<link rel="canonical">`, `hreflang`, `og:url`, JSON-LD `@id`/`url`, and `sitemap.xml` `<loc>` MUST end with `/` (root stays `/`).
- **SSR & Hydration SEO Parity**: Every page's client-side `useSEO()` call MUST resolve metadata and JSON-LD `@graph` through the shared SEO contract in `src/seo/seoContract.ts`; `scripts/prerender.js` consumes the same contract so client and static output match 1:1. Never omit `schema` on an indexable page (it would remove `#dynamic-seo-schema` on hydration), and never strip `max-image-preview:large, max-snippet:-1` from `meta[name="robots"]`.
- **No Soft-404s**: Unknown routes and invalid dynamic slugs must render `noIndex: true` (removing canonical/hreflang and setting `noindex, follow`), and `scripts/prerender.js` must emit `dist/404.html` (excluded from `sitemap.xml`) so Cloudflare Pages returns a real `HTTP 404`.
- **Redirect Hygiene**: When removing or renaming a route, add explicit `301` rules (both `/old` and `/old/`) in `public/_redirects`, remove it from `sitemap.xml` and internal links, and do NOT click "Validate Fix" on expected redirects in GSC.
- **Core Web Vitals (LCP/CLS/Hydration)**: Never apply `initial="hidden"` (`opacity: 0`) to above-the-fold hero content, always declare explicit image `width`/`height`, and keep `npm run build` + `npx jest` green with zero hydration errors.
