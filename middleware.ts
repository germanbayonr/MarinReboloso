import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/mi-cuenta/:path*',
    '/checkout/:path*',
    '/pedido/:path*',
    '/wishlist/:path*',
    '/login',
    '/register',
    '/registro',
    '/api/admin/:path*',
    '/api/checkout/:path*',
  ],
}
