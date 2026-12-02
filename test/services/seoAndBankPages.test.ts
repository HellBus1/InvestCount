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
import { normalizeCanonicalUrl } from '../../src/hooks/useSEO'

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

  test('all 12 programmatic bank pages have valid metadata lengths and audited tiers', () => {
    expect(BANK_CALCULATOR_PAGES).toHaveLength(12)

    for (const page of BANK_CALCULATOR_PAGES) {
      expect(page.title.length).toBeLessThanOrEqual(60)
      expect(page.metaDescription.length).toBeLessThanOrEqual(156)
      expect(page.faqs.length).toBeGreaterThanOrEqual(3)

      const tiers = getTiersForBankPage(page)
      expect(tiers.length).toBeGreaterThan(0)
      expect(getBankCalculatorPage(page.slug)?.slug).toBe(page.slug)
    }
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
