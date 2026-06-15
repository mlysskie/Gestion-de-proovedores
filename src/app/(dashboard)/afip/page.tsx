'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Pencil, Trash2, Receipt } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface DocumentoAfip {
  id: string
  tipo: string
  numero?: string
  fecha: string
  monto?: number
  iva?: number
  observaciones?: string
  proveedor?: { nombre: string }
}

const emptyForm = {
  tipo: 'Factura A',
  numero: '',
  fecha: new Date().toISOString().split('T')[0],
  monto: '',
  iva: '',
  proveedor_id: '',
  observaciones: '',
}

export default function AfipPage() {
  const [docs, setDocs] = useState<DocumentoAfip[]>([])
  const [proveedores, setProveedores] = useState<{ id: string; nombre: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    fetch('/api/afip').then((r) => r.json()).then((d) => { setDocs(d); setLoading(false) })
    fetch('/api/proveedores').then((r) => r.json()).then(setProveedores)
  }

  useEffect(() => { load() }, [])

  const openNew = () => { setForm(emptyForm); setEditId(null); setShowForm(true) }
  const openEdit = (d: DocumentoAfip) => {
    setForm({
      tipo: d.tipo,
      numero: d.numero || '',
      fecha: d.fecha ? new Date(d.fecha).toISOString().split('T')[0] : '',
      monto: d.monto?.toString() || '',
      iva: d.iva?.toString() || '',
      proveedor_id: '',
      observaciones: d.observaciones || '',
    })
    setEditId(d.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = {
      ...form,
      monto: form.monto ? parseFloat(form.monto) : null,
      iva: form.iva ? parseFloat(form.iva) : null,
      proveedor_id: form.proveedor_id || null,
    }
    const url = editId ? `/api/afip/${editId}` : '/api/afip'
    const method = editId ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setShowForm(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este documento?')) return
    await fetch(`/api/afip/${id}`, { method: 'DELETE' })
    load()
  }

  const tiposComprobante = ['Factura A', 'Factura B', 'Factura C', 'Nota de Crédito A', 'Nota de Crédito B', 'Nota de Débito A', 'Nota de Débito B', 'Recibo']

  return (
    <div>
      <Header title="AFIP / ARCA" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Documentos AFIP</h2>
            <p className="text-sm text-gray-500">{docs.length} documentos registrados</p>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} /> Nuevo Documento
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Cargando...</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Tipo</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Número</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Fecha</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Proveedor</th>
                  <th className="text-right px-4 py-3 text-gray-600 font-medium">Monto</th>
                  <th className="text-right px-4 py-3 text-gray-600 font-medium">IVA</th>
                  <th className="text-center px-4 py-3 text-gray-600 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Receipt size={14} className="text-gray-400" />
                        <span className="font-medium text-gray-800">{d.tipo}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{d.numero || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(d.fecha)}</td>
                    <td className="px-4 py-3 text-gray-600">{d.proveedor?.nombre || '-'}</td>
                    <td className="px-4 py-3 text-right text-gray-800 font-medium">
                      {d.monto ? formatCurrency(d.monto) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {d.iva ? formatCurrency(d.iva) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(d)} className="text-blue-500 hover:text-blue-700">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(d.id)} className="text-red-400 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {docs.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No hay documentos AFIP</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editId ? 'Editar Documento' : 'Nuevo Documento AFIP'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                  <select
                    required
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                  >
                    {tiposComprobante.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                  <input
                    value={form.numero}
                    onChange={(e) => setForm({ ...form, numero: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                    placeholder="0001-00000001"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha *</label>
                  <input
                    required
                    type="date"
                    value={form.fecha}
                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Proveedor</label>
                  <select
                    value={form.proveedor_id}
                    onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                  >
                    <option value="">Sin proveedor</option>
                    {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.monto}
                    onChange={(e) => setForm({ ...form, monto: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IVA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.iva}
                    onChange={(e) => setForm({ ...form, iva: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                <textarea
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">{editId ? 'Guardar' : 'Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
