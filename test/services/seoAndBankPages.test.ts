import fs from 'node:fs'
import path from 'node:path'
import {
  BANK_CALCULATOR_PAGES,
  computeNetReturnPreview,
  getBankCalculatorPage,
  getTiersForBankPage
} from '../../src/data/bankCalculatorPages'
import { RouteName } from '../../src/constants/RouteName'
import { SECTION_GUIDES } from '../../src/data/sectionGuides'
import { homeFAQs } from '../../src/data/faqs'
import { blogPosts } from '../../src/data/blogPosts'
import { normalizeCanonicalUrl } from '../../src/hooks/useSEO'
import {
  getAllSeoRoutes,
  getHomeSeo,
  getAboutSeo,
  getTransparencySeo,
  getBlogIndexSeo,
  getBankCalculatorSeo,
  getBlogPostSeo,
  getNotFoundSeo,
  resolveSeoHead,
  BASE_URL
} from '../../src/seo/seoContract'

describe('SEO & Programmatic Bank Pages', () => {
  test('normalizes canonical URLs with trailing slash while preserving root', () => {
    expect(normalizeCanonicalUrl('/')).toBe('https://investtcount.mattrmost.com/')
    expect(normalizeCanonicalUrl('/tentang')).toBe('https://investtcount.mattrmost.com/tentang/')
    expect(normalizeCanonicalUrl('/blog/deposito-aro-vs-non-aro')).toBe(
      'https://investtcount.mattrmost.com/blog/deposito-aro-vs-non-aro/'
    )
    expect(normalizeCanonicalUrl('/kalkulator-deposito/bca/')).toBe(
      'https://investtcount.mattrmost.com/kalkulator-deposito/bca/'
    )
  })

  test('all RouteName constants use trailing slashes to avoid Cloudflare 308 redirects', () => {
    for (const routePath of Object.values(RouteName)) {
      expect(routePath.endsWith('/')).toBe(true)
    }
  })

  test('all internal links inside MDX blog posts use trailing slashes', () => {
    const blogDir = path.resolve(__dirname, '../../src/content/blog')
    const files = fs.readdirSync(blogDir).filter((file) => file.endsWith('.mdx'))
    expect(files.length).toBeGreaterThan(0)
    for (const post of blogPosts) {
      expect(files).toContain(`${post.slug}.mdx`)
    }

    const linkRegex = /\]\((\/[^)#?]+)\)/g
    for (const file of files) {
      const content = fs.readFileSync(path.join(blogDir, file), 'utf-8')
      const matches = Array.from(content.matchAll(linkRegex), (m) => m[1])
      for (const href of matches) {
        expect({ file, href, endsWithSlash: href.endsWith('/') }).toEqual({
          file,
          href,
          endsWithSlash: true
        })
      }
    }
  })

  test('all 14 programmatic bank pages have valid metadata lengths and audited tiers', () => {
    expect(BANK_CALCULATOR_PAGES).toHaveLength(14)

    for (const page of BANK_CALCULATOR_PAGES) {
      expect(page.title.length).toBeLessThanOrEqual(60)
      expect(page.metaDescription.length).toBeLessThanOrEqual(156)
      expect(page.faqs.length).toBeGreaterThanOrEqual(3)

      const tiers = getTiersForBankPage(page)
      expect(tiers.length).toBeGreaterThan(0)
      expect(getBankCalculatorPage(page.slug)?.slug).toBe(page.slug)
    }
  })

  test('each bank spoke links to 5-6 unique valid alternative banks without self-links', () => {
    const validSlugs = new Set(BANK_CALCULATOR_PAGES.map((page) => page.slug))

    for (const page of BANK_CALCULATOR_PAGES) {
      expect(page.relatedSlugs.length).toBeGreaterThanOrEqual(5)
      expect(page.relatedSlugs.length).toBeLessThanOrEqual(6)
      expect(page.relatedSlugs).not.toContain(page.slug)
      expect(new Set(page.relatedSlugs).size).toBe(page.relatedSlugs.length)

      for (const relSlug of page.relatedSlugs) {
        expect(validSlugs.has(relSlug)).toBe(true)
      }
    }
  })

  test('every blog guide links to the homepage and live bank calculator spokes with no dead/redirect targets', () => {
    const liveRoutes = new Set(getAllSeoRoutes().map((route) => route.path))
    const blogDir = path.resolve(__dirname, '../../src/content/blog')
    const linkRegex = /\]\((\/[^)#?]*)\)/g

    for (const post of blogPosts) {
      const content = fs.readFileSync(path.join(blogDir, `${post.slug}.mdx`), 'utf-8')
      const hrefs = Array.from(content.matchAll(linkRegex), (m) => m[1])

      expect(hrefs).toContain('/')
      expect(hrefs.some((href) => href.startsWith('/kalkulator-deposito/'))).toBe(true)

      for (const href of hrefs) {
        expect(liveRoutes.has(href)).toBe(true)
      }
    }

    const aroContent = fs.readFileSync(path.join(blogDir, 'deposito-aro-vs-non-aro.mdx'), 'utf-8')
    const aroHrefs = Array.from(aroContent.matchAll(linkRegex), (m) => m[1])
    expect(aroHrefs.filter((href) => href.startsWith('/kalkulator-deposito/')).length).toBeGreaterThanOrEqual(3)
    expect(aroHrefs.filter((href) => href.startsWith('/blog/')).length).toBeGreaterThanOrEqual(2)
  })

  test('computes 0% PPh Final up to Rp7.500.000 and 20% above', () => {
    const exempt = computeNetReturnPreview(5_000_000, 6, 1)
    expect(exempt.taxRatePercent).toBe(0)
    expect(exempt.tax).toBe(0)
    expect(exempt.net).toBeCloseTo(exempt.gross, 2)

    const taxed = computeNetReturnPreview(100_000_000, 6, 1)
    expect(taxed.taxRatePercent).toBe(20)
    expect(taxed.net).toBeCloseTo(taxed.gross * 0.8, 2)
  })

  test('all 3 homepage section guides have existing GIF assets and >= 3 steps', () => {
    const guides = Object.values(SECTION_GUIDES)
    expect(guides).toHaveLength(3)

    for (const guide of guides) {
      expect(guide.steps.length).toBeGreaterThanOrEqual(3)
      const assetPath = path.resolve(__dirname, '../../public', guide.gifPath.replace(/^\//, ''))
      expect(fs.existsSync(assetPath)).toBe(true)
    }
  })
})

describe('Shared SEO metadata and JSON-LD contract', () => {

  test('all indexable routes expose complete metadata and schema through the shared contract', () => {
    const routes = getAllSeoRoutes()
    const expectedPaths = [
      '/',
      '/tentang/',
      '/sumber-data/',
      '/blog/',
      ...BANK_CALCULATOR_PAGES.map((page) => `/kalkulator-deposito/${page.slug}/`),
      ...blogPosts.map((post) => `/blog/${post.slug}/`)
    ]

    expect(routes.map((route) => route.path).sort()).toEqual(expectedPaths.sort())
    expect(routes).toHaveLength(25)

    for (const route of routes) {
      expect(route.noIndex).toBe(false)
      expect(route.canonicalUrl).toBe(`${BASE_URL}${route.path}`)
      expect(route.title.trim().length).toBeGreaterThan(0)
      expect(route.description.trim().length).toBeGreaterThan(0)
      expect(route.ogImage.length).toBeGreaterThan(0)
      expect(route.keywords.length).toBeGreaterThan(0)
      expect(route.schema?.length).toBeGreaterThan(0)
      expect(route.sitemap).toBeDefined()

      const resolved = resolveSeoHead(route)
      expect(resolved.title.trim().length).toBeGreaterThan(0)
      expect(resolved.canonicalUrl).toBe(route.canonicalUrl)
      expect(resolved.ogImage.startsWith(BASE_URL)).toBe(true)
      expect(resolved.robots).toContain('index')
      expect(resolved.robots).toContain('follow')
      expect(resolved.schemaPayload?.['@graph']).toHaveLength(route.schema?.length || 0)
    }
  })

  test('the homepage schema includes the complete WebSite, Organization, SoftwareApplication, HowTo, and FAQPage graph', () => {
    const home = getHomeSeo()
    const graph = home.schema || []
    const types = graph.map((node) => node['@type'])

    expect(types).toEqual(
      expect.arrayContaining([
        'WebSite',
        'Organization',
        'SoftwareApplication',
        'HowTo',
        'FAQPage'
      ])
    )

    const software = graph.find((node) => node['@type'] === 'SoftwareApplication')
    const howTo = graph.find((node) => node['@type'] === 'HowTo')
    const faq = graph.find((node) => node['@type'] === 'FAQPage')

    expect(Array.isArray(software?.featureList)).toBe(true)
    expect((software?.featureList as string[]).length).toBeGreaterThan(0)
    expect(typeof howTo?.description).toBe('string')
    expect((howTo?.description as string).length).toBeGreaterThan(0)
    expect((faq?.mainEntity as unknown[]).length).toBe(homeFAQs.length)

    const resolvedGraph = (resolveSeoHead(home).schemaPayload?.['@graph'] || []) as Array<
      Record<string, unknown>
    >
    const resolvedSoftware = resolvedGraph.find((node) => node['@type'] === 'SoftwareApplication')
    const resolvedHowTo = resolvedGraph.find((node) => node['@type'] === 'HowTo')
    expect(Array.isArray(resolvedSoftware?.featureList)).toBe(true)
    expect(typeof resolvedHowTo?.description).toBe('string')
  })

  test('client route getters and prerender route list share the same contract', () => {
    const routesByPath = new Map(getAllSeoRoutes().map((route) => [route.path, route]))

    expect(routesByPath.get('/')).toEqual(getHomeSeo())
    expect(routesByPath.get('/tentang/')).toEqual(getAboutSeo())
    expect(routesByPath.get('/sumber-data/')).toEqual(getTransparencySeo())
    expect(routesByPath.get('/blog/')).toEqual(getBlogIndexSeo())

    for (const page of BANK_CALCULATOR_PAGES) {
      expect(routesByPath.get(`/kalkulator-deposito/${page.slug}/`)).toEqual(
        getBankCalculatorSeo(page.slug)
      )
    }
    for (const post of blogPosts) {
      expect(routesByPath.get(`/blog/${post.slug}/`)).toEqual(getBlogPostSeo(post.slug))
    }
  })

  test('blog SEO uses registry keywords and unknown bank/blog routes stay noindex', () => {
    for (const post of blogPosts) {
      const seo = getBlogPostSeo(post.slug)
      expect(seo.keywords).toEqual(post.keywords || [])
      expect(seo.ogType).toBe('article')
      expect(seo.canonicalUrl).toBe(`${BASE_URL}/blog/${post.slug}/`)
    }

    const unknownBank = getBankCalculatorSeo('does-not-exist')
    expect(unknownBank.noIndex).toBe(true)
    expect(unknownBank.schema).toBeUndefined()
    expect(resolveSeoHead(unknownBank).robots).toBe('noindex, follow')

    const unknownBlog = getBlogPostSeo('does-not-exist')
    expect(unknownBlog.noIndex).toBe(true)
    expect(unknownBlog.schema).toBeUndefined()
    expect(resolveSeoHead(unknownBlog).robots).toBe('noindex, follow')

    const notFound = getNotFoundSeo()
    expect(notFound.noIndex).toBe(true)
    expect(notFound.exactTitle).toBe(true)
    expect(resolveSeoHead(notFound).robots).toBe('noindex, follow')
    expect(resolveSeoHead(notFound).schemaPayload).toBeNull()
  })

  test('every page delegates SEO to the shared contract and prerender consumes the same contract', () => {
    const pages: Array<[string, string]> = [
      ['src/pages/HomePage/HomePage.tsx', 'useSEO(getHomeSeo())'],
      ['src/pages/AboutPage/AboutPage.tsx', 'useSEO(getAboutSeo())'],
      ['src/pages/TransparencyPage/TransparencyPage.tsx', 'useSEO(getTransparencySeo())'],
      ['src/pages/BlogPage/BlogPage.tsx', 'useSEO(getBlogIndexSeo())'],
      [
        'src/pages/BlogPage/BlogPost.tsx',
        'useSEO(getBlogPostSeo(slug, { hasContent: Boolean(Content) }))'
      ],
      [
        'src/pages/BankCalculatorPage/BankCalculatorPage.tsx',
        'useSEO(getBankCalculatorSeo(bankSlug))'
      ],
      ['src/pages/NotFoundPage.tsx', 'useSEO(getNotFoundSeo())']
    ]

    for (const [file, expectedCall] of pages) {
      const source = fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf-8')
      expect(source).toContain(expectedCall)
      expect(source).not.toMatch(/useSEO\(\s*\{/)
    }

    const prerenderSource = fs.readFileSync(
      path.resolve(__dirname, '../../scripts/prerender.js'),
      'utf-8'
    )
    expect(prerenderSource).toContain('getAllSeoRoutes()')
    expect(prerenderSource).toContain('resolveSeoHead(route)')
    expect(prerenderSource).not.toContain('homeGraph')
  })

  test('CTR cohort 1 pages enforce <=60-char titles, <=156-char descriptions, and MDX parity', () => {
    const cohortPaths = [
      '/kalkulator-deposito/krom-bank/',
      '/kalkulator-deposito/bank-jago/',
      '/kalkulator-deposito/bca/',
      '/kalkulator-deposito/seabank/',
      '/kalkulator-deposito/bni/',
      '/blog/deposito-aro-vs-non-aro/'
    ]

    const routesByPath = new Map(getAllSeoRoutes().map((route) => [route.path, route]))
    const seenTitles = new Set<string>()
    const seenDescriptions = new Set<string>()

    for (const routePath of cohortPaths) {
      const route = routesByPath.get(routePath)
      expect(route).toBeDefined()
      const resolved = resolveSeoHead(route!)
      expect(resolved.title.length).toBeLessThanOrEqual(60)
      expect(resolved.description.length).toBeLessThanOrEqual(156)
      expect(seenTitles.has(resolved.title)).toBe(false)
      expect(seenDescriptions.has(resolved.description)).toBe(false)
      seenTitles.add(resolved.title)
      seenDescriptions.add(resolved.description)
    }

    const aroPost = blogPosts.find((post) => post.slug === 'deposito-aro-vs-non-aro')
    expect(aroPost).toBeDefined()
    const aroMdx = fs.readFileSync(
      path.resolve(__dirname, '../../src/content/blog/deposito-aro-vs-non-aro.mdx'),
      'utf-8'
    )
    expect(aroMdx).toContain(`title: '${aroPost!.title}'`)
    expect(aroMdx).toContain(`'${aroPost!.description}'`)

    const simulasiPost = blogPosts.find((post) => post.slug === 'simulasi-deposito-berjangka-2026')
    expect(simulasiPost).toBeDefined()
    const simulasiMdx = fs.readFileSync(
      path.resolve(__dirname, '../../src/content/blog/simulasi-deposito-berjangka-2026.mdx'),
      'utf-8'
    )
    expect(simulasiMdx).toContain(`title: '${simulasiPost!.title}'`)
    expect(simulasiMdx).toContain(`'${simulasiPost!.description}'`)
  })
})
