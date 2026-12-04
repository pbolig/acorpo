-- =============================================================================
-- Migración incremental: Seguimiento de peso y Composición Corporal
-- Ejecutar en Supabase SQL Editor si ya habías corrido schema.sql anteriormente
-- =============================================================================

alter table public.profiles
  add column if not exists weight_reminder_days integer not null default 7
  check (weight_reminder_days between 1 and 90);

alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false;

-- Marcar como completado el onboarding para usuarios existentes que ya tienen registros cargados
update public.profiles p
set onboarding_completed = true
where exists (select 1 from public.food_logs f where f.user_id = p.id)
   or exists (select 1 from public.workout_logs w where w.user_id = p.id)
   or exists (select 1 from public.weekly_schedules s where s.user_id = p.id);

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

alter table public.body_composition_logs enable row level security;

drop policy if exists "body_composition_logs_all_own" on public.body_composition_logs;
create policy "body_composition_logs_all_own"
  on public.body_composition_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Ampliar restricciones de deportes y métricas para Elíptica y Fuerza detallada (series/kg)
alter table public.weekly_schedules
  drop constraint if exists weekly_schedules_sport_type_check;
alter table public.weekly_schedules
  add constraint weekly_schedules_sport_type_check
  check (sport_type in ('rowing_erg', 'rowing_water', 'cycling', 'running', 'elliptical', 'swimming', 'strength', 'hiit', 'walking', 'other'));

alter table public.weekly_schedules
  drop constraint if exists weekly_schedules_metric_mode_check;
alter table public.weekly_schedules
  add constraint weekly_schedules_metric_mode_check
  check (metric_mode in ('watts', 'split_500m', 'spm_rpe', 'speed_kmh', 'pace_km', 'elliptical_level', 'strength_sets', 'rpe', 'met'));

alter table public.workout_logs
  drop constraint if exists workout_logs_sport_type_check;
alter table public.workout_logs
  add constraint workout_logs_sport_type_check
  check (sport_type in ('rowing_erg', 'rowing_water', 'cycling', 'running', 'elliptical', 'swimming', 'strength', 'hiit', 'walking', 'other'));

alter table public.workout_logs
  drop constraint if exists workout_logs_metric_mode_check;
alter table public.workout_logs
  add constraint workout_logs_metric_mode_check
  check (metric_mode in ('watts', 'split_500m', 'spm_rpe', 'speed_kmh', 'pace_km', 'elliptical_level', 'strength_sets', 'rpe', 'met'));
