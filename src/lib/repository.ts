import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  createInitialBodyCompositionLogs,
  createInitialFavoriteFoods,
  createInitialFoodLogs,
  createInitialProfile,
  createInitialWeeklySchedule,
  createInitialWorkoutLogs,
} from '@/lib/seed-data';
import type {
  BodyCompositionLog,
  FavoriteFood,
  FoodLogItem,
  UserProfile,
  WeeklyScheduleItem,
  WorkoutLogItem,
} from '@/types/metabolic';

export interface MetabolicAppState {
  profile: UserProfile;
  foodLogs: FoodLogItem[];
  favoriteFoods: FavoriteFood[];
  weeklySchedules: WeeklyScheduleItem[];
  workoutLogs: WorkoutLogItem[];
  bodyCompositionLogs: BodyCompositionLog[];
  storageMode: 'supabase' | 'local';
  userEmail: string | null;
}

const LOCAL_STORAGE_KEY = 'acorpo_metabolic_state_v1';

export interface LocalBackupSnapshot {
  profile: UserProfile;
  foodLogs: FoodLogItem[];
  favoriteFoods: FavoriteFood[];
  weeklySchedules: WeeklyScheduleItem[];
  workoutLogs: WorkoutLogItem[];
  bodyCompositionLogs: BodyCompositionLog[];
}

/** Lee si existen datos guardados previamente en Modo Local (localStorage) de este navegador */
export function getRecoverableLocalState(): LocalBackupSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalBackupSnapshot>;
    const foodLogs = parsed.foodLogs ?? [];
    const workoutLogs = parsed.workoutLogs ?? [];
    const weeklySchedules = parsed.weeklySchedules ?? [];
    const favoriteFoods = parsed.favoriteFoods ?? [];
    const bodyCompositionLogs = parsed.bodyCompositionLogs ?? [];
    if (
      foodLogs.length === 0 &&
      workoutLogs.length === 0 &&
      weeklySchedules.length === 0
    ) {
      return null;
    }
    return {
      profile: {
        ...createInitialProfile(),
        ...(parsed.profile ?? {}),
      },
      foodLogs,
      favoriteFoods,
      weeklySchedules,
      workoutLogs,
      bodyCompositionLogs,
    };
  } catch {
    return null;
  }
}

export function clearRecoverableLocalState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // Ignorar
  }
}

function readLocalState(): MetabolicAppState {
  if (typeof window === 'undefined') {
    return {
      profile: createInitialProfile(),
      foodLogs: createInitialFoodLogs(),
      favoriteFoods: createInitialFavoriteFoods(),
      weeklySchedules: createInitialWeeklySchedule(),
      workoutLogs: createInitialWorkoutLogs(),
      bodyCompositionLogs: createInitialBodyCompositionLogs(),
      storageMode: 'local',
      userEmail: null,
    };
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MetabolicAppState>;
      const defaultProfile = createInitialProfile();
      return {
        profile: {
          ...defaultProfile,
          ...(parsed.profile ?? {}),
          weightReminderDays: parsed.profile?.weightReminderDays ?? 7,
          onboardingCompleted: parsed.profile?.onboardingCompleted ?? true,
        },
        foodLogs: parsed.foodLogs ?? createInitialFoodLogs(),
        favoriteFoods: parsed.favoriteFoods ?? createInitialFavoriteFoods(),
        weeklySchedules: parsed.weeklySchedules ?? createInitialWeeklySchedule(),
        workoutLogs: parsed.workoutLogs ?? createInitialWorkoutLogs(),
        bodyCompositionLogs:
          parsed.bodyCompositionLogs ?? createInitialBodyCompositionLogs(),
        storageMode: 'local',
        userEmail: null,
      };
    }
  } catch {
    // Fallback al seed inicial si localStorage falla
  }

  const seeded: MetabolicAppState = {
    profile: createInitialProfile(),
    foodLogs: createInitialFoodLogs(),
    favoriteFoods: createInitialFavoriteFoods(),
    weeklySchedules: createInitialWeeklySchedule(),
    workoutLogs: createInitialWorkoutLogs(),
    bodyCompositionLogs: createInitialBodyCompositionLogs(),
    storageMode: 'local',
    userEmail: null,
  };
  saveLocalState(seeded);
  return seeded;
}

