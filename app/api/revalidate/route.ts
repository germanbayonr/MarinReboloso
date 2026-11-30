import { NextResponse } from 'next/server'
import { revalidatePublicCatalog } from '@/lib/revalidate-catalog'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const secret = url.searchParams.get('secret') || req.headers.get('x-revalidate-secret') || ''
  const expected = process.env.REVALIDATION_SECRET?.trim()
  if (!expected) {
    return NextResponse.json({ revalidated: false, error: 'Falta REVALIDATION_SECRET en el servidor.' }, { status: 503 })
  }
  if (secret !== expected) {
    return NextResponse.json({ revalidated: false, error: 'Unauthorized' }, { status: 401 })
  }

  const paths = [
    '/',
    '/catalogo',
    '/carrito',
    '/cart',
    '/wishlist',
    '/categoria/pendientes',
    '/categoria/collares',
    '/categoria/mantones',
    '/categoria/peinecillos',
    '/categoria/bolsos',
  ] as const

  revalidatePublicCatalog()

  return NextResponse.json({ revalidated: true, now: Date.now(), paths })
}
