# AGENTS.md

## Project
InvestCount is a single-package React 18 + TypeScript + Vite 6 app with a zero-dependency Vite SSR + static prerender pipeline for Cloudflare Pages. All UI copy, SEO metadata, routes, and content are Indonesian. Canonical origin is fixed to `https://investtcount.mattrmost.com`.

## Commands
- Setup: `npm install`; dev server: `npm run dev` (Vite, port 5173).
- Tests: `npm test`; single test: `npx jest test/services/depositServices.test.ts` (or `npm test -- <path>`). Tests live in `test/`, not beside source.
- Lint: `npm run lint` (ESLint, `--max-warnings 0`); `npm run lint:fix` only touches `src/`.
- Format: `npm run format` (Prettier on `src/**/*.{ts,tsx,css}` only). Style: no semicolons, single quotes, no trailing commas (`comma-dangle: never`).
- Typecheck: no standalone script; run `npx tsc -b` or `npm run build:client` (runs `tsc -b && vite build`).
- Build: `npm run build` runs client -> SSR bundle (`dist-ssr/`) -> `scripts/prerender.js` -> `dist/` (then deletes `dist-ssr/`). `build:prerender` requires both `dist/index.html` and `dist-ssr/entry-server.js`.
- Pre-PR verification (from README): `npm test && npm run lint && npm run build`.
- Husky pre-commit runs `lint-staged`, which formats and lints staged `src/` files and mutates them; re-stage if it rewrites files.

## Architecture & wiring gotchas
- Keep `src/routes.tsx` (lazy client routes) and `src/routes.ssr.tsx` (eager SSR routes) in sync. `src/main.tsx` preloads matched lazy routes before `hydrateRoot` to avoid mismatches; `src/entry-server.tsx` exports `render` plus data used by prerender.
- `scripts/prerender.js` hardcodes each route's title/description/JSON-LD, emits `dist/<route>/index.html`, `dist/404.html`, `dist/sitemap.xml`, and overwrites `public/sitemap.xml`. When changing pages/content, update prerender metadata and the page's `useSEO()` together.
- Blog data is duplicated: `src/data/blogPosts.ts` drives listing/sitemap, while each MDX has frontmatter `export const meta` loaded via `import.meta.glob` in `BlogPost.tsx`. Update both.
- Bank calculator spoke pages are configured in `src/data/bankCalculatorPages.ts` and must match real `bankName` tiers in `src/data/bankDepositos.json`. Adding one also requires updating `public/llms.txt` and the hardcoded count assertion in `test/services/seoAndBankPages.test.ts` (currently 12). Tests also enforce title <= 60 chars, metaDescription <= 156 chars, and >= 3 FAQs.
- `src/constants/lpsRates.ts` is the single source for TBP LPS rates/period. Rate changes must also update `public/llms.txt`, `src/data/bankCalculatorPages.ts`, and affected MDX articles.
- Deposit math in `src/services/depositServices.ts` uses 30-day months and 365/366 days depending on the current year; its exact-string test depends on the current year's leap status.
- `public/` is copied to `dist/`; Cloudflare redirects live in `public/_redirects`.

## Hard SEO / UI rules
- Every internal `<Link>`, Markdown link, canonical, hreflang, `og:url`, JSON-LD URL, and sitemap `<loc>` must end with `/` (root stays `/`). Non-slash URLs cause Cloudflare 308 redirects. `RouteName` constants must keep trailing slashes; tests enforce this and MDX links.
- `useSEO()` schema/JSON-LD and canonical metadata must match `scripts/prerender.js` 1:1, otherwise hydration removes `#dynamic-seo-schema`. Unknown slugs/routes must set `noIndex: true`; `/404` is prerendered as `404.html` with `noindex, follow`.
- When removing/renaming a route, add both `/old` and `/old/` 301 rules to `public/_redirects` and update internal links/sitemap.
- No emoji as UI icons: use `<Icon name="..." />`. Use design tokens from `src/theme.ts`/`tailwind.config.js`; no ad-hoc hex colors. Use shared motion variants from `src/constants/animations.ts`.
- Never put `initial="hidden"` / `opacity: 0` on above-the-fold Hero content (use `initial={false}` for SSR/LCP); always give images explicit `width`/`height`.
- Read the relevant per-folder `SKILL.md` before editing (`src/SKILL.md`, `src/components/`, `src/constants/`, `src/pages/*/`). `docs/seo-strategy-and-guidelines.md` holds the SEO/GSC roadmap and performance constraints.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues for `HellBus1/InvestCount`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout: `GLOSSARY.md` at the repo root plus ADRs in `docs/adr/`. See `docs/agents/domain.md`.
