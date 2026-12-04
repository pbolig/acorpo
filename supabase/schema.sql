-- =============================================================================
-- ACORPO — Esquema de Base de Datos (Supabase / PostgreSQL)
-- Ejecutar en: Supabase Dashboard > SQL Editor > New Query
-- =============================================================================

-- Extensiones útiles
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Función reutilizable para actualizar updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- 1. TABLA: profiles (Perfil Biométrico y Objetivo)
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  age integer not null default 30 check (age between 10 and 120),
  biological_sex text not null default 'male' check (biological_sex in ('male', 'female')),
  height_cm numeric(5, 2) not null default 175 check (height_cm between 80 and 250),
  weight_kg numeric(5, 2) not null default 75 check (weight_kg between 25 and 350),
  body_fat_pct numeric(4, 1) check (body_fat_pct is null or (body_fat_pct between 2 and 70)),
  activity_level text not null default 'lightly_active'
    check (activity_level in ('sedentary', 'lightly_active', 'moderately_active', 'very_active')),
  goal text not null default 'maintenance'
    check (goal in ('deficit', 'maintenance', 'surplus')),
  goal_delta_kcal integer not null default 0 check (goal_delta_kcal between -1500 and 1500),
  weight_reminder_days integer not null default 7 check (weight_reminder_days between 1 and 90),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Crear perfil automáticamente al registrarse un nuevo usuario en Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 2. TABLA: favorite_foods (Comidas Frecuentes / Favoritas)
-- =============================================================================
create table if not exists public.favorite_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  food_name text not null,
  default_quantity numeric(8, 2) not null default 1 check (default_quantity > 0),
  unit text not null default 'porción',
  grams numeric(8, 2) not null check (grams > 0),
  calories numeric(8, 2) not null check (calories >= 0),
  protein_g numeric(7, 2) not null default 0 check (protein_g >= 0),
  carbs_g numeric(7, 2) not null default 0 check (carbs_g >= 0),
  fat_g numeric(7, 2) not null default 0 check (fat_g >= 0),
  default_meal_slot text
    check (default_meal_slot is null or default_meal_slot in ('desayuno', 'colacion', 'almuerzo', 'merienda', 'cena')),
  created_at timestamptz not null default now()
);

create index if not exists idx_favorite_foods_user on public.favorite_foods (user_id);

-- =============================================================================
-- 3. TABLA: food_logs (Ingesta Diaria en 5 Momentos)
-- =============================================================================
create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  meal_slot text not null
    check (meal_slot in ('desayuno', 'colacion', 'almuerzo', 'merienda', 'cena')),
  food_name text not null,
  quantity numeric(8, 2) not null default 1 check (quantity > 0),
  unit text not null default 'porción',
  grams numeric(8, 2) not null check (grams > 0),
  calories numeric(8, 2) not null check (calories >= 0),
  protein_g numeric(7, 2) not null default 0 check (protein_g >= 0),
  carbs_g numeric(7, 2) not null default 0 check (carbs_g >= 0),
  fat_g numeric(7, 2) not null default 0 check (fat_g >= 0),
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_food_logs_user_date on public.food_logs (user_id, log_date);
create index if not exists idx_food_logs_user_slot on public.food_logs (user_id, log_date, meal_slot);