export function saveLocalState(state: Omit<MetabolicAppState, 'storageMode' | 'userEmail'>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota
  }
}

export async function loadAppState(): Promise<MetabolicAppState> {
  if (!isSupabaseConfigured()) {
    return readLocalState();
  }

  const supabase = createClient();
  if (!supabase) return readLocalState();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return readLocalState();
  }

  const [profileRes, foodsRes, favsRes, schedRes, workoutsRes, bodyRes] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase
        .from('food_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true }),
      supabase
        .from('favorite_foods')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('weekly_schedules')
        .select('*')
        .eq('user_id', user.id)
        .order('day_of_week', { ascending: true }),
      supabase
        .from('workout_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('log_date', { ascending: false }),
      supabase
        .from('body_composition_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('measured_at', { ascending: true }),
    ]);

  const hasExistingData =
    (foodsRes.data?.length ?? 0) > 0 ||
    (schedRes.data?.length ?? 0) > 0 ||
    (workoutsRes.data?.length ?? 0) > 0 ||
    (bodyRes.data?.length ?? 0) > 0;

  const p = profileRes.data;
  const profile: UserProfile = p
    ? {
        id: p.id,
        fullName: p.full_name ?? '',
        age: Number(p.age),
        biologicalSex: p.biological_sex,
        heightCm: Number(p.height_cm),
        weightKg: Number(p.weight_kg),
        bodyFatPct: p.body_fat_pct !== null ? Number(p.body_fat_pct) : null,
        activityLevel: p.activity_level,
        goal: p.goal,
        goalDeltaKcal: Number(p.goal_delta_kcal ?? 0),
        weightReminderDays: Number(p.weight_reminder_days ?? 7),
        onboardingCompleted:
          Boolean(p.onboarding_completed) || hasExistingData,
      }
    : {
        ...createInitialProfile(),
        id: user.id,
        onboardingCompleted: hasExistingData,
      };

  const foodLogs: FoodLogItem[] = (foodsRes.data ?? []).map((row) => ({
    id: row.id,
    logDate: row.log_date,
    mealSlot: row.meal_slot,
    foodName: row.food_name,
    quantity: Number(row.quantity),
    unit: row.unit,
    grams: Number(row.grams),
    calories: Number(row.calories),
    proteinG: Number(row.protein_g),
    carbsG: Number(row.carbs_g),
    fatG: Number(row.fat_g),
    isFavorite: Boolean(row.is_favorite),
  }));

  const favoriteFoods: FavoriteFood[] = (favsRes.data ?? []).map((row) => ({
    id: row.id,
    foodName: row.food_name,
    defaultQuantity: Number(row.default_quantity),
    unit: row.unit,
    grams: Number(row.grams),
    calories: Number(row.calories),
    proteinG: Number(row.protein_g),
    carbsG: Number(row.carbs_g),
    fatG: Number(row.fat_g),
    defaultMealSlot: row.default_meal_slot ?? undefined,
  }));

  const weeklySchedules: WeeklyScheduleItem[] = (schedRes.data ?? []).map((row) => ({
    id: row.id,
    dayOfWeek: row.day_of_week,
    sportType: row.sport_type,
    title: row.title,
    durationMin: Number(row.duration_min),
    weeklyFrequency: Number(row.weekly_frequency),
    metricMode: row.metric_mode,
    metrics: row.metrics ?? {},
    estimatedKcal: Number(row.estimated_kcal),
    isActive: Boolean(row.is_active),
  }));

  const workoutLogs: WorkoutLogItem[] = (workoutsRes.data ?? []).map((row) => ({
    id: row.id,
    scheduleId: row.schedule_id,
    logDate: row.log_date,
    sportType: row.sport_type,
    title: row.title,
    durationMin: Number(row.duration_min),
    weeklyFrequency: Number(row.weekly_frequency),
    metricMode: row.metric_mode,
    metrics: row.metrics ?? {},
    caloriesBurned: Number(row.calories_burned),
    avgWatts: row.avg_watts !== null ? Number(row.avg_watts) : null,
    notes: row.notes ?? undefined,
  }));

  const bodyCompositionLogs: BodyCompositionLog[] = (bodyRes.data ?? []).map(
    (row) => ({
      id: row.id,
      measuredAt: row.measured_at,
      studyType: row.study_type,
      weightKg: Number(row.weight_kg),
      fatMassPct: row.fat_mass_pct !== null ? Number(row.fat_mass_pct) : null,
      muscleMassPct:
        row.muscle_mass_pct !== null ? Number(row.muscle_mass_pct) : null,
      boneMassPct: row.bone_mass_pct !== null ? Number(row.bone_mass_pct) : null,
      residualMassPct:
        row.residual_mass_pct !== null ? Number(row.residual_mass_pct) : null,
      skinMassPct: row.skin_mass_pct !== null ? Number(row.skin_mass_pct) : null,
      waterPct: row.water_pct !== null ? Number(row.water_pct) : null,
      visceralFatLevel:
        row.visceral_fat_level !== null ? Number(row.visceral_fat_level) : null,
      notes: row.notes ?? undefined,
    })
  );

  return {
    profile,
    foodLogs,
    favoriteFoods,
    weeklySchedules,
    workoutLogs,
    bodyCompositionLogs,
    storageMode: 'supabase',
    userEmail: user.email ?? null,
  };
}

