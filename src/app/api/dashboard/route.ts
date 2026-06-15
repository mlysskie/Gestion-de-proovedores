import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [
    comprasMes,
    ventasMes,
    gastosMes,
    proveedoresTotal,
    articulosTotal,
    alertasNoLeidas,
    ventasUlt6Meses,
    comprasUlt6Meses,
    gastosPorCategoria,
  ] = await Promise.all([
    prisma.compra.aggregate({
      where: { fecha: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { importe_total: true },
    }),
    prisma.venta.aggregate({
      where: { fecha: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { monto: true },
    }),
    prisma.gasto.aggregate({
      where: { fecha: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { monto: true },
    }),
    prisma.proveedor.count({ where: { activo: true } }),
    prisma.articulo.count(),
    prisma.alerta.count({ where: { leida: false } }),
    prisma.venta.findMany({
      where: {
        fecha: {
          gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
        },
      },
      orderBy: { fecha: 'asc' },
    }),
    prisma.compra.findMany({
      where: {
        fecha: {
          gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
        },
      },
      orderBy: { fecha: 'asc' },
    }),
    prisma.gasto.groupBy({
      by: ['categoria'],
      _sum: { monto: true },
      where: { fecha: { gte: startOfMonth, lte: endOfMonth } },
    }),
  ])

  // Build monthly chart data
  const monthlyMap: Record<string, { ventas: number; compras: number }> = {}
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    monthlyMap[key] = { ventas: 0, compras: 0 }
  }

  ventasUlt6Meses.forEach((v: { fecha: Date; monto: number }) => {
    const d = new Date(v.fecha)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (monthlyMap[key]) monthlyMap[key].ventas += v.monto
  })

  comprasUlt6Meses.forEach((c: { fecha: Date; importe_total: number }) => {
    const d = new Date(c.fecha)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (monthlyMap[key]) monthlyMap[key].compras += c.importe_total
  })

  const chartData = Object.entries(monthlyMap).map(([mes, vals]) => ({
    mes,
    ventas: Math.round(vals.ventas),
    compras: Math.round(vals.compras),
  }))

  const totalVentas = ventasMes._sum.monto || 0
  const totalCompras = comprasMes._sum.importe_total || 0
  const totalGastos = gastosMes._sum.monto || 0

  return NextResponse.json({
    comprasMes: totalCompras,
    ventasMes: totalVentas,
    gananciaEstimada: totalVentas - totalCompras - totalGastos,
    gastosMes: totalGastos,
    proveedoresTotal,
    articulosTotal,
    alertasNoLeidas,
    chartData,
    gastosPorCategoria: gastosPorCategoria.map((g: { categoria: string; _sum: { monto: number | null } }) => ({
      categoria: g.categoria,
      total: g._sum.monto || 0,
    })),
  })
}
