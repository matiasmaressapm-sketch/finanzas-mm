import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import NuevoMovimientoForm from './NuevoMovimientoForm'

const TIPOS = { 1: 'Cobrado', 2: 'A cobrar', 3: 'A pagar', 4: 'Pagado' }
const COLORES_TIPO = {
  1: 'bg-green-50 text-green-700',
  2: 'bg-yellow-50 text-yellow-700',
  3: 'bg-orange-50 text-orange-700',
  4: 'bg-red-50 text-red-700',
}

export default function MovimientosView({ empresa }) {
  const [movimientos, setMovimientos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [filtroTipo, setFiltroTipo] = useState('')

  useEffect(() => {
    loadMovimientos()
  }, [empresa.id])

  async function loadMovimientos() {
    setLoading(true)
    const { data } = await supabase
      .from('movimientos')
      .select('*, plan_cuentas(nombre, codigo)')
      .eq('empresa_id', empresa.id)
      .order('fecha', { ascending: false })
      .limit(200)
    setMovimientos(data || [])
    setLoading(false)
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este movimiento?')) return
    const { error } = await supabase.from('movimientos').delete().eq('id', id)
    if (error) {
      alert('Error: ' + error.message)
    } else {
      loadMovimientos()
    }
  }

  const movimientosFiltrados = filtroTipo
    ? movimientos.filter(m => String(m.tipo_operacion) === filtroTipo)
    : movimientos

  const fmt = (n) => '$ ' + Math.round(Number(n)).toLocaleString('es-AR')

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <h1 className="text-lg font-medium">Movimientos</h1>
        <div className="flex gap-2">
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="border border-gray-300 rounded-md px-2 py-1.5 text-xs sm:text-sm focus:outline-none focus:border-coral"
          >
            <option value="">Todos los tipos</option>
            <option value="1">Cobrado</option>
            <option value="2">A cobrar</option>
            <option value="3">A pagar</option>
            <option value="4">Pagado</option>
          </select>
          <button
            onClick={() => { setEditando(null); setShowForm(true) }}
            className="bg-coral text-white text-xs sm:text-sm px-3 sm:px-4 py-1.5 rounded-md font-medium hover:opacity-90 whitespace-nowrap"
          >
            + Nuevo
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-500 text-sm">Cargando...</div>
        ) : movimientosFiltrados.length === 0 ? (
          <div className="p-6 text-center text-gray-500 text-sm">
            {filtroTipo ? 'No hay movimientos con ese filtro.' : 'Todavía no hay movimientos. Cargá el primero con el botón de arriba.'}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {movimientosFiltrados.map(m => (
              <div
                key={m.id}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer"
                onClick={() => { setEditando(m); setShowForm(true) }}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm truncate">{m.descripcion}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${COLORES_TIPO[m.tipo_operacion]}`}>
                        {TIPOS[m.tipo_operacion]}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(m.fecha + 'T00:00:00').toLocaleDateString('es-AR')}
                      {m.plan_cuentas && ` · ${m.plan_cuentas.codigo} ${m.plan_cuentas.nombre}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium text-sm whitespace-nowrap ${
                      m.tipo_operacion === 1 || m.tipo_operacion === 2 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {fmt(m.monto)}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); eliminar(m.id) }}
                      className="text-gray-300 hover:text-red-600 text-xs"
                      title="Eliminar"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <NuevoMovimientoForm
          empresa={empresa}
          movimiento={editando}
          onClose={() => { setShowForm(false); setEditando(null) }}
          onSaved={() => { setShowForm(false); setEditando(null); loadMovimientos() }}
        />
      )}
    </div>
  )
}
