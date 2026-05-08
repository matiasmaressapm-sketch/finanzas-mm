import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function PlanCuentasView({ empresa }) {
  const [cuentas, setCuentas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState(null)

  useEffect(() => {
    loadCuentas()
  }, [empresa.id])

  async function loadCuentas() {
    setLoading(true)
    const { data } = await supabase
      .from('plan_cuentas')
      .select('*')
      .eq('empresa_id', empresa.id)
      .order('codigo')
    setCuentas(data || [])
    setLoading(false)
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar esta cuenta? Si tenés movimientos asociados, no se va a poder.')) return
    const { error } = await supabase.from('plan_cuentas').delete().eq('id', id)
    if (error) {
      alert('Error: ' + error.message + '\n\nTip: si la cuenta tiene movimientos, primero eliminá o reasigná esos movimientos.')
    } else {
      loadCuentas()
    }
  }

  const ingresos = cuentas.filter(c => c.tipo === 'ingreso')
  const egresos = cuentas.filter(c => c.tipo === 'egreso')

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <div>
          <h1 className="text-lg font-medium">Plan de cuentas</h1>
          <p className="text-xs text-gray-500">Categorías para clasificar tus movimientos</p>
        </div>
        <button
          onClick={() => { setEditando(null); setShowForm(true) }}
          className="bg-coral text-white text-xs sm:text-sm px-3 sm:px-4 py-1.5 rounded-md font-medium hover:opacity-90 whitespace-nowrap"
        >
          + Nueva cuenta
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6 text-center text-gray-500 text-sm">
          Cargando...
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          <CuentasList
            titulo="Ingresos"
            cuentas={ingresos}
            color="border-coral"
            onEdit={(c) => { setEditando(c); setShowForm(true) }}
            onDelete={eliminar}
          />
          <CuentasList
            titulo="Egresos"
            cuentas={egresos}
            color="border-electric"
            onEdit={(c) => { setEditando(c); setShowForm(true) }}
            onDelete={eliminar}
          />
        </div>
      )}

      {showForm && (
        <CuentaForm
          empresa={empresa}
          cuenta={editando}
          cuentas={cuentas}
          onClose={() => { setShowForm(false); setEditando(null) }}
          onSaved={() => { setShowForm(false); setEditando(null); loadCuentas() }}
        />
      )}
    </div>
  )
}

function CuentasList({ titulo, cuentas, color, onEdit, onDelete }) {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 border-l-[3px] ${color} overflow-hidden`}>
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-sm font-medium">{titulo}</h2>
      </div>
      {cuentas.length === 0 ? (
        <div className="p-4 text-xs text-gray-500">Sin cuentas todavía.</div>
      ) : (
        <div className="divide-y divide-gray-100">
          {cuentas.map(c => (
            <div key={c.id} className="px-4 py-2.5 flex justify-between items-center hover:bg-gray-50">
              <div className="flex-1 min-w-0">
                <div className={`text-sm ${c.nivel === 1 ? 'font-medium' : c.nivel === 2 ? 'pl-2' : 'pl-4 text-gray-700'}`}>
                  <span className="text-xs text-gray-500 mr-2">{c.codigo}</span>
                  {c.nombre}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => onEdit(c)} className="text-xs text-gray-400 hover:text-gray-700">Editar</button>
                <button onClick={() => onDelete(c.id)} className="text-xs text-gray-300 hover:text-red-600">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CuentaForm({ empresa, cuenta, cuentas, onClose, onSaved }) {
  const [form, setForm] = useState({
    codigo: cuenta?.codigo || '',
    nombre: cuenta?.nombre || '',
    nivel: cuenta?.nivel || 2,
    tipo: cuenta?.tipo || 'egreso',
  })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const payload = {
      empresa_id: empresa.id,
      codigo: form.codigo,
      nombre: form.nombre,
      nivel: Number(form.nivel),
      tipo: form.tipo,
    }

    let error
    if (cuenta) {
      ({ error } = await supabase.from('plan_cuentas').update(payload).eq('id', cuenta.id))
    } else {
      ({ error } = await supabase.from('plan_cuentas').insert(payload))
    }

    if (error) {
      alert('Error: ' + error.message)
      setSaving(false)
      return
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium">
            {cuenta ? 'Editar cuenta' : 'Nueva cuenta'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Código</label>
            <input
              type="text"
              required
              value={form.codigo}
              onChange={e => setForm({ ...form, codigo: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
              placeholder="Ej: 21100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Nombre</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
              placeholder="Ej: Alquiler"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Tipo</label>
            <select
              value={form.tipo}
              onChange={e => setForm({ ...form, tipo: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
            >
              <option value="ingreso">Ingreso</option>
              <option value="egreso">Egreso</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Nivel</label>
            <select
              value={form.nivel}
              onChange={e => setForm({ ...form, nivel: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
            >
              <option value="1">1 - Principal (categoría grande)</option>
              <option value="2">2 - Secundaria (subcategoría)</option>
              <option value="3">3 - Terciaria (detalle)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-coral text-white py-2.5 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Guardando...' : (cuenta ? 'Actualizar' : 'Crear cuenta')}
          </button>
        </form>
      </div>
    </div>
  )
}
