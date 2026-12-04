import type {
  BodyCompositionLog,
  FavoriteFood,
  FoodLogItem,
  UserProfile,
  WeeklyScheduleItem,
  WorkoutLogItem,
} from '@/types/metabolic';
import { getWeekDates, parseISODate, toISODate } from '@/lib/utils';

export function createInitialProfile(): UserProfile {
  return {
    id: 'local-demo-user',
    fullName: 'Atleta Acorpo',
    age: 32,
    biologicalSex: 'male',
    heightCm: 179,
    weightKg: 78.5,
    bodyFatPct: 16.5,
    activityLevel: 'lightly_active',
    goal: 'deficit',
    goalDeltaKcal: -400,
    weightReminderDays: 7,
    onboardingCompleted: false,
  };
}

function shiftDaysISO(referenceDate: string, deltaDays: number): string {
  const d = parseISODate(referenceDate);
  d.setDate(d.getDate() + deltaDays);
  return toISODate(d);
}

export function createInitialBodyCompositionLogs(
  referenceDate = toISODate(new Date())
): BodyCompositionLog[] {
  return [
    {
      id: 'bc-1',
      measuredAt: shiftDaysISO(referenceDate, -60),
      studyType: 'antropometria',
      weightKg: 81.2,
      fatMassPct: 19.4,
      muscleMassPct: 45.8,
      boneMassPct: 11.8,
      residualMassPct: 17.4,
      skinMassPct: 5.6,
      waterPct: 58.2,
      visceralFatLevel: 7,
      notes: 'Antropometría ISAK inicial (5 componentes)',
    },
    {
      id: 'bc-2',
      measuredAt: shiftDaysISO(referenceDate, -30),
      studyType: 'antropometria',
      weightKg: 79.6,
      fatMassPct: 17.8,
      muscleMassPct: 47.1,
      boneMassPct: 12.0,
      residualMassPct: 17.5,
      skinMassPct: 5.6,
      waterPct: 59.5,
      visceralFatLevel: 6,
      notes: 'Control mensual ISAK — bajó masa adiposa y subió masa muscular',
    },
    {
      id: 'bc-3',
      measuredAt: shiftDaysISO(referenceDate, -9),
      studyType: 'antropometria',
      weightKg: 78.5,
      fatMassPct: 16.5,
      muscleMassPct: 48.2,
      boneMassPct: 12.1,
      residualMassPct: 17.6,
      skinMassPct: 5.6,
      waterPct: 60.4,
      visceralFatLevel: 5,
      notes: 'Último estudio ISAK completo en ayunas',
    },
  ];
}

export function createInitialFavoriteFoods(): FavoriteFood[] {
  return [
    {
      id: 'fav-1',
      foodName: 'Avena arrollada con leche descremada y banana',
      defaultQuantity: 1,
      unit: 'bowl',
      grams: 340,
      calories: 410,
      proteinG: 16,
      carbsG: 68,
      fatG: 8,
      defaultMealSlot: 'desayuno',
    },
    {
      id: 'fav-2',
      foodName: 'Yogur griego natural con almendras',
      defaultQuantity: 1,
      unit: 'pote + puñado',
      grams: 195,
      calories: 245,
      proteinG: 18,
      carbsG: 12,
      fatG: 14,
      defaultMealSlot: 'colacion',
    },
    {
      id: 'fav-3',
      foodName: 'Pechuga de pollo a la plancha con arroz integral y brócoli',
      defaultQuantity: 1,
      unit: 'plato',
      grams: 460,
      calories: 620,
      proteinG: 54,
      carbsG: 64,
      fatG: 14,
      defaultMealSlot: 'almuerzo',
    },
    {
      id: 'fav-4',
      foodName: 'Tostadas integrales con palta y 2 huevos revueltos',
      defaultQuantity: 2,
      unit: 'tostadas',
      grams: 230,
      calories: 430,
      proteinG: 20,
      carbsG: 32,
      fatG: 24,
      defaultMealSlot: 'merienda',
    },
    {
      id: 'fav-5',
      foodName: 'Salmón grillado con batata al horno y ensalada verde',
      defaultQuantity: 1,
      unit: 'plato',
      grams: 420,
      calories: 590,
      proteinG: 42,
      carbsG: 44,
      fatG: 26,
      defaultMealSlot: 'cena',
    },
    {
      id: 'fav-6',
      foodName: 'Batido de proteína Whey con agua',
      defaultQuantity: 1,
      unit: 'scoop',
      grams: 32,
      calories: 125,
      proteinG: 25,
      carbsG: 3,
      fatG: 1.5,
      defaultMealSlot: 'colacion',
    },
  ];
}

