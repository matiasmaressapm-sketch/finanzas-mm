import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (error) {
      alert('Error al iniciar sesión: ' + error.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-ink text-white p-8 text-center">
          <div className="text-2xl font-medium tracking-tight">matias maressa</div>
          <div className="text-xs text-gray-400 mt-1 tracking-wider uppercase">Finanzas</div>
        </div>
        <div className="p-8">
          <h1 className="text-xl font-medium mb-2">Bienvenido</h1>
          <p className="text-sm text-gray-600 mb-6">
            Iniciá sesión con tu cuenta de Google para continuar.
          </p>
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-coral text-white py-3 rounded-md font-medium hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Conectando...' : 'Continuar con Google'}
          </button>
          <p className="text-xs text-gray-500 mt-6 text-center">
            Al continuar aceptás los términos de uso del servicio.
          </p>
        </div>
      </div>
    </div>
  )
}
