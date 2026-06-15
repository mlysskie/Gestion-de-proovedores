'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Proveedor { id: string; nombre: string }
interface CompraItem { articulo: string; cantidad: number; precio_unitario: number; precio_total: number }
interface Compra {
  id: string
  fecha: string
  proveedor: Proveedor
  numero_factura?: string
  tipo_comprobante: string
  forma_pago: string
  importe_total: number
  iva: number
  observaciones?: string
  items: CompraItem[]
}

const emptyItem = { articulo: '', cantidad: 1, precio_unitario: 0, precio_total: 0 }

export default function ComprasPage() {
  const [compras, setCompras] = useState<Compra[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [showModal, setShowModal] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    proveedor_id: '',
    numero_factura: '',
    tipo_comprobante: 'Factura A',
    forma_pago: 'Efectivo',
    iva: 0,
    observaciones: '',
  })
  const [items, setItems] = useState([{ ...emptyItem }])

  const load = () => {
    Promise.all([fetch('/api/compras').then((r) => r.json()), fetch('/api/proveedores').then((r) => r.json())]).then(
      ([c, p]) => {
        setCompras(c)
        setProveedores(p)
        setLoading(false)
      }
    )
  }

  useEffect(() => { load() }, [])

  const updateItem = (i: number, field: string, value: string | number) => {
    const newItems = [...items]
    newItems[i] = { ...newItems[i], [field]: value }
    if (field === 'cantidad' || field === 'precio_unitario') {
      newItems[i].precio_total = newItems[i].cantidad * newItems[i].precio_unitario
    }
    setItems(newItems)
  }

  const totalNeto = items.reduce((s, it) => s + it.precio_total, 0)
  const totalConIva = totalNeto + (totalNeto * form.iva) / 100

  const handleSave = async () => {
    await fetch('/api/compras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, importe_total: totalConIva, items }),
    })
    setShowModal(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta compra?')) return
    await fetch(`/api/compras/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div>
      <Header title="Compras" />
      <div className="p-6 space-y-4">
        <div className="flex justify-end">
          <button
            onClick={() => { setShowModal(true); setItems([{ ...emptyItem }]) }}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus size={16} /> Nueva Compra
          </button>
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm">Cargando...</div>
        ) : (
          <div className="space-y-2">
            {compras.map((c) => (
              <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                >
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="font-medium text-gray-800">{c.proveedor.nombre}</p>
                      <p className="text-xs text-gray-400">{formatDate(c.fecha)}</p>
                    </div>
                    <div className="hidden md:block">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{c.tipo_comprobante}</span>
                    </div>
                    {c.numero_factura && (
                      <p className="text-sm text-gray-500 hidden md:block">{c.numero_factura}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-gray-800">{formatCurrency(c.importe_total)}</p>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id) }} className="text-red-400 hover:text-red-600">
                      <Trash2 size={15} />
                    </button>
                    {expanded === c.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </div>
                {expanded === c.id && (
                  <div className="border-t border-gray-100 px-4 py-3">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-gray-500 text-xs">
                          <th className="text-left py-1">Artículo</th>
                          <th className="text-right py-1">Cant.</th>
                          <th className="text-right py-1">P. Unitario</th>
                          <th className="text-right py-1">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {c.items.map((item, i) => (
                          <tr key={i} className="border-t border-gray-50">
                            <td className="py-1 text-gray-700">{item.articulo}</td>
                            <td className="py-1 text-right text-gray-600">{item.cantidad}</td>
                            <td className="py-1 text-right text-gray-600">{formatCurrency(item.precio_unitario)}</td>
                            <td className="py-1 text-right font-medium text-gray-700">{formatCurrency(item.precio_total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {c.observaciones && <p className="text-xs text-gray-400 mt-2">{c.observaciones}</p>}
                  </div>
                )}
              </div>
            ))}
            {compras.length === 0 && (
              <div className="text-center py-12 text-gray-400">No hay compras registradas</div>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">Nueva Compra</h2>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Fecha</label>
                <input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Proveedor</label>
                <select value={form.proveedor_id} onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="">Seleccionar...</option>
                  {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">N° Factura</label>
                <input value={form.numero_factura} onChange={(e) => setForm({ ...form, numero_factura: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tipo Comprobante</label>
                <select value={form.tipo_comprobante} onChange={(e) => setForm({ ...form, tipo_comprobante: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  {['Factura A', 'Factura B', 'Factura C', 'Ticket', 'Remito'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Forma de Pago</label>
                <select value={form.forma_pago} onChange={(e) => setForm({ ...form, forma_pago: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  {['Efectivo', 'Transferencia', 'Cheque', 'Tarjeta de Crédito', 'Tarjeta de Débito'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">IVA %</label>
                <input type="number" value={form.iva} onChange={(e) => setForm({ ...form, iva: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              </div>
            </div>

            <div className="mb-3">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-gray-700">Items</h3>
                <button onClick={() => setItems([...items, { ...emptyItem }])}
                  className="text-xs text-blue-600 hover:text-blue-700">+ Agregar item</button>
              </div>
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 items-end">
                    <input placeholder="Artículo" value={item.articulo}
                      onChange={(e) => updateItem(i, 'articulo', e.target.value)}
                      className="px-2 py-1.5 border border-gray-300 rounded text-sm" />
                    <input type="number" placeholder="Cant." value={item.cantidad}
                      onChange={(e) => updateItem(i, 'cantidad', Number(e.target.value))}
                      className="px-2 py-1.5 border border-gray-300 rounded text-sm" />
                    <input type="number" placeholder="P. Unit." value={item.precio_unitario}
                      onChange={(e) => updateItem(i, 'precio_unitario', Number(e.target.value))}
                      className="px-2 py-1.5 border border-gray-300 rounded text-sm" />
                    <div className="flex gap-1">
                      <span className="px-2 py-1.5 bg-gray-50 border border-gray-200 rounded text-sm text-gray-600 flex-1">{formatCurrency(item.precio_total)}</span>
                      {items.length > 1 && (
                        <button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-right mt-2 text-sm font-semibold text-gray-700">
                Total: {formatCurrency(totalConIva)}
                {form.iva > 0 && <span className="text-gray-400 font-normal ml-2">(IVA {form.iva}% incl.)</span>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Observaciones</label>
              <textarea value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
              <button onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Guardar Compra</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
