import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const BASE_URL = 'https://investtcount.mattrmost.com'
const BASE_ORIGIN = new URL(BASE_URL).origin
const DEFAULT_BUDGETS_PATH = path.join(rootDir, 'scripts/seo-audit-budgets.json')
const DEFAULT_BANK_DATA_PATH = path.join(rootDir, 'src/data/bankDepositos.json')

const JS_EXTENSIONS = new Set(['.js', '.mjs'])
const CSS_EXTENSIONS = new Set(['.css'])
const IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.svg',
  '.avif',
  '.ico'
])
const ASSET_EXTENSIONS = new Set([
  ...JS_EXTENSIONS,
  ...CSS_EXTENSIONS,
  ...IMAGE_EXTENSIONS,
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.json',
  '.xml',
  '.txt',
  '.pdf',
  '.mp4',
  '.webm'
])

const parseArgs = (argv) => {
  let distDir = 'dist'
  let budgetsPath = null
  let bankDataPath = null
  let showHelp = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dist') {
      distDir = argv[i + 1] || distDir
      i += 1
    } else if (arg === '--budgets') {
      budgetsPath = argv[i + 1] || null
      i += 1
    } else if (arg === '--bank-data') {
      bankDataPath = argv[i + 1] || null
      i += 1
    } else if (arg === '--help' || arg === '-h') {
      showHelp = true
    } else if (!arg.startsWith('--')) {
      distDir = arg
    }
  }

  return {
    distDir: path.resolve(process.cwd(), distDir),
    budgetsPath: budgetsPath ? path.resolve(process.cwd(), budgetsPath) : null,
    bankDataPath: bankDataPath ? path.resolve(process.cwd(), bankDataPath) : DEFAULT_BANK_DATA_PATH,
    showHelp
  }
}

const decodeHtmlEntities = (value) =>
  String(value)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))

const normalizeText = (value) =>
  decodeHtmlEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const extractVisibleBodyHtml = (html) => {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
  const rawBody = bodyMatch ? bodyMatch[1] : html
  return rawBody
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
}

const stripHtmlTags = (html) =>
  normalizeText(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' '))

const formatPercentId = (value) =>
  value.toLocaleString('id-ID', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })

const formatRupiahId = (amount) =>
  normalizeText(
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  )

const getProductName = (bankNameAndProduct) => {
  const parts = bankNameAndProduct.split('by')
  const bank = parts[0].trim()
  const productName = parts[parts.length - 1].trim()
  return { bank, productName }
}

const findFaqSchemaEntities = (scripts) => {
  const entities = []
  for (const content of scripts) {
    try {
      const parsed = JSON.parse(content)
      const nodes = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.['@graph'])
          ? parsed['@graph']
          : [parsed]
      for (const node of nodes) {
        if (node && node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
          entities.push(...node.mainEntity)
        }
      }
    } catch {
      // JSON-LD syntax errors are already reported by validateJsonLd
    }
  }
  return entities
}

const checkHomepageHeroMedia = ({ distDir, fail }) => {
  const homeFile = path.join(distDir, 'index.html')
  if (!fs.existsSync(homeFile)) return

  const html = fs.readFileSync(homeFile, 'utf-8')
  const bodyHtml = extractVisibleBodyHtml(html)
  const heroMediaMatch = bodyHtml.match(
    /<div\b[^>]*data-hero-media=["']true["'][^>]*>([\s\S]*?)<\/div>/i
  )
  if (!heroMediaMatch) {
    fail('index.html: missing hero media container (<div data-hero-media="true">).')
    return
  }

  const heroImages = extractTags(heroMediaMatch[1], 'img')
  if (heroImages.length === 0) {
    fail('index.html: hero media container has no <img> elements.')
    return
  }

  let lcpImage = null
  for (const img of heroImages) {
    const src = (img.src || '').trim()
    const width = Number(img.width)
    const height = Number(img.height)
    if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
      fail(`index.html: hero image "${src}" must declare positive width and height attributes.`)
    }
    if (img['data-hero-lcp'] === 'true') {
      lcpImage = img
    }
  }

  if (!lcpImage) {
    fail('index.html: missing primary LCP hero image (<img data-hero-lcp="true">).')
    return
  }

  const lcpSrc = (lcpImage.src || '').trim().toLowerCase()
  if (!lcpSrc.endsWith('.webp') && !lcpSrc.endsWith('.avif')) {
    fail(`index.html: primary LCP hero image "${lcpImage.src}" must use WebP or AVIF format.`)
  }
  if ((lcpImage.loading || '').toLowerCase() !== 'eager') {
    fail(`index.html: primary LCP hero image "${lcpImage.src}" must set loading="eager".`)
  }
  if ((lcpImage.fetchpriority || '').toLowerCase() !== 'high') {
    fail(`index.html: primary LCP hero image "${lcpImage.src}" must set fetchpriority="high".`)
  }
}

