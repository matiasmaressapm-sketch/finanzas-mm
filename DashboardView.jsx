import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function DashboardView({ empresa }) {
  const [movimientos, setMovimientos] = useState([])
  const [loading, setLoading] = useState(true)
  const [periodo, setPeriodo] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })

  useEffect(() => {
    loadMovimientos()
  }, [empresa.id, periodo])

  async function loadMovimientos() {
    setLoading(true)
    const [year, month] = periodo.split('-').map(Number)
    const inicio = `${year}-${String(month).padStart(2, '0')}-01`
    const finDate = new Date(year, month, 0)
    const fin = `${finDate.getFullYear()}-${String(finDate.getMonth() + 1).padStart(2, '0')}-${String(finDate.getDate()).padStart(2, '0')}`

    const { data } = await supabase
      .from('movimientos')
      .select('*, plan_cuentas(nombre, codigo, tipo)')
      .eq('empresa_id', empresa.id)
      .gte('fecha', inicio)
      .lte('fecha', fin)
      .order('fecha', { ascending: false })

    setMovimientos(data || [])
    setLoading(false)
  }

  // Cálculos económicos (cobrado/pagado)
  const ingresos = movimientos
    .filter(m => m.tipo_operacion === 1 || m.tipo_operacion === 2)
    .reduce((sum, m) => sum + Number(m.monto), 0)

  const egresos = movimientos
    .filter(m => m.tipo_operacion === 3 || m.tipo_operacion === 4)
    .reduce((sum, m) => sum + Number(m.monto), 0)

  // Cálculos financieros (solo lo efectivamente cobrado/pagado)
  const cobrado = movimientos.filter(m => m.tipo_operacion === 1).reduce((s, m) => s + Number(m.monto), 0)
  const pagado = movimientos.filter(m => m.tipo_operacion === 4).reduce((s, m) => s + Number(m.monto), 0)
  const saldoFinanciero = cobrado - pagado

  const ganancia = ingresos - egresos
  const margen = ingresos > 0 ? ((ganancia / ingresos) * 100).toFixed(1) : '0.0'

  const fmt = (n) => '$ ' + Math.round(Number(n)).toLocaleString('es-AR')
  const fmtCorto = (n) => {
    const abs = Math.abs(n)
    if (abs >= 1_000_000) return '$ ' + (n / 1_000_000).toFixed(1) + 'M'
    if (abs >= 1_000) return '$ ' + (n / 1_000).toFixed(0) + 'K'
    return fmt(n)
  }

  const periodLabel = new Date(periodo + '-01').toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-lg font-medium">Dashboard</h1>
          <p className="text-xs text-gray-500 capitalize">{periodLabel}</p>
        </div>
        <input
          type="month"
          value={periodo}
          onChange={(e) => setPeriodo(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-xs sm:text-sm focus:outline-none focus:border-coral"
        />
      </div>

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Cargando...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4">
            <Card label="Ingresos" value={fmtCorto(ingresos)} accent="border-coral" />
            <Card label="Egresos" value={fmtCorto(egresos)} accent="border-electric" />
            <Card label="Ganancia" value={fmtCorto(ganancia)} accent="border-coral" />
            <Card label="Margen" value={`${margen}%`} accent="border-gray-400" />
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
            <h2 className="text-sm font-medium mb-3">Saldo financiero del período</h2>
            <div className="flex items-baseline gap-2">
              <div className={`text-2xl font-medium ${saldoFinanciero >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {fmt(saldoFinanciero)}
              </div>
            </div>
            <div className="flex gap-4 mt-3 text-xs text-gray-600">
              <span>↑ Cobrado: {fmtCorto(cobrado)}</span>
              <span>↓ Pagado: {fmtCorto(pagado)}</span>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-medium mb-3">Resumen</h2>
            {movimientos.length === 0 ? (
              <p className="text-sm text-gray-500">
                No hay movimientos en este período. Andá a la pestaña "Movimientos" para cargar uno.
              </p>
            ) : (
              <p className="text-sm text-gray-600">
                {movimientos.length} {movimientos.length === 1 ? 'movimiento cargado' : 'movimientos cargados'} en {periodLabel}.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function Card({ label, value, accent }) {
  return (
    <div className={`bg-white rounded-md border border-gray-200 p-3 border-l-[3px] ${accent}`}>
      <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">{label}</div>
      <div className="text-sm sm:text-base font-medium">{value}</div>
    </div>
  )
}
