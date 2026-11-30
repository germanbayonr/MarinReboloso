import { Package, ShoppingCart } from 'lucide-react'
import { AdminRevenueCard, type RevenueOrderPoint } from '@/components/admin/AdminRevenueCard'
import { AdminRecentOrders, type DashboardOrderRow } from '@/components/admin/AdminRecentOrders'
import { ensureAdminOrRedirect, getServiceSupabase } from '@/lib/admin/server'
import { loadAdminOrdersForPanel } from '@/lib/admin/load-admin-orders'
import { loadAdminProductsForPanel } from '@/lib/admin/load-admin-products'
import { allImageUrlsFromDatabase } from '@/lib/admin/product-image-db'
import { AdminProductImage } from '@/components/admin/AdminProductImage'

function ProductThumb({ imageUrl, name }: { imageUrl: string | null | undefined; name: string }) {
  const src = typeof imageUrl === 'string' ? imageUrl.trim() : ''
  if (!src) {
    return <div className="h-10 w-10 flex-shrink-0 bg-neutral-100" aria-hidden />
  }
  return (
    <AdminProductImage
      src={src}
      alt={name}
      width={40}
      height={40}
      className="h-10 w-10 flex-shrink-0 bg-secondary object-cover"
    />
  )
}

function firstItemLabel(items_json: unknown): string {
  if (!items_json || !Array.isArray(items_json) || items_json.length === 0) return ''
  const first = items_json[0]
  if (!first || typeof first !== 'object') return ''
  const o = first as Record<string, unknown>
  const name = o.name ?? o.product_name ?? o.title
  return typeof name === 'string' ? name : ''
}

function shortOrderId(id: string): string {
  return String(id).slice(0, 5).toUpperCase()
}

function formatOrderDate(iso: string | null | undefined): string {
  if (!iso || typeof iso !== 'string') return '—'
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
  } catch {
    return '—'
  }
}

function isInCurrentMonth(iso: string | null | undefined): boolean {
  if (!iso || typeof iso !== 'string') return false
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return false
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminDashboardPage() {
  await ensureAdminOrRedirect()
  const sb = getServiceSupabase()
  const [ordersRaw, productsRaw] = await Promise.all([
    loadAdminOrdersForPanel(sb),
    loadAdminProductsForPanel(sb),
  ])

  const orders: DashboardOrderRow[] = ordersRaw.map((row) => {
    const id = String(row.id ?? '')
    const lineSummary = row.line_summary != null ? String(row.line_summary).trim() : ''
    const fromJson = firstItemLabel(row.items_json)
    const product = lineSummary || fromJson || 'Sin detalle de producto'
    const totalAmt = row.total_amount
    const amountNum = typeof totalAmt === 'number' && Number.isFinite(totalAmt) ? totalAmt : null
    const amountLabel =
      amountNum != null
        ? new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(amountNum)
        : '—'
    const name = row.customer_name != null && String(row.customer_name).trim() ? String(row.customer_name).trim() : null
    const email = row.customer_email != null && String(row.customer_email).trim() ? String(row.customer_email).trim() : null
    const customer = name && email ? `${name} · ${email}` : name ?? email ?? 'Cliente desconocido'
    return {
      key: id || Math.random().toString(36),
      ref: id ? shortOrderId(id) : '—',
      customer,
      product,
      amountLabel,
      status: String(row.status ?? ''),
      dateLabel: formatOrderDate(row.created_at != null ? String(row.created_at) : null),
    }
  })

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    image_url: allImageUrlsFromDatabase(p.image_urls ?? p.image_url)[0] ?? p.image_url ?? null,
    category: p.category,
    stripe_price_id: p.stripe_price_id,
  }))
  const syncedCount = products.filter((p) => !!p.stripe_price_id).length

  const ordersThisMonth = ordersRaw.filter((o) => isInCurrentMonth(o.created_at))
  const revenueOrders: RevenueOrderPoint[] = ordersRaw.map((order) => ({
    createdAt: order.created_at != null ? String(order.created_at) : null,
    totalAmount: typeof order.total_amount === 'number' && Number.isFinite(order.total_amount) ? order.total_amount : null,
    status: String(order.status ?? ''),
  }))

  const STATS = [
    {
      label: 'Pedidos totales',
      value: String(ordersRaw.length),
      change: `${ordersThisMonth.length} en el mes actual`,
      icon: ShoppingCart,
    },
    {
      label: 'Productos',
      value: String(products.length),
      change: `${syncedCount} con Stripe`,
      icon: Package,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-2xl tracking-wide text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Resumen general de tu tienda</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        <AdminRevenueCard orders={revenueOrders} />
        {STATS.map(({ label, value, change, icon: Icon }) => (
          <div key={label} className="flex h-full flex-col border border-border bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            </div>
            <p className="mt-3 font-serif text-2xl text-foreground" suppressHydrationWarning>
              {value}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AdminRecentOrders orders={orders} />
        </div>

        <div className="bg-white border border-border">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-medium tracking-wide uppercase">Productos</h2>
          </div>
          <div className="divide-y divide-border">
            {products.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted-foreground text-center">No hay productos.</p>
            ) : (
              products.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center gap-3 px-5 py-3.5">
                  <ProductThumb imageUrl={product.image_url} name={product.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.price}€ · {product.category ?? '—'}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 flex-shrink-0 ${
                      product.stripe_price_id ? 'bg-green-50 text-green-700' : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {product.stripe_price_id ? 'Stripe OK' : 'Pendiente'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
