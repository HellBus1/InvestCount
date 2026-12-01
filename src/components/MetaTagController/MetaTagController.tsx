import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { DEFAULT_ROBOTS_CONTENT } from '@/hooks/useSEO'

const MetaTagController = () => {
  const location = useLocation()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const hasRef = params.has('ref')

    const existingMeta = document.querySelector("meta[name='robots']")

    if (hasRef) {
      if (existingMeta) {
        existingMeta.setAttribute('content', 'noindex, follow')
      } else {
        const meta = document.createElement('meta')
        meta.name = 'robots'
        meta.content = 'noindex, follow'
        document.head.appendChild(meta)
      }
    } else if (existingMeta && existingMeta.getAttribute('data-route-noindex') !== 'true') {
      existingMeta.setAttribute('content', DEFAULT_ROBOTS_CONTENT)
    }
  }, [location])

  return null
}

export default MetaTagController
