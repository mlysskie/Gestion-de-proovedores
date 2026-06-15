'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Search, Pencil, Trash2, Phone, Mail } from 'lucide-react'

interface Proveedor {
  id: string
  nombre: string
  razon_social?: string
  cuit?: string
  telefono?: string
  email?: string
  contacto_principal?: string
  activo: boolean
  _count?: { compras: number }
}

const emptyForm = {
  nombre: '',
  razon_social: '',
  cuit: '',
  telefono: '',
  whatsapp: '',
  email: '',
  direccion: '',
  contacto_principal: '',
  observaciones: '',
}

export default function ProveedoresPage() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Proveedor | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/proveedores')
      .then((r) => r.json())
      .then((d) => { setProveedores(d); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (p: Proveedor) => {
    setEditing(p)
    setForm({ ...emptyForm, ...p })
    setShowModal(true)
  }

  const handleSave = async () => {
    const method = editing ? 'PUT' : 'POST'
    const url = editing ? `/api/proveedores/${editing.id}` : '/api/proveedores'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setShowModal(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este proveedor?')) return
    await fetch(`/api/proveedores/${id}`, { method: 'DELETE' })
    load()
  }

  const filtered = proveedores.filter(
    (p) =>
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (p.cuit || '').includes(search) ||
      (p.email || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <Header title="Proveedores" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar proveedor..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus size={16} />
            Nuevo Proveedor
          </button>
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm">Cargando...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">CUIT</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Contacto</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Compras</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{p.nombre}</div>
                      {p.razon_social && <div className="text-xs text-gray-400">{p.razon_social}</div>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.cuit || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {p.telefono && (
                          <span className="flex items-center gap-1 text-gray-500 text-xs">
                            <Phone size={12} /> {p.telefono}
                          </span>
                        )}
                        {p.email && (
                          <span className="flex items-center gap-1 text-gray-500 text-xs">
                            <Mail size={12} /> {p.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p._count?.compras || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.activo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-700">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                      No se encontraron proveedores
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-4">{editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
            <div className="space-y-3">
              {[
                ['nombre', 'Nombre *'],
                ['razon_social', 'Razón Social'],
                ['cuit', 'CUIT'],
                ['telefono', 'Teléfono'],
                ['whatsapp', 'WhatsApp'],
                ['email', 'Email'],
                ['direccion', 'Dirección'],
                ['contacto_principal', 'Contacto Principal'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input
                    value={(form as Record<string, string>)[field] || ''}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Observaciones</label>
                <textarea
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                {editing ? 'Guardar Cambios' : 'Crear Proveedor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
