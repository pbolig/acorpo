'use client';

import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Bone,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Flame,
  HeartPulse,
  Plus,
  Scale,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BODY_STUDY_LABELS,
  calculateBodyCompositionBreakdown,
} from '@/lib/calculations';
import { formatNumberES, formatSignedNumberES, toISODate } from '@/lib/utils';
import type {
  AutomaticBodyStudyResult,
  BodyCompositionLog,
  BodyStudyType,
  WeightReminderStatus,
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

interface BodyCompositionTrackerProps {
  currentWeightKg: number;
  currentBodyFatPct: number | null;
  weightReminderDays: number;
  reminder: WeightReminderStatus;
  autoStudy: AutomaticBodyStudyResult;
  logs: BodyCompositionLog[];
  onAddLog: (
    entry: Omit<BodyCompositionLog, 'id'>,
    syncToProfile: boolean
  ) => void;
  onDeleteLog: (id: string) => void;
  onUpdateReminderDays: (days: number) => void;
}

const selectClasses =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function BodyCompositionTracker({
  currentWeightKg,
  currentBodyFatPct,
  weightReminderDays,
  reminder,
  autoStudy,
  logs,
  onAddLog,
  onDeleteLog,
  onUpdateReminderDays,
}: BodyCompositionTrackerProps) {
  const [measuredAt, setMeasuredAt] = useState<string>(() => toISODate(new Date()));
  const [studyType, setStudyType] = useState<BodyStudyType>('bascula');
  const [inputUnit, setInputUnit] = useState<'pct' | 'kg'>('pct');
  const [weightKg, setWeightKg] = useState<string>(String(currentWeightKg));

  // Valores en % o kg según inputUnit
  const [fatVal, setFatVal] = useState<string>(
    currentBodyFatPct !== null ? String(currentBodyFatPct) : ''
  );
  const [muscleVal, setMuscleVal] = useState<string>('');
  const [boneVal, setBoneVal] = useState<string>('');
  const [residualVal, setResidualVal] = useState<string>('');
  const [skinVal, setSkinVal] = useState<string>('');
  const [waterPct, setWaterPct] = useState<string>('');
  const [visceralFat, setVisceralFat] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [syncToProfile, setSyncToProfile] = useState<boolean>(true);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const numericWeight = Math.max(25, Number(weightKg) || currentWeightKg);

  const toPct = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return null;
    if (inputUnit === 'pct') return Number(n.toFixed(1));
    return Number(((n / numericWeight) * 100).toFixed(1));
  };

  const liveBreakdown = useMemo(() => {
    return calculateBodyCompositionBreakdown({
      weightKg: numericWeight,
      fatMassPct: toPct(fatVal),
      muscleMassPct: toPct(muscleVal),
      boneMassPct: toPct(boneVal),
      residualMassPct: toPct(residualVal),
      skinMassPct: toPct(skinVal),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericWeight, inputUnit, fatVal, muscleVal, boneVal, residualVal, skinVal]);

  const sortedDesc = useMemo(
    () => [...logs].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt)),
    [logs]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightKg);
    if (!Number.isFinite(w) || w < 25 || w > 350) return;

    const isQuick = studyType === 'bascula';

    onAddLog(
      {
        measuredAt,
        studyType,
        weightKg: Number(w.toFixed(2)),
        fatMassPct: isQuick ? null : toPct(fatVal),
        muscleMassPct: isQuick ? null : toPct(muscleVal),
        boneMassPct: isQuick ? null : toPct(boneVal),
        residualMassPct: isQuick ? null : toPct(residualVal),
        skinMassPct: isQuick ? null : toPct(skinVal),
        waterPct:
          !isQuick && waterPct.trim() !== '' ? Number(waterPct) : null,
        visceralFatLevel:
          !isQuick && visceralFat.trim() !== '' ? Number(visceralFat) : null,
        notes: notes.trim() || undefined,
      },
      syncToProfile
    );

    setNotes('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSaveAutoSnapshot = () => {
    const { current } = autoStudy;
    onAddLog(
      {
        measuredAt: toISODate(new Date()),
        studyType: 'antropometria',
        weightKg: current.weightKg,
        fatMassPct: current.fatPct,
        muscleMassPct: current.musclePct,
        boneMassPct: current.bonePct,
        residualMassPct: current.residualPct,
        skinMassPct: current.skinPct,
        notes: `Estudio automático (${autoStudy.proteinPerKg} g/kg prot., ${autoStudy.weeklyExerciseKcal} kcal/sem deporte)`,
      },
      true
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Estudio Automático en Vivo calculado desde Nutrición + Deporte */}
      <Card className="border-emerald-200 bg-emerald-50/40">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base text-emerald-950">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Tu Estudio Corporal Calculado Automáticamente (sin carga manual)
              </CardTitle>
              <CardDescription className="text-emerald-900/80">
                Calculado a partir de tu peso/altura, tu alimentación semanal (
                {autoStudy.avgDailyProteinG} g/día de proteína ={' '}
                {autoStudy.proteinPerKg} g/kg) y tus deportes (
                {autoStudy.weeklyExerciseKcal} kcal/sem).
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveAutoSnapshot}
              className="shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Guardar estimación de hoy en historial
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
            <div className="rounded-lg bg-white p-2.5 border border-emerald-100">
              <div className="text-emerald-800 font-medium">Masa Muscular</div>
              <div className="mt-0.5 text-lg font-bold text-emerald-950">
                {formatNumberES(autoStudy.current.muscleKg, 1)} kg
              </div>
              <div className="text-[11px] text-emerald-700">
                {autoStudy.current.musclePct}% · 7d:{' '}
                {formatSignedNumberES(autoStudy.muscleDelta7dKg, 2)} kg
              </div>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-rose-100">
              <div className="text-rose-800 font-medium">Masa Grasa</div>
              <div className="mt-0.5 text-lg font-bold text-rose-950">
                {formatNumberES(autoStudy.current.fatKg, 1)} kg
              </div>
              <div className="text-[11px] text-rose-700">
                {autoStudy.current.fatPct}% · 7d:{' '}
                {formatSignedNumberES(autoStudy.fatDelta7dKg, 2)} kg
              </div>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-slate-200">
              <div className="text-slate-700 font-medium">Huesos (Ósea)</div>
              <div className="mt-0.5 text-lg font-bold text-slate-900">
                {formatNumberES(autoStudy.current.boneKg, 1)} kg
              </div>
              <div className="text-[11px] text-muted-foreground">
                {autoStudy.current.bonePct}% · IMO {autoStudy.current.muscleToBoneRatio}
              </div>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-violet-100">
              <div className="text-violet-800 font-medium">Órganos (Res.)</div>
              <div className="mt-0.5 text-lg font-bold text-violet-950">
                {formatNumberES(autoStudy.current.residualKg, 1)} kg
              </div>
              <div className="text-[11px] text-violet-700">
                {autoStudy.current.residualPct}% (vísceras)
              </div>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-amber-100">
              <div className="text-amber-800 font-medium">Piel (5º comp.)</div>
              <div className="mt-0.5 text-lg font-bold text-amber-950">
                {formatNumberES(autoStudy.current.skinKg, 1)} kg
              </div>
              <div className="text-[11px] text-amber-700">
                {autoStudy.current.skinPct}%
              </div>
            </div>
          </div>
          <p className="text-xs text-emerald-950">{autoStudy.insightSummary}</p>
        </CardContent>
      </Card>

      {/* Tarjeta de estado del recordatorio de pesaje */}
      <Card
        className={
          reminder.severity === 'overdue'
            ? 'border-rose-300 bg-rose-50/60'
            : reminder.severity === 'due'
              ? 'border-amber-300 bg-amber-50/60'
              : 'border-emerald-200 bg-emerald-50/40'
        }
      >
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-white/80 p-2 shadow-sm">
              {reminder.isDue ? (
                <BellRing className="h-5 w-5 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
            </div>
            <div>
              <div className="text-sm font-semibold">
                Recordatorio de actualización de peso
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {reminder.message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Label htmlFor="reminderDays" className="whitespace-nowrap">
              Avisar cada:
            </Label>
            <select
              id="reminderDays"
              className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
              value={weightReminderDays}
              onChange={(e) => onUpdateReminderDays(Number(e.target.value))}
            >
              <option value={3}>3 días</option>
              <option value={7}>7 días (Semanal)</option>
              <option value={14}>14 días (Quincenal)</option>
              <option value={30}>30 días (Mensual)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Formulario de carga de Pesaje o Estudio Corporal */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-emerald-600" />
              Registrar Pesaje o Estudio Corporal
            </CardTitle>
            <CardDescription>
              Cargá un pesaje semanal rápido o un estudio de{' '}
              <strong>Composición Corporal</strong> (Antropometría ISAK 5
              componentes, Bioimpedancia o DEXA).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="bcDate">Fecha de medición</Label>
                  <Input
                    id="bcDate"
                    type="date"
                    value={measuredAt}
                    onChange={(e) => setMeasuredAt(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bcWeight">Peso corporal (kg)</Label>
                  <Input
                    id="bcWeight"
                    type="number"
                    step="0.1"
                    min={25}
                    max={350}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="studyType">Tipo de medición / estudio</Label>
                <select
                  id="studyType"
                  className={selectClasses}
                  value={studyType}
                  onChange={(e) =>
                    setStudyType(e.target.value as BodyStudyType)
                  }
                >
                  {(Object.keys(BODY_STUDY_LABELS) as BodyStudyType[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {BODY_STUDY_LABELS[key].label}
                      </option>
                    )
                  )}
                </select>
                <p className="text-[11px] text-muted-foreground">
                  {BODY_STUDY_LABELS[studyType].description}
                </p>
              </div>

              {studyType !== 'bascula' && (
                <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Fraccionamiento de tejidos
                    </span>
                    <div className="inline-flex rounded-md bg-muted p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setInputUnit('pct')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          inputUnit === 'pct'
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground'
                        }`}
                      >
                        Ingresar en %
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputUnit('kg')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          inputUnit === 'kg'
                            ? 'bg-background text-foreground shadow-sm'
                            : 'text-muted-foreground'
                        }`}
                      >
                        Ingresar en kg
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <Label htmlFor="fatVal" className="flex items-center gap-1">
                        <Flame className="h-3 w-3 text-rose-500" />
                        Masa Grasa ({inputUnit === 'pct' ? '%' : 'kg'})
                      </Label>
                      <Input
                        id="fatVal"
                        type="number"
                        step="0.1"
                        min={0}
                        placeholder={inputUnit === 'pct' ? 'Ej: 16.5' : 'Ej: 13.0'}
                        value={fatVal}
                        onChange={(e) => setFatVal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor="muscleVal"
                        className="flex items-center gap-1"
                      >
                        <Dumbbell className="h-3 w-3 text-emerald-600" />
                        Masa Muscular ({inputUnit === 'pct' ? '%' : 'kg'})
                      </Label>
                      <Input
                        id="muscleVal"
                        type="number"
                        step="0.1"
                        min={0}
                        placeholder={inputUnit === 'pct' ? 'Ej: 48.2' : 'Ej: 37.8'}
                        value={muscleVal}
                        onChange={(e) => setMuscleVal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="boneVal" className="flex items-center gap-1">
                        <Bone className="h-3 w-3 text-slate-600" />
                        Masa Ósea / Huesos ({inputUnit === 'pct' ? '%' : 'kg'})
                      </Label>
                      <Input
                        id="boneVal"
                        type="number"
                        step="0.1"
                        min={0}
                        placeholder={inputUnit === 'pct' ? 'Ej: 12.1' : 'Ej: 9.5'}
                        value={boneVal}
                        onChange={(e) => setBoneVal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor="residualVal"
                        className="flex items-center gap-1"
                      >
                        <HeartPulse className="h-3 w-3 text-violet-600" />
                        Residual / Órganos ({inputUnit === 'pct' ? '%' : 'kg'})
                      </Label>
                      <Input
                        id="residualVal"
                        type="number"
                        step="0.1"
                        min={0}
                        placeholder={inputUnit === 'pct' ? 'Ej: 17.6' : 'Ej: 13.8'}
                        value={residualVal}
                        onChange={(e) => setResidualVal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="skinVal">
                        Piel — ISAK 5º comp. ({inputUnit === 'pct' ? '%' : 'kg'})
                      </Label>
                      <Input
                        id="skinVal"
                        type="number"
                        step="0.1"
                        min={0}
                        placeholder={inputUnit === 'pct' ? 'Opcional (5.6)' : 'Opcional (4.4)'}
                        value={skinVal}
                        onChange={(e) => setSkinVal(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="waterPct">Agua corporal % (opc.)</Label>
                      <Input
                        id="waterPct"
                        type="number"
                        step="0.1"
                        min={20}
                        max={85}
                        placeholder="Ej: 60.0"
                        value={waterPct}
                        onChange={(e) => setWaterPct(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="visceralFat">
                      Grasa visceral (nivel, opcional)
                    </Label>
                    <Input
                      id="visceralFat"
                      type="number"
                      step="0.5"
                      min={1}
                      max={59}
                      placeholder="Ej: 5"
                      value={visceralFat}
                      onChange={(e) => setVisceralFat(e.target.value)}
                    />
                  </div>

                  {/* Vista previa de suma e IMO */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-background px-3 py-2 text-[11px] border border-border">
                    <span>
                      Suma fraccionada:{' '}
                      <strong
                        className={
                          liveBreakdown.totalAccountedPct > 102
                            ? 'text-rose-600'
                            : 'text-emerald-700'
                        }
                      >
                        {formatNumberES(liveBreakdown.totalAccountedPct, 1)}%
                      </strong>
                    </span>
                    {liveBreakdown.muscleToBoneRatio !== null && (
                      <span>
                        IMO (Músculo/Hueso):{' '}
                        <strong>
                          {formatNumberES(liveBreakdown.muscleToBoneRatio, 2)}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="bcNotes">Notas del estudio / contexto</Label>
                <Input
                  id="bcNotes"
                  placeholder="Ej: En ayunas, control con nutricionista deportiva"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncToProfile}
                  onChange={(e) => setSyncToProfile(e.target.checked)}
                  className="mt-0.5 rounded border-input"
                />
                <span>
                  Actualizar automáticamente mi <strong>peso actual</strong> (y{' '}
                  <strong>% de grasa</strong> si se cargó) en el Perfil para
                  recalibrar TMB, IMC y gasto deportivo.
                </span>
              </label>

              {savedNotice && (
                <p className="text-xs font-medium text-emerald-600">
                  Registro corporal guardado correctamente.
                </p>
              )}

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Guardar medición
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Historial completo de pesajes y estudios */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-sky-600" />
              Historial de Pesajes y Estudios ({sortedDesc.length})
            </CardTitle>
            <CardDescription>
              Comparativa cronológica de peso total y cada compartimento (kg y %).
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sortedDesc.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Sin mediciones cargadas todavía. Registrá tu primer pesaje o
                antropometría desde el formulario.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedDesc.map((entry, idx) => {
                  const bd = calculateBodyCompositionBreakdown(entry);
                  const prev = sortedDesc[idx + 1] ?? null;
                  const weightDiff = prev
                    ? Number((entry.weightKg - prev.weightKg).toFixed(1))
                    : null;

                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-border p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold">
                            {formatNumberES(entry.weightKg, 1)} kg
                          </span>
                          {weightDiff !== null && (
                            <Badge
                              variant={
                                weightDiff < 0
                                  ? 'success'
                                  : weightDiff > 0
                                    ? 'warning'
                                    : 'outline'
                              }
                            >
                              {formatSignedNumberES(weightDiff, 1)} kg
                            </Badge>
                          )}
                          <Badge variant="secondary" className="text-[10px]">
                            {BODY_STUDY_LABELS[entry.studyType].shortLabel}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {entry.measuredAt}
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => onDeleteLog(entry.id)}
                          aria-label="Eliminar registro corporal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      {entry.studyType !== 'bascula' && (
                        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
                          <div className="rounded bg-emerald-50/70 px-2 py-1.5">
                            <div className="text-[10px] text-emerald-800">
                              Músculo
                            </div>
                            <div className="font-semibold text-emerald-950">
                              {bd.muscleKg !== null
                                ? `${formatNumberES(bd.muscleKg, 1)} kg`
                                : '—'}
                            </div>
                            {entry.muscleMassPct !== null && (
                              <div className="text-[10px] text-emerald-700">
                                {formatNumberES(entry.muscleMassPct, 1)}%
                              </div>
                            )}
                          </div>

                          <div className="rounded bg-rose-50/70 px-2 py-1.5">
                            <div className="text-[10px] text-rose-800">Grasa</div>
                            <div className="font-semibold text-rose-950">
                              {bd.fatKg !== null
                                ? `${formatNumberES(bd.fatKg, 1)} kg`
                                : '—'}
                            </div>
                            {entry.fatMassPct !== null && (
                              <div className="text-[10px] text-rose-700">
                                {formatNumberES(entry.fatMassPct, 1)}%
                              </div>
                            )}
                          </div>

                          <div className="rounded bg-slate-100/80 px-2 py-1.5">
                            <div className="text-[10px] text-slate-700">
                              Huesos (Ósea)
                            </div>
                            <div className="font-semibold text-slate-900">
                              {bd.boneKg !== null
                                ? `${formatNumberES(bd.boneKg, 1)} kg`
                                : '—'}
                            </div>
                            {entry.boneMassPct !== null && (
                              <div className="text-[10px] text-slate-600">
                                {formatNumberES(entry.boneMassPct, 1)}%
                              </div>
                            )}
                          </div>

                          <div className="rounded bg-violet-50/70 px-2 py-1.5">
                            <div className="text-[10px] text-violet-800">
                              Órganos (Res.)
                            </div>
                            <div className="font-semibold text-violet-950">
                              {bd.residualKg !== null
                                ? `${formatNumberES(bd.residualKg, 1)} kg`
                                : '—'}
                            </div>
                            {entry.residualMassPct !== null && (
                              <div className="text-[10px] text-violet-700">
                                {formatNumberES(entry.residualMassPct, 1)}%
                              </div>
                            )}
                          </div>

                          <div className="rounded bg-amber-50/70 px-2 py-1.5">
                            <div className="text-[10px] text-amber-800">
                              Piel / IMO
                            </div>
                            <div className="font-semibold text-amber-950">
                              {bd.skinKg !== null
                                ? `${formatNumberES(bd.skinKg, 1)} kg`
                                : '—'}
                            </div>
                            {bd.muscleToBoneRatio !== null && (
                              <div className="text-[10px] text-amber-700">
                                IMO {formatNumberES(bd.muscleToBoneRatio, 2)}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {entry.notes && (
                        <p className="text-xs text-muted-foreground">
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
