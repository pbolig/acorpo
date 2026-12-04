import type {
  ActivityLevel,
  AutoBodyCompositionSnapshot,
  AutomaticBodyStudyResult,
  BMIResult,
  BodyCompositionBreakdown,
  BodyCompositionLog,
  BodyStudyType,
  CaloricStatus,
  CaloricWeightImpact,
  MetricMode,
  SportType,
  StrengthEquipment,
  StrengthExerciseEntry,
  TDEEBreakdown,
  TMBResult,
  UserProfile,
  WeightReminderStatus,
  WorkoutMetrics,
} from '@/types/metabolic';
import { formatNumberES, formatSignedNumberES, parseISODate, toISODate } from '@/lib/utils';

// =============================================================================
// CONSTANTES TERMODINÁMICAS Y FISIOLÓGICAS
// =============================================================================

/** Regla termodinámica estándar: ~7.700 kcal equivalen a 1 kg de masa corporal (~7,7 kcal = 1 g) */
export const KCAL_PER_KG = 7700;
export const KCAL_PER_GRAM = 7.7;

/** Umbral de ±50 kcal alrededor de 0 para considerar balance de mantenimiento */
export const MAINTENANCE_TOLERANCE_KCAL = 50;

/** Factores de NEAT (actividad no asociada al ejercicio estructurado) como fracción de la TMB */
export const NEAT_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 0.2,
  lightly_active: 0.3,
  moderately_active: 0.42,
  very_active: 0.55,
};

export const ACTIVITY_LEVEL_LABELS: Record<
  ActivityLevel,
  { label: string; description: string }
> = {
  sedentary: {
    label: 'Sedentario (NEAT +20%)',
    description: 'Trabajo de escritorio, < 5.000 pasos diarios',
  },
  lightly_active: {
    label: 'Ligeramente activo (NEAT +30%)',
    description: 'Movilidad diaria moderada, 5.000 – 8.000 pasos/día',
  },
  moderately_active: {
    label: 'Moderadamente activo (NEAT +42%)',
    description: 'Jornada de pie o caminatas frecuentes, 8.000 – 12.000 pasos/día',
  },
  very_active: {
    label: 'Muy activo (NEAT +55%)',
    description: 'Trabajo físico demandante o > 12.000 pasos diarios',
  },
};

export const SPORT_METADATA: Record<
  SportType,
  {
    label: string;
    shortLabel: string;
    allowedModes: MetricMode[];
    defaultMode: MetricMode;
    baseMetRange: [number, number];
  }
> = {
  rowing_erg: {
    label: 'Remo (Ergómetro Concept2)',
    shortLabel: 'Remo Erg',
    allowedModes: ['watts', 'split_500m', 'spm_rpe'],
    defaultMode: 'watts',
    baseMetRange: [4.8, 12.5],
  },
  rowing_water: {
    label: 'Remo (Agua)',
    shortLabel: 'Remo Agua',
    allowedModes: ['watts', 'split_500m', 'spm_rpe'],
    defaultMode: 'spm_rpe',
    baseMetRange: [5.0, 12.8],
  },
  cycling: {
    label: 'Ciclismo (Ruta / Rodillo)',
    shortLabel: 'Ciclismo',
    allowedModes: ['watts', 'speed_kmh'],
    defaultMode: 'watts',
    baseMetRange: [4.0, 14.0],
  },
  running: {
    label: 'Running / Carrera',
    shortLabel: 'Running',
    allowedModes: ['pace_km', 'speed_kmh'],
    defaultMode: 'pace_km',
    baseMetRange: [6.0, 15.0],
  },
  elliptical: {
    label: 'Máquina Elíptica',
    shortLabel: 'Elíptica',
    allowedModes: ['elliptical_level', 'watts', 'rpe'],
    defaultMode: 'elliptical_level',
    baseMetRange: [4.5, 11.5],
  },
  swimming: {
    label: 'Natación',
    shortLabel: 'Natación',
    allowedModes: ['rpe', 'met'],
    defaultMode: 'rpe',
    baseMetRange: [5.8, 11.0],
  },
  strength: {
    label: 'Entrenamiento de Fuerza / Pesas',
    shortLabel: 'Fuerza',
    allowedModes: ['strength_sets', 'rpe', 'met'],
    defaultMode: 'strength_sets',
    baseMetRange: [3.5, 6.8],
  },
  hiit: {
    label: 'HIIT / Circuito Metabólico',
    shortLabel: 'HIIT',
    allowedModes: ['rpe', 'met'],
    defaultMode: 'rpe',
    baseMetRange: [7.0, 12.5],
  },
  walking: {
    label: 'Caminata / Senderismo',
    shortLabel: 'Caminata',
    allowedModes: ['speed_kmh', 'rpe'],
    defaultMode: 'speed_kmh',
    baseMetRange: [2.8, 6.5],
  },
  other: {
    label: 'Otro Deporte / Actividad',
    shortLabel: 'Otro',
    allowedModes: ['met', 'rpe'],
    defaultMode: 'met',
    baseMetRange: [3.0, 10.0],
  },
};

export const STRENGTH_EQUIPMENT_LABELS: Record<StrengthEquipment, string> = {
  barbell: 'Barra',
  dumbbell: 'Mancuernas',
  cable: 'Polea',
  machine: 'Máquina',
  bodyweight: 'Peso corporal',
};

export interface StrengthExercisePreset {
  name: string;
  muscleGroup: string;
  defaultEquipment: StrengthEquipment;
  defaultSets: number;
  defaultReps: number;
  defaultWeightKg: number;
}