const checkHomepageCrawlableContent = ({ distDir, bankDataPath, fail }) => {
  const homeFile = path.join(distDir, 'index.html')
  if (!fs.existsSync(homeFile)) return

  const html = fs.readFileSync(homeFile, 'utf-8')
  const bodyHtml = extractVisibleBodyHtml(html)
  const bodyText = stripHtmlTags(bodyHtml)

  // 1. Verify every FAQ question & answer from FAQPage JSON-LD is present in raw HTML body
  const faqEntities = findFaqSchemaEntities(extractJsonLdScripts(html))
  if (faqEntities.length === 0) {
    fail('index.html: missing FAQPage JSON-LD mainEntity entries.')
  } else {
    faqEntities.forEach((entry, index) => {
      const question = normalizeText(entry?.name || '')
      const answer = normalizeText(entry?.acceptedAnswer?.text || '')
      if (!question || !bodyText.includes(question)) {
        fail(`index.html: FAQ #${index + 1} question is missing from raw HTML body.`)
      }
      if (!answer || !bodyText.includes(answer)) {
        fail(`index.html: FAQ #${index + 1} answer is missing from raw HTML body.`)
      }
    })
  }

  // 2. Verify semantic audited rate table contains every tier from bankDepositos.json
  if (!bankDataPath || !fs.existsSync(bankDataPath)) {
    fail(`Bank dataset not found for homepage rate audit: ${bankDataPath}`)
    return
  }

  let auditedTiers
  try {
    auditedTiers = JSON.parse(fs.readFileSync(bankDataPath, 'utf-8'))
  } catch (error) {
    fail(
      `Invalid bank dataset JSON (${bankDataPath}): ${error instanceof Error ? error.message : String(error)}`
    )
    return
  }

  if (!Array.isArray(auditedTiers) || auditedTiers.length === 0) {
    fail(`Bank dataset must be a non-empty array: ${bankDataPath}`)
    return
  }

  const tableMatch = bodyHtml.match(
    /<table\b[^>]*data-audited-rate-table=["']true["'][^>]*>([\s\S]*?)<\/table>/i
  )
  if (!tableMatch) {
    fail('index.html: missing semantic audited rate table (<table data-audited-rate-table="true">).')
    return
  }

  const tableHtml = tableMatch[1]
  const rowMap = new Map()
  const rowRegex = /<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi
  let rowMatch = rowRegex.exec(tableHtml)
  while (rowMatch) {
    const attrs = parseAttributes(`<tr ${rowMatch[1]}>`)
    if (attrs['data-audited-tier-row'] === 'true') {
      const key = `${attrs['data-bank-name'] || ''}::${attrs['data-min-balance'] || ''}`
      rowMap.set(key, stripHtmlTags(rowMatch[2]))
    }
    rowMatch = rowRegex.exec(tableHtml)
  }

  if (rowMap.size !== auditedTiers.length) {
    fail(
      `index.html: audited rate table row count (${rowMap.size}) must equal dataset tier count (${auditedTiers.length}).`
    )
  }

  for (const tier of auditedTiers) {
    const key = `${tier.bankName}::${tier.minBalance}`
    const rowText = rowMap.get(key)
    if (!rowText) {
      fail(
        `index.html: missing audited rate table row for "${tier.bankName}" (minBalance: ${tier.minBalance}).`
      )
      continue
    }

    const { bank, productName } = getProductName(tier.bankName)
    const expectedName = bank === productName ? bank : `${bank} (${productName})`
    if (!rowText.includes(normalizeText(expectedName))) {
      fail(`index.html: rate row for "${tier.bankName}" is missing product identity "${expectedName}".`)
    }

    const expectedMin = formatRupiahId(tier.minBalance)
    if (!rowText.includes(expectedMin)) {
      fail(`index.html: rate row for "${tier.bankName}" is missing minimum placement "${expectedMin}".`)
    }

    for (const tenor of ['1', '3', '6', '12']) {
      const rateStr = `${formatPercentId(tier.rates[tenor])}%`
      if (!rowText.includes(rateStr)) {
        fail(
          `index.html: rate row for "${tier.bankName}" (minBalance: ${tier.minBalance}) is missing ${tenor}-month rate "${rateStr}".`
        )
      }
    }

    if (
      !rowText.includes('Dijamin LPS') &&
      !rowText.includes('Sebagian Tenor LPS') &&
      !rowText.includes('Tidak Dijamin LPS')
    ) {
      fail(`index.html: rate row for "${tier.bankName}" is missing LPS status.`)
    }
  }
}

const parseAttributes = (tag) => {
  const attrs = {}
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
  let match = attrRegex.exec(tag)
  while (match) {
    const name = match[1].toLowerCase()
    const value = match[2] !== undefined ? match[2] : match[3]
    attrs[name] = decodeHtmlEntities(value)
    match = attrRegex.exec(tag)
  }
  return attrs
}

const extractTags = (html, tagName) => {
  const tags = []
  const regex = new RegExp(`<${tagName}\\b[^>]*>`, 'gi')
  let match = regex.exec(html)
  while (match) {
    tags.push(parseAttributes(match[0]))
    match = regex.exec(html)
  }
  return tags
}

const extractJsonLdScripts = (html) => {
  const scripts = []
  const regex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let match = regex.exec(html)
  while (match) {
    const attrs = parseAttributes(`<script ${match[1]}>`)
    if ((attrs.type || '').toLowerCase() === 'application/ld+json') {
      scripts.push(match[2].trim())
    }
    match = regex.exec(html)
  }
  return scripts
}

const findLinksByRel = (linkTags, rel) =>
  linkTags.filter((attrs) => (attrs.rel || '').toLowerCase().split(/\s+/).includes(rel))

const extractRobots = (html) => {
  const metaTags = extractTags(html, 'meta')
  const robotsTag = metaTags.find((attrs) => (attrs.name || '').toLowerCase() === 'robots')
  const content = robotsTag?.content || ''
  return {
    content,
    tokens: content
      .toLowerCase()
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean)
  }
}

