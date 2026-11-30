'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ShoppingCart,
  TicketPercent,
  Settings,
  Store,
  LogOut,
} from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/admin',             label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/admin/productos',   label: 'Productos',   icon: Package },
  { href: '/admin/pedidos',     label: 'Pedidos',     icon: ShoppingCart },
  { href: '/admin/promotions',  label: 'Promociones', icon: TicketPercent },
  { href: '/admin/colecciones', label: 'Colecciones', icon: FolderOpen },
  { href: '/admin/ajustes',     label: 'Ajustes',     icon: Settings },
]

export default function AdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-white">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-border">
        <Link href="/admin" className="block" suppressHydrationWarning onClick={onClose}>
          <p className="font-serif text-base tracking-[0.18em] uppercase text-foreground leading-tight">
            MAREBO :)
          </p>
          <p className="font-sans text-[9px] tracking-[0.2em] uppercase text-muted-foreground mt-0.5">
            Admin Panel
          </p>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Navegación del panel">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/admin' ? pathname === '/admin' || pathname === '/admin/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              suppressHydrationWarning
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors rounded-sm',
                isActive
                  ? 'bg-foreground text-background font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="shrink-0 space-y-0.5 border-t border-border px-3 py-4">
        <Link
          href="/"
          suppressHydrationWarning
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors rounded-sm"
        >
          <Store className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
          Ver tienda
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          suppressHydrationWarning
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:text-destructive hover:bg-secondary transition-colors rounded-sm text-left"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
