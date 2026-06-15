'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Pencil, Trash2, FolderOpen } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Documento {
  id: string
  nombre: string
  tipo?: string
  fecha: string
  descripcion?: string
  proveedor?: { nombre: string }
}

const emptyForm = {
  nombre: '',
  tipo: '',
  fecha: new Date().toISOString().split('T')[0],
  proveedor_id: '',
  descripcion: '',
}

export default function DocumentosPage() {
  const [docs, setDocs] = useState<Documento[]>([])
  const [proveedores, setProveedores] = useState<{ id: string; nombre: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    fetch('/api/documentos').then((r) => r.json()).then((d) => { setDocs(d); setLoading(false) })
    fetch('/api/proveedores').then((r) => r.json()).then(setProveedores)
  }

  useEffect(() => { load() }, [])

  const openNew = () => { setForm(emptyForm); setEditId(null); setShowForm(true) }
  const openEdit = (d: Documento) => {
    setForm({
      nombre: d.nombre,
      tipo: d.tipo || '',
      fecha: d.fecha ? new Date(d.fecha).toISOString().split('T')[0] : '',
      proveedor_id: '',
      descripcion: d.descripcion || '',
    })
    setEditId(d.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = { ...form, proveedor_id: form.proveedor_id || null }
    const url = editId ? `/api/documentos/${editId}` : '/api/documentos'
    const method = editId ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setShowForm(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este documento?')) return
    await fetch(`/api/documentos/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div>
      <Header title="Documentos" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Documentos</h2>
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
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Nombre</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Tipo</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Fecha</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Proveedor</th>
                  <th className="text-left px-4 py-3 text-gray-600 font-medium">Descripción</th>
                  <th className="text-center px-4 py-3 text-gray-600 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FolderOpen size={14} className="text-gray-400" />
                        <span className="font-medium text-gray-800">{d.nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{d.tipo || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(d.fecha)}</td>
                    <td className="px-4 py-3 text-gray-600">{d.proveedor?.nombre || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{d.descripcion || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(d)} className="text-blue-500 hover:text-blue-700"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(d.id)} className="text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {docs.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No hay documentos</td></tr>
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
              <h2 className="text-lg font-semibold">{editId ? 'Editar Documento' : 'Nuevo Documento'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <input value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" placeholder="Contrato, Certificado..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha *</label>
                  <input required type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Proveedor</label>
                <select value={form.proveedor_id} onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400">
                  <option value="">Sin proveedor</option>
                  {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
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