export const STRENGTH_EXERCISE_PRESETS: StrengthExercisePreset[] = [
  // Brazos (Bíceps y Tríceps)
  { name: 'Curl de bíceps con barra', muscleGroup: 'Brazos', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 10, defaultWeightKg: 25 },
  { name: 'Curl de bíceps con mancuernas', muscleGroup: 'Brazos', defaultEquipment: 'dumbbell', defaultSets: 4, defaultReps: 12, defaultWeightKg: 20 },
  { name: 'Curl martillo con mancuernas', muscleGroup: 'Brazos', defaultEquipment: 'dumbbell', defaultSets: 3, defaultReps: 12, defaultWeightKg: 20 },
  { name: 'Curl de bíceps en polea baja', muscleGroup: 'Brazos', defaultEquipment: 'cable', defaultSets: 4, defaultReps: 12, defaultWeightKg: 25 },
  { name: 'Extensión de tríceps en polea alta', muscleGroup: 'Brazos', defaultEquipment: 'cable', defaultSets: 4, defaultReps: 12, defaultWeightKg: 30 },
  { name: 'Press francés con barra Z', muscleGroup: 'Brazos', defaultEquipment: 'barbell', defaultSets: 3, defaultReps: 10, defaultWeightKg: 25 },
  { name: 'Extensión de tríceps con mancuerna', muscleGroup: 'Brazos', defaultEquipment: 'dumbbell', defaultSets: 3, defaultReps: 12, defaultWeightKg: 14 },
  // Pecho y Hombros
  { name: 'Press de banca plano con barra', muscleGroup: 'Pecho', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 8, defaultWeightKg: 60 },
  { name: 'Press inclinado con mancuernas', muscleGroup: 'Pecho', defaultEquipment: 'dumbbell', defaultSets: 4, defaultReps: 10, defaultWeightKg: 40 },
  { name: 'Cruce de poleas (pecho)', muscleGroup: 'Pecho', defaultEquipment: 'cable', defaultSets: 3, defaultReps: 12, defaultWeightKg: 25 },
  { name: 'Press militar con barra / mancuernas', muscleGroup: 'Hombros', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 10, defaultWeightKg: 35 },
  { name: 'Vuelos laterales con mancuernas / polea', muscleGroup: 'Hombros', defaultEquipment: 'dumbbell', defaultSets: 4, defaultReps: 15, defaultWeightKg: 16 },
  // Espalda
  { name: 'Remo con barra', muscleGroup: 'Espalda', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 10, defaultWeightKg: 55 },
  { name: 'Jalón al pecho en polea', muscleGroup: 'Espalda', defaultEquipment: 'cable', defaultSets: 4, defaultReps: 10, defaultWeightKg: 50 },
  { name: 'Remo sentado en polea baja', muscleGroup: 'Espalda', defaultEquipment: 'cable', defaultSets: 4, defaultReps: 12, defaultWeightKg: 45 },
  { name: 'Dominadas', muscleGroup: 'Espalda', defaultEquipment: 'bodyweight', defaultSets: 4, defaultReps: 8, defaultWeightKg: 0 },
  // Piernas y Core
  { name: 'Sentadilla con barra', muscleGroup: 'Piernas', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 8, defaultWeightKg: 70 },
  { name: 'Peso muerto con barra', muscleGroup: 'Piernas', defaultEquipment: 'barbell', defaultSets: 4, defaultReps: 6, defaultWeightKg: 80 },
  { name: 'Prensa de piernas en máquina', muscleGroup: 'Piernas', defaultEquipment: 'machine', defaultSets: 4, defaultReps: 12, defaultWeightKg: 120 },
  { name: 'Estocadas con mancuernas', muscleGroup: 'Piernas', defaultEquipment: 'dumbbell', defaultSets: 3, defaultReps: 12, defaultWeightKg: 24 },
];

export function calculateStrengthTonnage(
  exercises: StrengthExerciseEntry[],
  bodyWeightKg: number
): { totalVolumeKg: number; totalSets: number; totalReps: number } {
  let totalVolumeKg = 0;
  let totalSets = 0;
  let totalReps = 0;

  for (const ex of exercises) {
    const sets = Math.max(0, ex.sets || 0);
    const reps = Math.max(0, ex.reps || 0);
    const effectiveLoadKg =
      ex.equipment === 'bodyweight'
        ? Math.max(ex.weightKg || 0, bodyWeightKg * 0.65)
        : Math.max(0, ex.weightKg || 0);
    totalSets += sets;
    totalReps += sets * reps;
    totalVolumeKg += sets * reps * effectiveLoadKg;
  }

  return {
    totalVolumeKg: Math.round(totalVolumeKg),
    totalSets,
    totalReps,
  };
}

// =============================================================================
// 1. TASA METABÓLICA BASAL (TMB) E IMC
// =============================================================================

/**
 * Calcula la TMB utilizando:
 * - Katch-McArdle si existe porcentaje de grasa corporal válido: TMB = 370 + (21.6 * MasaMagra_kg)
 * - Mifflin-St Jeor por defecto: 10*peso + 6.25*altura - 5*edad (+5 hombre / -161 mujer)
 */
export function calculateTMB(
  profile: Pick<
    UserProfile,
    'age' | 'biologicalSex' | 'heightCm' | 'weightKg' | 'bodyFatPct'
  >
): TMBResult {
  const { age, biologicalSex, heightCm, weightKg, bodyFatPct } = profile;

  if (
    bodyFatPct !== null &&
    bodyFatPct !== undefined &&
    Number.isFinite(bodyFatPct) &&
    bodyFatPct >= 2 &&
    bodyFatPct <= 70
  ) {
    const leanBodyMassKg = weightKg * (1 - bodyFatPct / 100);
    const kcal = 370 + 21.6 * leanBodyMassKg;
    return {
      kcal: Math.round(kcal),
      formula: 'Katch-McArdle',
      leanBodyMassKg: Number(leanBodyMassKg.toFixed(1)),
    };
  }

  const sexOffset = biologicalSex === 'male' ? 5 : -161;
  const kcal = 10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset;

  return {
    kcal: Math.round(Math.max(800, kcal)),
    formula: 'Mifflin-St Jeor',
    leanBodyMassKg: null,
  };
}

/**
 * Calcula el Índice de Masa Corporal (IMC) y su clasificación clínica OMS.
 */