const walkFiles = (dir) => {
  const files = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath))
    } else if (entry.isFile()) {
      files.push(fullPath)
    }
  }
  return files
}

const toPosixRelative = (fromDir, filePath) =>
  path.relative(fromDir, filePath).split(path.sep).join('/')

const routeCanonicalForFile = (distDir, filePath) => {
  const rel = toPosixRelative(distDir, filePath)
  if (rel === 'index.html') return `${BASE_URL}/`
  if (rel.endsWith('/index.html')) {
    return `${BASE_URL}/${rel.slice(0, -'index.html'.length)}`
  }
  return `${BASE_URL}/${rel}`
}

const readRetiredPaths = (distDir) => {
  const distRedirects = path.join(distDir, '_redirects')
  const sourceRedirects = path.join(rootDir, 'public/_redirects')
  const filePath = fs.existsSync(distRedirects)
    ? distRedirects
    : fs.existsSync(sourceRedirects)
      ? sourceRedirects
      : null
  if (!filePath) return []

  const paths = []
  for (const line of fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const [from] = trimmed.split(/\s+/)
    if (from && from.startsWith('/')) {
      paths.push(from)
    }
  }
  return paths
}

const matchesRetiredPath = (pathname, retiredPaths) =>
  retiredPaths.some((pattern) => {
    if (pattern.endsWith('*')) {
      return pathname.startsWith(pattern.slice(0, -1))
    }
    return pathname === pattern
  })

