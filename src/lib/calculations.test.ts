import { describe, expect, it } from 'vitest';
import {
  calculateBMI,
  calculateBodyCompositionBreakdown,
  calculateCaloricWeightImpact,
  calculateTDEE,
  calculateTEF,
  calculateTMB,
  calculateWeightReminderStatus,
  calculateWorkoutExpenditure,
  estimateAutomaticBodyComposition,
  rowingWattsToKcalPerHour,
  split500mToWatts,
  wattsToSplit500m,
} from './calculations';
import { calculateComposedFood, FOOD_CATALOG } from './food-catalog';
import type { BodyCompositionLog, UserProfile } from '@/types/metabolic';

const baseProfile: UserProfile = {
  id: 'test-user',
  fullName: 'Atleta Demo',
  age: 32,
  biologicalSex: 'male',
  heightCm: 180,
  weightKg: 78,
  bodyFatPct: null,
  activityLevel: 'lightly_active',
  goal: 'deficit',
  goalDeltaKcal: -400,
  weightReminderDays: 7,
};

describe('Motor de cálculos metabólicos y deportivos', () => {
  it('calcula TMB con Mifflin-St Jeor cuando no hay % grasa corporal', () => {
    const res = calculateTMB(baseProfile);
    // 10*78 + 6.25*180 - 5*32 + 5 = 780 + 1125 - 160 + 5 = 1750
    expect(res.formula).toBe('Mifflin-St Jeor');
    expect(res.kcal).toBe(1750);
    expect(res.leanBodyMassKg).toBeNull();
  });

  it('calcula TMB con Katch-McArdle cuando se provee % grasa corporal', () => {
    const res = calculateTMB({ ...baseProfile, bodyFatPct: 15 });
    // LBM = 78 * 0.85 = 66.3 kg; TMB = 370 + 21.6 * 66.3 = 1802.08 -> 1802
    expect(res.formula).toBe('Katch-McArdle');
    expect(res.leanBodyMassKg).toBe(66.3);
    expect(res.kcal).toBe(1802);
  });

  it('calcula IMC y categoría clínica correctamente', () => {
    const norm = calculateBMI(78, 180);
    expect(norm.value).toBe(24.1);
    expect(norm.category).toBe('Normopeso');

    const over = calculateBMI(88, 180);
    expect(over.category).toBe('Sobrepeso');
  });

  it('aplica la fórmula exacta de Concept2 para remo por Watts', () => {
    // (200 * 4 * 0.8604) + 300 = 988.32 kcal/hr
    expect(rowingWattsToKcalPerHour(200)).toBeCloseTo(988.32, 2);

    const workout = calculateWorkoutExpenditure({
      sportType: 'rowing_erg',
      durationMin: 60,
      metricMode: 'watts',
      metrics: { watts: 200 },
      weightKg: 78,
    });
    expect(workout.caloriesBurned).toBe(988);
    expect(workout.estimatedWatts).toBe(200);
  });

  it('convierte Split 500m de Concept2 a Watts y viceversa con alta precisión', () => {
    // 2:00 / 500m (120 seg) = 202.5 W
    const watts = split500mToWatts(120);
    expect(watts).toBeCloseTo(202.5, 1);
    expect(wattsToSplit500m(watts)).toBeCloseTo(120, 0);
  });

  it('calcula remo por SPM + RPE correctamente', () => {
    const workout = calculateWorkoutExpenditure({
      sportType: 'rowing_water',
      durationMin: 45,
      metricMode: 'spm_rpe',
      metrics: { spm: 24, rpe: 7 },
      weightKg: 78,
    });
    expect(workout.caloriesBurned).toBeGreaterThan(400);
    expect(workout.estimatedMet).toBeGreaterThan(7);
  });

  it('calcula TDEE sumando TMB + TEF + NEAT + Ejercicio', () => {
    const tef = calculateTEF({
      intakeKcal: 2200,
      proteinG: 160,
      carbsG: 240,
      fatG: 65,
    });
    expect(tef).toBeGreaterThan(200);

    const tdee = calculateTDEE({
      profile: baseProfile,
      exerciseKcal: 600,
      intakeKcal: 2200,
      proteinG: 160,
      carbsG: 240,
      fatG: 65,
    });
    expect(tdee.total).toBe(tdee.tmb + tdee.neat + tdee.tef + tdee.exercise);
    expect(tdee.targetIntake).toBe(tdee.total - 400);
  });

  it('convierte superávit y déficit calórico a gramos usando 7,7 kcal/g', () => {
    const surplus = calculateCaloricWeightImpact(1000);
    expect(surplus.status).toBe('surplus');
    expect(surplus.gramsDelta).toBeCloseTo(129.9, 1);
    expect(surplus.humanSummary).toContain('superávit');
    expect(surplus.humanSummary).toContain('peso excedente estimado');

    const deficit = calculateCaloricWeightImpact(-500);
    expect(deficit.status).toBe('deficit');
    expect(deficit.gramsDelta).toBeCloseTo(-64.9, 1);
    expect(deficit.humanSummary).toContain('déficit');
    expect(deficit.humanSummary).toContain('peso reducido estimado');

    const maint = calculateCaloricWeightImpact(20);
    expect(maint.status).toBe('maintenance');
  });

  it('desglosa un estudio de composición corporal de 5 componentes en kg e IMO', () => {
    const breakdown = calculateBodyCompositionBreakdown({
      weightKg: 80,
      fatMassPct: 18,
      muscleMassPct: 48,
      boneMassPct: 12,
      residualMassPct: 16.5,
      skinMassPct: 5.5,
    });

    expect(breakdown.fatKg).toBe(14.4);
    expect(breakdown.muscleKg).toBe(38.4);
    expect(breakdown.boneKg).toBe(9.6);
    expect(breakdown.residualKg).toBe(13.2);
    expect(breakdown.skinKg).toBe(4.4);
    expect(breakdown.totalAccountedPct).toBe(100);
    // IMO = 38.4 / 9.6 = 4.0
    expect(breakdown.muscleToBoneRatio).toBe(4);
  });

  it('dispara el recordatorio de peso cuando supera los días configurados', () => {
    const logs: BodyCompositionLog[] = [
      {
        id: 'bc-1',
        measuredAt: '2026-11-25',
        studyType: 'antropometria',
        weightKg: 78.5,
        fatMassPct: 16.5,
        muscleMassPct: 48.2,
        boneMassPct: 12.1,
        residualMassPct: 17.6,
        skinMassPct: 5.6,
      },
    ];

    const due = calculateWeightReminderStatus({
      logs,
      reminderIntervalDays: 7,
      referenceDate: '2026-12-04',
    });
    expect(due.daysSinceLastWeighIn).toBe(9);
    expect(due.isDue).toBe(true);
    expect(due.severity).toBe('due');

    const ok = calculateWeightReminderStatus({
      logs,
      reminderIntervalDays: 14,
      referenceDate: '2026-12-04',
    });
    expect(ok.isDue).toBe(false);
    expect(ok.severity).toBe('ok');
  });

  it('estima automáticamente el estudio de 5 componentes y proyecta pérdida de grasa con alta proteína', () => {
    const study = estimateAutomaticBodyComposition({
      profile: baseProfile,
      weeklyIntakeKcal: 15400, // 2200/día
      weeklyTdeeKcal: 18900, // 2700/día -> -3500 kcal/sem
      avgDailyProteinG: 145, // ~1.86 g/kg óptima
      weeklyExerciseKcal: 3200,
      resistanceSessionsPerWeek: 4,
    });

    const totalPct =
      study.current.fatPct +
      study.current.musclePct +
      study.current.bonePct +
      study.current.residualPct +
      study.current.skinPct;
    expect(totalPct).toBeCloseTo(100, 1);
    expect(study.proteinStatus).toBe('optima');
    expect(study.fatDelta30dKg).toBeLessThan(-1.2);
    // Huesos y órganos permanecen fisiológicamente estables
    expect(study.projected30Days.boneKg).toBe(study.current.boneKg);
    expect(study.projected30Days.residualKg).toBe(study.current.residualKg);
  });

  it('calcula café con tamaño de taza y agregados (azúcar + leche) del catálogo', () => {
    const cafe = FOOD_CATALOG.find((f) => f.id === 'cafe')!;
    const tazaMediana = cafe.portions.find((p) => p.id === 'taza_mediana')!;

    const result = calculateComposedFood({
      food: cafe,
      portion: tazaMediana,
      quantity: 1,
      extrasQty: {
        azucar: 2, // 2 cditas = 40 kcal
        leche_descremada_chorrito: 1, // 50 ml = 18 kcal
      },
    });

    // Café 240ml (5 kcal) + 2 azúcar (40 kcal) + leche descremada (18 kcal) = 63 kcal
    expect(result.calories).toBe(63);
    expect(result.grams).toBe(300);
    expect(result.displayName).toContain('2× azúcar');
  });

  it('diferencia correctamente Gin Tonic con tónica común vs sin azúcar y cortes de asado', () => {
    const gin = FOOD_CATALOG.find((f) => f.id === 'gin_tonic')!;
    const simple = gin.portions.find((p) => p.id === 'simple')!; // 50 ml gin = 111 kcal

    const withSugarTonic = calculateComposedFood({
      food: gin,
      portion: simple,
      quantity: 1,
      extrasQty: { tonica_con_azucar: 2 }, // 200 ml = +68 kcal
    });
    const withZeroTonic = calculateComposedFood({
      food: gin,
      portion: simple,
      quantity: 1,
      extrasQty: { tonica_sin_azucar: 2 }, // 200 ml = +2 kcal
    });

    expect(withSugarTonic.calories).toBe(179);
    expect(withZeroTonic.calories).toBe(113);

    const asado = FOOD_CATALOG.find((f) => f.id === 'asado_tira_vacuno')!;
    const mediana = asado.portions.find((p) => p.id === 'mediana')!; // 250g
    const asadoConChimi = calculateComposedFood({
      food: asado,
      portion: mediana,
      quantity: 1,
      extrasQty: { chimichurri: 1 },
    });
    expect(asadoConChimi.calories).toBe(783);
  });

  it('calcula gasto en máquina elíptica por nivel+RPM y entrenamiento de fuerza con ejercicios y kg', () => {
    const elliptical = calculateWorkoutExpenditure({
      sportType: 'elliptical',
      durationMin: 40,
      metricMode: 'elliptical_level',
      metrics: { resistanceLevel: 10, cadenceRpm: 65 },
      weightKg: 78,
    });
    expect(elliptical.caloriesBurned).toBeGreaterThan(300);
    expect(elliptical.estimatedMet).toBeGreaterThan(6);

    const strength = calculateWorkoutExpenditure({
      sportType: 'strength',
      durationMin: 50,
      metricMode: 'strength_sets',
      metrics: {
        rpe: 8,
        strengthExercises: [
          { id: '1', name: 'Curl de bíceps con barra', equipment: 'barbell', sets: 4, reps: 10, weightKg: 30 },
          { id: '2', name: 'Extensión de tríceps en polea alta', equipment: 'cable', sets: 4, reps: 12, weightKg: 35 },
          { id: '3', name: 'Curl alternado con mancuernas', equipment: 'dumbbell', sets: 3, reps: 12, weightKg: 24 },
        ],
      },
      weightKg: 78,
    });
    // Tonelaje = 1200 + 1680 + 864 = 3744 kg
    expect(strength.caloriesBurned).toBeGreaterThan(280);
    expect(strength.formulaDescription).toMatch(/3\.?744 kg/);
  });
});
