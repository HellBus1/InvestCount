---
name: investcount-blog-guidelines
description: Standards for Blog listing and MDX post readers in InvestCount.
---

# Blog & Content Guidelines

## 1. Blog Listing (`BlogPage.tsx`)
- Articles render in a responsive 3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).
- Cards feature an aspect-ratio thumbnail (`aspect-video`), category pill, publication date, and read time.
- Hover state: subtle card elevation (`hover:shadow-hover`) with animated arrow link.

## 2. Blog Post View (`BlogPost.tsx`)
- Includes breadcrumbs (`Beranda / Blog / Category`) linking to `RouteName.HOME` (`/`) and `RouteName.BLOG` (`/blog/`).
- Styled using `@tailwindcss/typography` with `prose prose-slate max-w-none`.
- Bottom includes related articles grid (all links ending with `/`) and an embedded calculator CTA card with dark slate background.

## 3. GSC & MDX SEO Compliance
- **Trailing Slashes Required Everywhere**: Every internal Markdown link in `src/content/blog/*.mdx` and every `<Link>` in `BlogPage.tsx` / `BlogPost.tsx` MUST end with `/` (e.g., `/blog/pajak-deposito-20-persen/`). Automatically enforced by `test/services/seoAndBankPages.test.ts`.
- **SSR & Hydration Schema Parity**:
  - `BlogPage.tsx`: `useSEO()` MUST emit `BreadcrumbList` + `CollectionPage` with `url: 'https://investtcount.mattrmost.com/blog/'`.
  - `BlogPost.tsx`: `useSEO()` MUST emit `BreadcrumbList` + `BlogPosting` with trailing-slash `mainEntityOfPage.@id` (`https://investtcount.mattrmost.com/blog/${slug}/`) and `inLanguage: 'id-ID'`, via the shared SEO contract in `src/seo/seoContract.ts`.
- **No Soft-404 on Missing Slugs**: When a slug is not found in `BlogPost.tsx`, pass `noIndex: true` to `useSEO()`.
- **Article Lifecycle & Redirects**: If an article is removed or merged, add `301` rules for both `/blog/<old-slug>` and `/blog/<old-slug>/` in `public/_redirects`, remove it from `src/data/blogPosts.ts`, and update all MDX cross-links.
- **Internal Link Equity**: Every article should link early and naturally to `/` (main calculator) and relevant `/kalkulator-deposito/<slug>/` bank spokes.
