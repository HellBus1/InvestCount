# Coding Standards

Judgement-call standards for code review. Mechanical checks (formatting, linting, TypeScript, unit tests, prerender/SEO audit) are enforced by `npm run lint`, `npm test`, and `npm run build`.

## Content & SEO parity

- **MDX frontmatter matches registry**: every `src/content/blog/*.mdx` file's frontmatter (`title`, `description`, `date`, `category`, `slug`) must stay in sync with its entry in `src/data/blogPosts.ts`.
- **Bank slug & rate grounding**: every bank calculator page in `src/data/bankCalculatorPages.ts` must correspond to a real bank/product in `src/data/bankDepositos.json`, with copy and rate claims grounded in that data.
- **Indonesian copy consistency**: user-facing UI, SEO titles, meta descriptions, and blog content use clear, natural Bahasa Indonesia consistent with surrounding pages.

## Data & scope boundaries

- **Bank rate immutability**: `src/data/bankDepositos.json` should only be modified when the task explicitly scopes a rate data update.
- **Generated files stay in sync**: any route or content change must include its regenerated `public/sitemap.xml` and matching updates to `public/llms.txt` and `test/services/seoAndBankPages.test.ts`.
