# AGENTS.md

## Pointers

- **SEO, metadata, content, or route work**: read `docs/seo-strategy-and-guidelines.md`.
- **Search Console measurement, KPIs, or release annotations**: read `docs/seo-measurement-and-authority-playbook.md`.
- **Code review**: read `CODING_STANDARDS.md`.

## Hidden dependencies

- **Adding or removing a bank page or blog post**:
  1. Update `src/data/bankCalculatorPages.ts` (bank pages) or `src/data/blogPosts.ts` + `src/content/blog/*.mdx` (blog posts).
  2. Run `npm run build` — `scripts/prerender.js` regenerates `public/sitemap.xml` and `dist/sitemap.xml`, and `scripts/audit-dist.js` validates the prerendered output.
  3. Update `public/llms.txt` and the route/page counts in `test/services/seoAndBankPages.test.ts`.
- **Bank rate data**: keep `src/data/bankDepositos.json` untouched unless the task explicitly asks to update bank rates.
- **GitHub CLI (`gh`)**: this repo has two remotes (`origin` and `template`); pass `-R HellBus1/InvestCount` (or run `gh repo set-default HellBus1/InvestCount`).
