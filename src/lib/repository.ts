import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  createInitialFavoriteFoods,
  createInitialFoodLogs,
  createInitialProfile,
  createInitialWeeklySchedule,
  createInitialWorkoutLogs,
} from '@/lib/seed-data';
import type {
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
  storageMode: 'supabase' | 'local';
  userEmail: string | null;
}

const LOCAL_STORAGE_KEY = 'acorpo_metabolic_state_v1';

function readLocalState(): MetabolicAppState {
  if (typeof window === 'undefined') {
    return {
      profile: createInitialProfile(),
      foodLogs: createInitialFoodLogs(),
      favoriteFoods: createInitialFavoriteFoods(),
      weeklySchedules: createInitialWeeklySchedule(),
      workoutLogs: createInitialWorkoutLogs(),
      storageMode: 'local',
      userEmail: null,
    };
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MetabolicAppState>;
      return {
        profile: parsed.profile ?? createInitialProfile(),
        foodLogs: parsed.foodLogs ?? createInitialFoodLogs(),
        favoriteFoods: parsed.favoriteFoods ?? createInitialFavoriteFoods(),
        weeklySchedules: parsed.weeklySchedules ?? createInitialWeeklySchedule(),
        workoutLogs: parsed.workoutLogs ?? createInitialWorkoutLogs(),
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

  const [profileRes, foodsRes, favsRes, schedRes, workoutsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('food_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: true }),
    supabase.from('favorite_foods').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('weekly_schedules').select('*').eq('user_id', user.id).order('day_of_week', { ascending: true }),
    supabase.from('workout_logs').select('*').eq('user_id', user.id).order('log_date', { ascending: false }),
  ]);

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
      }
    : { ...createInitialProfile(), id: user.id };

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

  return {
    profile,
    foodLogs,
    favoriteFoods,
    weeklySchedules,
    workoutLogs,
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

  await supabase.from('profiles').upsert({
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
  });
}

export async function insertFoodLogRemote(item: FoodLogItem): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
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

  return data?.id ?? null;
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

export async function insertWorkoutLogRemote(item: WorkoutLogItem): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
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

  return data?.id ?? null;
}

export async function deleteWorkoutLogRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('workout_logs').delete().eq('id', id);
}

export async function insertWeeklyScheduleRemote(
  item: WeeklyScheduleItem
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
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

  return data?.id ?? null;
}

export async function deleteWeeklyScheduleRemote(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from('weekly_schedules').delete().eq('id', id);
}
