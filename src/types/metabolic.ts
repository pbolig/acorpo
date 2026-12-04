export type BiologicalSex = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type MetabolicGoal = 'deficit' | 'maintenance' | 'surplus';

export type MealSlot =
  | 'desayuno'
  | 'colacion'
  | 'almuerzo'
  | 'merienda'
  | 'cena';

export type SportType =
  | 'rowing_erg'
  | 'rowing_water'
  | 'cycling'
  | 'running'
  | 'swimming'
  | 'strength'
  | 'hiit'
  | 'walking'
  | 'other';

export type MetricMode =
  | 'watts'
  | 'split_500m'
  | 'spm_rpe'
  | 'speed_kmh'
  | 'pace_km'
  | 'rpe'
  | 'met';

/** 1 = Lunes ... 7 = Domingo */
export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface UserProfile {
  id: string;
  fullName: string;
  age: number;
  biologicalSex: BiologicalSex;
  heightCm: number;
  weightKg: number;
  bodyFatPct: number | null;
  activityLevel: ActivityLevel;
  goal: MetabolicGoal;
  goalDeltaKcal: number;
}

export interface FoodLogItem {
  id: string;
  logDate: string; // YYYY-MM-DD
  mealSlot: MealSlot;
  foodName: string;
  quantity: number;
  unit: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  isFavorite?: boolean;
}

export interface FavoriteFood {
  id: string;
  foodName: string;
  defaultQuantity: number;
  unit: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  defaultMealSlot?: MealSlot;
}

export interface WorkoutMetrics {
  watts?: number;
  /** Segundos por 500m (ej. 120 = 2:00 / 500m) */
  splitSeconds?: number;
  /** Brazadas por minuto (SPM) */
  spm?: number;
  /** Percepción subjetiva de esfuerzo 1-10 */
  rpe?: number;
  /** Velocidad promedio en km/h */
  speedKmh?: number;
  /** Ritmo en minutos decimales por km (ej. 5.5 = 5:30 / km) */
  paceMinPerKm?: number;
  /** Equivalente metabólico manual */
  customMet?: number;
}

export interface WeeklyScheduleItem {
  id: string;
  dayOfWeek: DayOfWeek;
  sportType: SportType;
  title: string;
  durationMin: number;
  weeklyFrequency: number;
  metricMode: MetricMode;
  metrics: WorkoutMetrics;
  estimatedKcal: number;
  isActive: boolean;
}

export interface WorkoutLogItem {
  id: string;
  scheduleId?: string | null;
  logDate: string; // YYYY-MM-DD
  sportType: SportType;
  title: string;
  durationMin: number;
  weeklyFrequency: number;
  metricMode: MetricMode;
  metrics: WorkoutMetrics;
  caloriesBurned: number;
  avgWatts?: number | null;
  notes?: string;
}

export interface TMBResult {
  kcal: number;
  formula: 'Katch-McArdle' | 'Mifflin-St Jeor';
  leanBodyMassKg: number | null;
}

export interface BMIResult {
  value: number;
  category:
    | 'Bajo peso'
    | 'Normopeso'
    | 'Sobrepeso'
    | 'Obesidad Grado I'
    | 'Obesidad Grado II'
    | 'Obesidad Grado III';
  tone: 'info' | 'success' | 'warning' | 'danger';
}

export interface TDEEBreakdown {
  tmb: number;
  tef: number;
  neat: number;
  exercise: number;
  total: number;
  targetIntake: number;
}

export type CaloricStatus = 'deficit' | 'maintenance' | 'surplus';

export interface CaloricWeightImpact {
  balanceKcal: number;
  gramsDelta: number;
  kgDelta: number;
  status: CaloricStatus;
  statusLabel: string;
  humanSummary: string;
}

export interface DailyMetabolicSummary {
  date: string;
  dayOfWeek: DayOfWeek;
  dayShortLabel: string;
  dayLabel: string;
  intakeKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  tdee: TDEEBreakdown;
  impact: CaloricWeightImpact;
  workoutCount: number;
  usedScheduleFallback: boolean;
}
