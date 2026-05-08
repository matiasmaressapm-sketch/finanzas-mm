import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import EmpresaSetup from '../components/EmpresaSetup'
import DashboardView from '../components/DashboardView'
import MovimientosView from '../components/MovimientosView'
import PlanCuentasView from '../components/PlanCuentasView'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [empresa, setEmpresa] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    loadUserAndEmpresa()
  }, [])

  async function loadUserAndEmpresa() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    const { data: empresas } = await supabase.from('empresas').select('*').limit(1)
    if (empresas && empresas.length > 0) setEmpresa(empresas[0])
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-sm text-gray-500">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-ink text-white px-4 sm:px-6 py-3 flex justify-between items-center">
        <div>
          <div className="text-sm font-medium">matias maressa</div>
          <div className="text-[10px] text-gray-400 tracking-wider uppercase">
            Finanzas {empresa && `· ${empresa.nombre}`}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 hidden sm:inline">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-white transition"
          >
            Salir
          </button>
        </div>
      </header>

      {!empresa ? (
        <EmpresaSetup onCreated={loadUserAndEmpresa} />
      ) : (
        <>
          <nav className="bg-white border-b border-gray-200 px-2 sm:px-6 overflow-x-auto">
            <div className="flex gap-0">
              <Tab id="dashboard" label="Dashboard" active={activeTab} onClick={setActiveTab} />
              <Tab id="movimientos" label="Movimientos" active={activeTab} onClick={setActiveTab} />
              <Tab id="cuentas" label="Plan de cuentas" active={activeTab} onClick={setActiveTab} />
            </div>
          </nav>

          {activeTab === 'dashboard' && <DashboardView empresa={empresa} />}
          {activeTab === 'movimientos' && <MovimientosView empresa={empresa} />}
          {activeTab === 'cuentas' && <PlanCuentasView empresa={empresa} />}
        </>
      )}
    </div>
  )
}

function Tab({ id, label, active, onClick }) {
  const isActive = active === id
  return (
    <button
      onClick={() => onClick(id)}
      className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition ${
        isActive
          ? 'border-b-2 border-coral text-gray-900 font-medium'
          : 'text-gray-500 hover:text-gray-900'
      }`}
    >
      {label}
    </button>
  )
}