-- =============================================================================
-- 4. TABLA: weekly_schedules (Planificador Semanal Lunes a Domingo)
-- =============================================================================
create table if not exists public.weekly_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 1 and 7), -- 1 = Lunes, 7 = Domingo
  sport_type text not null
    check (sport_type in ('rowing_erg', 'rowing_water', 'cycling', 'running', 'elliptical', 'swimming', 'strength', 'hiit', 'walking', 'other')),
  title text not null,
  duration_min numeric(6, 2) not null check (duration_min > 0),
  weekly_frequency smallint not null default 1 check (weekly_frequency between 1 and 14),
  metric_mode text not null
    check (metric_mode in ('watts', 'split_500m', 'spm_rpe', 'speed_kmh', 'pace_km', 'elliptical_level', 'strength_sets', 'rpe', 'met')),
  metrics jsonb not null default '{}'::jsonb,
  estimated_kcal numeric(8, 2) not null check (estimated_kcal >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_weekly_schedules_updated_at on public.weekly_schedules;
create trigger trg_weekly_schedules_updated_at
  before update on public.weekly_schedules
  for each row execute function public.set_updated_at();

create index if not exists idx_weekly_schedules_user_day on public.weekly_schedules (user_id, day_of_week);

-- =============================================================================
-- 5. TABLA: workout_logs (Registro Real Diario de Actividad y Gasto Deportivo)
-- =============================================================================
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  schedule_id uuid references public.weekly_schedules(id) on delete set null,
  log_date date not null default current_date,
  sport_type text not null
    check (sport_type in ('rowing_erg', 'rowing_water', 'cycling', 'running', 'elliptical', 'swimming', 'strength', 'hiit', 'walking', 'other')),
  title text not null,
  duration_min numeric(6, 2) not null check (duration_min > 0),
  weekly_frequency smallint not null default 1 check (weekly_frequency between 1 and 14),
  metric_mode text not null
    check (metric_mode in ('watts', 'split_500m', 'spm_rpe', 'speed_kmh', 'pace_km', 'elliptical_level', 'strength_sets', 'rpe', 'met')),
  metrics jsonb not null default '{}'::jsonb,
  calories_burned numeric(8, 2) not null check (calories_burned >= 0),
  avg_watts numeric(6, 1),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_logs_user_date on public.workout_logs (user_id, log_date);

-- =============================================================================
-- 6. TABLA: body_composition_logs (Pesajes y Estudios de Composición Corporal)
-- Antropometría ISAK (5 componentes), Bioimpedancia o DEXA
-- =============================================================================
create table if not exists public.body_composition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_at date not null default current_date,
  study_type text not null default 'antropometria'
    check (study_type in ('bascula', 'antropometria', 'bioimpedancia', 'dexa')),
  weight_kg numeric(5, 2) not null check (weight_kg between 25 and 350),
  fat_mass_pct numeric(4, 1) check (fat_mass_pct is null or (fat_mass_pct between 1 and 75)),
  muscle_mass_pct numeric(4, 1) check (muscle_mass_pct is null or (muscle_mass_pct between 10 and 75)),
  bone_mass_pct numeric(4, 1) check (bone_mass_pct is null or (bone_mass_pct between 3 and 30)),
  residual_mass_pct numeric(4, 1) check (residual_mass_pct is null or (residual_mass_pct between 5 and 40)),
  skin_mass_pct numeric(4, 1) check (skin_mass_pct is null or (skin_mass_pct between 1 and 15)),
  water_pct numeric(4, 1) check (water_pct is null or (water_pct between 20 and 85)),
  visceral_fat_level numeric(4, 1) check (visceral_fat_level is null or (visceral_fat_level between 1 and 59)),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_body_composition_user_date
  on public.body_composition_logs (user_id, measured_at desc);

-- =============================================================================
-- 7. SEGURIDAD: Row Level Security (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.favorite_foods enable row level security;
alter table public.food_logs enable row level security;
alter table public.weekly_schedules enable row level security;
alter table public.workout_logs enable row level security;
alter table public.body_composition_logs enable row level security;

-- Políticas: profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Políticas: favorite_foods
drop policy if exists "favorite_foods_all_own" on public.favorite_foods;
create policy "favorite_foods_all_own"
  on public.favorite_foods for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Políticas: food_logs
drop policy if exists "food_logs_all_own" on public.food_logs;
create policy "food_logs_all_own"
  on public.food_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Políticas: weekly_schedules
drop policy if exists "weekly_schedules_all_own" on public.weekly_schedules;
create policy "weekly_schedules_all_own"
  on public.weekly_schedules for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Políticas: workout_logs
drop policy if exists "workout_logs_all_own" on public.workout_logs;
create policy "workout_logs_all_own"
  on public.workout_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Políticas: body_composition_logs
drop policy if exists "body_composition_logs_all_own" on public.body_composition_logs;
create policy "body_composition_logs_all_own"
  on public.body_composition_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
