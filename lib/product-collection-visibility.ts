import { getHiddenCollectionSlugs, productCollectionMatchesSlug } from '@/lib/collections'

export interface ProductWithCollection {
  collection?: string | null
}

export async function getHiddenCollectionSlugSet(): Promise<Set<string>> {
  return getHiddenCollectionSlugs()
}

export function clearHiddenCollectionSlugCache() {
  return undefined
}

export async function isProductInHiddenCollection(product: ProductWithCollection): Promise<boolean> {
  const hidden = await getHiddenCollectionSlugSet()
  const slug = (product.collection ?? '').trim().toLowerCase()
  if (!slug) return false
  for (const hiddenSlug of hidden) {
    if (productCollectionMatchesSlug(slug, hiddenSlug)) return true
  }
  return false
}

export async function filterProductsByCollectionVisibility<T extends ProductWithCollection>(
  products: T[],
): Promise<T[]> {
  const hidden = await getHiddenCollectionSlugSet()
  if (hidden.size === 0) return products
  return products.filter((p) => {
    const slug = (p.collection ?? '').trim().toLowerCase()
    if (!slug) return true
    for (const hiddenSlug of hidden) {
      if (productCollectionMatchesSlug(slug, hiddenSlug)) return false
    }
    return true
  })
}