export async function upsertProfileRemote(profile: UserProfile): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const basePayload = {
    id: user.id,
    full_name: profile.fullName,
    age: profile.age,
    biological_sex: profile.biologicalSex,
    height_cm: profile.heightCm,
    weight_kg: profile.weightKg,
    body_fat_pct: profile.bodyFatPct,
    activity_level: profile.activityLevel,
    goal: profile.goal,
    goal_delta_kcal: profile.goalDeltaKcal,
  };

  const { error } = await supabase.from('profiles').upsert({
    ...basePayload,
    weight_reminder_days: profile.weightReminderDays,
    onboarding_completed: Boolean(profile.onboardingCompleted),
  });

  // Fallback si la migración incremental todavía no fue ejecutada en Supabase
  if (error) {
    await supabase.from('profiles').upsert(basePayload);
  }
}

export async function insertFoodLogRemote(
  item: FoodLogItem
): Promise<{ id: string | null; error?: string }> {
  if (!isSupabaseConfigured()) return { id: null };
  const supabase = createClient();
  if (!supabase) return { id: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { id: null };

  const { data, error } = await supabase
    .from('food_logs')
    .insert({
      user_id: user.id,
      log_date: item.logDate,
      meal_slot: item.mealSlot,
      food_name: item.foodName,
      quantity: item.quantity,
      unit: item.unit,
      grams: item.grams,
      calories: item.calories,
      protein_g: item.proteinG,
      carbs_g: item.carbsG,
      fat_g: item.fatG,
      is_favorite: Boolean(item.isFavorite),
    })
    .select('id')
    .single();

  return { id: data?.id ?? null, error: error?.message };
}

export async function insertFoodLogsBatchRemote(
  items: FoodLogItem[]
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured() || items.length === 0) return {};
  const supabase = createClient();
  if (!supabase) return {};
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return {};

  const rows = items.map((item) => ({
    user_id: user.id,
    log_date: item.logDate,
    meal_slot: item.mealSlot,
    food_name: item.foodName,
    quantity: item.quantity,
    unit: item.unit,
    grams: item.grams,
    calories: item.calories,
    protein_g: item.proteinG,
    carbs_g: item.carbsG,
    fat_g: item.fatG,
    is_favorite: Boolean(item.isFavorite),
  }));

  const { error } = await supabase.from('food_logs').insert(rows);
  return { error: error?.message };
}

export async function deleteFoodLogRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('food_logs').delete().eq('id', id);
}