export function calculateBMI(weightKg: number, heightCm: number): BMIResult {
  const heightM = heightCm / 100;
  if (heightM <= 0 || weightKg <= 0) {
    return { value: 0, category: 'Normopeso', tone: 'info' };
  }

  const value = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (value < 18.5) {
    return { value, category: 'Bajo peso', tone: 'info' };
  }
  if (value < 25) {
    return { value, category: 'Normopeso', tone: 'success' };
  }
  if (value < 30) {
    return { value, category: 'Sobrepeso', tone: 'warning' };
  }
  if (value < 35) {
    return { value, category: 'Obesidad Grado I', tone: 'danger' };
  }
  if (value < 40) {
    return { value, category: 'Obesidad Grado II', tone: 'danger' };
  }
  return { value, category: 'Obesidad Grado III', tone: 'danger' };
}

// =============================================================================
// 2. FÓRMULAS DE GASTO DEPORTIVO (CONCEPT2 REMO, CICLISMO, RUNNING, METs)
// =============================================================================

/**
 * Física estándar de Concept2:
 * Convierte el Split cada 500m (en segundos) a Vatios (Watts).
 * Fórmula: Watts = 2.80 / (split_seg / 500)^3
 */
export function split500mToWatts(splitSeconds: number): number {
  if (!Number.isFinite(splitSeconds) || splitSeconds <= 0) return 0;
  const paceSecondsPerMeter = splitSeconds / 500;
  const watts = 2.8 / Math.pow(paceSecondsPerMeter, 3);
  return Number(watts.toFixed(1));
}

/**
 * Inversa Concept2: convierte Vatios (Watts) a Split cada 500m (en segundos).
 */
export function wattsToSplit500m(watts: number): number {
  if (!Number.isFinite(watts) || watts <= 0) return 0;
  const paceSecondsPerMeter = Math.cbrt(2.8 / watts);
  return Number((paceSecondsPerMeter * 500).toFixed(1));
}

/**
 * Fórmula oficial Concept2 para convertir Vatios promedio a Kcal/hora:
 * Kcal/hr = (Watts * 4 * 0.8604) + 300
 */
export function rowingWattsToKcalPerHour(watts: number): number {
  if (!Number.isFinite(watts) || watts < 0) return 0;
  return watts * 4 * 0.8604 + 300;
}