const readSitemapLocations = (distDir) => {
  const sitemapPath = path.join(distDir, 'sitemap.xml')
  if (!fs.existsSync(sitemapPath)) {
    return { error: 'Missing sitemap.xml in dist output.', locations: [] }
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8')
  const locations = []
  const regex = /<loc>\s*([^<]+?)\s*<\/loc>/gi
  let match = regex.exec(xml)
  while (match) {
    locations.push(decodeHtmlEntities(match[1]).trim())
    match = regex.exec(xml)
  }
  return { error: null, locations }
}

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const isAssetPath = (pathname) =>
  ASSET_EXTENSIONS.has(path.posix.extname(pathname).toLowerCase())

const normalizeInternalHref = (href, pageUrl) => {
  const trimmed = href.trim()
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:')
  ) {
    return null
  }

  if (trimmed.startsWith('//')) return null

  let url
  try {
    url = new URL(trimmed, pageUrl || `${BASE_URL}/`)
  } catch {
    return null
  }

  if (url.origin !== BASE_ORIGIN) return null
  if (url.pathname.startsWith('/cdn-cgi/')) return null
  return url.pathname
}

const loadBudgets = (budgetsPath) => {
  const effectivePath =
    budgetsPath || (fs.existsSync(DEFAULT_BUDGETS_PATH) ? DEFAULT_BUDGETS_PATH : null)
  if (!effectivePath) return { budgets: {}, error: null }
  if (!fs.existsSync(effectivePath)) {
    return { budgets: {}, error: `Budget file not found: ${effectivePath}` }
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(effectivePath, 'utf-8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { budgets: {}, error: `Budget file must be a JSON object: ${effectivePath}` }
    }
    return { budgets: parsed, error: null }
  } catch (error) {
    return {
      budgets: {},
      error: `Invalid budget JSON (${effectivePath}): ${error instanceof Error ? error.message : String(error)}`
    }
  }
}

const validateJsonLd = (rel, scripts, fail) => {
  if (scripts.length === 0) {
    fail(`${rel}: missing JSON-LD script.`)
    return
  }

  scripts.forEach((content, index) => {
    if (!content) {
      fail(`${rel}: JSON-LD script #${index + 1} is empty.`)
      return
    }
    try {
      const parsed = JSON.parse(content)
      if (!parsed || typeof parsed !== 'object') {
        fail(`${rel}: JSON-LD script #${index + 1} must be an object or array.`)
        return
      }
      if (Array.isArray(parsed)) {
        const validItems = parsed.filter((item) => item && typeof item === 'object')
        if (validItems.length === 0 || validItems.length !== parsed.length) {
          fail(`${rel}: JSON-LD script #${index + 1} must contain schema objects.`)
          return
        }
        if (!validItems.some((item) => item['@context'] || item['@graph'])) {
          fail(`${rel}: JSON-LD script #${index + 1} must include @context or @graph.`)
        }
      } else if (!parsed['@context'] && !parsed['@graph']) {
        fail(`${rel}: JSON-LD script #${index + 1} must include @context or @graph.`)
      }
    } catch (error) {
      fail(
        `${rel}: invalid JSON-LD script #${index + 1} (${error instanceof Error ? error.message : String(error)}).`
      )
    }
  })
}

