import { useState } from 'react'
import { supabase } from '../lib/supabase'

const PLAN_BASICO = [
  { codigo: '10000', nombre: 'INGRESOS', nivel: 1, tipo: 'ingreso' },
  { codigo: '11000', nombre: 'Honorarios', nivel: 2, tipo: 'ingreso' },
  { codigo: '12000', nombre: 'Otros ingresos', nivel: 2, tipo: 'ingreso' },
  { codigo: '20000', nombre: 'EGRESOS', nivel: 1, tipo: 'egreso' },
  { codigo: '21000', nombre: 'Costos fijos', nivel: 2, tipo: 'egreso' },
  { codigo: '21100', nombre: 'Alquiler', nivel: 3, tipo: 'egreso' },
  { codigo: '21200', nombre: 'Servicios (luz, agua, internet)', nivel: 3, tipo: 'egreso' },
  { codigo: '22000', nombre: 'Costos variables', nivel: 2, tipo: 'egreso' },
  { codigo: '22100', nombre: 'Insumos', nivel: 3, tipo: 'egreso' },
  { codigo: '23000', nombre: 'Sueldos', nivel: 2, tipo: 'egreso' },
  { codigo: '24000', nombre: 'Impuestos', nivel: 2, tipo: 'egreso' },
  { codigo: '25000', nombre: 'Otros egresos', nivel: 2, tipo: 'egreso' },
]

export default function EmpresaSetup({ onCreated }) {
  const [nombre, setNombre] = useState('')
  const [rubro, setRubro] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    const { data: empresa, error } = await supabase
      .from('empresas')
      .insert({ user_id: user.id, nombre, rubro })
      .select()
      .single()

    if (error) {
      alert('Error: ' + error.message)
      setSaving(false)
      return
    }

    const cuentas = PLAN_BASICO.map(c => ({ ...c, empresa_id: empresa.id }))
    const { error: errCuentas } = await supabase.from('plan_cuentas').insert(cuentas)
    if (errCuentas) {
      console.error('Error creando plan de cuentas:', errCuentas)
    }

    onCreated()
  }

  return (
    <div className="max-w-md mx-auto p-4 sm:p-6 mt-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-2">Creá tu empresa</h2>
        <p className="text-sm text-gray-600 mb-6">
          Para empezar a usar la app, contanos sobre tu negocio. Vamos a generar un plan de cuentas básico que después podés personalizar.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Nombre de la empresa</label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
              placeholder="Ej: Consultorio Mauro"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Rubro</label>
            <input
              type="text"
              value={rubro}
              onChange={(e) => setRubro(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-coral"
              placeholder="Ej: Salud, Consultoría, Servicios"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-coral text-white py-2.5 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Creando...' : 'Crear empresa'}
          </button>
        </form>
      </div>
    </div>
  )
}
