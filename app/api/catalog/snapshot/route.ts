import { NextResponse } from 'next/server'
import { buildSiteCatalogSnapshot, getCachedSiteCatalogSnapshot } from '@/lib/catalog-snapshot'

export const revalidate = 3600

const PUBLIC_CACHE = {
  'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
  'CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
}

const PRIVATE_CACHE = {
  'Cache-Control': 'private, no-store, max-age=0',
}

/** Snapshot único: productos + URLs de imágenes para precarga global. */
export async function GET() {
  try {
    const snapshot = await getCachedSiteCatalogSnapshot()
    return NextResponse.json(snapshot, { headers: PUBLIC_CACHE })
  } catch {
    try {
      const snapshot = await buildSiteCatalogSnapshot()
      return NextResponse.json(snapshot, {
        headers: snapshot.fromFallback ? PRIVATE_CACHE : PUBLIC_CACHE,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar catálogo'
      return NextResponse.json({ error: message }, { status: 500, headers: PRIVATE_CACHE })
    }
  }
}
