import type { AdminOrder } from '@/lib/admin/types'
import { buildOrderLinesForEmail } from '@/lib/mail/build-order-email-lines'
import { orderStillNeedsNotificationEmails, shouldEmailImportedStripeSession } from '@/lib/mail/new-order-policy'
import { sendMareboMailResult } from '@/lib/mail/send'
import { getPublicSiteBaseUrl } from '@/lib/mail/site-url'
import { escapeHtml, getOrderConfirmationTemplate, getOrderEmailSubject } from '@/lib/mail/templates'

export { orderStillNeedsNotificationEmails, shouldEmailImportedStripeSession }

function shortOrderRef(orderId: string) {
  return orderId.replace(/-/g, '').slice(0, 10).toUpperCase()
}

export async function sendCustomerConfirmationMail(order: AdminOrder, customerName: string) {
  const siteUrl = getPublicSiteBaseUrl()
  const orderRef = shortOrderRef(order.id)
  const pack = await buildOrderLinesForEmail(order)
  const html = getOrderConfirmationTemplate({
    customerName: customerName.trim() || 'Cliente',
    siteUrl,
    orderId: order.id,
    orderRef,
    ...pack,
  })

  const to = (order.customer_email ?? '').trim()
  if (!to) return { ok: false as const, error: 'Sin email de cliente' }

  return sendMareboMailResult({
    to,
    subject: getOrderEmailSubject('Confirmado', customerName.trim() || 'Cliente'),
    html,
  })
}

export async function sendShopNotificationMail(order: AdminOrder, customerName: string) {
  const to = (process.env.ORDERS_NOTIFICATION_EMAIL || 'marebo.meri@gmail.com').trim()
  const orderRef = shortOrderRef(order.id)
  const email = (order.customer_email ?? '').trim()
  const lines =
    Array.isArray(order.items_json) && order.items_json.length > 0
      ? (order.items_json as { name?: string; quantity?: number }[])
          .map((item) => `<li>${escapeHtml(String(item.name ?? 'Pieza'))} ×${Number(item.quantity ?? 1)}</li>`)
          .join('')
      : `<li>${escapeHtml(order.line_summary ?? 'Pedido')}</li>`

  const html = `
    <div style="font-family:system-ui,sans-serif;color:#111;">
      <h2 style="margin:0 0 12px;">Nuevo pedido</h2>
      <p><strong>Ref:</strong> ${escapeHtml(orderRef)}</p>
      <p><strong>Cliente:</strong> ${escapeHtml(customerName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email || '—')}</p>
      <p><strong>Teléfono:</strong> ${escapeHtml((order.customer_phone ?? '').trim() || '—')}</p>
      <p><strong>Total:</strong> ${escapeHtml(String(order.total_amount ?? '—'))} ${escapeHtml(order.currency ?? '')}</p>
      <ul>${lines}</ul>
    </div>
  `

  return sendMareboMailResult({
    to,
    subject: `Nuevo pedido · ${orderRef}`,
    html,
    replyTo: email || undefined,
  })
}

export async function deliverNewOrderEmails(order: AdminOrder, customerName?: string | null) {
  const name = customerName?.trim() || order.customer_name?.trim() || 'Cliente'
  const customer = await sendCustomerConfirmationMail(order, name)
  const shop = await sendShopNotificationMail(order, name)
  return { customer, shop }
}
