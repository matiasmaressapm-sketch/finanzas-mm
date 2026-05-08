import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function NuevoMovimientoForm({ empresa, movimiento, onClose, onSaved }) {
  const [cuentas, setCuentas] = useState([])
  const [form, setForm] = useState({
    fecha: movimiento?.fecha || new Date().toISOString().split('T')[0],
    descripcion: movimiento?.descripcion || '',
    cuenta_id: movimiento?.cuenta_id || '',
    monto: movimiento?.monto || '',
    tipo_operacion: movimiento?.tipo_operacion || 1,
    fecha_pago_cobro: movimiento?.fecha_pago_cobro || '',
    notas: movimiento?.notas || '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('plan_cuentas')
      .select('*')
      .eq('empresa_id', empresa.id)
      .eq('activo', true)
      .order('codigo')
      .then(({ data }) => setCuentas(data || []))
  }, [empresa.id])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const payload = {
      empresa_id: empresa.id,
      fecha: form.fecha,
      descripcion: form.descripcion,
      cuenta_id: form.cuenta_id,
      monto: Number(form.monto),
      tipo_operacion: Number(form.tipo_operacion),
      fecha_pago_cobro: form.fecha_pago_cobro || null,
      notas: form.notas || null,
    }

    let error
    if (movimiento) {
      ({ error } = await supabase.from('movimientos').update(payload).eq('id', movimiento.id))
    } else {
      ({ error } = await supabase.from('movimientos').insert(payload))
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
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium">
            {movimiento ? 'Editar movimiento' : 'Nuevo movimiento'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Fecha"
            type="date"
            value={form.fecha}
            onChange={v => setForm({ ...form, fecha: v })}
            required
          />
          <Input
            label="Descripción"
            value={form.descripcion}
            onChange={v => setForm({ ...form, descripcion: v })}
            required
            placeholder="Ej: Honorarios consultorio"
          />
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Cuenta</label>
            <select
              required
              value={form.cuenta_id}
              onChange={e => setForm({ ...form, cuenta_id: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
            >
              <option value="">Elegí una cuenta</option>
              {cuentas.map(c => (
                <option key={c.id} value={c.id}>
                  {c.codigo} - {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Monto"
            type="number"
            step="0.01"
            min="0"
            value={form.monto}
            onChange={v => setForm({ ...form, monto: v })}
            required
            placeholder="0.00"
          />
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Tipo de operación</label>
            <select
              value={form.tipo_operacion}
              onChange={e => setForm({ ...form, tipo_operacion: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
            >
              <option value="1">Cobrado (entró plata)</option>
              <option value="2">A cobrar (factura emitida pero no cobrada)</option>
              <option value="3">A pagar (factura recibida pero no pagada)</option>
              <option value="4">Pagado (salió plata)</option>
            </select>
          </div>
          <Input
            label="Fecha de pago/cobro (opcional)"
            type="date"
            value={form.fecha_pago_cobro}
            onChange={v => setForm({ ...form, fecha_pago_cobro: v })}
          />
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Notas (opcional)</label>
            <textarea
              value={form.notas}
              onChange={e => setForm({ ...form, notas: e.target.value })}
              rows={2}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-coral text-white py-2.5 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Guardando...' : (movimiento ? 'Actualizar' : 'Guardar movimiento')}
          </button>
        </form>
      </div>
    </div>
  )
}

function Input({ label, value, onChange, type = 'text', ...rest }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1 text-gray-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
        {...rest}
      />
    </div>
  )
}
