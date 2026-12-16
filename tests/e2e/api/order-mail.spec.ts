import { test, expect } from '@playwright/test'
import type { AdminProduct } from '@/lib/admin/types'
import { getMailTransporter } from '@/lib/mail/transporter'
import {
  orderStillNeedsNotificationEmails,
  shouldEmailImportedStripeSession,
} from '@/lib/mail/new-order-policy'
import { getOrderEmailSubject, getPreparingOrderTemplate } from '@/lib/mail/templates'
import { emptyProductVariants, groupSimilarProductsForStorefront } from '@/lib/product-variants'

function pausedProduct(id: string, name: string, isActive: boolean): AdminProduct {
  return {
    id,
    name,
    price: 25,
    original_price: null,
    discount_percent: 0,
    category: 'collares',
    collection: 'novia-invitada',
    image_url: null,
    is_new_arrival: false,
    in_stock: true,
    is_active: isActive,
    stripe_price_id: null,
    description: null,
    created_at: null,
    has_variants: false,
    variants: emptyProductVariants(),
  }
}

test.describe('Correos de pedido', () => {
  test('preparando compone un correo propio', () => {
    const html = getPreparingOrderTemplate({
      customerName: 'Ana',
      siteUrl: 'https://marebo.es',
      orderId: '11111111-1111-4111-8111-111111111111',
      orderRef: '1111111111',
      lines: [{ name: 'Collar', quantity: 1, lineTotalCents: 2500, imageUrl: null }],
      subtotalCents: 2500,
      shippingCents: 0,
      totalCents: 2500,
      currency: 'eur',
    })

    expect(getOrderEmailSubject('Confirmado', 'Ana')).toBe('Pedido para Ana - Confirmado')
    expect(getOrderEmailSubject('En preparación', 'Ana')).toBe('Pedido para Ana - En preparación')
    expect(html.toLowerCase()).toContain('en preparación')
    expect(html).toContain('Ana')
  })

  test('un pedido nuevo vuelve a intentar el correo si el anterior falló', () => {
    expect(orderStillNeedsNotificationEmails(false)).toBe(true)
    expect(orderStillNeedsNotificationEmails(null)).toBe(true)
    expect(orderStillNeedsNotificationEmails(true)).toBe(false)
    expect(shouldEmailImportedStripeSession(Math.floor(Date.now() / 1000) - 60)).toBe(true)
    expect(shouldEmailImportedStripeSession(Math.floor(Date.now() / 1000) - 10 * 24 * 60 * 60)).toBe(false)
  })

  test('el buzón de la tienda acepta SMTP', async () => {
    const transport = getMailTransporter()
    expect(transport, 'SMTP_USER y SMTP_PASSWORD tienen que estar en el servidor').toBeTruthy()
    await expect(transport!.verify()).resolves.toBe(true)
  })
})

test.describe('Producto en pausa', () => {
  test('no entra en el catálogo agrupado de la tienda', () => {
    const grouped = groupSimilarProductsForStorefront([
      pausedProduct('paused-1', 'Collar Pausa Unico', false),
      pausedProduct('active-1', 'Collar Visible Unico', true),
    ])

    const ids = grouped.flatMap((product) => [product.id, ...(product.grouped_from_ids ?? [])])
    expect(ids).toContain('active-1')
    expect(ids).not.toContain('paused-1')
  })
})