export function createInitialWeeklySchedule(): WeeklyScheduleItem[] {
  return [
    {
      id: 'sched-1',
      dayOfWeek: 1,
      sportType: 'rowing_erg',
      title: 'Remo Ergómetro — Fondo Aeróbico Z2',
      durationMin: 45,
      weeklyFrequency: 3,
      metricMode: 'watts',
      metrics: { watts: 185 },
      estimatedKcal: 703,
      isActive: true,
    },
    {
      id: 'sched-2',
      dayOfWeek: 2,
      sportType: 'strength',
      title: 'Fuerza Tren Superior + Core',
      durationMin: 55,
      weeklyFrequency: 2,
      metricMode: 'rpe',
      metrics: { rpe: 7 },
      estimatedKcal: 410,
      isActive: true,
    },
    {
      id: 'sched-3',
      dayOfWeek: 3,
      sportType: 'rowing_erg',
      title: 'Remo Concept2 — Series 4×2000m (Split)',
      durationMin: 40,
      weeklyFrequency: 3,
      metricMode: 'split_500m',
      metrics: { splitSeconds: 118 },
      estimatedKcal: 689,
      isActive: true,
    },
    {
      id: 'sched-4',
      dayOfWeek: 4,
      sportType: 'running',
      title: 'Running Rodaje Continuo 5:15/km',
      durationMin: 40,
      weeklyFrequency: 1,
      metricMode: 'pace_km',
      metrics: { paceMinPerKm: 5.25 },
      estimatedKcal: 626,
      isActive: true,
    },
    {
      id: 'sched-5',
      dayOfWeek: 5,
      sportType: 'rowing_water',
      title: 'Remo en Agua — Técnica y Ritmo',
      durationMin: 60,
      weeklyFrequency: 2,
      metricMode: 'spm_rpe',
      metrics: { spm: 24, rpe: 7 },
      estimatedKcal: 700,
      isActive: true,
    },
    {
      id: 'sched-6',
      dayOfWeek: 6,
      sportType: 'cycling',
      title: 'Ciclismo Ruta — Potencia Sostenida',
      durationMin: 75,
      weeklyFrequency: 1,
      metricMode: 'watts',
      metrics: { watts: 190 },
      estimatedKcal: 855,
      isActive: true,
    },
  ];
}

