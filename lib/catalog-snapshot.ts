import { unstable_cache } from 'next/cache'
import type { AdminProduct } from '@/lib/admin/types'
import { HOME_PAGE_STATIC_IMAGE_URLS } from '@/lib/home-page-images'
import { collectUniqueImageUrls, productImageUrl } from '@/lib/image-delivery'
import { allDisplayImagesForProduct } from '@/lib/product-display-images'
import { fetchCollectionsVisibleOnSite, getHiddenCollectionSlugs } from '@/lib/collections'
import { fetchActiveProducts } from '@/lib/products-data-source'

export interface SiteCatalogSnapshot {
  version: 1
  fetchedAt: string
  fromFallback: boolean
  hiddenCollectionSlugs: string[]
  products: AdminProduct[]
  imageUrls: string[]
}

function imageUrlsFromCollections(
  rows: Array<{ hero_image_left?: string | null; hero_image_right?: string | null }>,
): string[] {
  const urls: string[] = []
  for (const row of rows) {
    if (row.hero_image_left) urls.push(productImageUrl(String(row.hero_image_left)))
    if (row.hero_image_right) urls.push(productImageUrl(String(row.hero_image_right)))
  }
  return urls
}

/** Una sola lectura cacheada de catálogo + imágenes para toda la web. */
export async function buildSiteCatalogSnapshot(): Promise<SiteCatalogSnapshot> {
  const hiddenCollectionSlugs = Array.from(await getHiddenCollectionSlugs())
  const loaded = await fetchActiveProducts()
  if (loaded.error && !loaded.fromFallback && loaded.products.length === 0) {
    throw new Error(loaded.error)
  }
  const products: AdminProduct[] = loaded.products.filter((product) => product.is_active !== false)
  const fromFallback = loaded.fromFallback
  const collections = fromFallback ? [] : await fetchCollectionsVisibleOnSite()
  const collectionHeroUrls = imageUrlsFromCollections(collections)

  const productImageUrls = products.flatMap((p) =>
    allDisplayImagesForProduct(p).map((u) => productImageUrl(String(u))),
  )

  const imageUrls = collectUniqueImageUrls([
    ...HOME_PAGE_STATIC_IMAGE_URLS,
    ...collectionHeroUrls,
    ...productImageUrls,
  ])

  return {
    version: 1,
    fetchedAt: new Date().toISOString(),
    fromFallback,
    hiddenCollectionSlugs,
    products,
    imageUrls,
  }
}

export const getCachedSiteCatalogSnapshot = unstable_cache(
  async () => {
    const snapshot = await buildSiteCatalogSnapshot()
    if (snapshot.fromFallback) throw new Error('catalog fallback')
    return snapshot
  },
  ['site-catalog-snapshot'],
  { tags: ['catalog'], revalidate: 3600 },
)
