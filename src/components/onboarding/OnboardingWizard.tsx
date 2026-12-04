'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bone,
  CheckCircle2,
  Dumbbell,
  Flame,
  HeartPulse,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ACTIVITY_LEVEL_LABELS,
  calculateBMI,
  calculateCaloricWeightImpact,
  calculateTDEE,
  calculateTMB,
  calculateWorkoutExpenditure,
  estimateAutomaticBodyComposition,
  formatKcal,
  formatWeightDeltaGrams,
  SPORT_METADATA,
} from '@/lib/calculations';
import {
  DAY_LABELS,
  formatNumberES,
  formatSignedNumberES,
  getWeekDates,
  parseSplitToSeconds,
  toISODate,
} from '@/lib/utils';
import type {
  ActivityLevel,
  BiologicalSex,
  BodyCompositionLog,
  DayOfWeek,
  FoodLogItem,
  MealSlot,
  MetabolicGoal,
  MetricMode,
  SportType,
  StrengthExerciseEntry,
  UserProfile,
  WeeklyScheduleItem,
  WorkoutMetrics,
} from '@/types/metabolic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  SmartFoodPicker,
  type PickedFoodPayload,
} from '@/components/nutrition/SmartFoodPicker';
import { StrengthExercisesBuilder } from '@/components/workouts/StrengthExercisesBuilder';

interface PlannedMealItem extends PickedFoodPayload {
  tempId: string;
  mealSlot: MealSlot;
  daysPattern: 'all' | 'weekdays' | 'weekend';
}

interface PlannedSportEntry {
  tempId: string;
  days: DayOfWeek[];
  sportType: SportType;
  title: string;
  durationMin: number;
  metricMode: MetricMode;
  metrics: WorkoutMetrics;
  estimatedKcal: number;
}

export interface OnboardingCompletionPayload {
  profile: UserProfile;
  foodLogs: Array<Omit<FoodLogItem, 'id'>>;
  weeklySchedules: Array<Omit<WeeklyScheduleItem, 'id'>>;
  initialBodyStudy: Omit<BodyCompositionLog, 'id'>;
}

interface OnboardingWizardProps {
  initialProfile: UserProfile;
  canSkip?: boolean;
  onSkip: () => void;
  onComplete: (payload: OnboardingCompletionPayload) => void;
}

const MEAL_SLOT_LIST: Array<{ id: MealSlot; label: string }> = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'colacion', label: 'Colación' },
  { id: 'almuerzo', label: 'Almuerzo' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'cena', label: 'Cena' },
];

const METRIC_LABELS: Record<MetricMode, string> = {
  watts: 'Vatios (Watts)',
  split_500m: 'Split / 500m (mm:ss)',
  spm_rpe: 'Brazadas (SPM) + Esfuerzo',
  speed_kmh: 'Velocidad (km/h)',
  pace_km: 'Ritmo (min/km)',
  elliptical_level: 'Nivel resistencia (1-20) + RPM',
  strength_sets: 'Ejercicios detallados (Barra/Mancuerna/Polea + Kg)',
  rpe: 'Esfuerzo RPE (1-10)',
  met: 'MET Manual',
};

const selectClasses =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function daysCountForPattern(pattern: 'all' | 'weekdays' | 'weekend'): number {
  if (pattern === 'all') return 7;
  if (pattern === 'weekdays') return 5;
  return 2;
}

function dayIndicesForPattern(pattern: 'all' | 'weekdays' | 'weekend'): number[] {
  if (pattern === 'all') return [0, 1, 2, 3, 4, 5, 6];
  if (pattern === 'weekdays') return [0, 1, 2, 3, 4];
  return [5, 6];
}

const ONBOARDING_DRAFT_KEY = 'acorpo_onboarding_draft_v1';

