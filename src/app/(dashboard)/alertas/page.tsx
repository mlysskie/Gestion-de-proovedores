'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { AlertCircle, Info, AlertTriangle, CheckCircle } from 'lucide-react'

interface Alerta {
  id: string
  tipo: string
  titulo: string
  descripcion: string
  leida: boolean
  createdAt: string
}

const TIPO_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  error: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-100' },
  advertencia: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-100' },
  info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
}

export default function AlertasPage() {
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch('/api/alertas').then((r) => r.json()).then((d) => { setAlertas(d); setLoading(false) })
  }

  useEffect(() => { load() }, [])

  const marcarLeida = async (id: string) => {
    await fetch('/api/alertas', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    load()
  }

  const noLeidas = alertas.filter((a) => !a.leida).length

  return (
    <div>
      <Header title="Alertas" />
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-gray-700">Notificaciones</h2>
          {noLeidas > 0 && (
            <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full">
              {noLeidas} sin leer
            </span>
          )}
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm">Cargando...</div>
        ) : (
          <div className="space-y-3">
            {alertas.map((alerta) => {
              const config = TIPO_CONFIG[alerta.tipo] || TIPO_CONFIG.info
              const Icon = config.icon
              return (
                <div key={alerta.id} className={`flex items-start gap-4 p-4 rounded-xl border ${config.bg} ${alerta.leida ? 'opacity-60' : ''}`}>
                  <Icon size={20} className={`${config.color} mt-0.5 flex-shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{alerta.titulo}</p>
                        <p className="text-gray-600 text-sm mt-0.5">{alerta.descripcion}</p>
                        <p className="text-gray-400 text-xs mt-1">{new Date(alerta.createdAt).toLocaleDateString('es-AR')}</p>
                      </div>
                      {!alerta.leida && (
                        <button onClick={() => marcarLeida(alerta.id)}
                          className="flex-shrink-0 flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition-colors">
                          <CheckCircle size={14} />
                          Marcar leída
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            {alertas.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <CheckCircle size={40} className="mx-auto mb-3 text-gray-200" />
                <p>No hay alertas</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