const checkIndexablePage = ({ distDir, file, titleMap, descriptionMap, canonicalMap, indexableCanonicals, fail }) => {
  const rel = toPosixRelative(distDir, file)
  const html = fs.readFileSync(file, 'utf-8')
  const expectedCanonical = routeCanonicalForFile(distDir, file)
  const metaTags = extractTags(html, 'meta')
  const linkTags = extractTags(html, 'link')

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : ''
  if (!title) {
    fail(`${rel}: missing or empty <title>.`)
  } else if (titleMap.has(title)) {
    fail(`${rel}: duplicate title "${title}" also used by ${titleMap.get(title)}.`)
  } else {
    titleMap.set(title, rel)
  }

  const descriptionTag = metaTags.find(
    (attrs) => (attrs.name || '').toLowerCase() === 'description'
  )
  const description = (descriptionTag?.content || '').trim()
  if (!description) {
    fail(`${rel}: missing or empty meta description.`)
  } else if (descriptionMap.has(description)) {
    fail(
      `${rel}: duplicate meta description "${description}" also used by ${descriptionMap.get(description)}.`
    )
  } else {
    descriptionMap.set(description, rel)
  }

  const robots = extractRobots(html)
  if (!robots.tokens.includes('index') || !robots.tokens.includes('follow')) {
    fail(`${rel}: robots meta must include index and follow (found "${robots.content}").`)
  }
  if (robots.tokens.includes('noindex')) {
    fail(`${rel}: robots meta must not contain noindex.`)
  }

  const canonicalTags = findLinksByRel(linkTags, 'canonical')
  let canonical = ''
  if (canonicalTags.length !== 1) {
    fail(`${rel}: expected exactly one canonical link, found ${canonicalTags.length}.`)
  } else {
    canonical = (canonicalTags[0].href || '').trim()
    if (!canonical) {
      fail(`${rel}: canonical link is missing href.`)
    } else {
      if (!canonical.endsWith('/')) {
        fail(`${rel}: canonical URL must end with a trailing slash (found "${canonical}").`)
      }
      if (canonical !== expectedCanonical) {
        fail(
          `${rel}: canonical must be self-referencing "${expectedCanonical}" (found "${canonical}").`
        )
      }
      if (canonicalMap.has(canonical)) {
        fail(`${rel}: duplicate canonical URL "${canonical}" also used by ${canonicalMap.get(canonical)}.`)
      } else {
        canonicalMap.set(canonical, rel)
      }
      indexableCanonicals.add(canonical)
    }
  }

  const hreflangLinks = findLinksByRel(linkTags, 'alternate').filter((attrs) => attrs.hreflang)
  for (const hreflang of ['id-ID', 'x-default']) {
    const matches = hreflangLinks.filter(
      (attrs) => (attrs.hreflang || '').toLowerCase() === hreflang.toLowerCase()
    )
    if (matches.length !== 1) {
      fail(`${rel}: expected exactly one alternate hreflang="${hreflang}" link, found ${matches.length}.`)
    }
  }
  for (const attrs of hreflangLinks) {
    if (canonical && (attrs.href || '').trim() !== canonical) {
      fail(
        `${rel}: hreflang="${attrs.hreflang}" href must match canonical "${canonical}" (found "${attrs.href || ''}").`
      )
    }
  }

  const ogUrlTag = metaTags.find((attrs) => (attrs.property || '').toLowerCase() === 'og:url')
  if (!ogUrlTag || !(ogUrlTag.content || '').trim()) {
    fail(`${rel}: missing og:url meta tag.`)
  } else if (canonical && ogUrlTag.content.trim() !== canonical) {
    fail(`${rel}: og:url must match canonical "${canonical}" (found "${ogUrlTag.content}").`)
  }

  validateJsonLd(rel, extractJsonLdScripts(html), fail)
}

const checkNotFoundPage = (file, fail) => {
  const rel = '404.html'
  const html = fs.readFileSync(file, 'utf-8')
  const linkTags = extractTags(html, 'link')
  const robots = extractRobots(html)

  if (
    !robots.tokens.includes('noindex') ||
    !robots.tokens.includes('follow') ||
    robots.tokens.includes('index')
  ) {
    fail(`${rel}: robots meta must be "noindex, follow" (found "${robots.content}").`)
  }

  if (findLinksByRel(linkTags, 'canonical').length > 0) {
    fail(`${rel}: must not contain a canonical link.`)
  }
  const hreflangTags = findLinksByRel(linkTags, 'alternate').filter((attrs) => attrs.hreflang)
  if (hreflangTags.length > 0) {
    fail(`${rel}: must not contain hreflang alternate links.`)
  }
}

