'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface Venta {
  id: string
  fecha: string
  monto: number
  medio_pago: string
  observaciones?: string
}

const MEDIOS: Record<string, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  debito: 'Débito',
  credito: 'Crédito',
  mercado_pago: 'Mercado Pago',
}

const BADGE_COLORS: Record<string, string> = {
  efectivo: 'bg-green-100 text-green-700',
  transferencia: 'bg-blue-100 text-blue-700',
  debito: 'bg-purple-100 text-purple-700',
  credito: 'bg-orange-100 text-orange-700',
  mercado_pago: 'bg-sky-100 text-sky-700',
}

export default function VentasPage() {
  const [ventas, setVentas] = useState<Venta[]>([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    monto: '',
    medio_pago: 'efectivo',
    observaciones: '',
  })

  const load = () => {
    fetch('/api/ventas').then((r) => r.json()).then((d) => { setVentas(d); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const handleSave = async () => {
    await fetch('/api/ventas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, monto: Number(form.monto) }),
    })
    setShowModal(false)
    setForm({ fecha: new Date().toISOString().split('T')[0], monto: '', medio_pago: 'efectivo', observaciones: '' })
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta venta?')) return
    await fetch(`/api/ventas/${id}`, { method: 'DELETE' })
    load()
  }

  // Chart data - group by date
  const chartData = ventas.slice(0, 30).reverse().map((v) => ({
    fecha: formatDate(v.fecha),
    monto: v.monto,
  }))

  const totalMes = ventas
    .filter((v) => {
      const d = new Date(v.fecha)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((s, v) => s + v.monto, 0)

  return (
    <div>
      <Header title="Ventas" />
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Total del Mes</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(totalMes)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Ventas Registradas</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{ventas.length}</p>
          </div>
          <div className="flex items-center justify-end">
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              <Plus size={16} /> Nueva Venta
            </button>
          </div>
        </div>

        {ventas.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <h3 className="text-sm font-medium text-gray-600 mb-3">Evolución de Ventas</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Line type="monotone" dataKey="monto" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {loading ? (
          <div className="text-gray-500 text-sm">Cargando...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Fecha</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Monto</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Medio de Pago</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Observaciones</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ventas.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700">{formatDate(v.fecha)}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{formatCurrency(v.monto)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${BADGE_COLORS[v.medio_pago] || 'bg-gray-100 text-gray-600'}`}>
                        {MEDIOS[v.medio_pago] || v.medio_pago}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{v.observaciones || '-'}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(v.id)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {ventas.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No hay ventas registradas</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Nueva Venta</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Fecha</label>
                <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Monto $</label>
                <input type="number" value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Medio de Pago</label>
                <select value={form.medio_pago} onChange={(e) => setForm({ ...form, medio_pago: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  {Object.entries(MEDIOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Observaciones</label>
                <input value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
              <button onClick={handleSave} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
