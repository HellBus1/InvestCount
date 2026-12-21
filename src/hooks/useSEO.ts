import { useEffect } from 'react'
import { DEFAULT_ROBOTS_CONTENT, normalizeCanonicalUrl, resolveSeoHead } from '@/seo/seoContract'
import type { SeoHeadInput } from '@/seo/seoContract'

export { DEFAULT_ROBOTS_CONTENT, normalizeCanonicalUrl }

export type SEOProps = SeoHeadInput

export const useSEO = ({
  title,
  description,
  canonicalUrl,
  ogImage,
  ogType,
  keywords,
  author = 'Syubban Fakhriya',
  exactTitle = false,
  noIndex = false,
  schema
}: SEOProps) => {
  useEffect(() => {
    if (typeof document === 'undefined') return

    const setMetaTag = (
      selector: string,
      attr: 'name' | 'property',
      name: string,
      content: string
    ) => {
      let element = document.querySelector(selector) as HTMLMetaElement | null
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attr, name)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
      return element
    }

    const setLinkTag = (selector: string, attrs: Record<string, string>) => {
      let element = document.querySelector(selector) as HTMLLinkElement | null
      if (!element) {
        element = document.createElement('link')
        document.head.appendChild(element)
      }
      Object.entries(attrs).forEach(([k, v]) => element!.setAttribute(k, v))
    }

    const hasRefParam = new URLSearchParams(window.location.search).has('ref')
    const resolved = resolveSeoHead(
      {
        title,
        description,
        canonicalUrl,
        ogImage,
        ogType,
        keywords,
        exactTitle,
        noIndex,
        schema
      },
      {
        fallbackCanonicalPath: window.location.pathname,
        forceNoIndex: hasRefParam
      }
    )

    document.title = resolved.title

    setMetaTag("meta[name='description']", 'name', 'description', resolved.description)
    if (resolved.keywords) {
      setMetaTag("meta[name='keywords']", 'name', 'keywords', resolved.keywords)
    }
    setMetaTag("meta[name='author']", 'name', 'author', author)

    const robotsEl = setMetaTag("meta[name='robots']", 'name', 'robots', resolved.robots)
    if (noIndex) {
      robotsEl.setAttribute('data-route-noindex', 'true')
    } else {
      robotsEl.removeAttribute('data-route-noindex')
    }

    if (noIndex) {
      document.querySelector("link[rel='canonical']")?.remove()
      document.querySelector("link[rel='alternate'][hreflang='id-ID']")?.remove()
      document.querySelector("link[rel='alternate'][hreflang='x-default']")?.remove()
    } else {
      setLinkTag("link[rel='canonical']", { rel: 'canonical', href: resolved.canonicalUrl })
      setLinkTag("link[rel='alternate'][hreflang='id-ID']", {
        rel: 'alternate',
        hreflang: 'id-ID',
        href: resolved.canonicalUrl
      })
      setLinkTag("link[rel='alternate'][hreflang='x-default']", {
        rel: 'alternate',
        hreflang: 'x-default',
        href: resolved.canonicalUrl
      })
    }

    setMetaTag("meta[property='og:title']", 'property', 'og:title', resolved.title)
    setMetaTag(
      "meta[property='og:description']",
      'property',
      'og:description',
      resolved.description
    )
    setMetaTag("meta[property='og:url']", 'property', 'og:url', resolved.canonicalUrl)
    setMetaTag("meta[property='og:image']", 'property', 'og:image', resolved.ogImage)
    setMetaTag("meta[property='og:type']", 'property', 'og:type', resolved.ogType)
    setMetaTag("meta[property='og:site_name']", 'property', 'og:site_name', 'InvestCount')
    setMetaTag("meta[property='og:locale']", 'property', 'og:locale', 'id_ID')

    setMetaTag("meta[name='twitter:card']", 'name', 'twitter:card', 'summary_large_image')
    setMetaTag("meta[name='twitter:title']", 'name', 'twitter:title', resolved.title)
    setMetaTag(
      "meta[name='twitter:description']",
      'name',
      'twitter:description',
      resolved.description
    )
    setMetaTag("meta[name='twitter:image']", 'name', 'twitter:image', resolved.ogImage)

    const existingSchemaScript = document.getElementById('dynamic-seo-schema')
    if (existingSchemaScript) {
      existingSchemaScript.remove()
    }

    if (resolved.schemaPayload) {
      const script = document.createElement('script')
      script.id = 'dynamic-seo-schema'
      script.type = 'application/ld+json'
      script.text = JSON.stringify(resolved.schemaPayload)
      document.head.appendChild(script)
    }
  }, [
    title,
    description,
    canonicalUrl,
    ogImage,
    ogType,
    keywords,
    author,
    exactTitle,
    noIndex,
    schema
  ])
}
