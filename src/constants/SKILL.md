---
name: investcount-constants-guidelines
description: Standards for global routes, animation configurations, and constants in InvestCount.
---

# Constants & Configurations Guidelines

## 1. Route Definitions (`RouteName.ts`)
- All app routes are defined as constant keys in `RouteName.ts`. Never hardcode raw route strings across components.
- **GSC Trailing-Slash Rule**: Every route constant in `RouteName.ts` MUST end with `/` (e.g., `/blog/`, `/tentang/`, `/sumber-data/`, `/`). Omitting trailing slashes causes every page's navigation and footer to link to `HTTP 308` redirecting URLs on Cloudflare Pages, polluting GSC's *"Page with redirect"* report. Enforced automatically by `test/services/seoAndBankPages.test.ts`.

## 2. Animation System (`animations.ts`)
- Centralized motion configurations:
  - `containerVariants`: Staggered section entrance.
  - `childVariants`: Staggered items.
  - `imageVariants`: Smooth image scale-in.
  - `badgeVariants`: Micro-badge popping effect.
- Keep animation durations between `0.25s` and `0.4s` for snappy, high-performance interactions.
- Never use `initial="hidden"` on above-the-fold Hero elements (hurts LCP and SSR paint).

## 3. Regulatory & LPS Constants (`lpsRates.ts`)
- `lpsRates.ts` is the single source of truth for TBP LPS ceilings, effective period, and `dataUpdatedLabel`.
- Whenever LPS rates change, update `lpsRates.ts`, `public/llms.txt`, `src/data/bankCalculatorPages.ts`, and affected blog articles together to maintain YMYL E-E-A-T accuracy.
