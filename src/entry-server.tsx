import React from 'react'
import ReactDOMServer from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ssrRoutes } from './routes.ssr'
import { blogPosts, getAllBlogPosts } from './data/blogPosts'
import { homeFAQs } from './data/faqs'
import { BANK_CALCULATOR_PAGES } from './data/bankCalculatorPages'
import {
  DEFAULT_ROBOTS_CONTENT,
  getAllSeoRoutes,
  getAboutSeo,
  getBankCalculatorSeo,
  getBlogIndexSeo,
  getBlogPostSeo,
  getHomeSeo,
  getNotFoundSeo,
  getTransparencySeo,
  normalizeCanonicalUrl,
  resolveSeoHead
} from './seo/seoContract'

export function render(url: string) {
  const router = createMemoryRouter(ssrRoutes, {
    initialEntries: [url]
  })

  const html = ReactDOMServer.renderToString(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>
  )

  return { html }
}

export {
  blogPosts,
  getAllBlogPosts,
  homeFAQs,
  BANK_CALCULATOR_PAGES,
  DEFAULT_ROBOTS_CONTENT,
  getAllSeoRoutes,
  getAboutSeo,
  getBankCalculatorSeo,
  getBlogIndexSeo,
  getBlogPostSeo,
  getHomeSeo,
  getNotFoundSeo,
  getTransparencySeo,
  normalizeCanonicalUrl,
  resolveSeoHead
}
