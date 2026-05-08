# Finanzas MM

App web de gestión financiera. Cada cliente carga sus movimientos diarios y obtiene dashboards de saldo, ingresos, egresos y márgenes en tiempo real.

**Marca:** Matias Maressa
**Stack:** React + Vite + Tailwind + Supabase

---

## Funcionalidades (Fase 1 - MVP)

- Login con Google
- Onboarding: crear empresa con plan de cuentas básico pre-cargado
- Carga, edición y eliminación de movimientos
- Plan de cuentas personalizable (3 niveles jerárquicos)
- Dashboard con métricas del período: ingresos, egresos, ganancia, margen, saldo financiero
- Filtros por tipo de operación (cobrado, a cobrar, a pagar, pagado)
- Multi-tenant: cada usuario ve solo sus datos (Row Level Security)

## Próximas fases

- Fase 2: Reportes (flujo de fondos mensual, análisis económico, punto de equilibrio)
- Fase 3: Importación masiva desde Excel, exportaciones a PDF/Excel
- Fase 4: Multi-empresa por cuenta, usuarios secundarios

---

## Para correr el proyecto local

### 1. Cloná el repositorio

```bash
git clone https://github.com/matiasmaressapm-sketch/finanzas-mm.git
cd finanzas-mm
```

### 2. Instalá dependencias

```bash
npm install
```

### 3. Configurá variables de entorno

Copiá `.env.example` como `.env.local` y completá con tus credenciales de Supabase:

```bash
cp .env.example .env.local
```

Editá `.env.local`:

```
VITE_SUPABASE_URL=https://krbjcsrayqqurnovqqyw.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-acá
```

### 4. Asegurate de tener el schema en Supabase

Si todavía no corriste el schema en tu proyecto de Supabase, ejecutá el contenido de `supabase-schema.sql` en el SQL Editor de tu proyecto.

### 5. Configurá la URL de redirección en Supabase

En tu proyecto de Supabase → Authentication → URL Configuration:

- **Site URL:** `http://localhost:5173` (para desarrollo) o tu URL de Vercel (para producción)
- **Redirect URLs:** agregá ambas URLs

### 6. Corré la app

```bash
npm run dev
```

Abrí `http://localhost:5173`

---

## Deploy en Vercel

1. Andá a https://vercel.com y hacé login con tu cuenta de GitHub
2. Click en "Add New..." → "Project"
3. Importá el repo `finanzas-mm`
4. En "Environment Variables" agregá:
   - `VITE_SUPABASE_URL` = `https://krbjcsrayqqurnovqqyw.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = tu anon key
5. Click "Deploy"
6. Cuando termine, copiá la URL que te da Vercel (ej: `https://finanzas-mm.vercel.app`)
7. Agregá esa URL en Supabase → Authentication → URL Configuration → Redirect URLs
8. Agregá esa URL también en Google Cloud Console → APIs y servicios → Credenciales → tu cliente OAuth → URIs de redirección autorizados (con `/auth/v1/callback` al final, sobre el dominio de Supabase)

---

## Estructura del proyecto

```
finanzas-mm/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── DashboardView.jsx       # Métricas y resumen del período
│   │   ├── EmpresaSetup.jsx        # Onboarding inicial
│   │   ├── MovimientosView.jsx     # Lista y filtros de movimientos
│   │   ├── NuevoMovimientoForm.jsx # Modal de alta/edición
│   │   └── PlanCuentasView.jsx     # Editor del plan de cuentas
│   ├── lib/
│   │   └── supabase.js             # Cliente Supabase
│   ├── pages/
│   │   ├── Dashboard.jsx           # Layout con tabs
│   │   └── Login.jsx               # Pantalla de login
│   ├── App.jsx                     # Router
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Tailwind base
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── supabase-schema.sql             # Script de BD
├── tailwind.config.js
└── vite.config.js
```

---

## Identidad visual

- Color principal: `#EB2E00` (coral)
- Color acento: `#2C09FF` (azul eléctrico)
- Header oscuro: `#0d0d0d`
- Fondo: `#fafafa`