export function OnboardingWizard({
  initialProfile,
  canSkip = true,
  onSkip,
  onComplete,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);

  // Paso 2: Alimentación semanal
  const [activeMealSlot, setActiveMealSlot] = useState<MealSlot>('desayuno');
  const [daysPattern, setDaysPattern] = useState<'all' | 'weekdays' | 'weekend'>('all');
  const [plannedMeals, setPlannedMeals] = useState<PlannedMealItem[]>([]);

  // Paso 3: Actividades físicas semanales
  const [sportType, setSportType] = useState<SportType>('rowing_erg');
  const [metricMode, setMetricMode] = useState<MetricMode>('watts');
  const [sportTitle, setSportTitle] = useState('');
  const [durationMin, setDurationMin] = useState('45');
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([1, 3, 5]);
  const [watts, setWatts] = useState('185');
  const [splitText, setSplitText] = useState('2:00');
  const [spm, setSpm] = useState('24');
  const [rpe, setRpe] = useState('7');
  const [speedKmh, setSpeedKmh] = useState('22');
  const [paceMin, setPaceMin] = useState('5');
  const [paceSec, setPaceSec] = useState('20');
  const [customMet, setCustomMet] = useState('7.0');
  const [resistanceLevel, setResistanceLevel] = useState('10');
  const [cadenceRpm, setCadenceRpm] = useState('65');
  const [strengthExercises, setStrengthExercises] = useState<
    StrengthExerciseEntry[]
  >([]);
  const [plannedSports, setPlannedSports] = useState<PlannedSportEntry[]>([]);
  const [draftHydrated, setDraftHydrated] = useState(false);

  // Restaurar borrador del asistente si se recargó la página mientras el usuario cargaba datos
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(ONBOARDING_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          step?: 1 | 2 | 3 | 4;
          profile?: UserProfile;
          plannedMeals?: PlannedMealItem[];
          plannedSports?: PlannedSportEntry[];
        };
        if (parsed.step) setStep(parsed.step);
        if (parsed.profile) setProfile(parsed.profile);
        if (Array.isArray(parsed.plannedMeals)) setPlannedMeals(parsed.plannedMeals);
        if (Array.isArray(parsed.plannedSports)) setPlannedSports(parsed.plannedSports);
      }
    } catch {
      // Ignorar si el borrador es inválido
    } finally {
      setDraftHydrated(true);
    }
  }, []);

  // Auto-guardar progreso del asistente en tiempo real para que nunca se pierda al recargar
  useEffect(() => {
    if (!draftHydrated || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        ONBOARDING_DRAFT_KEY,
        JSON.stringify({ step, profile, plannedMeals, plannedSports })
      );
    } catch {
      // Ignorar cuota
    }
  }, [draftHydrated, step, profile, plannedMeals, plannedSports]);

  const tmb = useMemo(() => calculateTMB(profile), [profile]);
  const bmi = useMemo(
    () => calculateBMI(profile.weightKg, profile.heightCm),
    [profile.weightKg, profile.heightCm]
  );

  // Cálculo nutricional semanal
  const weeklyNutrition = useMemo(() => {
    let totalKcal = 0;
    let totalProteinG = 0;
    let totalCarbsG = 0;
    let totalFatG = 0;

    for (const item of plannedMeals) {
      const mult = daysCountForPattern(item.daysPattern);
      totalKcal += item.calories * mult;
      totalProteinG += item.proteinG * mult;
      totalCarbsG += item.carbsG * mult;
      totalFatG += item.fatG * mult;
    }

    return {
      weeklyKcal: Math.round(totalKcal),
      dailyAvgKcal: Math.round(totalKcal / 7),
      dailyAvgProteinG: Number((totalProteinG / 7).toFixed(1)),
      dailyAvgCarbsG: Number((totalCarbsG / 7).toFixed(1)),
      dailyAvgFatG: Number((totalFatG / 7).toFixed(1)),
    };
  }, [plannedMeals]);

  // Cálculo deportivo semanal
  const liveSportMetrics: WorkoutMetrics = useMemo(
    () => ({
      watts: Number(watts) || 0,
      splitSeconds: parseSplitToSeconds(splitText),
      spm: Number(spm) || 22,
      rpe: Number(rpe) || 6,
      speedKmh: Number(speedKmh) || 10,
      paceMinPerKm: (Number(paceMin) || 5) + (Number(paceSec) || 0) / 60,
      customMet: Number(customMet) || 6,
      resistanceLevel: Number(resistanceLevel) || 8,
      cadenceRpm: Number(cadenceRpm) || 60,
      strengthExercises,
    }),
    [
      watts,
      splitText,
      spm,
      rpe,
      speedKmh,
      paceMin,
      paceSec,
      customMet,
      resistanceLevel,
      cadenceRpm,
      strengthExercises,
    ]
  );

  const liveSportCalc = useMemo(
    () =>
      calculateWorkoutExpenditure({
        sportType,
        durationMin: Number(durationMin) || 0,
        metricMode,
        metrics: liveSportMetrics,
        weightKg: profile.weightKg,
      }),
    [sportType, durationMin, metricMode, liveSportMetrics, profile.weightKg]
  );

  const weeklySportsStats = useMemo(() => {
    let weeklyExerciseKcal = 0;
    let totalSessions = 0;
    let resistanceSessions = 0;

    const resistanceTypes: SportType[] = [
      'strength',
      'rowing_erg',
      'rowing_water',
      'hiit',
      'swimming',
    ];

    for (const entry of plannedSports) {
      const count = entry.days.length;
      weeklyExerciseKcal += entry.estimatedKcal * count;
      totalSessions += count;
      if (resistanceTypes.includes(entry.sportType)) {
        resistanceSessions += count;
      }
    }

    return { weeklyExerciseKcal, totalSessions, resistanceSessions };
  }, [plannedSports]);

  // Cálculo semanal consolidado + Estudio de Composición Corporal Automático
  const consolidatedAnalysis = useMemo(() => {
    const avgDailyExercise = weeklySportsStats.weeklyExerciseKcal / 7;
    const avgTdee = calculateTDEE({
      profile,
      exerciseKcal: avgDailyExercise,
      intakeKcal: weeklyNutrition.dailyAvgKcal,
      proteinG: weeklyNutrition.dailyAvgProteinG,
      carbsG: weeklyNutrition.dailyAvgCarbsG,
      fatG: weeklyNutrition.dailyAvgFatG,
    });
    const weeklyTdeeKcal = avgTdee.total * 7;
    const weeklyImpact = calculateCaloricWeightImpact(
      weeklyNutrition.weeklyKcal - weeklyTdeeKcal
    );

    const autoStudy = estimateAutomaticBodyComposition({
      profile,
      weeklyIntakeKcal: weeklyNutrition.weeklyKcal,
      weeklyTdeeKcal,
      avgDailyProteinG: weeklyNutrition.dailyAvgProteinG,
      weeklyExerciseKcal: weeklySportsStats.weeklyExerciseKcal,
      resistanceSessionsPerWeek: weeklySportsStats.resistanceSessions,
    });

    return { avgTdee, weeklyTdeeKcal, weeklyImpact, autoStudy };
  }, [profile, weeklyNutrition, weeklySportsStats]);

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleAddPlannedFood = (payload: PickedFoodPayload) => {
    setPlannedMeals((prev) => [
      ...prev,
      {
        ...payload,
        tempId: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        mealSlot: activeMealSlot,
        daysPattern,
      },
    ]);
  };

  const handleAddPlannedSport = () => {
    if (selectedDays.length === 0) return;
    const dur = Math.max(5, Number(durationMin) || 30);
    setPlannedSports((prev) => [
      ...prev,
      {
        tempId: `ps-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        days: [...selectedDays],
        sportType,
        title:
          sportTitle.trim() ||
          `${SPORT_METADATA[sportType].shortLabel} (${dur} min)`,
        durationMin: dur,
        metricMode,
        metrics: { ...liveSportMetrics },
        estimatedKcal: liveSportCalc.caloriesBurned,
      },
    ]);
    setSportTitle('');
    setStrengthExercises([]);
  };

  const handleFinish = () => {
    const today = toISODate(new Date());
    const weekDates = getWeekDates(today);

    const generatedFoodLogs: Array<Omit<FoodLogItem, 'id'>> = [];
    for (const meal of plannedMeals) {
      const indices = dayIndicesForPattern(meal.daysPattern);
      for (const idx of indices) {
        generatedFoodLogs.push({
          logDate: weekDates[idx],
          mealSlot: meal.mealSlot,
          foodName: meal.foodName,
          quantity: meal.quantity,
          unit: meal.unit,
          grams: meal.grams,
          calories: meal.calories,
          proteinG: meal.proteinG,
          carbsG: meal.carbsG,
          fatG: meal.fatG,
          isFavorite: meal.saveAsFavorite,
        });
      }
    }

    const generatedSchedules: Array<Omit<WeeklyScheduleItem, 'id'>> = [];
    for (const sp of plannedSports) {
      for (const d of sp.days) {
        generatedSchedules.push({
          dayOfWeek: d,
          sportType: sp.sportType,
          title: sp.title,
          durationMin: sp.durationMin,
          weeklyFrequency: sp.days.length,
          metricMode: sp.metricMode,
          metrics: sp.metrics,
          estimatedKcal: sp.estimatedKcal,
          isActive: true,
        });
      }
    }

    const { current } = consolidatedAnalysis.autoStudy;
    const initialBodyStudy: Omit<BodyCompositionLog, 'id'> = {
      measuredAt: today,
      studyType: 'antropometria',
      weightKg: profile.weightKg,
      fatMassPct: current.fatPct,
      muscleMassPct: current.musclePct,
      boneMassPct: current.bonePct,
      residualMassPct: current.residualPct,
      skinMassPct: current.skinPct,
      notes:
        'Estudio de composición corporal calculado automáticamente al completar la configuración inicial',
    };

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ONBOARDING_DRAFT_KEY);
    }

    onComplete({
      profile: {
        ...profile,
        bodyFatPct: profile.bodyFatPct ?? current.fatPct,
        onboardingCompleted: true,
      },
      foodLogs: generatedFoodLogs,
      weeklySchedules: generatedSchedules,
      initialBodyStudy,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Encabezado y progreso de 4 pasos */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Configuración Guiada de Acorpo
              </h1>
              <p className="text-xs text-muted-foreground">
                Cargá tus datos, tu alimentación semanal y tus deportes para
                calcular automáticamente tu balance y estudio corporal.
              </p>
            </div>
          </div>

          {canSkip && (
            <Button variant="ghost" size="sm" onClick={onSkip}>
              Ir directo al Dashboard
            </Button>
          )}
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { num: 1, title: '1. Biometría', icon: UserCheck },
            { num: 2, title: '2. Alimentación Semanal', icon: UtensilsCrossed },
            { num: 3, title: '3. Deportes Semanales', icon: Activity },
            { num: 4, title: '4. Estudio y Balance', icon: Sparkles },
          ].map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-sm'
                    : done
                      ? 'border-emerald-200 bg-white text-emerald-700'
                      : 'border-border bg-white text-muted-foreground'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Icon className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* PASO 1: BIOMETRÍA */}
        {step === 1 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Paso 1: Tus Datos Biométricos</CardTitle>
                <CardDescription>
                  Usamos tu peso, altura, edad y sexo para estimar tu metabolismo
                  basal (TMB) y tu estructura corporal base.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="obName">Nombre</Label>
                    <Input
                      id="obName"
                      value={profile.fullName}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, fullName: e.target.value }))
                      }
                      placeholder="Ej: Pedro"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obAge">Edad (años)</Label>
                    <Input
                      id="obAge"
                      type="number"
                      min={12}
                      max={110}
                      value={profile.age}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          age: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obSex">Sexo biológico</Label>
                    <select
                      id="obSex"
                      className={selectClasses}
                      value={profile.biologicalSex}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          biologicalSex: e.target.value as BiologicalSex,
                        }))
                      }
                    >
                      <option value="male">Masculino</option>
                      <option value="female">Femenino</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obHeight">Altura (cm)</Label>
                    <Input
                      id="obHeight"
                      type="number"
                      step="0.5"
                      min={100}
                      max={240}
                      value={profile.heightCm}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          heightCm: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obWeight">Peso actual (kg)</Label>
                    <Input
                      id="obWeight"
                      type="number"
                      step="0.1"
                      min={30}
                      max={300}
                      value={profile.weightKg}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          weightKg: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obActivity">Actividad diaria (sin contar deporte)</Label>
                    <select
                      id="obActivity"
                      className={selectClasses}
                      value={profile.activityLevel}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          activityLevel: e.target.value as ActivityLevel,
                        }))
                      }
                    >
                      {(Object.keys(ACTIVITY_LEVEL_LABELS) as ActivityLevel[]).map(
                        (lvl) => (
                          <option key={lvl} value={lvl}>
                            {ACTIVITY_LEVEL_LABELS[lvl].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="obReminder">Recordarme pesarme cada</Label>
                    <select
                      id="obReminder"
                      className={selectClasses}
                      value={profile.weightReminderDays}
                      onChange={(e) =>
                        setProfile((p) => ({
                          ...p,
                          weightReminderDays: Number(e.target.value),
                        }))
                      }
                    >
                      <option value={3}>3 días</option>
                      <option value={7}>7 días (Semanal)</option>
                      <option value={14}>14 días (Quincenal)</option>
                      <option value={30}>30 días (Mensual)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <Label>¿Cuál es tu objetivo?</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'deficit', label: 'Bajar grasa (Déficit)', delta: -400 },
                        { id: 'maintenance', label: 'Mantener peso', delta: 0 },
                        { id: 'surplus', label: 'Ganar músculo (Superávit)', delta: 300 },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            goal: g.id as MetabolicGoal,
                            goalDeltaKcal: g.delta,
                          }))
                        }
                        className={`rounded-lg border p-2.5 text-left text-xs font-semibold transition ${
                          profile.goal === g.id
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : 'border-border hover:bg-muted/50'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5 border-emerald-200 bg-emerald-50/30">
              <CardHeader>
                <CardTitle className="text-base">
                  Estimación Biométrica Inicial
                </CardTitle>
                <CardDescription>
                  Calculado automáticamente sin necesidad de estudios externos.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white p-3 border border-emerald-100">
                    <div className="text-xs text-muted-foreground">IMC</div>
                    <div className="text-2xl font-bold">
                      {formatNumberES(bmi.value, 1)}
                    </div>
                    <Badge variant={bmi.tone} className="mt-1 text-[10px]">
                      {bmi.category}
                    </Badge>
                  </div>
                  <div className="rounded-lg bg-white p-3 border border-emerald-100">
                    <div className="text-xs text-muted-foreground">TMB Basal</div>
                    <div className="text-2xl font-bold">
                      {formatKcal(tmb.kcal)}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1">
                      {tmb.formula}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-white p-3.5 border border-emerald-100 space-y-2 text-xs">
                  <div className="font-semibold text-emerald-950">
                    Composición Corporal Base Estimada (5 tejidos)
                  </div>
                  <div className="flex justify-between">
                    <span>Masa Muscular</span>
                    <strong>
                      {formatNumberES(consolidatedAnalysis.autoStudy.current.muscleKg, 1)} kg (
                      {consolidatedAnalysis.autoStudy.current.musclePct}%)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Masa Grasa</span>
                    <strong>
                      {formatNumberES(consolidatedAnalysis.autoStudy.current.fatKg, 1)} kg (
                      {consolidatedAnalysis.autoStudy.current.fatPct}%)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Masa Ósea (Huesos)</span>
                    <strong>
                      {formatNumberES(consolidatedAnalysis.autoStudy.current.boneKg, 1)} kg (
                      {consolidatedAnalysis.autoStudy.current.bonePct}%)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Masa Residual (Órganos/Vísceras)</span>
                    <strong>
                      {formatNumberES(consolidatedAnalysis.autoStudy.current.residualKg, 1)} kg (
                      {consolidatedAnalysis.autoStudy.current.residualPct}%)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Piel (ISAK 5º comp.)</span>
                    <strong>
                      {formatNumberES(consolidatedAnalysis.autoStudy.current.skinKg, 1)} kg (
                      {consolidatedAnalysis.autoStudy.current.skinPct}%)
                    </strong>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* PASO 2: ALIMENTACIÓN SEMANAL DETALLADA */}
        {step === 2 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader className="pb-3">
                <CardTitle>
                  Paso 2: Tu Alimentación Semanal al Detalle (5 Momentos)
                </CardTitle>
                <CardDescription>
                  Elegí cada alimento con su referencia visual, medida (ej. taza
                  de café + azúcar/leche o manzana mediana) y los días que lo
                  consumís.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Selector de momento y días de aplicación */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Momento del día</Label>
                    <select
                      className={selectClasses}
                      value={activeMealSlot}
                      onChange={(e) =>
                        setActiveMealSlot(e.target.value as MealSlot)
                      }
                    >
                      {MEAL_SLOT_LIST.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>¿Qué días consumís esto?</Label>
                    <select
                      className={selectClasses}
                      value={daysPattern}
                      onChange={(e) =>
                        setDaysPattern(
                          e.target.value as 'all' | 'weekdays' | 'weekend'
                        )
                      }
                    >
                      <option value="all">Todos los días (Lun a Dom — 7 d)</option>
                      <option value="weekdays">Días hábiles (Lun a Vie — 5 d)</option>
                      <option value="weekend">Fin de semana (Sáb y Dom — 2 d)</option>
                    </select>
                  </div>
                </div>

                <SmartFoodPicker
                  mealSlot={activeMealSlot}
                  mealSlotLabel={
                    MEAL_SLOT_LIST.find((s) => s.id === activeMealSlot)
                      ?.label ?? 'Comida'
                  }
                  compact
                  onAddPickedFood={handleAddPlannedFood}
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  Resumen de Tu Alimentación Semanal
                </CardTitle>
                <CardDescription>
                  Promedio diario:{' '}
                  <strong>{formatKcal(weeklyNutrition.dailyAvgKcal)}</strong> ·
                  Total semana:{' '}
                  <strong>{formatKcal(weeklyNutrition.weeklyKcal)}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-sky-50 p-2">
                    <div className="text-sky-800">Proteínas/día</div>
                    <div className="font-bold text-sky-950">
                      {weeklyNutrition.dailyAvgProteinG} g
                    </div>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-2">
                    <div className="text-amber-800">Carbos/día</div>
                    <div className="font-bold text-amber-950">
                      {weeklyNutrition.dailyAvgCarbsG} g
                    </div>
                  </div>
                  <div className="rounded-lg bg-rose-50 p-2">
                    <div className="text-rose-800">Grasas/día</div>
                    <div className="font-bold text-rose-950">
                      {weeklyNutrition.dailyAvgFatG} g
                    </div>
                  </div>
                </div>

                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {MEAL_SLOT_LIST.map((slot) => {
                    const items = plannedMeals.filter(
                      (m) => m.mealSlot === slot.id
                    );
                    return (
                      <div
                        key={slot.id}
                        className="rounded-lg border border-border p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{slot.label}</span>
                          <span className="text-muted-foreground">
                            {items.length} ítems
                          </span>
                        </div>
                        {items.length === 0 ? (
                          <div className="text-[11px] text-muted-foreground">
                            Sin alimentos cargados todavía.
                          </div>
                        ) : (
                          items.map((item) => (
                            <div
                              key={item.tempId}
                              className="flex items-center justify-between gap-2 rounded bg-muted/40 px-2 py-1.5 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="truncate font-medium">
                                  {item.foodName}
                                </div>
                                <div className="text-[10px] text-muted-foreground">
                                  {item.calories} kcal ·{' '}
                                  {item.daysPattern === 'all'
                                    ? 'Lun–Dom'
                                    : item.daysPattern === 'weekdays'
                                      ? 'Lun–Vie'
                                      : 'Sáb–Dom'}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setPlannedMeals((prev) =>
                                    prev.filter((x) => x.tempId !== item.tempId)
                                  )
                                }
                                className="text-muted-foreground hover:text-destructive"
                                aria-label="Quitar alimento"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* PASO 3: DEPORTES Y ACTIVIDAD FÍSICA SEMANAL */}
        {step === 3 && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>
                  Paso 3: Tus Actividades Físicas de la Semana
                </CardTitle>
                <CardDescription>
                  Elegí cada deporte, intensidad (Watts, Split 500m, Ritmo o RPE)
                  y los días de la semana en que lo entrenás.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label>Deporte / Actividad</Label>
                  <select
                    className={selectClasses}
                    value={sportType}
                    onChange={(e) => {
                      const next = e.target.value as SportType;
                      setSportType(next);
                      setMetricMode(SPORT_METADATA[next].defaultMode);
                    }}
                  >
                    {(Object.keys(SPORT_METADATA) as SportType[]).map((k) => (
                      <option key={k} value={k}>
                        {SPORT_METADATA[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Duración por sesión (min)</Label>
                    <Input
                      type="number"
                      min={5}
                      max={360}
                      value={durationMin}
                      onChange={(e) => setDurationMin(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Métrica de intensidad</Label>
                    <select
                      className={selectClasses}
                      value={metricMode}
                      onChange={(e) =>
                        setMetricMode(e.target.value as MetricMode)
                      }
                    >
                      {SPORT_METADATA[sportType].allowedModes.map((m) => (
                        <option key={m} value={m}>
                          {METRIC_LABELS[m]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Input dinámico por métrica */}
                <div className="rounded-lg border border-border bg-muted/30 p-3">
                  {metricMode === 'watts' && (
                    <div className="space-y-1">
                      <Label>Vatios (Watts) promedio</Label>
                      <Input
                        type="number"
                        value={watts}
                        onChange={(e) => setWatts(e.target.value)}
                      />
                    </div>
                  )}
                  {metricMode === 'split_500m' && (
                    <div className="space-y-1">
                      <Label>Split promedio / 500m (mm:ss)</Label>
                      <Input
                        value={splitText}
                        onChange={(e) => setSplitText(e.target.value)}
                        placeholder="2:00"
                      />
                    </div>
                  )}
                  {metricMode === 'spm_rpe' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label>Brazadas/min (SPM)</Label>
                        <Input
                          type="number"
                          value={spm}
                          onChange={(e) => setSpm(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Esfuerzo RPE (1–10)</Label>
                        <Input
                          type="number"
                          min={1}
                          max={10}
                          value={rpe}
                          onChange={(e) => setRpe(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                  {metricMode === 'speed_kmh' && (
                    <div className="space-y-1">
                      <Label>Velocidad promedio (km/h)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={speedKmh}
                        onChange={(e) => setSpeedKmh(e.target.value)}
                      />
                    </div>
                  )}
                  {metricMode === 'pace_km' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label>Minutos / km</Label>
                        <Input
                          type="number"
                          value={paceMin}
                          onChange={(e) => setPaceMin(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Segundos / km</Label>
                        <Input
                          type="number"
                          value={paceSec}
                          onChange={(e) => setPaceSec(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                  {metricMode === 'elliptical_level' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label>Resistencia (Nivel 1–20)</Label>
                        <Input
                          type="number"
                          min={1}
                          max={20}
                          value={resistanceLevel}
                          onChange={(e) => setResistanceLevel(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Cadencia (RPM)</Label>
                        <Input
                          type="number"
                          min={25}
                          max={110}
                          value={cadenceRpm}
                          onChange={(e) => setCadenceRpm(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                  {metricMode === 'strength_sets' && (
                    <StrengthExercisesBuilder
                      exercises={strengthExercises}
                      bodyWeightKg={profile.weightKg}
                      rpe={rpe}
                      onRpeChange={setRpe}
                      onChange={setStrengthExercises}
                    />
                  )}
                  {metricMode === 'rpe' && (
                    <div className="space-y-1">
                      <Label>Esfuerzo RPE (1–10): {rpe}/10</Label>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={rpe}
                        onChange={(e) => setRpe(e.target.value)}
                        className="w-full accent-emerald-600"
                      />
                    </div>
                  )}
                  {metricMode === 'met' && (
                    <div className="space-y-1">
                      <Label>MET manual</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={customMet}
                        onChange={(e) => setCustomMet(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {/* Días de la semana */}
                <div className="space-y-1.5">
                  <Label>¿Qué días de la semana realizás esta actividad?</Label>
                  <div className="grid grid-cols-7 gap-1">
                    {([1, 2, 3, 4, 5, 6, 7] as DayOfWeek[]).map((d) => {
                      const active = selectedDays.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDay(d)}
                          className={`rounded-md border py-2 text-xs font-semibold transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-border bg-background hover:bg-muted'
                          }`}
                        >
                          {DAY_LABELS[d].short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Nombre de la sesión (opcional)</Label>
                  <Input
                    value={sportTitle}
                    onChange={(e) => setSportTitle(e.target.value)}
                    placeholder="Ej: Remo aeróbico Z2 / Gimnasio fuerza"
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg bg-orange-50 p-3 text-xs border border-orange-200">
                  <div>
                    <div className="font-semibold text-orange-950">
                      {formatKcal(liveSportCalc.caloriesBurned)} por sesión
                    </div>
                    <div className="text-[11px] text-orange-800">
                      {liveSportCalc.formulaDescription}
                    </div>
                  </div>
                  <Badge variant="warning">
                    {formatKcal(
                      liveSportCalc.caloriesBurned * selectedDays.length
                    )}
                    /sem
                  </Badge>
                </div>

                <Button
                  type="button"
                  className="w-full"
                  onClick={handleAddPlannedSport}
                  disabled={selectedDays.length === 0}
                >
                  <Plus className="h-4 w-4" />
                  Agregar a mi semana ({selectedDays.length} días)
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="text-base">
                  Tu Semana Deportiva ({weeklySportsStats.totalSessions} sesiones)
                </CardTitle>
                <CardDescription>
                  Gasto deportivo semanal total:{' '}
                  <strong>{formatKcal(weeklySportsStats.weeklyExerciseKcal)}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {plannedSports.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    Agregá tus entrenamientos desde el formulario izquierdo (podés
                    combinar Remo, Ciclismo, Running, Fuerza, etc.). Si sos
                    sedentario podés avanzar directamente al Paso 4.
                  </div>
                ) : (
                  plannedSports.map((sp) => (
                    <div
                      key={sp.tempId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold">{sp.title}</div>
                        <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                          <span>{sp.durationMin} min</span>
                          <span>·</span>
                          <span>
                            {sp.days.map((d) => DAY_LABELS[d].short).join(', ')}
                          </span>
                          <span>·</span>
                          <strong className="text-orange-700">
                            {formatKcal(sp.estimatedKcal * sp.days.length)}/sem
                          </strong>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() =>
                          setPlannedSports((prev) =>
                            prev.filter((x) => x.tempId !== sp.tempId)
                          )
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* PASO 4: ESTUDIO CORPORAL AUTOMÁTICO Y CÁLCULO SEMANAL */}
        {step === 4 && (
          <div className="space-y-6">
            <Card className="border-emerald-300 bg-emerald-50/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-950">
                  <Sparkles className="h-5 w-5 text-emerald-600" />
                  Paso 4: Tu Balance Semanal y Estudio Corporal Automático
                </CardTitle>
                <CardDescription className="text-emerald-900/80">
                  Calculado automáticamente a partir de tus datos biométricos,
                  alimentación semanal detallada y actividades deportivas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-white p-4 border border-emerald-100">
                    <div className="text-xs text-muted-foreground">
                      Ingesta semanal cargada
                    </div>
                    <div className="mt-1 text-2xl font-bold text-sky-700">
                      {formatKcal(weeklyNutrition.weeklyKcal)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Promedio: {formatKcal(weeklyNutrition.dailyAvgKcal)}/día ·
                      Proteína: {weeklyNutrition.dailyAvgProteinG} g/día (
                      {consolidatedAnalysis.autoStudy.proteinPerKg} g/kg)
                    </div>
                  </div>

                  <div className="rounded-xl bg-white p-4 border border-emerald-100">
                    <div className="text-xs text-muted-foreground">
                      Gasto total semanal (TDEE)
                    </div>
                    <div className="mt-1 text-2xl font-bold text-emerald-700">
                      {formatKcal(consolidatedAnalysis.weeklyTdeeKcal)}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Incluye {formatKcal(weeklySportsStats.weeklyExerciseKcal)} de
                      deporte ({weeklySportsStats.totalSessions} sesiones)
                    </div>
                  </div>

                  <div className="rounded-xl bg-white p-4 border border-emerald-100">
                    <div className="text-xs text-muted-foreground">
                      Impacto Semanal en Peso
                    </div>
                    <div className="mt-1 text-2xl font-bold">
                      {formatWeightDeltaGrams(
                        consolidatedAnalysis.weeklyImpact.gramsDelta
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {consolidatedAnalysis.weeklyImpact.humanSummary}
                    </div>
                  </div>
                </div>

                {/* Desglose automático de los 5 tejidos */}
                <div className="rounded-xl bg-white p-4 border border-emerald-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold">
                      Estudio Automático de Composición Corporal (Hoy → Proyección 30 días)
                    </div>
                    <Badge variant="info">
                      IMO: {consolidatedAnalysis.autoStudy.current.muscleToBoneRatio}
                    </Badge>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                      <div className="flex items-center gap-1 font-medium text-emerald-900">
                        <Dumbbell className="h-3.5 w-3.5" /> Masa Muscular
                      </div>
                      <div className="mt-1 text-lg font-bold text-emerald-950">
                        {formatNumberES(consolidatedAnalysis.autoStudy.current.muscleKg, 1)} kg
                      </div>
                      <div className="text-[11px] text-emerald-800">
                        {consolidatedAnalysis.autoStudy.current.musclePct}% · 30d:{' '}
                        <strong>
                          {formatSignedNumberES(
                            consolidatedAnalysis.autoStudy.muscleDelta30dKg,
                            1
                          )}{' '}
                          kg
                        </strong>
                      </div>
                    </div>

                    <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
                      <div className="flex items-center gap-1 font-medium text-rose-900">
                        <Flame className="h-3.5 w-3.5" /> Masa Grasa
                      </div>
                      <div className="mt-1 text-lg font-bold text-rose-950">
                        {formatNumberES(consolidatedAnalysis.autoStudy.current.fatKg, 1)} kg
                      </div>
                      <div className="text-[11px] text-rose-800">
                        {consolidatedAnalysis.autoStudy.current.fatPct}% · 30d:{' '}
                        <strong>
                          {formatSignedNumberES(
                            consolidatedAnalysis.autoStudy.fatDelta30dKg,
                            1
                          )}{' '}
                          kg
                        </strong>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <Bone className="h-3.5 w-3.5" /> Huesos (Ósea)
                      </div>
                      <div className="mt-1 text-lg font-bold text-slate-900">
                        {formatNumberES(consolidatedAnalysis.autoStudy.current.boneKg, 1)} kg
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {consolidatedAnalysis.autoStudy.current.bonePct}% (estable)
                      </div>
                    </div>

                    <div className="rounded-lg border border-violet-200 bg-violet-50/50 p-3">
                      <div className="flex items-center gap-1 font-medium text-violet-900">
                        <HeartPulse className="h-3.5 w-3.5" /> Órganos (Res.)
                      </div>
                      <div className="mt-1 text-lg font-bold text-violet-950">
                        {formatNumberES(consolidatedAnalysis.autoStudy.current.residualKg, 1)} kg
                      </div>
                      <div className="text-[11px] text-violet-700">
                        {consolidatedAnalysis.autoStudy.current.residualPct}% (estable)
                      </div>
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
                      <div className="font-medium text-amber-900">
                        Piel (5º comp.)
                      </div>
                      <div className="mt-1 text-lg font-bold text-amber-950">
                        {formatNumberES(consolidatedAnalysis.autoStudy.current.skinKg, 1)} kg
                      </div>
                      <div className="text-[11px] text-amber-800">
                        {consolidatedAnalysis.autoStudy.current.skinPct}% (estable)
                      </div>
                    </div>
                  </div>

                  <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-950">
                    {consolidatedAnalysis.autoStudy.insightSummary}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navegación inferior del wizard */}
        <div className="flex items-center justify-between rounded-xl border border-border bg-white p-4 shadow-sm">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
            disabled={step === 1}
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </Button>

          <div className="text-xs text-muted-foreground">Paso {step} de 4</div>

          {step < 4 ? (
            <Button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
            >
              Siguiente
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={handleFinish}>
              <CheckCircle2 className="h-4 w-4" />
              Guardar todo e ir al Dashboard
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
