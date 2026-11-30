import type { MetadataRoute } from 'next'
import { SITE_PUBLIC_ORIGIN } from '@/lib/site-brand'

const PRIVATE_PATHS = [
  '/admin',
  '/api/',
  '/checkout',
  '/carrito',
  '/cart',
  '/mi-cuenta',
  '/pedido',
  '/wishlist',
  '/*?*',
]

const AGGRESSIVE_BOTS = [
  'Bytespider',
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Amazonbot',
  'SemrushBot',
  'AhrefsBot',
  'DotBot',
  'PetalBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_PATHS,
      },
      ...AGGRESSIVE_BOTS.map((userAgent) => ({
        userAgent,
        disallow: '/',
      })),
    ],
    sitemap: `${SITE_PUBLIC_ORIGIN}/sitemap.xml`,
    host: SITE_PUBLIC_ORIGIN,
  }
}
