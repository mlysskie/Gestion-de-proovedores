'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  TrendingUp,
  Package,
  DollarSign,
  FileText,
  FolderOpen,
  BarChart3,
  Bell,
  Receipt,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/proveedores', label: 'Proveedores', icon: Users },
  { href: '/compras', label: 'Compras', icon: ShoppingCart },
  { href: '/ventas', label: 'Ventas', icon: TrendingUp },
  { href: '/articulos', label: 'Artículos', icon: Package },
  { href: '/finanzas', label: 'Finanzas', icon: DollarSign },
  { href: '/afip', label: 'AFIP / ARCA', icon: Receipt },
  { href: '/documentos', label: 'Documentos', icon: FolderOpen },
  { href: '/reportes', label: 'Reportes', icon: BarChart3 },
  { href: '/alertas', label: 'Alertas', icon: Bell },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-gray-900 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">ML</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Multiventas Lucho</p>
            <p className="text-gray-400 text-xs">Panel de Control</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <p className="text-gray-500 text-xs text-center">v1.0.0 © 2024</p>
      </div>
    </aside>
  )
}
