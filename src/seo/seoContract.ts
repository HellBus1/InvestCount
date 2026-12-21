import { homeFAQs } from '@/data/faqs'
import {
  BANK_CALCULATOR_PAGES,
  BankCalculatorPageConfig,
  getBankCalculatorPage,
  getTiersForBankPage
} from '@/data/bankCalculatorPages'
import { blogPosts, getBlogPost, BlogPostMeta } from '@/data/blogPosts'
import { RouteName } from '@/constants/RouteName'

export const BASE_URL = 'https://investtcount.mattrmost.com'
export const DEFAULT_OG_IMAGE = '/og/og-image.jpg'
export const DEFAULT_ROBOTS_CONTENT = 'index, follow, max-image-preview:large, max-snippet:-1'

export type SeoOgType = 'website' | 'article'
export type SitemapChangefreq =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never'
export type SeoSchemaNode = Record<string, unknown>

export interface SeoSitemapMetadata {
  priority: string
  changefreq: SitemapChangefreq
  lastmod: string
}

export interface SeoHeadInput {
  title: string
  description: string
  canonicalUrl?: string
  ogImage?: string
  ogType?: SeoOgType
  keywords?: string[]
  publishedDate?: string
  author?: string
  exactTitle?: boolean
  noIndex?: boolean
  schema?: Record<string, unknown> | SeoSchemaNode[]
}

export interface SeoContract extends SeoHeadInput {
  path: string
  ogImage: string
  ogType: SeoOgType
  keywords: string[]
  exactTitle: boolean
  noIndex: boolean
  schema?: SeoSchemaNode[]
  sitemap?: SeoSitemapMetadata
}

export interface ResolvedSeoHead {
  title: string
  description: string
  canonicalUrl: string
  ogImage: string
  ogType: SeoOgType
  keywords: string
  robots: string
  schemaPayload: Record<string, unknown> | null
}

export interface ResolveSeoHeadOptions {
  fallbackCanonicalPath?: string
  forceNoIndex?: boolean
}

