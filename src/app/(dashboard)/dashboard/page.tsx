'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import { ShoppingCart, TrendingUp, DollarSign, Users, Package, AlertCircle, TrendingDown } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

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

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div>
        <Header title="Dashboard" />
        <div className="p-6 text-gray-500">Cargando datos...</div>
      </div>
    )
  }

  if (!data) return null

  const stats = [
    {
      label: 'Compras del Mes',
      value: formatCurrency(data.comprasMes),
      icon: ShoppingCart,
      color: 'bg-blue-500',
    },
    {
      label: 'Ventas del Mes',
      value: formatCurrency(data.ventasMes),
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      label: 'Ganancia Estimada',
      value: formatCurrency(data.gananciaEstimada),
      icon: DollarSign,
      color: data.gananciaEstimada >= 0 ? 'bg-emerald-500' : 'bg-red-500',
    },
    {
      label: 'Gastos del Mes',
      value: formatCurrency(data.gastosMes),
      icon: TrendingDown,
      color: 'bg-orange-500',
    },
    {
      label: 'Proveedores Activos',
      value: data.proveedoresTotal,
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      label: 'Artículos',
      value: data.articulosTotal,
      icon: Package,
      color: 'bg-indigo-500',
    },
    {
      label: 'Alertas Pendientes',
      value: data.alertasNoLeidas,
      icon: AlertCircle,
      color: 'bg-red-500',
    },
  ]

  return (
    <div>
      <Header title="Dashboard" />
      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <Icon size={18} className="text-white" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            )
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Ventas vs Compras (últimos 6 meses)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Line type="monotone" dataKey="ventas" stroke="#10b981" strokeWidth={2} name="Ventas" dot={false} />
                <Line type="monotone" dataKey="compras" stroke="#3b82f6" strokeWidth={2} name="Compras" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Gastos por Categoría</h2>
            {data.gastosPorCategoria.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={data.gastosPorCategoria}
                    dataKey="total"
                    nameKey="categoria"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ categoria, percent }) =>
                      `${categoria} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {data.gastosPorCategoria.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
                Sin gastos este mes
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
