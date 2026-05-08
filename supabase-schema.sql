-- ============================================================
-- FINANZAS MM · Schema completo
-- Ejecutar este script en el SQL Editor de Supabase
-- (Si ya lo corriste antes, no hace falta correrlo de nuevo)
-- ============================================================

-- 1. EMPRESAS
create table if not exists public.empresas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  rubro text,
  moneda text default 'ARS',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. PLAN DE CUENTAS
create table if not exists public.plan_cuentas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  codigo text not null,
  nombre text not null,
  nivel int not null check (nivel in (1, 2, 3)),
  parent_id uuid references public.plan_cuentas(id) on delete cascade,
  tipo text check (tipo in ('ingreso', 'egreso')) not null,
  activo boolean default true,
  created_at timestamptz default now(),
  unique(empresa_id, codigo)
);

-- 3. MOVIMIENTOS
create table if not exists public.movimientos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  fecha date not null,
  descripcion text not null,
  cuenta_id uuid not null references public.plan_cuentas(id),
  monto numeric(15, 2) not null,
  tipo_operacion int not null check (tipo_operacion in (1, 2, 3, 4)),
  fecha_factura date,
  comprobante text,
  fecha_pago_cobro date,
  notas text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. PARAMETROS ECONOMICOS
create table if not exists public.parametros_economicos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  periodo date not null,
  sesiones int default 0,
  precio_promedio numeric(15, 2) default 0,
  costos_variables_unitarios numeric(15, 2) default 0,
  notas text,
  created_at timestamptz default now(),
  unique(empresa_id, periodo)
);

-- ÍNDICES
create index if not exists idx_empresas_user on public.empresas(user_id);
create index if not exists idx_plan_cuentas_empresa on public.plan_cuentas(empresa_id);
create index if not exists idx_plan_cuentas_parent on public.plan_cuentas(parent_id);
create index if not exists idx_movimientos_empresa on public.movimientos(empresa_id);
create index if not exists idx_movimientos_fecha on public.movimientos(fecha desc);
create index if not exists idx_movimientos_cuenta on public.movimientos(cuenta_id);
create index if not exists idx_parametros_empresa_periodo on public.parametros_economicos(empresa_id, periodo);

-- ROW LEVEL SECURITY
alter table public.empresas enable row level security;
alter table public.plan_cuentas enable row level security;
alter table public.movimientos enable row level security;
alter table public.parametros_economicos enable row level security;

-- Borrar políticas previas si existen (para que sea idempotente)
drop policy if exists "Users see own empresas" on public.empresas;
drop policy if exists "Users insert own empresas" on public.empresas;
drop policy if exists "Users update own empresas" on public.empresas;
drop policy if exists "Users delete own empresas" on public.empresas;

create policy "Users see own empresas" on public.empresas for select using (auth.uid() = user_id);
create policy "Users insert own empresas" on public.empresas for insert with check (auth.uid() = user_id);
create policy "Users update own empresas" on public.empresas for update using (auth.uid() = user_id);
create policy "Users delete own empresas" on public.empresas for delete using (auth.uid() = user_id);

drop policy if exists "Users see own plan_cuentas" on public.plan_cuentas;
drop policy if exists "Users insert own plan_cuentas" on public.plan_cuentas;
drop policy if exists "Users update own plan_cuentas" on public.plan_cuentas;
drop policy if exists "Users delete own plan_cuentas" on public.plan_cuentas;

create policy "Users see own plan_cuentas" on public.plan_cuentas for select
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users insert own plan_cuentas" on public.plan_cuentas for insert
  with check (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users update own plan_cuentas" on public.plan_cuentas for update
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users delete own plan_cuentas" on public.plan_cuentas for delete
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));

drop policy if exists "Users see own movimientos" on public.movimientos;
drop policy if exists "Users insert own movimientos" on public.movimientos;
drop policy if exists "Users update own movimientos" on public.movimientos;
drop policy if exists "Users delete own movimientos" on public.movimientos;

create policy "Users see own movimientos" on public.movimientos for select
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users insert own movimientos" on public.movimientos for insert
  with check (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users update own movimientos" on public.movimientos for update
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users delete own movimientos" on public.movimientos for delete
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));

drop policy if exists "Users see own parametros" on public.parametros_economicos;
drop policy if exists "Users insert own parametros" on public.parametros_economicos;
drop policy if exists "Users update own parametros" on public.parametros_economicos;
drop policy if exists "Users delete own parametros" on public.parametros_economicos;

create policy "Users see own parametros" on public.parametros_economicos for select
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users insert own parametros" on public.parametros_economicos for insert
  with check (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users update own parametros" on public.parametros_economicos for update
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "Users delete own parametros" on public.parametros_economicos for delete
  using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
