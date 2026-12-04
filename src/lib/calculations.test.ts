import { describe, expect, it } from 'vitest';
import {
  calculateBMI,
  calculateCaloricWeightImpact,
  calculateTDEE,
  calculateTEF,
  calculateTMB,
  calculateWorkoutExpenditure,
  rowingWattsToKcalPerHour,
  split500mToWatts,
  wattsToSplit500m,
} from './calculations';
import type { UserProfile } from '@/types/metabolic';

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
});