export function createInitialFoodLogs(referenceDate = toISODate(new Date())): FoodLogItem[] {
  const week = getWeekDates(referenceDate);
  const items: FoodLogItem[] = [];

  // Patrón realista de la semana actual (Lunes a Domingo) para visualizar déficits y un superávit
  const dailyMultipliers = [0.95, 0.9, 1.0, 0.92, 1.05, 1.38, 1.02];

  week.forEach((date, idx) => {
    const m = dailyMultipliers[idx] ?? 1;
    items.push(
      {
        id: `food-${idx}-1`,
        logDate: date,
        mealSlot: 'desayuno',
        foodName: 'Avena arrollada con leche descremada y banana',
        quantity: 1,
        unit: 'bowl',
        grams: Math.round(340 * m),
        calories: Math.round(410 * m),
        proteinG: Number((16 * m).toFixed(1)),
        carbsG: Number((68 * m).toFixed(1)),
        fatG: Number((8 * m).toFixed(1)),
        isFavorite: true,
      },
      {
        id: `food-${idx}-2`,
        logDate: date,
        mealSlot: 'colacion',
        foodName: 'Yogur griego natural con almendras',
        quantity: 1,
        unit: 'pote',
        grams: 195,
        calories: Math.round(245 * m),
        proteinG: Number((18 * m).toFixed(1)),
        carbsG: Number((12 * m).toFixed(1)),
        fatG: Number((14 * m).toFixed(1)),
        isFavorite: true,
      },
      {
        id: `food-${idx}-3`,
        logDate: date,
        mealSlot: 'almuerzo',
        foodName: 'Pechuga de pollo con arroz integral y brócoli',
        quantity: 1,
        unit: 'plato',
        grams: Math.round(460 * m),
        calories: Math.round(640 * m),
        proteinG: Number((54 * m).toFixed(1)),
        carbsG: Number((66 * m).toFixed(1)),
        fatG: Number((15 * m).toFixed(1)),
        isFavorite: true,
      },
      {
        id: `food-${idx}-4`,
        logDate: date,
        mealSlot: 'merienda',
        foodName: 'Tostadas integrales con palta y huevos revueltos',
        quantity: 2,
        unit: 'tostadas',
        grams: 230,
        calories: Math.round(420 * m),
        proteinG: Number((20 * m).toFixed(1)),
        carbsG: Number((31 * m).toFixed(1)),
        fatG: Number((23 * m).toFixed(1)),
        isFavorite: false,
      },
      {
        id: `food-${idx}-5`,
        logDate: date,
        mealSlot: 'cena',
        foodName:
          idx === 5
            ? 'Asado magro con papas rústicas y postre'
            : 'Salmón grillado con batata al horno y ensalada',
        quantity: 1,
        unit: 'plato',
        grams: idx === 5 ? 620 : 420,
        calories: idx === 5 ? 1180 : Math.round(580 * m),
        proteinG: idx === 5 ? 58 : Number((42 * m).toFixed(1)),
        carbsG: idx === 5 ? 95 : Number((44 * m).toFixed(1)),
        fatG: idx === 5 ? 56 : Number((25 * m).toFixed(1)),
        isFavorite: idx !== 5,
      }
    );
  });

  return items;
}

export function createInitialWorkoutLogs(referenceDate = toISODate(new Date())): WorkoutLogItem[] {
  const week = getWeekDates(referenceDate);
  return [
    {
      id: 'wlog-1',
      scheduleId: 'sched-1',
      logDate: week[0],
      sportType: 'rowing_erg',
      title: 'Remo Ergómetro — Fondo Aeróbico Z2',
      durationMin: 45,
      weeklyFrequency: 3,
      metricMode: 'watts',
      metrics: { watts: 185 },
      caloriesBurned: 703,
      avgWatts: 185,
      notes: 'Cadencia constante 20 SPM',
    },
    {
      id: 'wlog-2',
      scheduleId: 'sched-2',
      logDate: week[1],
      sportType: 'strength',
      title: 'Fuerza Tren Superior + Core',
      durationMin: 55,
      weeklyFrequency: 2,
      metricMode: 'rpe',
      metrics: { rpe: 7 },
      caloriesBurned: 410,
      avgWatts: null,
    },
    {
      id: 'wlog-3',
      scheduleId: 'sched-3',
      logDate: week[2],
      sportType: 'rowing_erg',
      title: 'Remo Concept2 — 4×2000m (Split 1:58)',
      durationMin: 40,
      weeklyFrequency: 3,
      metricMode: 'split_500m',
      metrics: { splitSeconds: 118 },
      caloriesBurned: 689,
      avgWatts: 213,
    },
    {
      id: 'wlog-4',
      scheduleId: 'sched-4',
      logDate: week[3],
      sportType: 'running',
      title: 'Running 8 km a 5:15/km',
      durationMin: 42,
      weeklyFrequency: 1,
      metricMode: 'pace_km',
      metrics: { paceMinPerKm: 5.25 },
      caloriesBurned: 657,
      avgWatts: null,
    },
  ];
}