export const normalizeCanonicalUrl = (rawPathOrUrl: string): string => {
  if (rawPathOrUrl.startsWith('http')) {
    const parsed = new URL(rawPathOrUrl)
    if (parsed.pathname !== '/' && !parsed.pathname.endsWith('/')) {
      parsed.pathname = `${parsed.pathname}/`
    }
    return parsed.toString()
  }

  const cleanPath = rawPathOrUrl.startsWith('/') ? rawPathOrUrl : `/${rawPathOrUrl}`
  if (cleanPath === '/') return `${BASE_URL}/`
  return `${BASE_URL}${cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`}`
}

export const resolveSeoHead = (
  seo: SeoHeadInput,
  options: ResolveSeoHeadOptions = {}
): ResolvedSeoHead => {
  const title =
    seo.exactTitle || seo.title.includes('InvestCount') || seo.title.length > 46
      ? seo.title
      : `${seo.title} | InvestCount`
  const rawOgImage = seo.ogImage || DEFAULT_OG_IMAGE
  const ogImage = rawOgImage.startsWith('http') ? rawOgImage : `${BASE_URL}${rawOgImage}`
  const canonicalUrl = normalizeCanonicalUrl(
    seo.canonicalUrl || options.fallbackCanonicalPath || '/'
  )
  const keywords = (seo.keywords || []).join(', ')
  const shouldNoIndex = Boolean(seo.noIndex || options.forceNoIndex)

  let schemaPayload: Record<string, unknown> | null = null
  if (seo.schema) {
    if (Array.isArray(seo.schema)) {
      schemaPayload = {
        '@context': 'https://schema.org',
        '@graph': seo.schema.map((item) => {
          const copy = { ...item }
          delete copy['@context']
          return copy
        })
      }
    } else {
      schemaPayload = seo.schema
    }
  }

  return {
    title,
    description: seo.description,
    canonicalUrl,
    ogImage,
    ogType: seo.ogType || 'website',
    keywords,
    robots: shouldNoIndex ? 'noindex, follow' : DEFAULT_ROBOTS_CONTENT,
    schemaPayload
  }
}

const buildFaqQuestions = (faqs: Array<{ question: string; answer: string }>): SeoSchemaNode[] =>
  faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer
    }
  }))

const buildHomeSchema = (): SeoSchemaNode[] => [
  {
    '@type': 'WebSite',
    '@id': `${BASE_URL}/#website`,
    name: 'InvestCount',
    url: `${BASE_URL}/`,
    inLanguage: 'id-ID',
    description:
      'Kalkulator deposito independen untuk menghitung bunga bersih setelah pajak 20% dan membandingkan 35 produk bank serta BPR di Indonesia.'
  },
  {
    '@type': 'Organization',
    '@id': `${BASE_URL}/#organization`,
    name: 'InvestCount',
    url: `${BASE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/assets/web_icon.svg`
    },
    founder: {
      '@type': 'Person',
      name: 'Syubban Fakhriya',
      url: 'https://www.linkedin.com/in/syubban-fakhriya/'
    },
    sameAs: ['https://github.com/HellBus1', 'https://www.linkedin.com/in/syubban-fakhriya/']
  },
  {
    '@type': 'SoftwareApplication',
    name: 'Kalkulator Deposito InvestCount',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    inLanguage: 'id-ID',
    url: `${BASE_URL}/`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IDR'
    },
    featureList: [
      'Hitung bunga deposito bersih setelah PPh Final 20%',
      'Perbandingan suku bunga 35 produk bank digital, konvensional, dan BPR',
      'Indikator otomatis Tingkat Bunga Penjaminan (TBP) LPS 2026',
      'Simulasi deposito Non-ARO, ARO, dan ARO+ (compounding)',
      'Perencana anggaran bulanan berbasis bunga deposito'
    ]
  },
  {
    '@type': 'HowTo',
    name: 'Cara Menghitung Bunga Deposito Setelah Pajak 20%',
    description:
      'Langkah praktis menghitung bunga bersih deposito berjangka di Indonesia menggunakan kalkulator deposito InvestCount.',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Pilih tipe perpanjangan deposito',
        text: 'Pilih Non-ARO (cair langsung), ARO (perpanjang pokok), atau ARO+ (bunga berbunga majemuk).'
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Masukkan nominal pokok, suku bunga, dan tenor',
        text: 'Isi jumlah simpanan (minimal Rp1 juta), suku bunga tahunan (% p.a.), dan tenor bulan (1, 3, 6, atau 12 bulan).'
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Lihat hasil bunga bersih setelah pajak & cek status LPS',
        text: 'Sistem otomatis menghitung potongan PPh Final 20% untuk saldo di atas Rp7,5 juta (0% untuk saldo s.d. Rp7,5 juta) dan membandingkannya dengan batas TBP LPS.'
      }
    ]
  },
  {
    '@type': 'FAQPage',
    mainEntity: buildFaqQuestions(homeFAQs)
  }
]

const buildAboutSchema = (): SeoSchemaNode[] => [
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Tentang Kami', item: `${BASE_URL}/tentang/` }
    ]
  },
  {
    '@type': 'AboutPage',
    name: 'Tentang InvestCount',
    url: `${BASE_URL}/tentang/`,
    inLanguage: 'id-ID'
  }
]

const buildTransparencySchema = (): SeoSchemaNode[] => [
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Sumber Data', item: `${BASE_URL}/sumber-data/` }
    ]
  },
  {
    '@type': 'WebPage',
    name: 'Sumber Data & Metodologi Perhitungan Bunga Deposito',
    url: `${BASE_URL}/sumber-data/`,
    inLanguage: 'id-ID'
  }
]

const buildBlogIndexSchema = (): SeoSchemaNode[] => [
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog & Panduan', item: `${BASE_URL}/blog/` }
    ]
  },
  {
    '@type': 'CollectionPage',
    name: 'Blog Edukasi & Panduan Deposito InvestCount',
    url: `${BASE_URL}/blog/`,
    inLanguage: 'id-ID',
    description: 'Kumpulan artikel edukatif seputar deposito dan keuangan perbankan di Indonesia.'
  }
]

