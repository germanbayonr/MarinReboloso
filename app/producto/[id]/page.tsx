export const revalidate = 3600
export const dynamicParams = true

import { notFound } from 'next/navigation'
import ProductDetailClient from '@/components/ProductDetailClient'
import { fetchActiveProducts, getStorefrontCatalog } from '@/lib/products-data-source'
import { resolveStorefrontProductById } from '@/lib/product-variants'

export async function generateStaticParams() {
  try {
    const { products, fromFallback } = await fetchActiveProducts()
    if (fromFallback) return []
    return products
      .map((product) => String(product.id ?? '').trim())
      .filter(Boolean)
      .map((id) => ({ id }))
  } catch {
    return []
  }
}

export default async function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const trimmed = String(id ?? '').trim()
  if (!trimmed) notFound()

  const catalog = await getStorefrontCatalog()
  const product = resolveStorefrontProductById(catalog.grouped, trimmed)
  if (!product) notFound()

  return <ProductDetailClient product={product} />
}
