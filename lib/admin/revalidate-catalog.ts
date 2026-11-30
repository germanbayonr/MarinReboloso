import { revalidatePublicCatalog } from '@/lib/revalidate-catalog'

/**
 * Revalida solo páginas públicas del catálogo.
 * NUNCA uses `revalidatePath('/')` sin `'page'`: invalida todo el árbol (incl. /admin) y rompe toggles en producción.
 */
export function revalidateStorefrontCatalogPaths(collectionSlug?: string | null, productId?: string | null) {
  revalidatePublicCatalog({ collectionSlug, productId })
}

/**
 * @deprecated El panel admin actualiza estado en el cliente; no revalidar rutas /admin tras mutaciones.
 * Usa `revalidateStorefrontCatalogPaths` desde API routes o tras cambios que afecten solo la tienda.
 */
export function revalidateCatalogPaths(collectionSlug?: string | null, productId?: string | null) {
  revalidateStorefrontCatalogPaths(collectionSlug, productId)
}