const checkSitemap = ({ distDir, indexableFiles, indexableCanonicals, fail }) => {
  const { error, locations } = readSitemapLocations(distDir)
  if (error) {
    fail(error)
    return
  }

  const sitemapSet = new Set()
  for (const loc of locations) {
    if (sitemapSet.has(loc)) {
      fail(`sitemap.xml: duplicate location "${loc}".`)
    }
    sitemapSet.add(loc)
  }
  if (locations.length !== indexableFiles.length) {
    fail(
      `sitemap.xml: location count (${locations.length}) must equal indexable page count (${indexableFiles.length}).`
    )
  }
  for (const canonical of indexableCanonicals) {
    if (!sitemapSet.has(canonical)) {
      fail(`sitemap.xml: missing indexable canonical "${canonical}".`)
    }
  }
  for (const loc of sitemapSet) {
    if (!indexableCanonicals.has(loc)) {
      fail(`sitemap.xml: location "${loc}" does not match an indexable page canonical.`)
    }
  }
  if (sitemapSet.has(`${BASE_URL}/404.html`) || locations.some((loc) => loc.endsWith('/404/'))) {
    fail('sitemap.xml: must not include the 404 page.')
  }
}

const checkInternalLinks = ({ distDir, htmlFiles, retiredPaths, fail }) => {
  for (const file of htmlFiles) {
    const rel = toPosixRelative(distDir, file)
    const html = fs.readFileSync(file, 'utf-8')
    const tagRegex = /<[a-zA-Z][^>]*>/g
    const pageCanonical = routeCanonicalForFile(distDir, file)
    let tagMatch = tagRegex.exec(html)
    while (tagMatch) {
      const attrs = parseAttributes(tagMatch[0])
      if (attrs.href) {
        const pathname = normalizeInternalHref(attrs.href, pageCanonical)
        if (pathname) {
          if (pathname !== '/' && !pathname.endsWith('/') && !isAssetPath(pathname)) {
            fail(`${rel}: internal link "${attrs.href}" must end with a trailing slash.`)
          }
          if (matchesRetiredPath(pathname, retiredPaths)) {
            fail(`${rel}: internal link "${attrs.href}" points to retired redirect target "${pathname}".`)
          }
        }
      }
      tagMatch = tagRegex.exec(html)
    }
  }
}

const collectAssets = (distDir, allFiles) =>
  allFiles
    .filter((file) => !file.endsWith('.html'))
    .map((file) => {
      const ext = path.extname(file).toLowerCase()
      const stats = fs.statSync(file)
      let category = null
      if (JS_EXTENSIONS.has(ext)) category = 'js'
      else if (CSS_EXTENSIONS.has(ext)) category = 'css'
      else if (IMAGE_EXTENSIONS.has(ext)) category = 'image'
      return {
        relPath: toPosixRelative(distDir, file),
        bytes: stats.size,
        category
      }
    })

const checkBudgets = ({ budgets, assetFiles, totals, fail }) => {
  if (!budgets || Object.keys(budgets).length === 0) return

  const totalBudgets = [
    ['maxTotalJsBytes', totals.js],
    ['maxTotalCssBytes', totals.css],
    ['maxTotalImageBytes', totals.image],
    ['maxLargestJsBytes', totals.largestJs]
  ]
  for (const [name, actual] of totalBudgets) {
    const max = budgets[name]
    if (typeof max === 'number' && Number.isFinite(max) && actual > max) {
      fail(`Asset budget ${name} exceeded: ${formatBytes(actual)} > ${formatBytes(max)}.`)
    }
  }

  if (budgets.maxFileBytes && typeof budgets.maxFileBytes === 'object') {
    for (const [rawPath, max] of Object.entries(budgets.maxFileBytes)) {
      if (typeof max !== 'number' || !Number.isFinite(max)) continue
      const normalized = rawPath.replace(/^\/+/, '')
      const asset = assetFiles.find((item) => item.relPath === normalized)
      if (!asset) {
        fail(`Asset budget maxFileBytes["${rawPath}"] references a missing asset.`)
        continue
      }
      if (asset.bytes > max) {
        fail(
          `Asset budget maxFileBytes["${rawPath}"] exceeded: ${formatBytes(asset.bytes)} > ${formatBytes(max)}.`
        )
      }
    }
  }
}

