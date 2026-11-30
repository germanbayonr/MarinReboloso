export const revalidate = 3600
export const dynamicParams = true

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProductCatalogClient from '@/components/ProductCatalogClient'
import { fetchActiveProducts } from '@/lib/products-data-source'
import { filterProductsByCollectionVisibility } from '@/lib/product-collection-visibility'
import { gridImageFieldForProduct } from '@/lib/product-display-images'

function toNumber(value: unknown) {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : 0
}

function titleize(slug: string) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export async function generateStaticParams() {
  try {
    const { products, fromFallback } = await fetchActiveProducts()
    if (fromFallback) return []
    const slugs = new Set<string>()
    for (const product of products) {
      const slug = String(product.category ?? '').trim().toLowerCase()
      if (slug) slugs.add(slug)
    }
    return Array.from(slugs).map((slug) => ({ slug }))
  } catch {
    return []
  }
}

export default async function CategoriaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const normalized = String(slug ?? '').trim().toLowerCase()
  const { products, error } = await fetchActiveProducts()

  const matched = error
    ? []
    : products
        .filter((product) => String(product.category ?? '').trim().toLowerCase() === normalized)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: toNumber(product.price),
          image_url: gridImageFieldForProduct(product),
          category: product.category,
          collection: product.collection,
          is_new_arrival: Boolean(product.is_new_arrival),
          in_stock: product.in_stock,
        }))

  const visibleProducts = await filterProductsByCollectionVisibility(matched)
  const title = titleize(normalized)

  if (visibleProducts.length === 0) {
    return (
      <main className="min-h-screen bg-background flex flex-col" suppressHydrationWarning>
        <Navbar />
        <div className="flex-grow flex items-center justify-center px-6 py-32">
          <div className="max-w-2xl text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="space-y-4">
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight text-foreground/90 leading-tight">
                {title}
              </h1>
              <div className="h-px w-24 bg-foreground/20 mx-auto" />
            </div>
            <p className="font-sans text-lg md:text-xl text-muted-foreground leading-relaxed tracking-wide font-light italic px-4">
              "Nuestras piezas de {title} están siendo seleccionadas con mimo. Estarán disponibles para ti muy pronto."
            </p>
            <div className="pt-6">
              <a
                href="/catalogo"
                className="inline-block border border-foreground/30 px-12 py-4 text-[10px] tracking-[0.4em] uppercase hover:bg-foreground hover:text-background hover:border-foreground transition-all duration-500 ease-out"
              >
                Explorar el catálogo
              </a>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background" suppressHydrationWarning>
      <Navbar />

      <ProductCatalogClient title={title} products={visibleProducts} />

      <Footer />
    </main>
  )
}
