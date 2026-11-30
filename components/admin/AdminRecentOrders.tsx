'use client'

import { useState, type UIEvent } from 'react'
import { Clock } from 'lucide-react'

export interface DashboardOrderRow {
  key: string
  ref: string
  customer: string
  product: string
  amountLabel: string
  status: string
  dateLabel: string
}

const PAGE_SIZE = 10

const STATUS_STYLES: Record<string, string> = {
  entregado: 'bg-green-50 text-green-700',
  enviado: 'bg-blue-50 text-blue-700',
  pendiente: 'bg-amber-50 text-amber-700',
  preparando: 'bg-violet-50 text-violet-700',
  cancelado: 'bg-neutral-100 text-neutral-600',
  reembolsado: 'bg-orange-50 text-orange-800',
  paid: 'bg-emerald-50 text-emerald-800',
}

function statusClass(status: string) {
  return STATUS_STYLES[status] ?? 'bg-secondary text-muted-foreground'
}

export function AdminRecentOrders({ orders }: { orders: DashboardOrderRow[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const shown = orders.slice(0, visibleCount)
  const canLoadMore = visibleCount < orders.length

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    if (!canLoadMore) return
    const node = event.currentTarget
    const distance = node.scrollHeight - node.scrollTop - node.clientHeight
    if (distance > 32) return
    setVisibleCount((current) => Math.min(current + PAGE_SIZE, orders.length))
  }

  return (
    <div className="bg-white border border-border">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-sm font-medium uppercase tracking-wide">Últimos pedidos</h2>
        <Clock className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div
        className={orders.length > PAGE_SIZE ? 'h-[440px] overflow-y-auto' : 'overflow-y-auto'}
        onScroll={handleScroll}
      >
        <table className="w-full table-fixed text-sm">
          <thead className="sticky top-0 z-10 bg-white">
            <tr className="border-b border-border">
              <th className="w-[12%] px-4 py-3 text-left text-xs font-normal uppercase tracking-wider text-muted-foreground">
                Pedido
              </th>
              <th className="w-[26%] px-4 py-3 text-left text-xs font-normal uppercase tracking-wider text-muted-foreground">
                Cliente
              </th>
              <th className="hidden w-[20%] px-4 py-3 text-left text-xs font-normal uppercase tracking-wider text-muted-foreground md:table-cell">
                Producto
              </th>
              <th className="w-[14%] px-4 py-3 text-right text-xs font-normal uppercase tracking-wider text-muted-foreground">
                Importe
              </th>
              <th className="hidden w-[12%] px-4 py-3 text-left text-xs font-normal uppercase tracking-wider text-muted-foreground sm:table-cell">
                Fecha
              </th>
              <th className="w-[16%] px-4 py-3 text-left text-xs font-normal uppercase tracking-wider text-muted-foreground">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-sm text-muted-foreground">
                  No hay pedidos todavía.
                </td>
              </tr>
            ) : (
              shown.map((order) => (
                <tr
                  key={order.key}
                  className="h-11 border-b border-border last:border-0 hover:bg-secondary/40"
                >
                  <td className="truncate px-4 font-mono text-xs text-muted-foreground">{order.ref}</td>
                  <td className="truncate px-4 text-sm">{order.customer}</td>
                  <td className="hidden truncate px-4 text-sm text-muted-foreground md:table-cell">
                    {order.product}
                  </td>
                  <td className="truncate px-4 text-right text-sm font-medium">{order.amountLabel}</td>
                  <td className="hidden whitespace-nowrap px-4 text-xs text-muted-foreground sm:table-cell" suppressHydrationWarning>
                    {order.dateLabel}
                  </td>
                  <td className="px-4">
                    <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs capitalize ${statusClass(order.status)}`}>
                      {order.status || '—'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