const reportAssetBaseline = ({ jsAssets, cssAssets, imageAssets, totals }) => {
  console.log('Asset baseline:')
  console.log(`  JS: ${formatBytes(totals.js)} (${jsAssets.length} file${jsAssets.length === 1 ? '' : 's'})`)
  console.log(`  CSS: ${formatBytes(totals.css)} (${cssAssets.length} file${cssAssets.length === 1 ? '' : 's'})`)
  console.log(`  Images: ${formatBytes(totals.image)} (${imageAssets.length} file${imageAssets.length === 1 ? '' : 's'})`)
}

const audit = () => {
  const { distDir, budgetsPath, bankDataPath, showHelp } = parseArgs(process.argv.slice(2))
  if (showHelp) {
    console.log(
      'Usage: node scripts/audit-dist.js [--dist <dir>] [--budgets <json-file>] [--bank-data <json-file>]\n' +
        'Audits generated static HTML, sitemap, internal links, homepage crawlable data, and asset sizes.'
    )
    return 0
  }

  const errors = []
  const fail = (message) => errors.push(message)

  if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
    console.error(`SEO audit failed: dist directory not found: ${distDir}`)
    return 1
  }

  const allFiles = walkFiles(distDir)
  const htmlFiles = allFiles.filter((file) => file.endsWith('.html'))
  const notFoundFile = htmlFiles.find((file) => toPosixRelative(distDir, file) === '404.html')
  const indexableFiles = htmlFiles.filter((file) => file !== notFoundFile)

  if (indexableFiles.length === 0) {
    fail('No indexable HTML pages found in dist output.')
  }

  const titleMap = new Map()
  const descriptionMap = new Map()
  const canonicalMap = new Map()
  const indexableCanonicals = new Set()
  const retiredPaths = readRetiredPaths(distDir)

  for (const file of indexableFiles) {
    checkIndexablePage({
      distDir,
      file,
      titleMap,
      descriptionMap,
      canonicalMap,
      indexableCanonicals,
      fail
    })
  }

  if (notFoundFile) {
    checkNotFoundPage(notFoundFile, fail)
  } else {
    fail('Missing 404.html in dist output.')
  }

  checkSitemap({ distDir, indexableFiles, indexableCanonicals, fail })
  checkInternalLinks({ distDir, htmlFiles, retiredPaths, fail })
  checkHomepageCrawlableContent({ distDir, bankDataPath, fail })
  checkHomepageHeroMedia({ distDir, fail })

  const assetFiles = collectAssets(distDir, allFiles)
  const jsAssets = assetFiles.filter((asset) => asset.category === 'js')
  const cssAssets = assetFiles.filter((asset) => asset.category === 'css')
  const imageAssets = assetFiles.filter((asset) => asset.category === 'image')
  const sumBytes = (assets) => assets.reduce((total, asset) => total + asset.bytes, 0)
  const totals = {
    js: sumBytes(jsAssets),
    css: sumBytes(cssAssets),
    image: sumBytes(imageAssets),
    largestJs: jsAssets.reduce((max, asset) => Math.max(max, asset.bytes), 0)
  }

  const { budgets, error: budgetError } = loadBudgets(budgetsPath)
  if (budgetError) {
    fail(budgetError)
  } else {
    checkBudgets({ budgets, assetFiles, totals, fail })
  }

  reportAssetBaseline({ jsAssets, cssAssets, imageAssets, totals })

  if (errors.length > 0) {
    console.error(`SEO audit failed with ${errors.length} error(s):`)
    for (const error of errors) {
      console.error(`- ${error}`)
    }
    return 1
  }

  console.log(
    `SEO audit passed: ${indexableFiles.length} indexable page${indexableFiles.length === 1 ? '' : 's'}, ${notFoundFile ? 1 : 0} 404 page.`
  )
  return 0
}

process.exit(audit())
