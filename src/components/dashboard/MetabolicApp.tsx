'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Cloud,
  Database,
  Flame,
  LayoutDashboard,
  LogIn,
  LogOut,
  TrendingDown,
  TrendingUp,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  calculateBMI,
  calculateCaloricWeightImpact,
  calculateTDEE,
  calculateTMB,
  formatKcal,
  formatWeightDeltaGrams,
} from '@/lib/calculations';
import {
  deleteFavoriteFoodRemote,
  deleteFoodLogRemote,
  deleteWeeklyScheduleRemote,
  deleteWorkoutLogRemote,
  insertFavoriteFoodRemote,
  insertFoodLogRemote,
  insertWeeklyScheduleRemote,
  insertWorkoutLogRemote,
  loadAppState,
  saveLocalState,
  upsertProfileRemote,
  type MetabolicAppState,
} from '@/lib/repository';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  DAY_LABELS,
  formatNumberES,
  formatSignedNumberES,
  getDayOfWeekFromISO,
  getWeekDates,
  toISODate,
} from '@/lib/utils';
import type {
  DailyMetabolicSummary,
  FavoriteFood,
  FoodLogItem,
  MealSlot,
  UserProfile,
  WeeklyScheduleItem,
  WorkoutLogItem,
} from '@/types/metabolic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CaloricWeightTable } from '@/components/dashboard/CaloricWeightTable';
import { EnergyChart } from '@/components/dashboard/EnergyChart';
import { NutritionLogger } from '@/components/nutrition/NutritionLogger';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { WorkoutPlanner } from '@/components/workouts/WorkoutPlanner';

function generateLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function MetabolicApp() {
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    toISODate(new Date())
  );
  const [state, setState] = useState<MetabolicAppState | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  useEffect(() => {
    let mounted = true;
    loadAppState().then((loaded) => {
      if (mounted) setState(loaded);
    });

    // Registro del Service Worker para capacidades PWA offline
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silencioso en desarrollo si el navegador restringe SW
      });
    }

    return () => {
      mounted = false;
    };
  }, []);

  const persistIfLocal = (next: MetabolicAppState) => {
    if (next.storageMode === 'local') {
      saveLocalState({
        profile: next.profile,
        foodLogs: next.foodLogs,
        favoriteFoods: next.favoriteFoods,
        weeklySchedules: next.weeklySchedules,
        workoutLogs: next.workoutLogs,
      });
    }
  };

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const weekSummaries: DailyMetabolicSummary[] = useMemo(() => {
    if (!state) return [];

    return weekDates.map((date) => {
      const dow = getDayOfWeekFromISO(date);
      const dayFoods = state.foodLogs.filter((f) => f.logDate === date);
      const intakeKcal = dayFoods.reduce((sum, f) => sum + f.calories, 0);
      const proteinG = dayFoods.reduce((sum, f) => sum + f.proteinG, 0);
      const carbsG = dayFoods.reduce((sum, f) => sum + f.carbsG, 0);
      const fatG = dayFoods.reduce((sum, f) => sum + f.fatG, 0);

      const dayWorkouts = state.workoutLogs.filter((w) => w.logDate === date);
      const scheduledForDay = state.weeklySchedules.filter(
        (s) => s.isActive && s.dayOfWeek === dow
      );

      const usedScheduleFallback =
        dayWorkouts.length === 0 && scheduledForDay.length > 0;
      const exerciseKcal = usedScheduleFallback
        ? scheduledForDay.reduce((sum, s) => sum + s.estimatedKcal, 0)
        : dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);

      const tdee = calculateTDEE({
        profile: state.profile,
        exerciseKcal,
        intakeKcal,
        proteinG,
        carbsG,
        fatG,
      });

      const impact = calculateCaloricWeightImpact(intakeKcal - tdee.total);

      return {
        date,
        dayOfWeek: dow,
        dayShortLabel: DAY_LABELS[dow].short,
        dayLabel: DAY_LABELS[dow].full,
        intakeKcal,
        proteinG,
        carbsG,
        fatG,
        tdee,
        impact,
        workoutCount: usedScheduleFallback
          ? scheduledForDay.length
          : dayWorkouts.length,
        usedScheduleFallback,
      };
    });
  }, [state, weekDates]);

  const selectedSummary = useMemo(() => {
    return (
      weekSummaries.find((d) => d.date === selectedDate) ?? weekSummaries[0]
    );
  }, [weekSummaries, selectedDate]);

  const handleSaveProfile = (updated: UserProfile) => {
    if (!state) return;
    const next: MetabolicAppState = { ...state, profile: updated };
    setState(next);
    persistIfLocal(next);
    void upsertProfileRemote(updated);
  };

  const handleAddFood = (
    item: Omit<FoodLogItem, 'id'>,
    saveAsFavorite: boolean
  ) => {
    if (!state) return;
    const newItem: FoodLogItem = { ...item, id: generateLocalId('food') };
    let nextFavorites = state.favoriteFoods;

    if (saveAsFavorite) {
      const fav: FavoriteFood = {
        id: generateLocalId('fav'),
        foodName: item.foodName,
        defaultQuantity: item.quantity,
        unit: item.unit,
        grams: item.grams,
        calories: item.calories,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
        defaultMealSlot: item.mealSlot,
      };
      nextFavorites = [fav, ...state.favoriteFoods];
      void insertFavoriteFoodRemote(fav);
    }

    const next: MetabolicAppState = {
      ...state,
      foodLogs: [...state.foodLogs, newItem],
      favoriteFoods: nextFavorites,
    };
    setState(next);
    persistIfLocal(next);

    void insertFoodLogRemote(newItem).then((remoteId) => {
      if (remoteId) {
        setState((curr) =>
          curr
            ? {
                ...curr,
                foodLogs: curr.foodLogs.map((f) =>
                  f.id === newItem.id ? { ...f, id: remoteId } : f
                ),
              }
            : curr
        );
      }
    });
  };

  const handleDeleteFood = (id: string) => {
    if (!state) return;
    const next: MetabolicAppState = {
      ...state,
      foodLogs: state.foodLogs.filter((f) => f.id !== id),
    };
    setState(next);
    persistIfLocal(next);
    void deleteFoodLogRemote(id);
  };

  const handleQuickAddFavorite = (fav: FavoriteFood, mealSlot: MealSlot) => {
    handleAddFood(
      {
        logDate: selectedDate,
        mealSlot,
        foodName: fav.foodName,
        quantity: fav.defaultQuantity,
        unit: fav.unit,
        grams: fav.grams,
        calories: fav.calories,
        proteinG: fav.proteinG,
        carbsG: fav.carbsG,
        fatG: fav.fatG,
        isFavorite: true,
      },
      false
    );
  };

  const handleDeleteFavorite = (id: string) => {
    if (!state) return;
    const next: MetabolicAppState = {
      ...state,
      favoriteFoods: state.favoriteFoods.filter((f) => f.id !== id),
    };
    setState(next);
    persistIfLocal(next);
    void deleteFavoriteFoodRemote(id);
  };

  const handleAddWorkoutLog = (item: Omit<WorkoutLogItem, 'id'>) => {
    if (!state) return;
    const newItem: WorkoutLogItem = { ...item, id: generateLocalId('wlog') };
    const next: MetabolicAppState = {
      ...state,
      workoutLogs: [newItem, ...state.workoutLogs],
    };
    setState(next);
    persistIfLocal(next);

    void insertWorkoutLogRemote(newItem).then((remoteId) => {
      if (remoteId) {
        setState((curr) =>
          curr
            ? {
                ...curr,
                workoutLogs: curr.workoutLogs.map((w) =>
                  w.id === newItem.id ? { ...w, id: remoteId } : w
                ),
              }
            : curr
        );
      }
    });
  };

  const handleDeleteWorkoutLog = (id: string) => {
    if (!state) return;
    const next: MetabolicAppState = {
      ...state,
      workoutLogs: state.workoutLogs.filter((w) => w.id !== id),
    };
    setState(next);
    persistIfLocal(next);
    void deleteWorkoutLogRemote(id);
  };

  const handleAddSchedule = (item: Omit<WeeklyScheduleItem, 'id'>) => {
    if (!state) return;
    const newItem: WeeklyScheduleItem = { ...item, id: generateLocalId('sched') };
    const next: MetabolicAppState = {
      ...state,
      weeklySchedules: [...state.weeklySchedules, newItem],
    };
    setState(next);
    persistIfLocal(next);

    void insertWeeklyScheduleRemote(newItem).then((remoteId) => {
      if (remoteId) {
        setState((curr) =>
          curr
            ? {
                ...curr,
                weeklySchedules: curr.weeklySchedules.map((s) =>
                  s.id === newItem.id ? { ...s, id: remoteId } : s
                ),
              }
            : curr
        );
      }
    });
  };

  const handleDeleteSchedule = (id: string) => {
    if (!state) return;
    const next: MetabolicAppState = {
      ...state,
      weeklySchedules: state.weeklySchedules.filter((s) => s.id !== id),
    };
    setState(next);
    persistIfLocal(next);
    void deleteWeeklyScheduleRemote(id);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
      window.location.reload();
    }
  };

  if (!state || !selectedSummary) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Flame className="h-5 w-5 animate-pulse text-emerald-600" />
          Inicializando motor metabólico Acorpo...
        </div>
      </div>
    );
  }

  const tmb = calculateTMB(state.profile);
  const bmi = calculateBMI(state.profile.weightKg, state.profile.heightCm);
  const { impact } = selectedSummary;
  const intakeProgressPct = Math.min(
    100,
    Math.round(
      (selectedSummary.intakeKcal / Math.max(1, selectedSummary.tdee.targetIntake)) *
        100
    )
  );

  const statusStyles =
    impact.status === 'deficit'
      ? {
          wrapper: 'border-emerald-300 bg-emerald-50 text-emerald-950',
          icon: TrendingDown,
          badge: 'success' as const,
        }
      : impact.status === 'surplus'
        ? {
            wrapper: 'border-rose-300 bg-rose-50 text-rose-950',
            icon: TrendingUp,
            badge: 'danger' as const,
          }
        : {
            wrapper: 'border-sky-300 bg-sky-50 text-sky-950',
            icon: CheckCircle2,
            badge: 'info' as const,
          };

  const StatusIcon = statusStyles.icon;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-12">
      {/* Navbar superior */}
      <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight">Acorpo</h1>
                <Badge variant="outline" className="text-[10px]">
                  PWA Metabólica
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Precisión nutricional, potencia deportiva y balance en gramos
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de fecha */}
            <div className="flex items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-medium outline-none"
                aria-label="Seleccionar fecha"
              />
            </div>

            {state.storageMode === 'supabase' ? (
              <div className="flex items-center gap-2">
                <Badge variant="success" className="gap-1">
                  <Cloud className="h-3 w-3" />
                  {state.userEmail ?? 'Supabase'}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleSignOut}
                  className="h-8 px-2"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className="gap-1"
                  title="Los datos se guardan en este dispositivo. Configurá Supabase en .env.local para sincronizar en la nube."
                >
                  <Database className="h-3 w-3" />
                  Modo Local
                </Badge>
                {isSupabaseConfigured() && (
                  <Button size="sm" variant="outline" asChild className="h-8">
                    <Link href="/login">
                      <LogIn className="h-3.5 w-3.5" />
                      Ingresar
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Alerta Visual de Estado Metabólico (Déficit / Mantenimiento / Superávit) */}
        <div
          className={`flex flex-col gap-3 rounded-xl border p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between ${statusStyles.wrapper}`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-white/80 p-2 shadow-sm">
              <StatusIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold">
                  Estado de hoy ({selectedSummary.dayLabel} {selectedDate}):{' '}
                  {impact.statusLabel}
                </span>
                <Badge variant={statusStyles.badge}>
                  {formatSignedNumberES(impact.balanceKcal, 0)} kcal
                </Badge>
                <Badge variant="outline" className="bg-white/70">
                  {formatWeightDeltaGrams(impact.gramsDelta)}
                </Badge>
              </div>
              <p className="mt-1 text-xs opacity-90">{impact.humanSummary}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {state.profile.goal === 'deficit' && impact.status === 'surplus' && (
              <span className="flex items-center gap-1 rounded-md bg-white/80 px-2.5 py-1 font-medium text-rose-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                Por encima de tu objetivo de déficit
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              className="bg-white/80"
              onClick={() => setActiveTab('nutrition')}
            >
              + Cargar Comida
            </Button>
          </div>
        </div>

        {/* Navegación principal por pestañas */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 h-auto gap-1 sm:grid-cols-4">
            <TabsTrigger value="dashboard" className="gap-1.5 py-2">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="nutrition" className="gap-1.5 py-2">
              <UtensilsCrossed className="h-4 w-4" />
              Nutrición (5 comidas)
            </TabsTrigger>
            <TabsTrigger value="workouts" className="gap-1.5 py-2">
              <Activity className="h-4 w-4" />
              Deporte y Semanal
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-1.5 py-2">
              <User className="h-4 w-4" />
              Perfil y TMB
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: DASHBOARD ANALÍTICO */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* KPIs principales */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Calorías Consumidas</span>
                    <UtensilsCrossed className="h-4 w-4 text-sky-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold">
                    {formatKcal(selectedSummary.intakeKcal)}
                  </div>
                  <div className="mt-2 space-y-1">
                    <Progress
                      value={intakeProgressPct}
                      indicatorClassName="bg-sky-500"
                    />
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>{intakeProgressPct}% del objetivo</span>
                      <span>
                        Meta: {formatKcal(selectedSummary.tdee.targetIntake)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Gasto Total (TDEE)</span>
                    <Flame className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold">
                    {formatKcal(selectedSummary.tdee.total)}
                  </div>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    TMB {selectedSummary.tdee.tmb} + NEAT{' '}
                    {selectedSummary.tdee.neat} + TEF {selectedSummary.tdee.tef} +
                    Ej. {selectedSummary.tdee.exercise}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Balance y Peso Estimado</span>
                    <Activity className="h-4 w-4 text-orange-500" />
                  </div>
                  <div
                    className={`mt-2 text-2xl font-bold ${
                      impact.status === 'deficit'
                        ? 'text-emerald-700'
                        : impact.status === 'surplus'
                          ? 'text-rose-700'
                          : 'text-sky-700'
                    }`}
                  >
                    {formatSignedNumberES(impact.gramsDelta, 1)} g
                  </div>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    {formatSignedNumberES(impact.balanceKcal, 0)} kcal hoy (7,7
                    kcal = 1 g)
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Biometría ({tmb.formula})</span>
                    <Badge variant={bmi.tone} className="text-[10px]">
                      IMC {formatNumberES(bmi.value, 1)}
                    </Badge>
                  </div>
                  <div className="mt-2 text-2xl font-bold">
                    {formatNumberES(state.profile.weightKg, 1)} kg
                  </div>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    TMB: {formatKcal(tmb.kcal)} · {bmi.category}
                    {state.profile.bodyFatPct
                      ? ` · ${state.profile.bodyFatPct}% grasa`
                      : ''}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Gráfico Consumidas vs Gastadas + Desglose TDEE */}
            <EnergyChart
              weekSummaries={weekSummaries}
              selectedSummary={selectedSummary}
            />

            {/* Tabla Calorías -> Gramos */}
            <CaloricWeightTable
              weekSummaries={weekSummaries}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </TabsContent>

          {/* TAB 2: NUTRICIÓN (5 MOMENTOS) */}
          <TabsContent value="nutrition">
            <NutritionLogger
              selectedDate={selectedDate}
              foodLogs={state.foodLogs}
              favoriteFoods={state.favoriteFoods}
              targetIntakeKcal={selectedSummary.tdee.targetIntake}
              onAddFood={handleAddFood}
              onDeleteFood={handleDeleteFood}
              onQuickAddFavorite={handleQuickAddFavorite}
              onDeleteFavorite={handleDeleteFavorite}
            />
          </TabsContent>

          {/* TAB 3: GASTO ENERGÉTICO SEMANAL Y DEPORTES */}
          <TabsContent value="workouts">
            <WorkoutPlanner
              selectedDate={selectedDate}
              weightKg={state.profile.weightKg}
              weeklySchedules={state.weeklySchedules}
              workoutLogs={state.workoutLogs}
              onAddWorkoutLog={handleAddWorkoutLog}
              onDeleteWorkoutLog={handleDeleteWorkoutLog}
              onAddSchedule={handleAddSchedule}
              onDeleteSchedule={handleDeleteSchedule}
            />
          </TabsContent>

          {/* TAB 4: PERFIL BIOMÉTRICO Y TMB */}
          <TabsContent value="profile">
            <ProfileForm
              profile={state.profile}
              todayExerciseKcal={selectedSummary.tdee.exercise}
              todayIntakeKcal={selectedSummary.intakeKcal}
              onSave={handleSaveProfile}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
