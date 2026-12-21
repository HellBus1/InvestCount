import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const REPO_ROOT = path.resolve(__dirname, '../..')
const AUDIT_SCRIPT = path.resolve(REPO_ROOT, 'scripts/audit-dist.js')
const BASE_URL = 'https://investtcount.mattrmost.com'
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1'

interface FixtureDist {
  dir: string
  bankDataPath: string
  budgetsPath: string
  cleanup: () => void
}

const SAMPLE_FAQS = [
  {
    question: 'Bagaimana cara menghitung bunga deposito?',
    answer: 'Bunga bersih deposito adalah bunga kotor dikurangi PPh Final 20%.'
  },
  {
    question: 'Apakah deposito dijamin LPS?',
    answer: 'Dijamin LPS hingga Rp2 miliar jika bunga tidak melebihi batas TBP.'
  }
]

const SAMPLE_BANK_TIERS = [
  {
    bankName: 'SuperBank by Bank Superbank',
    category: 'digital',
    logoUrl: '/assets/banks/superbank.svg',
    website: 'https://www.superbank.id/produk-layanan/tabungan/deposito',
    minBalance: 500000,
    rates: { '1': 7.5, '3': 7.5, '6': 7.5, '12': 7.5 }
  },
  {
    bankName: 'Deposito BCA by Bank BCA',
    category: 'konvensional',
    logoUrl: '/assets/banks/bca.svg',
    website: 'https://www.bca.co.id',
    minBalance: 8000000,
    rates: { '1': 2, '3': 2.25, '6': 2.5, '12': 2.75 }
  }
]

const writePage = (filePath: string, head: string, body = ''): void => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(
    filePath,
    `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    ${head}
  </head>
  <body>${body}</body>
</html>`
  )
}

const validHead = ({
  title,
  description,
  canonical,
  robots = DEFAULT_ROBOTS,
  schema = [{ '@type': 'WebPage', name: title, url: canonical }]
}: {
  title: string
  description: string
  canonical: string
  robots?: string
  schema?: unknown[]
}): string => `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="id-ID" href="${canonical}" />
    <link rel="alternate" hreflang="x-default" href="${canonical}" />
    <meta property="og:url" content="${canonical}" />
    <script id="dynamic-seo-schema" type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': schema
    })}</script>`

