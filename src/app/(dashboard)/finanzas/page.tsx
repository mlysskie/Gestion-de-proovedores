'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { formatCurrency } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Plus, Trash2 } from 'lucide-react'

interface Gasto {
  id: string
  fecha: string
  categoria: string
  descripcion: string
  monto: number
  observaciones?: string
}

const CATEGORIAS = ['Servicios', 'Alquiler', 'Personal', 'Mantenimiento', 'Logística', 'Marketing', 'Impuestos', 'Otros']

export default function FinanzasPage() {
  const [gastos, setGastos] = useState<Gasto[]>([])
  const [ventas, setVentas] = useState<{ monto: number; fecha: string }[]>([])
  const [compras, setCompras] = useState<{ importe_total: number; fecha: string }[]>([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    categoria: 'Servicios',
    descripcion: '',
    monto: '',
    observaciones: '',
  })

  const load = () => {
    Promise.all([
      fetch('/api/gastos').then((r) => r.json()),
      fetch('/api/ventas').then((r) => r.json()),
      fetch('/api/compras').then((r) => r.json()),
    ]).then(([g, v, c]) => { setGastos(g); setVentas(v); setCompras(c); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const handleSave = async () => {
    await fetch('/api/gastos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, monto: Number(form.monto) }),
    })
    setShowModal(false)
    setForm({ fecha: new Date().toISOString().split('T')[0], categoria: 'Servicios', descripcion: '', monto: '', observaciones: '' })
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este gasto?')) return
    await fetch(`/api/gastos/${id}`, { method: 'DELETE' })
    load()
  }

  // Monthly summary
  const now = new Date()
  const months: Record<string, { ingresos: number; egresos: number; gastos: number }> = {}
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    months[k] = { ingresos: 0, egresos: 0, gastos: 0 }
  }
  ventas.forEach((v) => {
    const d = new Date(v.fecha)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (months[k]) months[k].ingresos += v.monto
  })
  compras.forEach((c) => {
    const d = new Date(c.fecha)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (months[k]) months[k].egresos += c.importe_total
  })
  gastos.forEach((g) => {
    const d = new Date(g.fecha)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (months[k]) months[k].gastos += g.monto
  })

  const chartData = Object.entries(months).map(([mes, v]) => ({
    mes,
    Ingresos: Math.round(v.ingresos),
    Egresos: Math.round(v.egresos + v.gastos),
    Resultado: Math.round(v.ingresos - v.egresos - v.gastos),
  }))

  const mesActual = months[`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`] || { ingresos: 0, egresos: 0, gastos: 0 }
  const totalGastosMes = gastos.filter((g) => {
    const d = new Date(g.fecha)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).reduce((s, g) => s + g.monto, 0)

  return (
    <div>
      <Header title="Finanzas" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Ingresos del Mes', value: formatCurrency(mesActual.ingresos), color: 'text-green-600' },
            { label: 'Compras del Mes', value: formatCurrency(mesActual.egresos), color: 'text-blue-600' },
            { label: 'Gastos del Mes', value: formatCurrency(totalGastosMes), color: 'text-orange-600' },
            { label: 'Resultado Neto', value: formatCurrency(mesActual.ingresos - mesActual.egresos - totalGastosMes), color: mesActual.ingresos - mesActual.egresos - totalGastosMes >= 0 ? 'text-emerald-600' : 'text-red-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Balance Mensual</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Egresos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Resultado" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-semibold text-gray-700">Gastos Registrados</h2>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus size={16} /> Nuevo Gasto
            </button>
          </div>

          {loading ? <div className="text-sm text-gray-500">Cargando...</div> : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Fecha</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Categoría</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Descripción</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Monto</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {gastos.map((g) => (
                    <tr key={g.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-600">{new Date(g.fecha).toLocaleDateString('es-AR')}</td>
                      <td className="px-4 py-3"><span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs">{g.categoria}</span></td>
                      <td className="px-4 py-3 text-gray-700">{g.descripcion}</td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">{formatCurrency(g.monto)}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDelete(g.id)} className="text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                  {gastos.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No hay gastos registrados</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Nuevo Gasto</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Fecha</label>
                <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Categoría</label>
                <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
                <input value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Monto $</label>
                <input type="number" value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="0.00" />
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