export interface WorkoutExpenditureResult {
  caloriesBurned: number;
  kcalPerHour: number;
  estimatedWatts: number | null;
  estimatedSplit500mSec: number | null;
  estimatedMet: number;
  formulaDescription: string;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function cyclingSpeedToMet(speedKmh: number): number {
  if (speedKmh <= 12) return 4.0;
  if (speedKmh <= 16) return 5.8;
  if (speedKmh <= 19) return 6.8;
  if (speedKmh <= 22.5) return 8.0;
  if (speedKmh <= 25.7) return 10.0;
  if (speedKmh <= 30.5) return 12.0;
  return 15.8;
}

function runningSpeedToMet(speedKmh: number): number {
  const speedMetersPerMin = (speedKmh * 1000) / 60;
  // Ecuación metabólica ACSM (VO2 en ml/kg/min -> MET = VO2 / 3.5)
  const vo2 =
    speedKmh >= 7
      ? 0.2 * speedMetersPerMin + 3.5
      : 0.1 * speedMetersPerMin + 3.5;
  return Number((vo2 / 3.5).toFixed(2));
}

/**
 * Calcula el gasto calórico preciso de una sesión deportiva según disciplina y métrica.
 */
export function calculateWorkoutExpenditure(params: {
  sportType: SportType;
  durationMin: number;
  metricMode: MetricMode;
  metrics: WorkoutMetrics;
  weightKg: number;
}): WorkoutExpenditureResult {
  const { sportType, durationMin, metricMode, metrics, weightKg } = params;
  const safeDuration = Math.max(0, durationMin);
  const hours = safeDuration / 60;
  const safeWeight = Math.max(30, weightKg);

  // --- REMO (ERGÓMETRO Y AGUA) ---
  if (sportType === 'rowing_erg' || sportType === 'rowing_water') {
    if (metricMode === 'watts') {
      const watts = Math.max(0, metrics.watts ?? 150);
      const kcalPerHour = rowingWattsToKcalPerHour(watts);
      const caloriesBurned = kcalPerHour * hours;
      const met = kcalPerHour / safeWeight;
      return {
        caloriesBurned: Math.round(caloriesBurned),
        kcalPerHour: Math.round(kcalPerHour),
        estimatedWatts: Number(watts.toFixed(1)),
        estimatedSplit500mSec: watts > 0 ? wattsToSplit500m(watts) : null,
        estimatedMet: Number(met.toFixed(1)),
        formulaDescription: `Concept2: (${watts} W × 4 × 0,8604) + 300 = ${Math.round(kcalPerHour)} kcal/h`,
      };
    }

    if (metricMode === 'split_500m') {
      const splitSec = Math.max(60, metrics.splitSeconds ?? 125);
      const watts = split500mToWatts(splitSec);
      const kcalPerHour = rowingWattsToKcalPerHour(watts);
      const caloriesBurned = kcalPerHour * hours;
      const met = kcalPerHour / safeWeight;
      return {
        caloriesBurned: Math.round(caloriesBurned),
        kcalPerHour: Math.round(kcalPerHour),
        estimatedWatts: watts,
        estimatedSplit500mSec: splitSec,
        estimatedMet: Number(met.toFixed(1)),
        formulaDescription: `Concept2 Split → ${watts} W → ${Math.round(kcalPerHour)} kcal/h`,
      };
    }

    // spm_rpe (Brazadas por minuto + Percepción de esfuerzo RPE 1-10)
    const spm = clamp(metrics.spm ?? 22, 12, 44);
    const rpe = clamp(metrics.rpe ?? 6, 1, 10);
    const spmFactor = clamp((spm - 16) / 20, 0, 1.2);
    const rpeFactor = (rpe - 1) / 9;
    const waterStabilizationBonus = sportType === 'rowing_water' ? 0.4 : 0;
    const met = Number(
      (3.5 + spmFactor * 3.8 + rpeFactor * 5.2 + waterStabilizationBonus).toFixed(1)
    );
    const kcalPerHour = met * safeWeight;
    const caloriesBurned = kcalPerHour * hours;
    // Potencia mecánica equivalente estimada desde kcal/hr (inversa Concept2)
    const estimatedWatts =
      kcalPerHour > 300
        ? Number(((kcalPerHour - 300) / (4 * 0.8604)).toFixed(1))
        : 0;
    return {
      caloriesBurned: Math.round(caloriesBurned),
      kcalPerHour: Math.round(kcalPerHour),
      estimatedWatts,
      estimatedSplit500mSec:
        estimatedWatts > 0 ? wattsToSplit500m(estimatedWatts) : null,
      estimatedMet: met,
      formulaDescription: `${spm} SPM + RPE ${rpe}/10 → ${met} METs (~${estimatedWatts} W eq.)`,
    };
  }

  // --- CICLISMO ---
  if (sportType === 'cycling') {
    if (metricMode === 'watts') {
      const watts = Math.max(0, metrics.watts ?? 180);
      // Eficiencia mecánica humana en ciclismo (~23,9%): 1 kJ mecánico ≈ 1 kcal metabólica → Watts * 3.6 kcal/h
      const kcalPerHour = watts * 3.6;
      const caloriesBurned = kcalPerHour * hours;
      const met = kcalPerHour / safeWeight;
      return {
        caloriesBurned: Math.round(caloriesBurned),
        kcalPerHour: Math.round(kcalPerHour),
        estimatedWatts: Number(watts.toFixed(1)),
        estimatedSplit500mSec: null,
        estimatedMet: Number(met.toFixed(1)),
        formulaDescription: `Potencia Ciclismo (ef. ~24%): ${watts} W × 3,6 = ${Math.round(kcalPerHour)} kcal/h`,
      };
    }

    const speedKmh = Math.max(5, metrics.speedKmh ?? 24);
    const met = cyclingSpeedToMet(speedKmh);
    const kcalPerHour = met * safeWeight;
    return {
      caloriesBurned: Math.round(kcalPerHour * hours),
      kcalPerHour: Math.round(kcalPerHour),
      estimatedWatts: null,
      estimatedSplit500mSec: null,
      estimatedMet: met,
      formulaDescription: `Ciclismo ${speedKmh} km/h → ${met} METs × ${safeWeight} kg`,
    };
  }

  // --- RUNNING ---
  if (sportType === 'running') {
    const speedKmh =
      metricMode === 'pace_km'
        ? 60 / Math.max(2.5, metrics.paceMinPerKm ?? 5.5)
        : Math.max(4, metrics.speedKmh ?? 10.5);
    const met = runningSpeedToMet(speedKmh);
    const kcalPerHour = met * safeWeight;
    return {
      caloriesBurned: Math.round(kcalPerHour * hours),
      kcalPerHour: Math.round(kcalPerHour),
      estimatedWatts: null,
      estimatedSplit500mSec: null,
      estimatedMet: met,
      formulaDescription: `Running ACSM (${speedKmh.toFixed(1)} km/h) → ${met} METs`,
    };
  }

  // --- MÁQUINA ELÍPTICA ---
  if (sportType === 'elliptical') {
    if (metricMode === 'watts') {
      const watts = Math.max(0, metrics.watts ?? 140);
      // Eficiencia mecánica en elíptica (~23.5%): Watts * 3.65 kcal/h
      const kcalPerHour = watts * 3.65;
      const met = kcalPerHour / safeWeight;
      return {
        caloriesBurned: Math.round(kcalPerHour * hours),
        kcalPerHour: Math.round(kcalPerHour),
        estimatedWatts: Number(watts.toFixed(1)),
        estimatedSplit500mSec: null,
        estimatedMet: Number(met.toFixed(1)),
        formulaDescription: `Elíptica potencia: ${watts} W × 3,65 = ${Math.round(kcalPerHour)} kcal/h`,
      };
    }

    if (metricMode === 'elliptical_level') {
      const level = clamp(metrics.resistanceLevel ?? 8, 1, 20);
      const rpm = clamp(metrics.cadenceRpm ?? 60, 25, 110);
      const levelRatio = (level - 1) / 19;
      const rpmRatio = clamp((rpm - 35) / 55, 0, 1.2);
      const met = Number((4.4 + levelRatio * 4.4 + rpmRatio * 2.5).toFixed(1));
      const kcalPerHour = met * safeWeight;
      const estWatts = Math.round(kcalPerHour / 3.65);
      return {
        caloriesBurned: Math.round(kcalPerHour * hours),
        kcalPerHour: Math.round(kcalPerHour),
        estimatedWatts: estWatts,
        estimatedSplit500mSec: null,
        estimatedMet: met,
        formulaDescription: `Elíptica Nivel ${level}/20 a ${rpm} RPM → ${met} METs (~${estWatts} W)`,
      };
    }
  }

  // --- ENTRENAMIENTO DE FUERZA DETALLADO (EQUIPO + KG + SERIES × REPS) ---
  if (sportType === 'strength' && metricMode === 'strength_sets') {
    const exercises = metrics.strengthExercises ?? [];
    const { totalVolumeKg, totalSets, totalReps } = calculateStrengthTonnage(
      exercises,
      safeWeight
    );
    const rpe = clamp(metrics.rpe ?? 7, 1, 10);

    // Base metabólica de pesas (3.5 - 6.0 METs según intensidad y densidad de series) + trabajo mecánico por tonelaje levantado
    const setsPerHour = hours > 0 ? totalSets / hours : 12;
    const densityBonus = clamp((setsPerHour - 10) * 0.08, 0, 1.4);
    const rpeBonus = ((rpe - 1) / 9) * 1.5;
    const baseMet = clamp(3.6 + densityBonus + rpeBonus, 3.5, 6.8);
    const baseKcal = baseMet * safeWeight * hours;
    // Trabajo mecánico + EPOC proporcional al volumen levantado (kg totales)
    const tonnageKcal = Math.min(260, totalVolumeKg * 0.0055);
    const totalKcal = Math.round(baseKcal + tonnageKcal);
    const effectiveKcalPerHour = hours > 0 ? Math.round(totalKcal / hours) : 0;
    const effectiveMet =
      hours > 0 ? Number((effectiveKcalPerHour / safeWeight).toFixed(1)) : baseMet;

    return {
      caloriesBurned: totalKcal,
      kcalPerHour: effectiveKcalPerHour,
      estimatedWatts: null,
      estimatedSplit500mSec: null,
      estimatedMet: effectiveMet,
      formulaDescription:
        exercises.length > 0
          ? `Fuerza: ${exercises.length} ej. · ${totalSets} series (${totalReps} reps) · ${formatNumberES(totalVolumeKg, 0)} kg movidos`
          : `Fuerza base RPE ${rpe}/10 (agregá ejercicios con kg para mayor precisión)`,
    };
  }

  // --- CAMINATA POR VELOCIDAD ---
  if (sportType === 'walking' && metricMode === 'speed_kmh') {
    const speedKmh = clamp(metrics.speedKmh ?? 5.0, 2, 8.5);
    const speedMetersPerMin = (speedKmh * 1000) / 60;
    const vo2 = 0.1 * speedMetersPerMin + 3.5;
    const met = Number((vo2 / 3.5).toFixed(2));
    const kcalPerHour = met * safeWeight;
    return {
      caloriesBurned: Math.round(kcalPerHour * hours),
      kcalPerHour: Math.round(kcalPerHour),
      estimatedWatts: null,
      estimatedSplit500mSec: null,
      estimatedMet: met,
      formulaDescription: `Caminata ACSM (${speedKmh.toFixed(1)} km/h) → ${met} METs`,
    };
  }

  // --- OTROS DEPORTES (MET MANUAL O RPE ESCALADO) ---
  if (metricMode === 'met') {
    const met = clamp(metrics.customMet ?? 6.0, 1.2, 20);
    const kcalPerHour = met * safeWeight;
    return {
      caloriesBurned: Math.round(kcalPerHour * hours),
      kcalPerHour: Math.round(kcalPerHour),
      estimatedWatts: null,
      estimatedSplit500mSec: null,
      estimatedMet: Number(met.toFixed(1)),
      formulaDescription: `Compendio MET: ${met.toFixed(1)} METs × ${safeWeight} kg`,
    };
  }

  // Modo RPE genérico escalado al rango fisiológico del deporte
  const [minMet, maxMet] = SPORT_METADATA[sportType].baseMetRange;
  const rpe = clamp(metrics.rpe ?? 6, 1, 10);
  const ratio = (rpe - 1) / 9;
  const met = Number((minMet + ratio * (maxMet - minMet)).toFixed(1));
  const kcalPerHour = met * safeWeight;

  return {
    caloriesBurned: Math.round(kcalPerHour * hours),
    kcalPerHour: Math.round(kcalPerHour),
    estimatedWatts: null,
    estimatedSplit500mSec: null,
    estimatedMet: met,
    formulaDescription: `RPE ${rpe}/10 → ${met} METs × ${safeWeight} kg`,
  };
}

// =============================================================================
// 3. CÁLCULO DEL TDEE (TMB + TEF + NEAT + EJERCICIO)
// =============================================================================

/**
 * Efecto Térmico de los Alimentos (TEF):
 * - Si hay macronutrientes detallados: 25% proteínas + 7% carbohidratos + 2,5% grasas.
 * - En su defecto: 10% estándar de la ingesta calórica.
 */
export function calculateTEF(params: {
  intakeKcal: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}): number {
  const { intakeKcal, proteinG = 0, carbsG = 0, fatG = 0 } = params;
  if (intakeKcal <= 0) return 0;

  const macroKcal = proteinG * 4 + carbsG * 4 + fatG * 9;
  if (macroKcal > 0) {
    const tef = proteinG * 4 * 0.25 + carbsG * 4 * 0.07 + fatG * 9 * 0.025;
    return Math.round(tef);
  }

  return Math.round(intakeKcal * 0.1);
}

/**
 * Calcula el Gasto Energético Total Diario (TDEE) y el objetivo calórico diario.
 */
export function calculateTDEE(params: {
  profile: UserProfile;
  exerciseKcal: number;
  intakeKcal: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}): TDEEBreakdown {
  const { profile, exerciseKcal, intakeKcal, proteinG, carbsG, fatG } = params;
  const tmbResult = calculateTMB(profile);
  const tmb = tmbResult.kcal;
  const neat = Math.round(tmb * NEAT_MULTIPLIERS[profile.activityLevel]);
  const tef = calculateTEF({ intakeKcal, proteinG, carbsG, fatG });
  const exercise = Math.round(Math.max(0, exerciseKcal));
  const total = tmb + neat + tef + exercise;

  const defaultDelta =
    profile.goal === 'deficit'
      ? -500
      : profile.goal === 'surplus'
        ? 300
        : 0;
  const delta =
    profile.goal === 'maintenance'
      ? 0
      : profile.goalDeltaKcal || defaultDelta;

  const targetIntake = Math.max(1200, Math.round(total + delta));

  return {
    tmb,
    tef,
    neat,
    exercise,
    total,
    targetIntake,
  };
}

// =============================================================================
// 4. CONVERSIÓN CALÓRICA -> GRAMOS DE MASA CORPORAL (~7,7 KCAL = 1 GRAMO)
// =============================================================================

/**
 * Traduce un balance calórico (consumidas - gastadas) a gramos estimados de peso corporal.
 * Regla termodinámica estándar: 7.700 kcal ≈ 1.000 g (7,7 kcal = 1 g).
 */
export function calculateCaloricWeightImpact(
  balanceKcal: number
): CaloricWeightImpact {
  const roundedBalance = Math.round(balanceKcal);
  // 1 decimal exacto (ej. +1000 / 7.7 = +129.87 -> +129,9 g; -500 / 7.7 = -64.93 -> -64,9 g)
  const rawGrams = roundedBalance / KCAL_PER_GRAM;
  const gramsDelta = Number(rawGrams.toFixed(1));
  const kgDelta = Number((rawGrams / 1000).toFixed(3));

  let status: CaloricStatus = 'maintenance';
  let statusLabel = 'Mantenimiento';

  if (roundedBalance < -MAINTENANCE_TOLERANCE_KCAL) {
    status = 'deficit';
    statusLabel = 'Déficit Calórico';
  } else if (roundedBalance > MAINTENANCE_TOLERANCE_KCAL) {
    status = 'surplus';
    statusLabel = 'Superávit Calórico';
  }

  let humanSummary: string;
  if (status === 'surplus') {
    humanSummary = `${formatSignedNumberES(roundedBalance, 0)} kcal de superávit = ${formatSignedNumberES(gramsDelta, 1)} gramos de peso excedente estimado`;
  } else if (status === 'deficit') {
    humanSummary = `${formatSignedNumberES(roundedBalance, 0)} kcal de déficit = ${formatSignedNumberES(gramsDelta, 1)} gramos de peso reducido estimado`;
  } else {
    humanSummary = `${formatSignedNumberES(roundedBalance, 0)} kcal de balance = ${formatSignedNumberES(gramsDelta, 1)} gramos (Mantenimiento estable)`;
  }

  return {
    balanceKcal: roundedBalance,
    gramsDelta,
    kgDelta,
    status,
    statusLabel,
    humanSummary,
  };
}

/**
 * Genera una tabla de referencia rápida para mostrar equivalencias termodinámicas clave.
 */
export function getThermodynamicReferenceRows(): Array<{
  kcal: number;
  grams: number;
  description: string;
}> {
  const samples = [-1000, -500, -250, 0, 250, 500, 1000];
  return samples.map((kcal) => {
    const impact = calculateCaloricWeightImpact(kcal);
    return {
      kcal,
      grams: impact.gramsDelta,
      description: impact.humanSummary,
    };
  });
}

export function formatWeightDeltaGrams(grams: number): string {
  const abs = Math.abs(grams);
  if (abs >= 1000) {
    return `${formatSignedNumberES(grams / 1000, 2)} kg (${formatSignedNumberES(grams, 0)} g)`;
  }
  return `${formatSignedNumberES(grams, 1)} g`;
}

export function formatKcal(kcal: number): string {
  return `${formatNumberES(Math.round(kcal), 0)} kcal`;
}

// =============================================================================
// 5. COMPOSICIÓN CORPORAL (ANTROPOMETRÍA ISAK / BIOIMPEDANCIA / DEXA) Y RECORDATORIO DE PESO
// =============================================================================

export const BODY_STUDY_LABELS: Record<
  BodyStudyType,
  { label: string; shortLabel: string; description: string }
> = {
  bascula: {
    label: 'Pesaje rápido (Báscula)',
    shortLabel: 'Pesaje',
    description: 'Actualización semanal/periódica de peso corporal.',
  },
  antropometria: {
    label: 'Antropometría ISAK (5 componentes)',
    shortLabel: 'Antropometría ISAK',
    description:
      'Fraccionamiento de Kerr: Masa Adiposa, Muscular, Ósea (huesos), Residual (órganos/vísceras) y Piel.',
  },
  bioimpedancia: {
    label: 'Bioimpedancia (InBody / Tanita)',
    shortLabel: 'Bioimpedancia',
    description:
      'Grasa corporal, masa muscular, masa ósea, agua corporal y grasa visceral.',
  },
  dexa: {
    label: 'DEXA / Densitometría Corporal',
    shortLabel: 'DEXA',
    description:
      'Medición de alta precisión de tejido graso, magro y mineral óseo.',
  },
};

/**
 * Desglosa un estudio de composición corporal en kilogramos exactos por compartimento
 * y calcula el Índice Músculo-Óseo (IMO = kg masa muscular / kg masa ósea).
 */
export function calculateBodyCompositionBreakdown(
  entry: Pick<
    BodyCompositionLog,
    | 'weightKg'
    | 'fatMassPct'
    | 'muscleMassPct'
    | 'boneMassPct'
    | 'residualMassPct'
    | 'skinMassPct'
  >
): BodyCompositionBreakdown {
  const toKg = (pct: number | null) =>
    pct !== null && Number.isFinite(pct) && pct >= 0
      ? Number(((entry.weightKg * pct) / 100).toFixed(2))
      : null;

  const fatKg = toKg(entry.fatMassPct);
  const muscleKg = toKg(entry.muscleMassPct);
  const boneKg = toKg(entry.boneMassPct);
  const residualKg = toKg(entry.residualMassPct);
  const skinKg = toKg(entry.skinMassPct);

  const totalAccountedPct = Number(
    (
      (entry.fatMassPct ?? 0) +
      (entry.muscleMassPct ?? 0) +
      (entry.boneMassPct ?? 0) +
      (entry.residualMassPct ?? 0) +
      (entry.skinMassPct ?? 0)
    ).toFixed(1)
  );

  const muscleToBoneRatio =
    muscleKg !== null && boneKg !== null && boneKg > 0
      ? Number((muscleKg / boneKg).toFixed(2))
      : null;

  return {
    weightKg: entry.weightKg,
    fatKg,
    muscleKg,
    boneKg,
    residualKg,
    skinKg,
    totalAccountedPct,
    muscleToBoneRatio,
  };
}

/**
 * Evalúa si corresponde avisar al usuario para actualizar su peso corporal.
 */
export function calculateWeightReminderStatus(params: {
  logs: BodyCompositionLog[];
  reminderIntervalDays: number;
  referenceDate?: string;
}): WeightReminderStatus {
  const {
    logs,
    reminderIntervalDays,
    referenceDate = toISODate(new Date()),
  } = params;
  const interval = Math.max(1, Math.round(reminderIntervalDays || 7));

  if (logs.length === 0) {
    return {
      daysSinceLastWeighIn: null,
      lastWeighInDate: null,
      reminderIntervalDays: interval,
      isDue: true,
      severity: 'due',
      message:
        'Todavía no registraste ningún pesaje ni estudio corporal. Cargá tu peso actual para iniciar tu curva de seguimiento.',
    };
  }

  const sorted = [...logs].sort((a, b) =>
    b.measuredAt.localeCompare(a.measuredAt)
  );
  const latest = sorted[0];
  const refMs = parseISODate(referenceDate).getTime();
  const lastMs = parseISODate(latest.measuredAt).getTime();
  const daysSince = Math.max(0, Math.floor((refMs - lastMs) / (1000 * 60 * 60 * 24)));

  if (daysSince >= interval * 2) {
    return {
      daysSinceLastWeighIn: daysSince,
      lastWeighInDate: latest.measuredAt,
      reminderIntervalDays: interval,
      isDue: true,
      severity: 'overdue',
      message: `Hace ${daysSince} días que no actualizás tu peso (último registro: ${latest.measuredAt}). Actualizalo hoy para recalibrar tu TMB, IMC y gasto deportivo.`,
    };
  }

  if (daysSince >= interval) {
    return {
      daysSinceLastWeighIn: daysSince,
      lastWeighInDate: latest.measuredAt,
      reminderIntervalDays: interval,
      isDue: true,
      severity: 'due',
      message: `Ya pasaron ${daysSince} días desde tu último pesaje (${latest.measuredAt}). Toca actualizar tu peso (recordatorio cada ${interval} días).`,
    };
  }

  const remaining = interval - daysSince;
  return {
    daysSinceLastWeighIn: daysSince,
    lastWeighInDate: latest.measuredAt,
    reminderIntervalDays: interval,
    isDue: false,
    severity: 'ok',
    message:
      daysSince === 0
        ? `Peso actualizado hoy (${latest.weightKg} kg). Próximo recordatorio en ${interval} días.`
        : `Último pesaje hace ${daysSince} día${daysSince === 1 ? '' : 's'} (${latest.weightKg} kg). Próximo aviso en ${remaining} día${remaining === 1 ? '' : 's'}.`,
  };
}

// =============================================================================
// 6. ESTUDIO DE COMPOSICIÓN CORPORAL AUTOMÁTICO (5 COMPONENTES DESDE NUTRICIÓN + DEPORTE)
// =============================================================================

function buildSnapshotFromMasses(params: {
  fatKg: number;
  muscleKg: number;
  boneKg: number;
  residualKg: number;
  skinKg: number;
}): AutoBodyCompositionSnapshot {
  const safeFat = Math.max(2.5, params.fatKg);
  const safeMuscle = Math.max(12, params.muscleKg);
  const safeBone = Math.max(3.5, params.boneKg);
  const safeResidual = Math.max(6, params.residualKg);
  const safeSkin = Math.max(1.8, params.skinKg);
  const totalKg = safeFat + safeMuscle + safeBone + safeResidual + safeSkin;

  const pct = (kg: number) => Number(((kg / totalKg) * 100).toFixed(1));
  const fatPct = pct(safeFat);
  const bonePct = pct(safeBone);
  const residualPct = pct(safeResidual);
  const skinPct = pct(safeSkin);
  // Ajusta el último decimal en masa muscular para que los 5 compartimentos sumen exactamente 100.0%
  const musclePct = Number(
    Math.max(10, 100 - fatPct - bonePct - residualPct - skinPct).toFixed(1)
  );

  return {
    weightKg: Number(totalKg.toFixed(1)),
    fatKg: Number(safeFat.toFixed(2)),
    fatPct,
    muscleKg: Number(safeMuscle.toFixed(2)),
    musclePct,
    boneKg: Number(safeBone.toFixed(2)),
    bonePct,
    residualKg: Number(safeResidual.toFixed(2)),
    residualPct,
    skinKg: Number(safeSkin.toFixed(2)),
    skinPct,
    muscleToBoneRatio: Number((safeMuscle / safeBone).toFixed(2)),
  };
}

/**
 * Calcula automáticamente el estudio de composición corporal de 5 componentes
 * (Masa Muscular, Masa Grasa, Masa Ósea/Huesos, Masa Residual/Órganos y Piel)
 * y proyecta su evolución a 7 y 30 días usando biometría + alimentación semanal + deportes.
 */
export function estimateAutomaticBodyComposition(params: {
  profile: UserProfile;
  weeklyIntakeKcal: number;
  weeklyTdeeKcal: number;
  avgDailyProteinG: number;
  weeklyExerciseKcal: number;
  resistanceSessionsPerWeek: number;
}): AutomaticBodyStudyResult {
  const {
    profile,
    weeklyIntakeKcal,
    weeklyTdeeKcal,
    avgDailyProteinG,
    weeklyExerciseKcal,
    resistanceSessionsPerWeek,
  } = params;

  const weightKg = Math.max(30, profile.weightKg);
  const heightCm = Math.max(120, profile.heightCm);
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  const isMale = profile.biologicalSex === 'male';

  // 1) Masa Grasa base: usa % grasa si está calibrado o ecuación validada de Deurenberg ajustada por carga deportiva
  let estimatedFatPct: number;
  let sourceLabel: string;
  if (
    profile.bodyFatPct !== null &&
    Number.isFinite(profile.bodyFatPct) &&
    profile.bodyFatPct >= 4 &&
    profile.bodyFatPct <= 60
  ) {
    estimatedFatPct = profile.bodyFatPct;
    sourceLabel = 'Calculado con tus datos biométricos (% grasa), alimentación y deporte';
  } else {
    const deurenberg =
      1.2 * bmi + 0.23 * profile.age - 10.8 * (isMale ? 1 : 0) - 5.4;
    // Ajuste fisiológico por volumen deportivo semanal (atletas tienen menos grasa a igual IMC)
    const athleticAdjustment = Math.min(4.5, (weeklyExerciseKcal / 1000) * 0.65);
    estimatedFatPct = clamp(
      deurenberg - athleticAdjustment,
      isMale ? 7 : 14,
      52
    );
    sourceLabel = 'Estudio automático estimado por biometría + nutrición + deportes';
  }

  // 2) Masa Ósea (Huesos): anclada a talla y sexo biológico (modelo esquelético estable)
  const idealFrameKg = (isMale ? 22.2 : 20.8) * heightM * heightM;
  const boneKg = clamp(
    idealFrameKg * (isMale ? 0.128 : 0.114),
    weightKg * 0.085,
    weightKg * 0.155
  );

  // 3) Masa de Piel (ISAK 5º comp.): área de superficie corporal (DuBois)
  const bsa =
    0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
  const skinKg = clamp(bsa * 2.35, weightKg * 0.045, weightKg * 0.07);

  // 4) Masa Residual (Órganos y Vísceras): relativamente estable según marco corporal y sexo
  const residualKg = clamp(
    idealFrameKg * (isMale ? 0.185 : 0.178) + (weightKg - idealFrameKg) * 0.05,
    weightKg * 0.13,
    weightKg * 0.23
  );

  // 5) Masa Grasa y Masa Muscular (los tejidos dinámicos principales)
  const fatKg = (weightKg * estimatedFatPct) / 100;
  const muscleKg = Math.max(
    weightKg * 0.22,
    weightKg - fatKg - boneKg - residualKg - skinKg
  );

  const current = buildSnapshotFromMasses({
    fatKg,
    muscleKg,
    boneKg,
    residualKg,
    skinKg,
  });

  // --- PROYECCIÓN DINÁMICA A 7 Y 30 DÍAS SEGÚN ALIMENTACIÓN Y DEPORTE ---
  const weeklyBalanceKcal = Math.round(weeklyIntakeKcal - weeklyTdeeKcal);
  const dailyBalanceKcal = weeklyBalanceKcal / 7;
  const proteinPerKg = Number((avgDailyProteinG / weightKg).toFixed(2));
  const proteinStatus: 'baja' | 'adecuada' | 'optima' =
    proteinPerKg >= 1.6 ? 'optima' : proteinPerKg >= 1.15 ? 'adecuada' : 'baja';

  const projectForDays = (days: number) => {
    const totalBalance = dailyBalanceKcal * days;
    const totalWeightDeltaKg = totalBalance / KCAL_PER_KG;

    let fatDeltaKg = 0;
    let muscleDeltaKg = 0;

    if (Math.abs(dailyBalanceKcal) <= MAINTENANCE_TOLERANCE_KCAL) {
      // Mantenimiento: si hay buena proteína y estímulo de fuerza/remo -> recomposición corporal leve
      if (proteinPerKg >= 1.5 && resistanceSessionsPerWeek >= 2) {
        const recompPerWeek = 0.07; // 70 g/sem de intercambio grasa -> músculo
        const shift = recompPerWeek * (days / 7);
        fatDeltaKg = -shift;
        muscleDeltaKg = shift;
      } else {
        fatDeltaKg = totalWeightDeltaKg * 0.8;
        muscleDeltaKg = totalWeightDeltaKg * 0.2;
      }
    } else if (totalWeightDeltaKg < 0) {
      // Déficit calórico: alta proteína + fuerza/remo protegen la masa muscular
      let fatLossShare = 0.7;
      if (proteinPerKg >= 1.6) fatLossShare += 0.12;
      else if (proteinPerKg >= 1.2) fatLossShare += 0.06;
      if (resistanceSessionsPerWeek >= 2) fatLossShare += 0.08;
      else if (resistanceSessionsPerWeek >= 1) fatLossShare += 0.04;
      fatLossShare = clamp(fatLossShare, 0.65, 0.92);

      fatDeltaKg = totalWeightDeltaKg * fatLossShare;
      muscleDeltaKg = totalWeightDeltaKg * (1 - fatLossShare);
    } else {
      // Superávit calórico: alta proteína + fuerza/remo derivan más superávit a masa muscular
      let muscleGainShare = 0.22;
      if (proteinPerKg >= 1.6) muscleGainShare += 0.18;
      else if (proteinPerKg >= 1.2) muscleGainShare += 0.09;
      if (resistanceSessionsPerWeek >= 2) muscleGainShare += 0.2;
      else if (resistanceSessionsPerWeek >= 1) muscleGainShare += 0.1;
      muscleGainShare = clamp(muscleGainShare, 0.18, 0.62);

      muscleDeltaKg = totalWeightDeltaKg * muscleGainShare;
      fatDeltaKg = totalWeightDeltaKg * (1 - muscleGainShare);
    }

    return buildSnapshotFromMasses({
      fatKg: current.fatKg + fatDeltaKg,
      muscleKg: current.muscleKg + muscleDeltaKg,
      boneKg: current.boneKg,
      residualKg: current.residualKg,
      skinKg: current.skinKg,
    });
  };

  const projected7Days = projectForDays(7);
  const projected30Days = projectForDays(30);

  const fatDelta7dKg = Number((projected7Days.fatKg - current.fatKg).toFixed(2));
  const muscleDelta7dKg = Number(
    (projected7Days.muscleKg - current.muscleKg).toFixed(2)
  );
  const fatDelta30dKg = Number(
    (projected30Days.fatKg - current.fatKg).toFixed(2)
  );
  const muscleDelta30dKg = Number(
    (projected30Days.muscleKg - current.muscleKg).toFixed(2)
  );

  const insightSummary = `Con ${formatNumberES(proteinPerKg, 2)} g/kg de proteína diaria (${proteinStatus}) y ${resistanceSessionsPerWeek} sesiones semanales de estímulo muscular, en 30 días proyectás ${formatSignedNumberES(fatDelta30dKg, 1)} kg de masa grasa y ${formatSignedNumberES(muscleDelta30dKg, 1)} kg de masa muscular (huesos y órganos estables).`;

  return {
    current,
    projected7Days,
    projected30Days,
    weeklyBalanceKcal,
    avgDailyProteinG: Math.round(avgDailyProteinG),
    proteinPerKg,
    proteinStatus,
    resistanceSessionsPerWeek,
    weeklyExerciseKcal: Math.round(weeklyExerciseKcal),
    fatDelta7dKg,
    muscleDelta7dKg,
    fatDelta30dKg,
    muscleDelta30dKg,
    sourceLabel,
    insightSummary,
  };
}
