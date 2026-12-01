# SEO-First Web Project Architecture Plan (AI Execution Blueprint)

> **How to use this file:** Copy `docs/plan.md` into any new web project and instruct your AI coding agent: *"Read `docs/plan.md`, fill in Section 0 with my project details, and implement all phases with full Google Search Console (GSC) compliance and automated verification gates."*

---

## 0. Project Brief (Fill In Before Building)

- **Project Name & Domain:** `https://example.com/` *(choose clean apex/brand domain; avoid double-letter typos or throwaway subdomains if long-term SEO matters)*
- **Primary Language & Region:** e.g. `id-ID` or `en-US`
- **Hosting Platform:** e.g. Cloudflare Pages / Vercel / Netlify / Astro / Next.js
- **URL Trailing-Slash Convention:** **Pick ONE globally and never mix.**
  - Directory-based SSG (`dist/<route>/index.html` on Cloudflare Pages / Netlify / S3): **ALWAYS trailing slash** (`/path/`, root `/`).
  - File-based / framework-routed without trailing slash: **NEVER trailing slash** (`/path`, root `/`).
- **Primary Head Keyword & Search Intent:** *(Transactional / Tool / Informational / Commercial)*
- **Core Content Pillars & Programmatic Spokes:** *(List main hub page, 4–8 pillar guides, and any data-backed programmatic pages)*
- **Trust / YMYL Requirements:** *(Author bio, methodology/data sources page, update timestamps, regulator/official citations)*

---

## Phase 1: URL, Hosting, Crawlability & Redirect Foundation

Design the URL and HTTP status layer **before** writing page components so GSC never accumulates redirect/duplicate/soft-404 noise.

1. **Single Canonical URL Format Everywhere**
   - Enforce one protocol (`https://`), one host (`www` or non-`www`, `301`-redirect the other), lowercase hyphenated slugs, and your chosen trailing-slash rule across:
     - Route constants (`RouteName.ts` or equivalent)
     - Every `<Link>`, `<a href>`, and Markdown/MDX link
     - `<link rel="canonical">`, `<link rel="alternate" hreflang="...">`, and `og:url`
     - Every JSON-LD `@id`, `url`, and `BreadcrumbList` item
     - `public/sitemap.xml` and `public/llms.txt`
