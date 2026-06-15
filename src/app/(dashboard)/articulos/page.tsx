'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Proveedor { id: string; nombre: string }
interface Articulo {
  id: string
  nombre: string
  categoria?: string
  marca?: string
  codigo_interno?: string
  proveedor?: Proveedor
  ultimo_precio_compra?: number
  precio_venta?: number
  fecha_actualizacion: string
}

const emptyForm = {
  nombre: '',
  categoria: '',
  marca: '',
  codigo_interno: '',
  proveedor_id: '',
  ultimo_precio_compra: '',
  precio_venta: '',
}

export default function ArticulosPage() {
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Articulo | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)

  const load = () => {
    Promise.all([
      fetch('/api/articulos').then((r) => r.json()),
      fetch('/api/proveedores').then((r) => r.json()),
    ]).then(([a, p]) => { setArticulos(a); setProveedores(p); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (a: Articulo) => {
    setEditing(a)
    setForm({
      nombre: a.nombre,
      categoria: a.categoria || '',
      marca: a.marca || '',
      codigo_interno: a.codigo_interno || '',
      proveedor_id: a.proveedor?.id || '',
      ultimo_precio_compra: a.ultimo_precio_compra?.toString() || '',
      precio_venta: a.precio_venta?.toString() || '',
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    const body = {
      ...form,
      ultimo_precio_compra: form.ultimo_precio_compra ? Number(form.ultimo_precio_compra) : null,
      precio_venta: form.precio_venta ? Number(form.precio_venta) : null,
      proveedor_id: form.proveedor_id || null,
    }
    const method = editing ? 'PUT' : 'POST'
    const url = editing ? `/api/articulos/${editing.id}` : '/api/articulos'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setShowModal(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este artículo?')) return
    await fetch(`/api/articulos/${id}`, { method: 'DELETE' })
    load()
  }

  const filtered = articulos.filter(
    (a) =>
      a.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (a.categoria || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.marca || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <Header title="Artículos" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar artículo..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
            <Plus size={16} /> Nuevo Artículo
          </button>
        </div>

        {loading ? <div className="text-gray-500 text-sm">Cargando...</div> : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Categoría</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Proveedor</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">P. Compra</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">P. Venta</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Actualizado</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{a.nombre}</div>
                      {a.marca && <div className="text-xs text-gray-400">{a.marca}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {a.categoria && <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs">{a.categoria}</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{a.proveedor?.nombre || '-'}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{a.ultimo_precio_compra ? formatCurrency(a.ultimo_precio_compra) : '-'}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">{a.precio_venta ? formatCurrency(a.precio_venta) : '-'}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(a.fecha_actualizacion)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(a)} className="text-blue-600 hover:text-blue-700"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(a.id)} className="text-red-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No hay artículos</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h2 className="text-lg font-semibold mb-4">{editing ? 'Editar Artículo' : 'Nuevo Artículo'}</h2>
            <div className="grid grid-cols-2 gap-3">
              {[['nombre', 'Nombre *'], ['categoria', 'Categoría'], ['marca', 'Marca'], ['codigo_interno', 'Código Interno']].map(([f, l]) => (
                <div key={f}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{l}</label>
                  <input value={(form as Record<string, string>)[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Proveedor</label>
                <select value={form.proveedor_id} onChange={(e) => setForm({ ...form, proveedor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="">Sin proveedor</option>
                  {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Precio de Compra</label>
                <input type="number" value={form.ultimo_precio_compra} onChange={(e) => setForm({ ...form, ultimo_precio_compra: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Precio de Venta</label>
                <input type="number" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="0.00" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
              <button onClick={handleSave} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">{editing ? 'Guardar' : 'Crear'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
