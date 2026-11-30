import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['sharp'],
  experimental: {
    serverActions: {
      /** Varias imágenes WebP en FormData (createProductWithImages). */
      bodySizeLimit: '12mb',
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'nwpjxibuaxclzogatfcl.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'marebo.b-cdn.net',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/index', destination: '/', permanent: true },
      { source: '/register', destination: '/registro', permanent: true },
      { source: '/carrito', destination: '/cart', permanent: true },
      { source: '/productos/:categoria', destination: '/categoria/:categoria', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com; frame-src https://js.stripe.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://nwpjxibuaxclzogatfcl.supabase.co https://marebo.b-cdn.net; connect-src 'self' https://nwpjxibuaxclzogatfcl.supabase.co https://api.stripe.com https://*.supabase.co;",
          },
        ],
      },
    ]
  },
}

export default nextConfig
