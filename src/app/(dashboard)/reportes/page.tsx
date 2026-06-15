'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { BarChart2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import dynamic from 'next/dynamic'

const ReportChart = dynamic(() => import('./ReportChart'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">Cargando gráfico...</div> })

interface DashboardData {
  comprasMes: number
  ventasMes: number
  gananciaEstimada: number
  gastosMes: number
  proveedoresTotal: number
  articulosTotal: number
  alertasNoLeidas: number
  chartData: { mes: string; ventas: number; compras: number }[]
  gastosPorCategoria: { categoria: string; total: number }[]
}

export default function ReportesPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard').then((r) => r.json()).then((d) => { setData(d); setLoading(false) })
  }, [])

  if (loading) return <div><Header title="Reportes" /><div className="p-6 text-gray-400">Cargando...</div></div>
  if (!data) return null

  const resumen = [
    { label: 'Compras del Mes', value: data.comprasMes, icon: TrendingDown, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Ventas del Mes', value: data.ventasMes, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Gastos del Mes', value: data.gastosMes, icon: DollarSign, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Ganancia Estimada', value: data.gananciaEstimada, icon: BarChart2, color: data.gananciaEstimada >= 0 ? 'text-emerald-600' : 'text-red-600', bg: data.gananciaEstimada >= 0 ? 'bg-emerald-50' : 'bg-red-50' },
  ]

  return (
    <div>
      <Header title="Reportes" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {resumen.map((r) => {
            const Icon = r.icon
            return (
              <div key={r.label} className={`${r.bg} rounded-xl p-4`}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={18} className={r.color} />
                  <span className="text-xs font-medium text-gray-600">{r.label}</span>
                </div>
                <p className={`text-xl font-bold ${r.color}`}>{formatCurrency(r.value)}</p>
              </div>
            )
          })}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Comparativa Ventas vs Compras (últimos 6 meses)</h2>
          <ReportChart chartData={data.chartData} />
        </div>

        {data.gastosPorCategoria.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Gastos por Categoría (mes actual)</h2>
            <div className="space-y-3">
              {data.gastosPorCategoria.map((g) => {
                const total = data.gastosPorCategoria.reduce((s, x) => s + x.total, 0)
                const pct = total > 0 ? (g.total / total) * 100 : 0
                return (
                  <div key={g.categoria}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{g.categoria}</span>
                      <span className="font-medium text-gray-800">{formatCurrency(g.total)} ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