2. **`public/robots.txt`**
   - Explicitly allow `Googlebot`, `Bingbot`, and desired AI crawlers (`Google-Extended`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`).
   - Declare absolute `Sitemap: https://<domain>/sitemap.xml`.
   - Never block CSS, JS, or font assets needed to render the page.
3. **`public/sitemap.xml` (Auto-Generated at Build Time)**
   - Generate from the exact same route registry used by SSG/SSR — never maintain manually.
   - Include **only** `200 OK`, indexable, canonical URLs. Exclude redirects, `404.html`, parameterized URLs, and `noindex` pages.
   - Use accurate `lastmod` dates (actual content update date, not fake daily timestamps).
4. **Permanent Redirects (`public/_redirects` or platform config)**
   - Whenever a URL is retired or renamed, add `301` rules for **both** `/old-path` and `/old-path/` → canonical target (avoid redirect chains).
   - Remove redirected URLs from `sitemap.xml` and all internal links immediately.
5. **True `HTTP 404` Page (`dist/404.html`)**
   - Always emit a dedicated static `404.html` (excluded from `sitemap.xml`) so static hosts (e.g. Cloudflare Pages) return genuine `HTTP 404` instead of falling back to `index.html` with `HTTP 200` (soft-404).
   - Set `<meta name="robots" content="noindex, follow" />` and **remove** `<link rel="canonical">` and `hreflang` on `404.html`.
6. **AI / Answer Engine Readiness (`public/llms.txt`)**
   - Provide a concise Markdown summary of the product, key facts/formulas, canonical links to all hubs/spokes/guides, and authoritative sources.

---

## Phase 2: Rendering, SSR/SSG & Hydration SEO Parity

Googlebot crawls raw HTML first and executes JavaScript in a second wave (WRS). Both waves MUST see identical SEO signals.

1. **Static Pre-Rendering (SSG) or Server-Side Rendering (SSR)**
   - Pre-render every indexable route into full HTML with real `<title>`, `<meta name="description">`, `<link rel="canonical">`, `hreflang`, Open Graph, Twitter Card, and `<script type="application/ld+json">`.
   - Never ship empty `<div id="root"></div>` shells for SEO pages.
2. **1:1 SSR-to-Hydration Parity**
   - Centralize head/schema updates in a single hook/controller (e.g., `useSEO`) whose output matches the server/prerender HTML identically.
   - **Never** let client-side hydration:
     - Delete or downgrade `#dynamic-seo-schema` (e.g., dropping `BreadcrumbList`).
     - Strip `max-image-preview:large, max-snippet:-1` from `meta[name="robots"]`.
     - Rewrite canonical/schema URLs into a different trailing-slash format.
     - Flip a `noindex` 404/error route back to `index, follow`.
3. **Query Parameter Control**
   - Tracking/referral parameters (e.g. `?ref=`, `?utm_*`) must either resolve to the clean self-referencing canonical or emit `noindex, follow` without overwriting route-level `noindex` flags.
4. **Zero Hydration Mismatches**
   - Keep formatting deterministic between Node (SSR) and browsers (e.g., explicit `Intl.NumberFormat` options, no `window.location.origin` in initial render).
   - Guard `404.html` hydration (`data-ssg-not-found="true"` → `createRoot` instead of `hydrateRoot`) so arbitrary unknown URLs never throw hydration mismatches.

---

## Phase 3: Information Architecture, Content & Internal Linking

1. **Hub-and-Spoke PageRank Sculpting**
   - Homepage/hub targets the primary head term with immediate above-the-fold utility.
   - Supporting guides and programmatic spokes target high-intent long-tail queries and pass internal link equity back to the hub via breadcrumbs and contextual CTAs.
2. **Featured Snippet & AI Overview Structure**
   - Exactly **one `<h1>`** per page matching primary search intent.
   - Logical heading hierarchy (`H1 → H2 → H3`, no skipped levels).
   - Open each major `<h2>` section with a **40–60 word direct, self-contained answer** before tables, charts, or deep dives.
3. **Programmatic SEO Quality Bar (Anti-Thin-Content)**
   - Only create programmatic pages when each page has **unique, structured, verifiable data** (real numbers, tables, comparisons, and 3+ page-specific FAQs). Never spin near-duplicate city/brand templates.
4. **On-Page Metadata Budgets**
   - `<title>`: unique, front-loaded primary keyword, **≤ 60 chars**.
   - `<meta name="description">`: unique, value proposition + CTA, **140–156 chars**.
   - Images: descriptive filenames, WebP/AVIF, explicit `width`/`height` (zero CLS), meaningful `alt` text, `loading="eager"` for LCP hero image and `loading="lazy"` below the fold.

---

## Phase 4: E-E-A-T & Deduplicated `@graph` JSON-LD

1. **Single Deduplicated JSON-LD `@graph` Per Page**
   - Emit **one** `<script id="dynamic-seo-schema" type="application/ld+json">` per page using `@context: "https://schema.org"` and `@graph: [...]`.
   - Recommended graph per page type:
     - **Home / Tool Hub:** `WebSite`, `Organization`, `SoftwareApplication` (with valid `offers`), `HowTo`, `FAQPage`.
     - **Programmatic Spoke:** `BreadcrumbList`, `SoftwareApplication` / `Product`, `FAQPage`.
     - **Article / Guide:** `BreadcrumbList`, `BlogPosting` / `Article` (with `author`, `publisher`, `datePublished`, `dateModified`, `inLanguage`, canonical `mainEntityOfPage.@id`).
     - **About / Methodology:** `BreadcrumbList`, `AboutPage` / `WebPage`.
2. **Trust & E-E-A-T Signals (Critical for Finance / Health / YMYL)**
   - Dedicated `/about/` (or `/tentang/`) page with real author/founder credentials and verifiable external profiles.
   - Dedicated methodology / data-sources page explaining formulas, audit dates, and primary regulatory/official citations.
   - Visible `"Last updated"` / audit freshness date on data-driven pages.

---

## Phase 5: Core Web Vitals & Performance Budget

- **Targets:** `LCP < 2.5s` · `INP < 200ms` · `CLS < 0.1`
- **Above-the-Fold Paint:** Never use `initial="hidden"` (`opacity: 0`) on hero/LCP elements during SSR.
- **Fonts:** Self-host primary UI font (`woff2`, preloaded with `crossorigin`); load secondary display/mono fonts asynchronously with `font-display: swap`.
- **Code Splitting:** Use route-level lazy loading (`React.lazy` / router `lazy`) with preloading before hydration. Avoid brittle custom Rollup `manualChunks` that risk circular TDZ crashes.
- **Below-the-Fold Rendering:** Apply `content-visibility: auto; contain-intrinsic-size: auto <height>` only to off-screen below-the-fold sections.
- **Zero Dead Scripts:** Never ship placeholder analytics tags (`G-PLACEHOLDER`) or blocking third-party scripts.

---

## Phase 6: Automated SEO & GSC Quality Gates (Must Pass Before Every PR)

Every SEO project MUST include automated tests and a post-build `dist/` audit script:

1. **Unit Tests (Jest / Vitest)**
   - Assert every route constant follows the global trailing-slash contract.
   - Assert every internal Markdown/MDX link follows the trailing-slash contract.
   - Assert canonical normalizer preserves root `/` and normalizes subpaths.
   - Assert all programmatic pages meet title (`≤ 60` chars), description (`≤ 156` chars), FAQ count (`≥ 3`), and non-empty data requirements.
2. **Post-Build `dist/` HTML Audit (Run After Every Build)**
   - Every generated HTML file has **0** internal links violating the trailing-slash rule or pointing to retired redirects.
   - Every indexable HTML file has a valid self-referencing canonical, `hreflang`, `index, follow` robots meta, and valid JSON-LD.
   - `dist/404.html` exists, has `noindex, follow`, has **no** canonical/hreflang, and is **not** in `dist/sitemap.xml`.
   - `dist/sitemap.xml` count equals exact indexable route count and every `<loc>` matches its page's canonical.
3. **Folder-Level `SKILL.md` Rules**
   - Add concise `SKILL.md` files in `src/`, `src/constants/`, `src/components/`, and each page folder so future AI edits cannot re-introduce non-canonical links, missing schemas, or soft-404s.

---

## Phase 7: Google Search Console Launch & Maintenance Playbook

1. **At Launch**
   - Verify domain property in GSC and submit `https://<domain>/sitemap.xml`.
   - Run **URL Inspection → Request Indexing** on the homepage and top 5–10 priority hub/spoke pages.
   - Validate key templates in **Google Rich Results Test** (renders JS) and **PageSpeed Insights**.
2. **Ongoing GSC Monitoring Rules**
   - Always judge indexation under **Pages → All submitted pages (`sitemap.xml`)**, not *All known pages*.
   - **Do NOT click "Validate Fix"** on *"Page with redirect"* for intentional `301`/`308` redirects or on *"Alternate page with proper canonical tag"* for intentional canonicals — those are healthy exclusions, not errors.
   - **DO investigate immediately:** `5xx` server errors, unexpected `404`s on live pages, *Soft 404*, *Blocked by robots.txt*, *Excluded by 'noindex' tag* on indexable pages, or *Duplicate, Google chose different canonical than user*.
