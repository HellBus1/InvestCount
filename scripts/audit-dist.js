import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const BASE_URL = 'https://investtcount.mattrmost.com'
const BASE_ORIGIN = new URL(BASE_URL).origin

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

const parseArgs = (argv) => {
  let distDir = 'dist'
  let budgetsPath = null
  let showHelp = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dist') {
      distDir = argv[i + 1] || distDir
      i += 1
    } else if (arg === '--budgets') {
      budgetsPath = argv[i + 1] || null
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
    showHelp
  }
}

const decodeHtmlEntities = (value) =>
  String(value)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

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
      scripts.push({ attrs, content: match[2].trim() })
    }
    match = regex.exec(html)
  }
  return scripts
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

const readRedirectTargets = (distDir) => {
  const distRedirects = path.join(distDir, '_redirects')
  const sourceRedirects = path.join(rootDir, 'public/_redirects')
  const filePath = fs.existsSync(distRedirects)
    ? distRedirects
    : fs.existsSync(sourceRedirects)
      ? sourceRedirects
      : null
  if (!filePath) return new Set()

  const targets = new Set()
  for (const line of fs.readFileSync(filePath, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const [from] = trimmed.split(/\s+/)
    if (from && from.startsWith('/')) {
      targets.add(from)
    }
  }
  return targets
}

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

const isAssetPath = (pathname) => {
  const ext = path.posix.extname(pathname)
  return Boolean(ext)
}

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
  if (!budgetsPath) return { budgets: {}, error: null }
  if (!fs.existsSync(budgetsPath)) {
    return { budgets: {}, error: `Budget file not found: ${budgetsPath}` }
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(budgetsPath, 'utf-8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { budgets: {}, error: `Budget file must be a JSON object: ${budgetsPath}` }
    }
    return { budgets: parsed, error: null }
  } catch (error) {
    return {
      budgets: {},
      error: `Invalid budget JSON (${budgetsPath}): ${error instanceof Error ? error.message : String(error)}`
    }
  }
}

