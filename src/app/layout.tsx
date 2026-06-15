import type { Metadata } from 'next'
import './globals.css'
import Providers from '@/components/providers/SessionProvider'

export const metadata: Metadata = {
  title: 'Multiventas Lucho - Gestión',
  description: 'Sistema de gestión de proveedores y finanzas',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