export async function insertFavoriteFoodRemote(item: FavoriteFood): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('favorite_foods')
    .insert({
      user_id: user.id,
      food_name: item.foodName,
      default_quantity: item.defaultQuantity,
      unit: item.unit,
      grams: item.grams,
      calories: item.calories,
      protein_g: item.proteinG,
      carbs_g: item.carbsG,
      fat_g: item.fatG,
      default_meal_slot: item.defaultMealSlot ?? null,
    })
    .select('id')
    .single();

  return data?.id ?? null;
}

export async function deleteFavoriteFoodRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('favorite_foods').delete().eq('id', id);
}

export async function insertWorkoutLogRemote(
  item: WorkoutLogItem
): Promise<{ id: string | null; error?: string }> {
  if (!isSupabaseConfigured()) return { id: null };
  const supabase = createClient();
  if (!supabase) return { id: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { id: null };

  const { data, error } = await supabase
    .from('workout_logs')
    .insert({
      user_id: user.id,
      schedule_id: item.scheduleId ?? null,
      log_date: item.logDate,
      sport_type: item.sportType,
      title: item.title,
      duration_min: item.durationMin,
      weekly_frequency: item.weeklyFrequency,
      metric_mode: item.metricMode,
      metrics: item.metrics,
      calories_burned: item.caloriesBurned,
      avg_watts: item.avgWatts ?? null,
      notes: item.notes ?? null,
    })
    .select('id')
    .single();

  return { id: data?.id ?? null, error: error?.message };
}

export async function deleteWorkoutLogRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('workout_logs').delete().eq('id', id);
}

export async function insertWeeklyScheduleRemote(
  item: WeeklyScheduleItem
): Promise<{ id: string | null; error?: string }> {
  if (!isSupabaseConfigured()) return { id: null };
  const supabase = createClient();
  if (!supabase) return { id: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { id: null };

  const { data, error } = await supabase
    .from('weekly_schedules')
    .insert({
      user_id: user.id,
      day_of_week: item.dayOfWeek,
      sport_type: item.sportType,
      title: item.title,
      duration_min: item.durationMin,
      weekly_frequency: item.weeklyFrequency,
      metric_mode: item.metricMode,
      metrics: item.metrics,
      estimated_kcal: item.estimatedKcal,
      is_active: item.isActive,
    })
    .select('id')
    .single();

  return { id: data?.id ?? null, error: error?.message };
}

export async function insertWeeklySchedulesBatchRemote(
  items: WeeklyScheduleItem[]
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured() || items.length === 0) return {};
  const supabase = createClient();
  if (!supabase) return {};
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return {};

  const rows = items.map((item) => ({
    user_id: user.id,
    day_of_week: item.dayOfWeek,
    sport_type: item.sportType,
    title: item.title,
    duration_min: item.durationMin,
    weekly_frequency: item.weeklyFrequency,
    metric_mode: item.metricMode,
    metrics: item.metrics,
    estimated_kcal: item.estimatedKcal,
    is_active: item.isActive,
  }));

  const { error } = await supabase.from('weekly_schedules').insert(rows);
  return { error: error?.message };
}

export async function deleteWeeklyScheduleRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('weekly_schedules').delete().eq('id', id);
}

export async function insertBodyCompositionLogRemote(
  item: BodyCompositionLog
): Promise<{ id: string | null; error?: string }> {
  if (!isSupabaseConfigured()) return { id: null };
  const supabase = createClient();
  if (!supabase) return { id: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { id: null };

  const { data, error } = await supabase
    .from('body_composition_logs')
    .insert({
      user_id: user.id,
      measured_at: item.measuredAt,
      study_type: item.studyType,
      weight_kg: item.weightKg,
      fat_mass_pct: item.fatMassPct,
      muscle_mass_pct: item.muscleMassPct,
      bone_mass_pct: item.boneMassPct,
      residual_mass_pct: item.residualMassPct,
      skin_mass_pct: item.skinMassPct,
      water_pct: item.waterPct ?? null,
      visceral_fat_level: item.visceralFatLevel ?? null,
      notes: item.notes ?? null,
    })
    .select('id')
    .single();

  return { id: data?.id ?? null, error: error?.message };
}

export async function deleteBodyCompositionLogRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('body_composition_logs').delete().eq('id', id);
}