const audit = () => {
  const { distDir, budgetsPath, showHelp } = parseArgs(process.argv.slice(2))
  if (showHelp) {
    console.log(
      'Usage: node scripts/audit-dist.js [--dist <dir>] [--budgets <json-file>]\n' +
        'Audits generated static HTML, sitemap, internal links, and asset sizes.'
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
  const retiredTargets = readRedirectTargets(distDir)

  for (const file of indexableFiles) {
    const rel = toPosixRelative(distDir, file)
    const html = fs.readFileSync(file, 'utf-8')
    const expectedCanonical = routeCanonicalForFile(distDir, file)

    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : ''
    if (!title) {
      fail(`${rel}: missing or empty <title>.`)
    } else if (titleMap.has(title)) {
      fail(`${rel}: duplicate title "${title}" also used by ${titleMap.get(title)}.`)
    } else {
      titleMap.set(title, rel)
    }

    const metaTags = extractTags(html, 'meta')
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

    const robotsTag = metaTags.find((attrs) => (attrs.name || '').toLowerCase() === 'robots')
    const robots = (robotsTag?.content || '').toLowerCase()
    const robotTokens = robots.split(',').map((token) => token.trim())
    if (!robotTokens.includes('index') || !robotTokens.includes('follow')) {
      fail(`${rel}: robots meta must include index and follow (found "${robotsTag?.content || ''}").`)
    }
    if (robots.includes('noindex')) {
      fail(`${rel}: robots meta must not contain noindex.`)
    }

    const linkTags = extractTags(html, 'link')
    const canonicalTags = linkTags.filter(
      (attrs) => (attrs.rel || '').toLowerCase().split(/\s+/).includes('canonical')
    )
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

    for (const hreflang of ['id-ID', 'x-default']) {
      const matches = linkTags.filter(
        (attrs) =>
          (attrs.rel || '').toLowerCase().split(/\s+/).includes('alternate') &&
          (attrs.hreflang || '').toLowerCase() === hreflang.toLowerCase()
      )
      if (matches.length !== 1) {
        fail(`${rel}: expected exactly one alternate hreflang="${hreflang}" link, found ${matches.length}.`)
      } else if (canonical && (matches[0].href || '').trim() !== canonical) {
        fail(
          `${rel}: hreflang="${hreflang}" href must match canonical "${canonical}" (found "${matches[0].href || ''}").`
        )
      }
    }

    const ogUrlTag = metaTags.find((attrs) => (attrs.property || '').toLowerCase() === 'og:url')
    if (!ogUrlTag || !(ogUrlTag.content || '').trim()) {
      fail(`${rel}: missing og:url meta tag.`)
    } else if (canonical && ogUrlTag.content.trim() !== canonical) {
      fail(`${rel}: og:url must match canonical "${canonical}" (found "${ogUrlTag.content}").`)
    }

    const jsonLdScripts = extractJsonLdScripts(html)
    if (jsonLdScripts.length === 0) {
      fail(`${rel}: missing JSON-LD script.`)
    }
    jsonLdScripts.forEach((script, index) => {
      if (!script.content) {
        fail(`${rel}: JSON-LD script #${index + 1} is empty.`)
        return
      }
      try {
        const parsed = JSON.parse(script.content)
        if (!parsed || typeof parsed !== 'object') {
          fail(`${rel}: JSON-LD script #${index + 1} must be an object or array.`)
          return
        }
        if (Array.isArray(parsed)) {
          if (parsed.length === 0 || parsed.some((item) => !item || typeof item !== 'object')) {
            fail(`${rel}: JSON-LD script #${index + 1} must contain schema objects.`)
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

  if (notFoundFile) {
    const rel = '404.html'
    const html = fs.readFileSync(notFoundFile, 'utf-8')
    const metaTags = extractTags(html, 'meta')
    const robotsTag = metaTags.find((attrs) => (attrs.name || '').toLowerCase() === 'robots')
    const robots = (robotsTag?.content || '').toLowerCase()
    const robotTokens = robots.split(',').map((token) => token.trim())
    if (!robotTokens.includes('noindex') || !robotTokens.includes('follow')) {
      fail(`${rel}: robots meta must be "noindex, follow" (found "${robotsTag?.content || ''}").`)
    }

    const linkTags = extractTags(html, 'link')
    const canonicalTags = linkTags.filter(
      (attrs) => (attrs.rel || '').toLowerCase().split(/\s+/).includes('canonical')
    )
    if (canonicalTags.length > 0) {
      fail(`${rel}: must not contain a canonical link.`)
    }
    const hreflangTags = linkTags.filter(
      (attrs) => (attrs.rel || '').toLowerCase().split(/\s+/).includes('alternate') && attrs.hreflang
    )
    if (hreflangTags.length > 0) {
      fail(`${rel}: must not contain hreflang alternate links.`)
    }
  } else {
    fail('Missing 404.html in dist output.')
  }

  const { error: sitemapError, locations: sitemapLocations } = readSitemapLocations(distDir)
  if (sitemapError) {
    fail(sitemapError)
  } else {
    const sitemapSet = new Set()
    for (const loc of sitemapLocations) {
      if (sitemapSet.has(loc)) {
        fail(`sitemap.xml: duplicate location "${loc}".`)
      }
      sitemapSet.add(loc)
    }
    if (sitemapLocations.length !== indexableFiles.length) {
      fail(
        `sitemap.xml: location count (${sitemapLocations.length}) must equal indexable page count (${indexableFiles.length}).`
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
    if (sitemapSet.has(`${BASE_URL}/404.html`) || sitemapLocations.some((loc) => loc.endsWith('/404/'))) {
      fail('sitemap.xml: must not include the 404 page.')
    }
  }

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
          if (retiredTargets.has(pathname)) {
            fail(`${rel}: internal link "${attrs.href}" points to retired redirect target "${pathname}".`)
          }
        }
      }
      tagMatch = tagRegex.exec(html)
    }
  }

  const assetFiles = allFiles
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

  const jsAssets = assetFiles.filter((asset) => asset.category === 'js')
  const cssAssets = assetFiles.filter((asset) => asset.category === 'css')
  const imageAssets = assetFiles.filter((asset) => asset.category === 'image')
  const sumBytes = (assets) => assets.reduce((total, asset) => total + asset.bytes, 0)
  const totalJsBytes = sumBytes(jsAssets)
  const totalCssBytes = sumBytes(cssAssets)
  const totalImageBytes = sumBytes(imageAssets)
  const largestJsBytes = jsAssets.reduce((max, asset) => Math.max(max, asset.bytes), 0)

  const { budgets, error: budgetError } = loadBudgets(budgetsPath)
  if (budgetError) {
    fail(budgetError)
  } else if (budgets && Object.keys(budgets).length > 0) {
    const checkBudget = (name, actual) => {
      const max = budgets[name]
      if (typeof max === 'number' && Number.isFinite(max) && actual > max) {
        fail(`Asset budget ${name} exceeded: ${formatBytes(actual)} > ${formatBytes(max)}.`)
      }
    }
    checkBudget('maxTotalJsBytes', totalJsBytes)
    checkBudget('maxTotalCssBytes', totalCssBytes)
    checkBudget('maxTotalImageBytes', totalImageBytes)
    checkBudget('maxLargestJsBytes', largestJsBytes)
    if (budgets.maxFileBytes && typeof budgets.maxFileBytes === 'object') {
      for (const [rawPath, max] of Object.entries(budgets.maxFileBytes)) {
        if (typeof max !== 'number' || !Number.isFinite(max)) continue
        const normalized = rawPath.replace(/^\/+/, '')
        const asset = assetFiles.find((item) => item.relPath === normalized)
        if (asset && asset.bytes > max) {
          fail(
            `Asset budget maxFileBytes["${rawPath}"] exceeded: ${formatBytes(asset.bytes)} > ${formatBytes(max)}.`
          )
        }
      }
    }
  }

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
  console.log('Asset baseline:')
  console.log(`  JS: ${formatBytes(totalJsBytes)} (${jsAssets.length} file${jsAssets.length === 1 ? '' : 's'})`)
  console.log(`  CSS: ${formatBytes(totalCssBytes)} (${cssAssets.length} file${cssAssets.length === 1 ? '' : 's'})`)
  console.log(`  Images: ${formatBytes(totalImageBytes)} (${imageAssets.length} file${imageAssets.length === 1 ? '' : 's'})`)
  return 0
}

process.exit(audit())
