import { revalidatePath, revalidateTag } from 'next/cache'

interface RevalidateCatalogInput {
  productId?: string | null
  collectionSlug?: string | null
  categorySlug?: string | null
}

/**
 * Invalida el catálogo público cacheado (tag `catalog` + páginas ISR).
 * No toca `/admin`: revalidar el layout del panel rompe los toggles en producción.
 * Next.js 16.1.6 exige el segundo argumento de `revalidateTag`.
 */
export function revalidatePublicCatalog(input: RevalidateCatalogInput = {}) {
  revalidateTag('catalog', { expire: 0 })
  revalidatePath('/', 'page')
  revalidatePath('/catalogo', 'page')
  revalidatePath('/api/catalog/snapshot')
  revalidatePath('/coleccion/[slug]', 'page')
  revalidatePath('/categoria/[slug]', 'page')
  revalidatePath('/producto/[id]', 'page')

  const productId = String(input.productId ?? '').trim()
  if (productId) revalidatePath(`/producto/${productId}`, 'page')

  const collectionSlug = String(input.collectionSlug ?? '').toLowerCase().trim()
  if (collectionSlug) revalidatePath(`/coleccion/${collectionSlug}`, 'page')

  const categorySlug = String(input.categorySlug ?? '').toLowerCase().trim()
  if (categorySlug) revalidatePath(`/categoria/${categorySlug}`, 'page')
}
