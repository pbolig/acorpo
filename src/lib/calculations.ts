import type {
  ActivityLevel,
  BMIResult,
  CaloricStatus,
  CaloricWeightImpact,
  MetricMode,
  SportType,
  TDEEBreakdown,
  TMBResult,
  UserProfile,
  WorkoutMetrics,
} from '@/types/metabolic';
import { formatNumberES, formatSignedNumberES } from '@/lib/utils';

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
    allowedModes: ['rpe', 'met'],
    defaultMode: 'rpe',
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
