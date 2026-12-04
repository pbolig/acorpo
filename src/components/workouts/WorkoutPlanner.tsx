'use client';

import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Dumbbell,
  Flame,
  Gauge,
  Plus,
  Trash2,
  Waves,
  Zap,
} from 'lucide-react';
import {
  calculateWorkoutExpenditure,
  formatKcal,
  SPORT_METADATA,
  STRENGTH_EQUIPMENT_LABELS,
} from '@/lib/calculations';
import {
  DAY_LABELS,
  formatNumberES,
  formatPaceMinPerKm,
  formatSplitSeconds,
  getDayOfWeekFromISO,
  parseSplitToSeconds,
} from '@/lib/utils';
import type {
  DayOfWeek,
  MetricMode,
  SportType,
  StrengthExerciseEntry,
  WeeklyScheduleItem,
  WorkoutLogItem,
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
import { StrengthExercisesBuilder } from '@/components/workouts/StrengthExercisesBuilder';

interface WorkoutPlannerProps {
  selectedDate: string;
  weightKg: number;
  weeklySchedules: WeeklyScheduleItem[];
  workoutLogs: WorkoutLogItem[];
  onAddWorkoutLog: (item: Omit<WorkoutLogItem, 'id'>) => void;
  onDeleteWorkoutLog: (id: string) => void;
  onAddSchedule: (item: Omit<WeeklyScheduleItem, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
}

const METRIC_MODE_LABELS: Record<MetricMode, string> = {
  watts: 'Vatios (Watts) promedio',
  split_500m: 'Split (tiempo cada 500m)',
  spm_rpe: 'Brazadas/min (SPM) + Esfuerzo (RPE)',
  speed_kmh: 'Velocidad promedio (km/h)',
  pace_km: 'Ritmo (min/km)',
  elliptical_level: 'Nivel de resistencia (1-20) + Cadencia (RPM)',
  strength_sets: 'Ejercicios al detalle (Barra / Mancuernas / Polea + Kg)',
  rpe: 'Percepción de Esfuerzo (RPE 1-10)',
  met: 'MET Manual (Compendio)',
};

const selectClasses =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function WorkoutPlanner({
  selectedDate,
  weightKg,
  weeklySchedules,
  workoutLogs,
  onAddWorkoutLog,
  onDeleteWorkoutLog,
  onAddSchedule,
  onDeleteSchedule,
}: WorkoutPlannerProps) {
  const [targetType, setTargetType] = useState<'log' | 'schedule'>('log');
  const [sportType, setSportType] = useState<SportType>('rowing_erg');
  const [metricMode, setMetricMode] = useState<MetricMode>('watts');
  const [title, setTitle] = useState('');
  const [durationMin, setDurationMin] = useState('45');
  const [weeklyFrequency, setWeeklyFrequency] = useState('3');
  const [scheduleDay, setScheduleDay] = useState<DayOfWeek>(
    getDayOfWeekFromISO(selectedDate)
  );

  // Métricas dinámicas según deporte
  const [watts, setWatts] = useState('195');
  const [splitText, setSplitText] = useState('2:00');
  const [spm, setSpm] = useState('24');
  const [rpe, setRpe] = useState('7');
  const [speedKmh, setSpeedKmh] = useState('25');
  const [paceMin, setPaceMin] = useState('5');
  const [paceSec, setPaceSec] = useState('15');
  const [customMet, setCustomMet] = useState('7.5');
  const [resistanceLevel, setResistanceLevel] = useState('10');
  const [cadenceRpm, setCadenceRpm] = useState('65');
  const [strengthExercises, setStrengthExercises] = useState<
    StrengthExerciseEntry[]
  >([]);

  const handleSportChange = (nextSport: SportType) => {
    setSportType(nextSport);
    const meta = SPORT_METADATA[nextSport];
    setMetricMode(meta.defaultMode);
  };

  const currentMetrics: WorkoutMetrics = useMemo(() => {
    return {
      watts: Number(watts) || 0,
      splitSeconds: parseSplitToSeconds(splitText),
      spm: Number(spm) || 20,
      rpe: Number(rpe) || 6,
      speedKmh: Number(speedKmh) || 10,
      paceMinPerKm: (Number(paceMin) || 5) + (Number(paceSec) || 0) / 60,
      customMet: Number(customMet) || 6,
      resistanceLevel: Number(resistanceLevel) || 8,
      cadenceRpm: Number(cadenceRpm) || 60,
      strengthExercises,
    };
  }, [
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
  ]);

  const liveCalculation = useMemo(
    () =>
      calculateWorkoutExpenditure({
        sportType,
        durationMin: Number(durationMin) || 0,
        metricMode,
        metrics: currentMetrics,
        weightKg,
      }),
    [sportType, durationMin, metricMode, currentMetrics, weightKg]
  );

  const selectedDayLogs = useMemo(
    () => workoutLogs.filter((w) => w.logDate === selectedDate),
    [workoutLogs, selectedDate]
  );

  const weeklyPlannedKcal = useMemo(
    () =>
      weeklySchedules
        .filter((s) => s.isActive)
        .reduce((acc, s) => acc + s.estimatedKcal, 0),
    [weeklySchedules]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedTitle =
      title.trim() || `${SPORT_METADATA[sportType].shortLabel} (${durationMin} min)`;
    const dur = Math.max(1, Number(durationMin) || 30);
    const freq = Math.max(1, Math.min(14, Number(weeklyFrequency) || 1));

    if (targetType === 'log') {
      onAddWorkoutLog({
        logDate: selectedDate,
        sportType,
        title: resolvedTitle,
        durationMin: dur,
        weeklyFrequency: freq,
        metricMode,
        metrics: currentMetrics,
        caloriesBurned: liveCalculation.caloriesBurned,
        avgWatts: liveCalculation.estimatedWatts,
      });
    } else {
      onAddSchedule({
        dayOfWeek: scheduleDay,
        sportType,
        title: resolvedTitle,
        durationMin: dur,
        weeklyFrequency: freq,
        metricMode,
        metrics: currentMetrics,
        estimatedKcal: liveCalculation.caloriesBurned,
        isActive: true,
      });
    }

    setTitle('');
    setStrengthExercises([]);
  };

  const handleLogFromSchedule = (sched: WeeklyScheduleItem) => {
    const calc = calculateWorkoutExpenditure({
      sportType: sched.sportType,
      durationMin: sched.durationMin,
      metricMode: sched.metricMode,
      metrics: sched.metrics,
      weightKg,
    });
    onAddWorkoutLog({
      scheduleId: sched.id,
      logDate: selectedDate,
      sportType: sched.sportType,
      title: sched.title,
      durationMin: sched.durationMin,
      weeklyFrequency: sched.weeklyFrequency,
      metricMode: sched.metricMode,
      metrics: sched.metrics,
      caloriesBurned: calc.caloriesBurned,
      avgWatts: calc.estimatedWatts,
    });
  };

  const allowedModes = SPORT_METADATA[sportType].allowedModes;
  const isRowing = sportType === 'rowing_erg' || sportType === 'rowing_water';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Calculadora y formulario deportivo dinámico */}
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            Calculadora de Gasto Deportivo
          </CardTitle>
          <CardDescription>
            Fórmulas de potencia mecánica (Concept2 Remo, Watts Ciclismo) y METs
            ACSM adaptados a tu peso ({weightKg} kg).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              <button
                type="button"
                onClick={() => setTargetType('log')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  targetType === 'log'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground'
                }`}
              >
                Registrar Hoy ({selectedDate})
              </button>
              <button
                type="button"
                onClick={() => setTargetType('schedule')}
                className={`rounded-md py-1.5 text-xs font-semibold transition ${
                  targetType === 'schedule'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground'
                }`}
              >
                Agregar al Plan Semanal
              </button>
            </div>

            {targetType === 'schedule' && (
              <div className="space-y-1">
                <Label htmlFor="schedDay">Día de la semana</Label>
                <select
                  id="schedDay"
                  className={selectClasses}
                  value={scheduleDay}
                  onChange={(e) =>
                    setScheduleDay(Number(e.target.value) as DayOfWeek)
                  }
                >
                  {([1, 2, 3, 4, 5, 6, 7] as DayOfWeek[]).map((d) => (
                    <option key={d} value={d}>
                      {DAY_LABELS[d].full}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="sport">Deporte / Actividad</Label>
              <select
                id="sport"
                className={selectClasses}
                value={sportType}
                onChange={(e) => handleSportChange(e.target.value as SportType)}
              >
                {(Object.keys(SPORT_METADATA) as SportType[]).map((key) => (
                  <option key={key} value={key}>
                    {SPORT_METADATA[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="workoutTitle">Descripción de la sesión</Label>
              <Input
                id="workoutTitle"
                placeholder={
                  isRowing
                    ? 'Ej: 3×20 min aeróbico en Concept2'
                    : 'Ej: Sesión principal'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="duration">Duración (minutos)</Label>
                <Input
                  id="duration"
                  type="number"
                  min={1}
                  max={600}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="freq">Frecuencia semanal (días/sem)</Label>
                <Input
                  id="freq"
                  type="number"
                  min={1}
                  max={14}
                  value={weeklyFrequency}
                  onChange={(e) => setWeeklyFrequency(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Selector dinámico de métrica de intensidad */}
            <div className="space-y-1">
              <Label htmlFor="metricMode">Métrica de intensidad</Label>
              <select
                id="metricMode"
                className={selectClasses}
                value={metricMode}
                onChange={(e) => setMetricMode(e.target.value as MetricMode)}
              >
                {allowedModes.map((m) => (
                  <option key={m} value={m}>
                    {METRIC_MODE_LABELS[m]}
                  </option>
                ))}
              </select>
            </div>

            {/* Inputs dinámicos por métrica */}
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-3">
              {metricMode === 'watts' && (
                <div className="space-y-1">
                  <Label htmlFor="watts">Potencia promedio (Watts)</Label>
                  <Input
                    id="watts"
                    type="number"
                    min={20}
                    max={800}
                    value={watts}
                    onChange={(e) => setWatts(e.target.value)}
                  />
                  {isRowing && liveCalculation.estimatedSplit500mSec && (
                    <p className="text-[11px] text-muted-foreground">
                      Equivale a un Split de{' '}
                      <strong>
                        {formatSplitSeconds(liveCalculation.estimatedSplit500mSec)} /
                        500m
                      </strong>{' '}
                      (Concept2)
                    </p>
                  )}
                </div>
              )}

              {metricMode === 'split_500m' && (
                <div className="space-y-1">
                  <Label htmlFor="split">Split promedio cada 500m (mm:ss)</Label>
                  <Input
                    id="split"
                    placeholder="Ej: 2:00 o 1:54"
                    value={splitText}
                    onChange={(e) => setSplitText(e.target.value)}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Potencia equivalente:{' '}
                    <strong>{liveCalculation.estimatedWatts ?? 0} Watts</strong>
                  </p>
                </div>
              )}

              {metricMode === 'spm_rpe' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="spm">Brazadas/min (SPM)</Label>
                    <Input
                      id="spm"
                      type="number"
                      min={14}
                      max={42}
                      value={spm}
                      onChange={(e) => setSpm(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="rpeRow">Esfuerzo RPE (1–10)</Label>
                    <Input
                      id="rpeRow"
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
                  <Label htmlFor="speed">Velocidad promedio (km/h)</Label>
                  <Input
                    id="speed"
                    type="number"
                    step="0.5"
                    min={2}
                    max={60}
                    value={speedKmh}
                    onChange={(e) => setSpeedKmh(e.target.value)}
                  />
                </div>
              )}

              {metricMode === 'pace_km' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="paceMin">Ritmo — Minutos / km</Label>
                    <Input
                      id="paceMin"
                      type="number"
                      min={2}
                      max={15}
                      value={paceMin}
                      onChange={(e) => setPaceMin(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="paceSec">Segundos / km</Label>
                    <Input
                      id="paceSec"
                      type="number"
                      min={0}
                      max={59}
                      value={paceSec}
                      onChange={(e) => setPaceSec(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {metricMode === 'elliptical_level' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="ellipLevel">Resistencia (Nivel 1–20)</Label>
                    <Input
                      id="ellipLevel"
                      type="number"
                      min={1}
                      max={20}
                      value={resistanceLevel}
                      onChange={(e) => setResistanceLevel(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="ellipRpm">Cadencia (RPM / zancadas)</Label>
                    <Input
                      id="ellipRpm"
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
                  bodyWeightKg={weightKg}
                  rpe={rpe}
                  onRpeChange={setRpe}
                  onChange={setStrengthExercises}
                />
              )}

              {metricMode === 'rpe' && (
                <div className="space-y-1">
                  <Label htmlFor="rpeGen">
                    Percepción subjetiva de esfuerzo (RPE 1–10):{' '}
                    <strong>{rpe}/10</strong>
                  </Label>
                  <input
                    id="rpeGen"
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
                  <Label htmlFor="customMet">Valor MET (1.5 – 18.0)</Label>
                  <Input
                    id="customMet"
                    type="number"
                    step="0.1"
                    min={1.2}
                    max={20}
                    value={customMet}
                    onChange={(e) => setCustomMet(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Vista previa termodinámica en tiempo real */}
            <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-orange-900">
                  Gasto calculado de la sesión
                </span>
                <Badge variant="warning">{liveCalculation.estimatedMet} METs</Badge>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-orange-700">
                  {formatKcal(liveCalculation.caloriesBurned)}
                </span>
                <span className="text-xs text-orange-900/80">
                  ({formatNumberES(liveCalculation.kcalPerHour, 0)} kcal/h)
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-orange-900/80">
                {liveCalculation.formulaDescription}
              </p>
              <p className="mt-1 text-[11px] font-medium text-orange-900">
                Proyección semanal ({weeklyFrequency}×/sem):{' '}
                {formatKcal(
                  liveCalculation.caloriesBurned * (Number(weeklyFrequency) || 1)
                )}
              </p>
            </div>

            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              {targetType === 'log'
                ? `Registrar entrenamiento (${selectedDate})`
                : `Guardar en plan de ${DAY_LABELS[scheduleDay].full}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Columna derecha: Entrenamientos registrados hoy + Planificador Semanal Lun–Dom */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Flame className="h-4 w-4 text-orange-500" />
                    Entrenamientos Registrados ({selectedDate})
                  </CardTitle>
                  <CardDescription>
                    Estos registros reales se suman directamente al TDEE del día.
                  </CardDescription>
                </div>
                <Badge variant="warning">
                  {formatKcal(
                    selectedDayLogs.reduce((sum, w) => sum + w.caloriesBurned, 0)
                  )}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {selectedDayLogs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No cargaste entrenamientos manuales para el {selectedDate}. Si tenés
                  actividad en el Plan Semanal para este día, el Dashboard la utiliza
                  automáticamente como estimación hasta que registres la sesión real.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayLogs.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {SPORT_METADATA[w.sportType].shortLabel}
                          </Badge>
                          <span className="truncate text-sm font-semibold">
                            {w.title}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{w.durationMin} min</span>
                          {w.avgWatts ? (
                            <>
                              <span>·</span>
                              <span className="font-medium text-foreground">
                                {w.avgWatts} W
                              </span>
                            </>
                          ) : null}
                          {w.metricMode === 'split_500m' && w.metrics.splitSeconds ? (
                            <>
                              <span>·</span>
                              <span>
                                Split {formatSplitSeconds(w.metrics.splitSeconds)}/500m
                              </span>
                            </>
                          ) : null}
                          {w.metricMode === 'pace_km' && w.metrics.paceMinPerKm ? (
                            <>
                              <span>·</span>
                              <span>
                                Ritmo {formatPaceMinPerKm(w.metrics.paceMinPerKm)}/km
                              </span>
                            </>
                          ) : null}
                          {w.metricMode === 'elliptical_level' &&
                          w.metrics.resistanceLevel ? (
                            <>
                              <span>·</span>
                              <span>
                                Nivel {w.metrics.resistanceLevel}/20 ·{' '}
                                {w.metrics.cadenceRpm ?? 60} RPM
                              </span>
                            </>
                          ) : null}
                        </div>
                        {w.metrics.strengthExercises &&
                          w.metrics.strengthExercises.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {w.metrics.strengthExercises.map((ex) => (
                                <span
                                  key={ex.id}
                                  className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                                >
                                  {ex.name} ({STRENGTH_EQUIPMENT_LABELS[ex.equipment]}):{' '}
                                  <strong>
                                    {ex.sets}×{ex.reps}
                                    {ex.weightKg > 0 ? ` · ${ex.weightKg}kg` : ''}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-orange-600 whitespace-nowrap">
                          {formatKcal(w.caloriesBurned)}
                        </span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => onDeleteWorkoutLog(w.id)}
                          aria-label="Eliminar entrenamiento"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Planificador Semanal Lunes a Domingo */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CalendarDays className="h-4 w-4 text-emerald-600" />
                    Planificador Semanal (Lunes a Domingo)
                  </CardTitle>
                  <CardDescription>
                    Modelá el gasto deportivo variable según cada día de la semana.
                  </CardDescription>
                </div>
                <Badge variant="success">
                  Plan: {formatKcal(weeklyPlannedKcal)} / sem
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {([1, 2, 3, 4, 5, 6, 7] as DayOfWeek[]).map((day) => {
                const items = weeklySchedules.filter((s) => s.dayOfWeek === day);
                const dayKcal = items.reduce((sum, s) => sum + s.estimatedKcal, 0);
                const isSelectedWeekday = getDayOfWeekFromISO(selectedDate) === day;

                return (
                  <div
                    key={day}
                    className={`rounded-lg border p-3 ${
                      isSelectedWeekday
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          {DAY_LABELS[day].full}
                        </span>
                        {isSelectedWeekday && (
                          <Badge variant="success" className="text-[10px]">
                            Día seleccionado
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {dayKcal > 0 ? formatKcal(dayKcal) : 'Descanso'}
                      </span>
                    </div>

                    {items.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {items.map((sched) => (
                          <div
                            key={sched.id}
                            className="flex items-center justify-between gap-2 rounded-md bg-background px-2.5 py-2 text-xs border border-border/70"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {sched.sportType.startsWith('rowing') ? (
                                <Waves className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                              ) : sched.sportType === 'strength' ? (
                                <Dumbbell className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                              ) : (
                                <Gauge className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                              )}
                              <div className="min-w-0">
                                <div className="truncate font-medium">
                                  {sched.title}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                  {sched.durationMin} min ·{' '}
                                  <strong>{formatKcal(sched.estimatedKcal)}</strong>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-[11px]"
                                onClick={() => handleLogFromSchedule(sched)}
                                title={`Registrar esta sesión el ${selectedDate}`}
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                Completar
                              </Button>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => onDeleteSchedule(sched.id)}
                                aria-label="Eliminar del plan"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
  );
}