const buildBankSchema = (pageConfig: BankCalculatorPageConfig): SeoSchemaNode[] => {
  const canonical = `${BASE_URL}/kalkulator-deposito/${pageConfig.slug}/`
  return [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Kalkulator Deposito',
          item: `${BASE_URL}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: `Kalkulator Deposito ${pageConfig.shortName}`,
          item: canonical
        }
      ]
    },
    {
      '@type': 'SoftwareApplication',
      name: pageConfig.title,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      inLanguage: 'id-ID',
      url: canonical,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'IDR'
      }
    },
    {
      '@type': 'FAQPage',
      mainEntity: buildFaqQuestions(pageConfig.faqs)
    }
  ]
}

const buildBlogPostSchema = (post: BlogPostMeta, canonical: string): SeoSchemaNode[] => [
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog/` },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical }
    ]
  },
  {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: post.image ? `${BASE_URL}${post.image}` : undefined,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: 'id-ID',
    author: {
      '@type': 'Person',
      name: 'Syubban Fakhriya',
      url: 'https://www.linkedin.com/in/syubban-fakhriya/'
    },
    publisher: {
      '@type': 'Organization',
      name: 'InvestCount',
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/assets/web_icon.svg`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical
    }
  }
]

export const getHomeSeo = (): SeoContract => ({
  path: RouteName.HOME,
  title: 'Kalkulator Deposito 2026: Hitung Bunga Bersih & 35 Bank',
  description:
    'Hitung bunga deposito bersih setelah PPh 20% dan cek status LPS dari 35 bank & BPR (BCA, Mandiri, SeaBank, Krom). Gratis tanpa iklan — coba sekarang.',
  canonicalUrl: `${BASE_URL}${RouteName.HOME}`,
  ogImage: DEFAULT_OG_IMAGE,
  ogType: 'website',
  keywords: [
    'kalkulator deposito',
    'simulasi deposito',
    'hitung bunga deposito',
    'kalkulator bunga deposito',
    'bunga deposito 2026',
    'pajak deposito 20%',
    'kalkulator deposito bpr',
    'deposito bank digital',
    'ARO deposito'
  ],
  exactTitle: true,
  noIndex: false,
  schema: buildHomeSchema(),
  sitemap: { priority: '1.0', changefreq: 'weekly', lastmod: '2026-11-25' }
})

export const getAboutSeo = (): SeoContract => ({
  path: RouteName.ABOUT,
  title: 'Tentang InvestCount – Kalkulator Deposito Independen Indonesia',
  description:
    'Mengenal prinsip dan pembuat InvestCount. Alat gratis tanpa iklan untuk menghitung bunga deposito bersih setelah pajak 20% dan membandingkan rate bank serta BPR.',
  canonicalUrl: `${BASE_URL}${RouteName.ABOUT}`,
  ogImage: DEFAULT_OG_IMAGE,
  ogType: 'website',
  keywords: [
    'tentang investcount',
    'kalkulator deposito indonesia',
    'syubban fakhriya',
    'literasi keuangan'
  ],
  exactTitle: false,
  noIndex: false,
  schema: buildAboutSchema(),
  sitemap: { priority: '0.6', changefreq: 'monthly', lastmod: '2026-11-23' }
})

export const getTransparencySeo = (): SeoContract => ({
  path: RouteName.TRANSPARENCY,
  title: 'Sumber Data & Formula Perhitungan Bunga Deposito | InvestCount',
  description:
    'Penjelasan formula perhitungan bunga deposito 30/365, rujukan RIPLAY resmi 35 bank & BPR, aturan PPh Final 20%, dan batas TBP LPS terbaru.',
  canonicalUrl: `${BASE_URL}${RouteName.TRANSPARENCY}`,
  ogImage: DEFAULT_OG_IMAGE,
  ogType: 'website',
  keywords: [
    'sumber data deposito',
    'metodologi investcount',
    'regulasi lps',
    'pajak deposito ojk'
  ],
  exactTitle: false,
  noIndex: false,
  schema: buildTransparencySchema(),
  sitemap: { priority: '0.7', changefreq: 'monthly', lastmod: '2026-11-23' }
})

export const getBlogIndexSeo = (): SeoContract => ({
  path: RouteName.BLOG,
  title: 'Blog & Panduan Deposito Bank Indonesia 2026 | InvestCount',
  description:
    'Kumpulan panduan praktis menghitung bunga deposito bank, perbandingan suku bunga 2026, regulasi pajak PPh 20%, ARO vs Non-ARO, dan batas penjaminan LPS.',
  canonicalUrl: `${BASE_URL}${RouteName.BLOG}`,
  ogImage: DEFAULT_OG_IMAGE,
  ogType: 'website',
  keywords: [
    'blog deposito',
    'panduan deposito',
    'edukasi perbankan',
    'simulasi deposito',
    'bunga deposito 2026'
  ],
  exactTitle: false,
  noIndex: false,
  schema: buildBlogIndexSchema(),
  sitemap: { priority: '0.8', changefreq: 'weekly', lastmod: '2026-11-25' }
})

export const getBankCalculatorSeo = (slug: string | undefined): SeoContract => {
  const pageConfig = slug ? getBankCalculatorPage(slug) : undefined
  const hasTiers = Boolean(pageConfig && getTiersForBankPage(pageConfig).length > 0)
  const canonicalPath = pageConfig ? `/kalkulator-deposito/${pageConfig.slug}/` : undefined

  return {
    path: canonicalPath || RouteName.HOME,
    title: pageConfig?.title || 'Halaman Bank Tidak Ditemukan | InvestCount',
    description:
      pageConfig?.metaDescription ||
      'Simulasi bunga deposito bersih setelah pajak 20% dan cek status penjaminan LPS terbaru.',
    canonicalUrl: canonicalPath ? `${BASE_URL}${canonicalPath}` : undefined,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    keywords: pageConfig?.keywords || ['kalkulator deposito'],
    exactTitle: true,
    noIndex: !hasTiers,
    schema: hasTiers && pageConfig ? buildBankSchema(pageConfig) : undefined,
    sitemap:
      hasTiers && pageConfig
        ? { priority: '0.85', changefreq: 'weekly', lastmod: '2026-11-25' }
        : undefined
  }
}

export const getBlogPostSeo = (
  slug: string | undefined,
  options: { hasContent?: boolean } = {}
): SeoContract => {
  const post = slug ? getBlogPost(slug) : undefined
  const isFound = Boolean(post && options.hasContent !== false)
  const canonicalPath = slug ? `/blog/${slug}/` : RouteName.BLOG

  if (!post || !isFound) {
    return {
      path: canonicalPath,
      title: 'Artikel Tidak Ditemukan | InvestCount',
      description: 'Panduan edukasi seputar simpanan deposito dan perbankan di Indonesia.',
      canonicalUrl: `${BASE_URL}${canonicalPath}`,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'website',
      keywords: ['kalkulator deposito', 'bunga deposito'],
      exactTitle: false,
      noIndex: true,
      schema: undefined,
      sitemap: undefined
    }
  }

  const canonicalUrl = `${BASE_URL}${canonicalPath}`
  return {
    path: canonicalPath,
    title: post.title,
    description: post.description,
    canonicalUrl,
    ogImage: post.image || DEFAULT_OG_IMAGE,
    ogType: 'article',
    keywords: post.keywords || [],
    exactTitle: false,
    noIndex: false,
    publishedDate: post.date,
    schema: buildBlogPostSchema(post, canonicalUrl),
    sitemap: {
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: post.date || new Date().toISOString().split('T')[0]
    }
  }
}

export const getNotFoundSeo = (): SeoContract => ({
  path: '/404/',
  title: 'Halaman Tidak Ditemukan (404) | InvestCount',
  description:
    'Halaman yang Anda cari tidak tersedia di InvestCount. Gunakan kalkulator deposito atau baca panduan finansial terbaru.',
  ogImage: DEFAULT_OG_IMAGE,
  ogType: 'website',
  keywords: [],
  exactTitle: true,
  noIndex: true,
  schema: undefined
})

export const getAllSeoRoutes = (): SeoContract[] => [
  getHomeSeo(),
  getAboutSeo(),
  getTransparencySeo(),
  getBlogIndexSeo(),
  ...BANK_CALCULATOR_PAGES.map((page) => getBankCalculatorSeo(page.slug)).filter(
    (route) => !route.noIndex
  ),
  ...blogPosts.map((post) => getBlogPostSeo(post.slug)).filter((route) => !route.noIndex)
]