const createFixture = (): FixtureDist => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'investcount-audit-'))
  const bankDataPath = path.join(dir, 'bankDepositos.fixture.json')
  fs.writeFileSync(bankDataPath, JSON.stringify(SAMPLE_BANK_TIERS, null, 2))

  const homeFaqHtml = SAMPLE_FAQS.map(
    (faq) => `<details open><summary>${faq.question}</summary><p>${faq.answer}</p></details>`
  ).join('\n')

  const homeRateTableHtml = `<details open>
    <summary>Tabel Suku Bunga</summary>
    <table data-audited-rate-table="true">
      <tbody>
        <tr data-audited-tier-row="true" data-bank-name="SuperBank by Bank Superbank" data-min-balance="500000">
          <td>SuperBank (Bank Superbank)</td>
          <td>Rp 500.000</td>
          <td>7,50%</td>
          <td>7,50%</td>
          <td>7,50%</td>
          <td>7,50%</td>
          <td>Tidak Dijamin LPS</td>
        </tr>
        <tr data-audited-tier-row="true" data-bank-name="Deposito BCA by Bank BCA" data-min-balance="8000000">
          <td>Deposito BCA (Bank BCA)</td>
          <td>Rp 8.000.000</td>
          <td>2%</td>
          <td>2,25%</td>
          <td>2,50%</td>
          <td>2,75%</td>
          <td>Dijamin LPS</td>
        </tr>
      </tbody>
    </table>
  </details>`

  writePage(
    path.join(dir, 'index.html'),
    validHead({
      title: 'Kalkulator Deposito InvestCount',
      description: 'Hitung bunga deposito bersih setelah pajak 20%.',
      canonical: `${BASE_URL}/`,
      schema: [
        { '@type': 'WebPage', name: 'Kalkulator Deposito InvestCount', url: `${BASE_URL}/` },
        {
          '@type': 'FAQPage',
          mainEntity: SAMPLE_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer }
          }))
        }
      ]
    }),
    `<a href="/tentang/">Tentang</a> <a href="/blog/contoh/">Contoh</a> <a href="/assets/app.js">JS</a>
    <div data-hero-media="true">
      <img src="/assets/hero-back.webp" width="576" height="576" loading="lazy" decoding="async" fetchpriority="low" alt="" />
      <img src="/assets/hero.webp" width="576" height="576" loading="eager" decoding="sync" fetchpriority="high" data-hero-lcp="true" alt="Hero" />
    </div>
    ${homeRateTableHtml}
    ${homeFaqHtml}`
  )

  writePage(
    path.join(dir, 'tentang/index.html'),
    validHead({
      title: 'Tentang InvestCount',
      description: 'Kenali InvestCount dan prinsip independensinya.',
      canonical: `${BASE_URL}/tentang/`
    }),
    '<a href="/">Beranda</a>'
  )

  writePage(
    path.join(dir, 'blog/contoh/index.html'),
    validHead({
      title: 'Panduan Deposito Contoh',
      description: 'Panduan singkat menghitung bunga deposito.',
      canonical: `${BASE_URL}/blog/contoh/`
    }),
    '<a href="/">Beranda</a> <a href="/tentang/">Tentang</a>'
  )

  writePage(
    path.join(dir, '404.html'),
    `<title>Halaman Tidak Ditemukan | InvestCount</title>
    <meta name="description" content="Halaman tidak ditemukan." />
    <meta name="robots" content="noindex, follow" />`,
    '<a href="/">Beranda</a>'
  )

  fs.writeFileSync(
    path.join(dir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${BASE_URL}/</loc></url>
  <url><loc>${BASE_URL}/tentang/</loc></url>
  <url><loc>${BASE_URL}/blog/contoh/</loc></url>
</urlset>`
  )

  fs.writeFileSync(
    path.join(dir, '_redirects'),
    '# Redirects\n/old / 301\n/about /tentang/ 301\n'
  )

  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'assets/app.js'), 'a'.repeat(2048))
  fs.writeFileSync(path.join(dir, 'assets/style.css'), 'b'.repeat(512))
  fs.writeFileSync(path.join(dir, 'assets/hero.webp'), 'c'.repeat(4096))
  fs.writeFileSync(path.join(dir, 'assets/logo.svg'), 'd'.repeat(100))

  const budgetsPath = path.join(dir, 'fixture-budgets.json')
  fs.writeFileSync(budgetsPath, JSON.stringify({}))

  return {
    dir,
    bankDataPath,
    budgetsPath,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true })
  }
}

const runAudit = (distDir: string, budgetsPath?: string, bankDataPath?: string) => {
  const args = [AUDIT_SCRIPT, '--dist', distDir]
  if (budgetsPath) {
    args.push('--budgets', budgetsPath)
  }
  if (bankDataPath) {
    args.push('--bank-data', bankDataPath)
  }
  return spawnSync(process.execPath, args, {
    cwd: REPO_ROOT,
    encoding: 'utf-8'
  })
}

let fixture: FixtureDist

beforeEach(() => {
  fixture = createFixture()
})

afterEach(() => {
  fixture.cleanup()
})

describe('static-output SEO audit', () => {
  test('passes valid static output and reports baseline asset sizes', () => {
    const result = runAudit(fixture.dir, fixture.budgetsPath, fixture.bankDataPath)

    expect(result.status).toBe(0)
    expect(result.stdout).toContain('SEO audit passed: 3 indexable pages, 1 404 page')
    expect(result.stdout).toMatch(/JS: 2\.0 KB/)
    expect(result.stdout).toMatch(/CSS: 512 B/)
    expect(result.stdout).toMatch(/Images: 4\.1 KB/)
  })
})

const readFile = (filePath: string): string => fs.readFileSync(filePath, 'utf-8')

const writeFile = (filePath: string, content: string): void => {
  fs.writeFileSync(filePath, content)
}

const combinedOutput = (result: ReturnType<typeof runAudit>): string =>
  `${result.stdout}\n${result.stderr}`

describe('static-output SEO audit failures', () => {
  test('fails on duplicate titles and descriptions across indexable pages', () => {
    const aboutPath = path.join(fixture.dir, 'tentang/index.html')
    let about = readFile(aboutPath)
    about = about.replace('<title>Tentang InvestCount</title>', '<title>Kalkulator Deposito InvestCount</title>')
    about = about.replace(
      'content="Kenali InvestCount dan prinsip independensinya."',
      'content="Hitung bunga deposito bersih setelah pajak 20%."'
    )
    writeFile(aboutPath, about)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('duplicate title')
    expect(combinedOutput(result)).toContain('duplicate meta description')
  })

  test('fails on missing title, description, and JSON-LD', () => {
    const postPath = path.join(fixture.dir, 'blog/contoh/index.html')
    let post = readFile(postPath)
    post = post.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, '')
    post = post.replace(/<meta name="description"[^>]*>/, '')
    post = post.replace(/<script id="dynamic-seo-schema"[\s\S]*?<\/script>/, '')
    writeFile(postPath, post)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('missing or empty <title>')
    expect(combinedOutput(result)).toContain('missing or empty meta description')
    expect(combinedOutput(result)).toContain('missing JSON-LD script')
  })

  test('fails when canonical is not self-referencing or lacks a trailing slash', () => {
    const aboutPath = path.join(fixture.dir, 'tentang/index.html')
    let about = readFile(aboutPath)
    about = about.split(`${BASE_URL}/tentang/`).join(`${BASE_URL}/tentang`)
    writeFile(aboutPath, about)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('canonical URL must end with a trailing slash')
    expect(combinedOutput(result)).toContain('canonical must be self-referencing')
  })

  test('fails when robots, hreflang, and og:url disagree with the canonical contract', () => {
    const aboutPath = path.join(fixture.dir, 'tentang/index.html')
    let about = readFile(aboutPath)
    about = about.replace(DEFAULT_ROBOTS, 'noindex, follow')
    about = about.replace(
      `<link rel="alternate" hreflang="id-ID" href="${BASE_URL}/tentang/" />`,
      `<link rel="alternate" hreflang="id-ID" href="${BASE_URL}/other/" />`
    )
    about = about.replace(
      `<meta property="og:url" content="${BASE_URL}/tentang/" />`,
      `<meta property="og:url" content="${BASE_URL}/other/" />`
    )
    about = about.replace(
      '</head>',
      `    <link rel="alternate" hreflang="fr-FR" href="${BASE_URL}/other/" />\n  </head>`
    )
    writeFile(aboutPath, about)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('robots meta must include index and follow')
    expect(output).toContain('robots meta must not contain noindex')
    expect(output).toContain('hreflang="id-ID" href must match canonical')
    expect(output).toContain('hreflang="fr-FR" href must match canonical')
    expect(output).toContain('og:url must match canonical')
  })

  test('fails on invalid JSON-LD', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    const home = readFile(homePath).replace(
      /(<script id="dynamic-seo-schema" type="application\/ld\+json">)[\s\S]*?(<\/script>)/,
      '$1{"@context": "https://schema.org", bad json}$2'
    )
    writeFile(homePath, home)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('invalid JSON-LD script')
  })

  test('fails when the 404 page breaks its noindex contract or appears in the sitemap', () => {
    const notFoundPath = path.join(fixture.dir, '404.html')
    let notFound = readFile(notFoundPath)
    notFound = notFound.replace('noindex, follow', 'noindex, index, follow')
    notFound = notFound.replace(
      '</head>',
      `    <link rel="canonical" href="${BASE_URL}/404.html" />
    <link rel="alternate" hreflang="id-ID" href="${BASE_URL}/404.html" />
  </head>`
    )
    writeFile(notFoundPath, notFound)

    const sitemapPath = path.join(fixture.dir, 'sitemap.xml')
    let sitemap = readFile(sitemapPath)
    sitemap = sitemap.replace('</urlset>', `  <url><loc>${BASE_URL}/404.html</loc></url>\n</urlset>`)
    writeFile(sitemapPath, sitemap)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('404.html: robots meta must be "noindex, follow"')
    expect(output).toContain('404.html: must not contain a canonical link')
    expect(output).toContain('404.html: must not contain hreflang alternate links')
    expect(output).toContain('sitemap.xml: must not include the 404 page')
  })

  test('fails when sitemap count or locations do not match indexable canonicals', () => {
    const sitemapPath = path.join(fixture.dir, 'sitemap.xml')
    const sitemap = readFile(sitemapPath).replace(
      `  <url><loc>${BASE_URL}/tentang/</loc></url>\n`,
      ''
    )
    writeFile(sitemapPath, sitemap)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('sitemap.xml: location count (2) must equal indexable page count (3)')
    expect(output).toContain(`sitemap.xml: missing indexable canonical "${BASE_URL}/tentang/"`)
  })

  test('fails on non-trailing-slash internal links and retired redirect targets', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    let home = readFile(homePath)
    home = home.replace('href="/tentang/"', 'href="/tentang"')
    home = home.replace(
      '<a href="/assets/app.js">JS</a>',
      '<a href="/assets/app.js">JS</a> <a href="/old">Lama</a> <a href="/blog/suku-bunga-5.75">Rate</a>'
    )
    writeFile(homePath, home)

    const result = runAudit(fixture.dir)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('internal link "/tentang" must end with a trailing slash')
    expect(output).toContain('internal link "/blog/suku-bunga-5.75" must end with a trailing slash')
    expect(output).toContain('points to retired redirect target "/old"')
  })

  test('ignores external, mailto, tel, and hash links', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    let home = readFile(homePath)
    home = home.replace(
      '</body>',
      '  <a href="https://example.com/no-slash">External</a> <a href="mailto:a@b.com">Email</a> <a href="#section">Section</a> <a href="tel:+62812">Phone</a>\n  </body>'
    )
    writeFile(homePath, home)

    const result = runAudit(fixture.dir, fixture.budgetsPath, fixture.bankDataPath)

    expect(result.status).toBe(0)
  })

  test('fails when a homepage FAQ answer is missing from the raw HTML body', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    const home = readFile(homePath).replace(
      `<p>${SAMPLE_FAQS[1].answer}</p>`,
      ''
    )
    writeFile(homePath, home)

    const result = runAudit(fixture.dir, undefined, fixture.bankDataPath)

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('FAQ #2 answer is missing from raw HTML body')
  })

  test('fails when an audited rate table row is missing from the raw homepage HTML', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    const home = readFile(homePath).replace(
      /<tr data-audited-tier-row="true" data-bank-name="Deposito BCA by Bank BCA"[\s\S]*?<\/tr>/,
      ''
    )
    writeFile(homePath, home)

    const result = runAudit(fixture.dir, undefined, fixture.bankDataPath)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('audited rate table row count (1) must equal dataset tier count (2)')
    expect(output).toContain('missing audited rate table row for "Deposito BCA by Bank BCA"')
  })

  test('fails when explicit asset budgets are exceeded', () => {
    const budgetsPath = path.join(fixture.dir, 'audit-budgets.json')
    writeFile(
      budgetsPath,
      JSON.stringify({
        maxTotalJsBytes: 1024,
        maxFileBytes: { 'assets/hero.webp': 1000, 'assets/missing.webp': 100 }
      })
    )

    const result = runAudit(fixture.dir, budgetsPath, fixture.bankDataPath)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('Asset budget maxTotalJsBytes exceeded')
    expect(output).toContain('Asset budget maxFileBytes["assets/hero.webp"] exceeded')
    expect(output).toContain('Asset budget maxFileBytes["assets/missing.webp"] references a missing asset')
  })

  test('fails when hero image lacks explicit dimensions or LCP fetchpriority', () => {
    const homePath = path.join(fixture.dir, 'index.html')
    const home = readFile(homePath)
      .replace('width="576" height="576" loading="eager"', 'loading="lazy"')
      .replace('fetchpriority="high"', '')
    writeFile(homePath, home)

    const result = runAudit(fixture.dir, fixture.budgetsPath, fixture.bankDataPath)

    expect(result.status).toBe(1)
    const output = combinedOutput(result)
    expect(output).toContain('must declare positive width and height attributes')
    expect(output).toContain('must set loading="eager"')
    expect(output).toContain('must set fetchpriority="high"')
  })

  test('fails cleanly when the dist directory does not exist', () => {
    const result = runAudit(path.join(fixture.dir, 'does-not-exist'))

    expect(result.status).toBe(1)
    expect(combinedOutput(result)).toContain('SEO audit failed: dist directory not found')
  })
})
