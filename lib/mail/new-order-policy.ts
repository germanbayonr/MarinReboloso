const RECENT_ORDER_MS = 48 * 60 * 60 * 1000

export function orderStillNeedsNotificationEmails(emailsSent: boolean | null | undefined) {
  return emailsSent !== true
}

/** Solo pedidos recién cobrados. Un sync histórico no reenvía meses de correos. */
export function shouldEmailImportedStripeSession(createdUnix: number, now = Date.now()) {
  if (!Number.isFinite(createdUnix) || createdUnix <= 0) return false
  return now - createdUnix * 1000 < RECENT_ORDER_MS
}
