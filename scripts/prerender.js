import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const TODAY = new Date().toISOString().split('T')[0]

const escapeHtmlAttr = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')

async function prerender() {
  console.log('🚀 Starting InvestCount SSG Prerender...')

  const distPath = path.resolve(rootDir, 'dist')
  const ssrBundlePath = path.resolve(rootDir, 'dist-ssr/entry-server.js')
  const templatePath = path.resolve(distPath, 'index.html')

  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html template not found. Run client build first.')
  }

  if (!fs.existsSync(ssrBundlePath)) {
    throw new Error('dist-ssr/entry-server.js not found. Run SSR build first.')
  }

  const template = fs.readFileSync(templatePath, 'utf-8')
  const { render, getAllSeoRoutes, getNotFoundSeo, resolveSeoHead } = await import(ssrBundlePath)
  const routes = getAllSeoRoutes()

  for (const route of routes) {
    const routePath = route.path
    console.log(`  → Pre-rendering: ${routePath}`)
    const resolved = resolveSeoHead(route)
    const { html } = render(routePath)
    const fullCanonical = resolved.canonicalUrl
    const fullOgImage = resolved.ogImage

    const safeTitle = escapeHtmlAttr(resolved.title)
    const safeDesc = escapeHtmlAttr(resolved.description)
    const safeKeywords = escapeHtmlAttr(resolved.keywords)

    let pageHtml = template
      .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
      .replace(
        /<meta\s+name=["']description["'][\s\S]*?\/>/i,
        `<meta name="description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+name=["']keywords["'][\s\S]*?\/>/i,
        `<meta name="keywords" content="${safeKeywords}" />`
      )
      .replace(
        /<link\s+rel=["']canonical["'][\s\S]*?\/>/i,
        `<link rel="canonical" href="${fullCanonical}" />`
      )
      .replace(
        /<link\s+rel=["']alternate["']\s+hreflang=["']id-ID["'][\s\S]*?\/>/i,
        `<link rel="alternate" hreflang="id-ID" href="${fullCanonical}" />`
      )
      .replace(
        /<link\s+rel=["']alternate["']\s+hreflang=["']x-default["'][\s\S]*?\/>/i,
        `<link rel="alternate" hreflang="x-default" href="${fullCanonical}" />`
      )
      .replace(
        /<meta\s+property=["']og:title["'][\s\S]*?\/>/i,
        `<meta property="og:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+name=["']twitter:title["'][\s\S]*?\/>/i,
        `<meta name="twitter:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+property=["']og:description["'][\s\S]*?\/>/i,
        `<meta property="og:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+name=["']twitter:description["'][\s\S]*?\/>/i,
        `<meta name="twitter:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+property=["']og:url["'][\s\S]*?\/>/i,
        `<meta property="og:url" content="${fullCanonical}" />`
      )
      .replace(
        /<meta\s+property=["']og:image["'][\s\S]*?\/>/i,
        `<meta property="og:image" content="${fullOgImage}" />`
      )
      .replace(
        /<meta\s+name=["']twitter:image["'][\s\S]*?\/>/i,
        `<meta name="twitter:image" content="${fullOgImage}" />`
      )
      .replace(
        /<meta\s+property=["']og:type["'][\s\S]*?\/>/i,
        `<meta property="og:type" content="${resolved.ogType}" />`
      )
      .replace(
        /<meta\s+name=["']robots["'][\s\S]*?\/>/i,
        `<meta name="robots" content="${escapeHtmlAttr(resolved.robots)}" />`
      )

    if (resolved.schemaPayload) {
      const schemaScript = `\n  <script id="dynamic-seo-schema" type="application/ld+json">\n${JSON.stringify(resolved.schemaPayload, null, 2)}\n  </script>`
      pageHtml = pageHtml.replace('</head>', `${schemaScript}\n</head>`)
    }

    if (routePath === '/') {
      fs.writeFileSync(path.resolve(distPath, 'index.html'), pageHtml, 'utf-8')
    } else {
      const targetDir = path.resolve(distPath, routePath.replace(/^\/+|\/+$/g, ''))
      fs.mkdirSync(targetDir, { recursive: true })
      fs.writeFileSync(path.resolve(targetDir, 'index.html'), pageHtml, 'utf-8')
    }
  }

  console.log('  → Pre-rendering: /404.html')
  const { html: notFoundHtml } = render('/404')
  const notFoundSeo = resolveSeoHead(getNotFoundSeo())
  const notFoundTitle = escapeHtmlAttr(notFoundSeo.title)
  const notFoundDesc = escapeHtmlAttr(notFoundSeo.description)
  const notFoundRobots = escapeHtmlAttr(notFoundSeo.robots)
  const notFoundPageHtml = template
    .replace(
      '<div id="root"></div>',
      `<div id="root" data-ssg-not-found="true">${notFoundHtml}</div>`
    )
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${notFoundTitle}</title>`)
    .replace(
      /<meta\s+name=["']description["'][\s\S]*?\/>/i,
      `<meta name="description" content="${notFoundDesc}" />`
    )
    .replace(
      /<meta\s+name=["']robots["'][\s\S]*?\/>/i,
      `<meta name="robots" content="${notFoundRobots}" data-route-noindex="true" />`
    )
    .replace(/\s*<link\s+rel=["']canonical["'][\s\S]*?\/>/i, '')
    .replace(/\s*<link\s+rel=["']alternate["']\s+hreflang=["']id-ID["'][\s\S]*?\/>/i, '')
    .replace(/\s*<link\s+rel=["']alternate["']\s+hreflang=["']x-default["'][\s\S]*?\/>/i, '')
    .replace(
      /<meta\s+property=["']og:title["'][\s\S]*?\/>/i,
      `<meta property="og:title" content="${notFoundTitle}" />`
    )
    .replace(
      /<meta\s+name=["']twitter:title["'][\s\S]*?\/>/i,
      `<meta name="twitter:title" content="${notFoundTitle}" />`
    )
    .replace(
      /<meta\s+property=["']og:description["'][\s\S]*?\/>/i,
      `<meta property="og:description" content="${notFoundDesc}" />`
    )
    .replace(
      /<meta\s+name=["']twitter:description["'][\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${notFoundDesc}" />`
    )
  fs.writeFileSync(path.resolve(distPath, '404.html'), notFoundPageHtml, 'utf-8')

  console.log('📄 Generating sitemap.xml...')
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (item) => `  <url>
    <loc>${item.canonicalUrl}</loc>
    <lastmod>${item.sitemap?.lastmod || TODAY}</lastmod>
    <changefreq>${item.sitemap?.changefreq}</changefreq>
    <priority>${item.sitemap?.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`

  fs.writeFileSync(path.resolve(distPath, 'sitemap.xml'), sitemapXml, 'utf-8')
  fs.writeFileSync(path.resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf-8')

  console.log('🧹 Cleaning up temporary SSR bundle...')
  fs.rmSync(path.resolve(rootDir, 'dist-ssr'), { recursive: true, force: true })

  console.log(
    `✅ Prerender complete! ${routes.length} pages generated into dist/ with full static HTML.`
  )
}

prerender().catch((err) => {
  console.error('❌ Prerender failed:', err)
  process.exit(1)
})
