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
  | 'elliptical'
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
  | 'elliptical_level'
  | 'strength_sets'
  | 'rpe'
  | 'met';

export type StrengthEquipment =
  | 'barbell'
  | 'dumbbell'
  | 'cable'
  | 'machine'
  | 'bodyweight';

export interface StrengthExerciseEntry {
  id: string;
  name: string;
  equipment: StrengthEquipment;
  sets: number;
  reps: number;
  weightKg: number;
}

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
  /** Frecuencia en días para recordar actualizar el peso corporal */
  weightReminderDays: number;
  /** Indica si la persona completó el asistente guiado de primer ingreso */
  onboardingCompleted?: boolean;
}

export interface AutoBodyCompositionSnapshot {
  weightKg: number;
  fatKg: number;
  fatPct: number;
  muscleKg: number;
  musclePct: number;
  boneKg: number;
  bonePct: number;
  residualKg: number;
  residualPct: number;
  skinKg: number;
  skinPct: number;
  muscleToBoneRatio: number;
}

export interface AutomaticBodyStudyResult {
  current: AutoBodyCompositionSnapshot;
  projected7Days: AutoBodyCompositionSnapshot;
  projected30Days: AutoBodyCompositionSnapshot;
  weeklyBalanceKcal: number;
  avgDailyProteinG: number;
  proteinPerKg: number;
  proteinStatus: 'baja' | 'adecuada' | 'optima';
  resistanceSessionsPerWeek: number;
  weeklyExerciseKcal: number;
  fatDelta7dKg: number;
  muscleDelta7dKg: number;
  fatDelta30dKg: number;
  muscleDelta30dKg: number;
  sourceLabel: string;
  insightSummary: string;
}

export type BodyStudyType =
  | 'bascula'
  | 'antropometria'
  | 'bioimpedancia'
  | 'dexa';

export interface BodyCompositionLog {
  id: string;
  measuredAt: string; // YYYY-MM-DD
  studyType: BodyStudyType;
  weightKg: number;
  /** Masa grasa / adiposa (%) */
  fatMassPct: number | null;
  /** Masa muscular (%) */
  muscleMassPct: number | null;
  /** Masa ósea / huesos (%) */
  boneMassPct: number | null;
  /** Masa residual: órganos y vísceras (%) */
  residualMassPct: number | null;
  /** Masa de piel (%) — 5º componente opcional en Antropometría ISAK */
  skinMassPct: number | null;
  /** Agua corporal total (%) — opcional en Bioimpedancia */
  waterPct?: number | null;
  /** Nivel de grasa visceral — opcional en Bioimpedancia / DEXA */
  visceralFatLevel?: number | null;
  notes?: string;
}

export interface WeightReminderStatus {
  daysSinceLastWeighIn: number | null;
  lastWeighInDate: string | null;
  reminderIntervalDays: number;
  isDue: boolean;
  severity: 'ok' | 'due' | 'overdue';
  message: string;
}

export interface BodyCompositionBreakdown {
  weightKg: number;
  fatKg: number | null;
  muscleKg: number | null;
  boneKg: number | null;
  residualKg: number | null;
  skinKg: number | null;
  totalAccountedPct: number;
  /** Índice Músculo-Óseo (IMO = kg músculo / kg hueso) */
  muscleToBoneRatio: number | null;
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
  /** Nivel de resistencia en elíptica (1-20) */
  resistanceLevel?: number;
  /** Cadencia en elíptica (RPM / zancadas por minuto) */
  cadenceRpm?: number;
  /** Lista detallada de ejercicios de fuerza (equipo, series, reps, kg) */
  strengthExercises?: StrengthExerciseEntry[];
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
