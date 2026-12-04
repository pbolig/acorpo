'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Flame, Scale, Sparkles, UserCheck } from 'lucide-react';
import {
  ACTIVITY_LEVEL_LABELS,
  calculateBMI,
  calculateTDEE,
  calculateTMB,
  formatKcal,
} from '@/lib/calculations';
import { formatNumberES } from '@/lib/utils';
import type {
  ActivityLevel,
  BiologicalSex,
  MetabolicGoal,
  UserProfile,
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

interface ProfileFormProps {
  profile: UserProfile;
  todayExerciseKcal: number;
  todayIntakeKcal: number;
  onSave: (updated: UserProfile) => void;
}

const selectClasses =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function ProfileForm({
  profile,
  todayExerciseKcal,
  todayIntakeKcal,
  onSave,
}: ProfileFormProps) {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const tmb = useMemo(() => calculateTMB(draft), [draft]);
  const bmi = useMemo(
    () => calculateBMI(draft.weightKg, draft.heightCm),
    [draft.weightKg, draft.heightCm]
  );
  const tdee = useMemo(
    () =>
      calculateTDEE({
        profile: draft,
        exerciseKcal: todayExerciseKcal,
        intakeKcal: todayIntakeKcal,
      }),
    [draft, todayExerciseKcal, todayIntakeKcal]
  );

  const handleGoalChange = (goal: MetabolicGoal) => {
    const suggestedDelta =
      goal === 'deficit' ? -450 : goal === 'surplus' ? 300 : 0;
    setDraft((prev) => ({
      ...prev,
      goal,
      goalDeltaKcal: suggestedDelta,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-emerald-600" />
            Perfil Biométrico y Objetivo Metabólico
          </CardTitle>
          <CardDescription>
            Si ingresás tu porcentaje de grasa corporal, la app usa automáticamente{' '}
            <strong>Katch-McArdle</strong>; de lo contrario, aplica{' '}
            <strong>Mifflin-St Jeor</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">Nombre</Label>
                <Input
                  id="fullName"
                  value={draft.fullName}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Tu nombre"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="age">Edad (años)</Label>
                <Input
                  id="age"
                  type="number"
                  min={12}
                  max={110}
                  value={draft.age}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, age: Number(e.target.value) || 0 }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sex">Sexo biológico</Label>
                <select
                  id="sex"
                  className={selectClasses}
                  value={draft.biologicalSex}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      biologicalSex: e.target.value as BiologicalSex,
                    }))
                  }
                >
                  <option value="male">Masculino</option>
                  <option value="female">Femenino</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="height">Altura (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  step="0.5"
                  min={100}
                  max={240}
                  value={draft.heightCm}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      heightCm: Number(e.target.value) || 0,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="weight">Peso actual (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  min={30}
                  max={300}
                  value={draft.weightKg}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      weightKg: Number(e.target.value) || 0,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bodyFat">
                  % Grasa corporal{' '}
                  <span className="font-normal text-muted-foreground">
                    (opcional — activa Katch-McArdle)
                  </span>
                </Label>
                <Input
                  id="bodyFat"
                  type="number"
                  step="0.1"
                  min={3}
                  max={65}
                  placeholder="Ej: 15.5 (vacío = Mifflin-St Jeor)"
                  value={draft.bodyFatPct ?? ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      bodyFatPct:
                        e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="activity">Actividad diaria base (NEAT)</Label>
                <select
                  id="activity"
                  className={selectClasses}
                  value={draft.activityLevel}
                  onChange={(e) =>
                    setDraft((p) => ({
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
                <p className="text-[11px] text-muted-foreground">
                  {ACTIVITY_LEVEL_LABELS[draft.activityLevel].description}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
              <Label>Objetivo calórico diario</Label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'deficit', label: 'Déficit', sub: 'Perder grasa' },
                    { id: 'maintenance', label: 'Mantenimiento', sub: 'Balance 0' },
                    { id: 'surplus', label: 'Superávit', sub: 'Ganar masa' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGoalChange(item.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      draft.goal === item.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm'
                        : 'border-border bg-background hover:bg-muted/60'
                    }`}
                  >
                    <div className="text-sm font-semibold">{item.label}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {item.sub}
                    </div>
                  </button>
                ))}
              </div>

              {draft.goal !== 'maintenance' && (
                <div className="space-y-1.5 pt-1">
                  <Label htmlFor="delta">
                    Ajuste diario objetivo respecto al TDEE (kcal/día)
                  </Label>
                  <Input
                    id="delta"
                    type="number"
                    step={50}
                    min={draft.goal === 'deficit' ? -1200 : 100}
                    max={draft.goal === 'deficit' ? -100 : 1200}
                    value={draft.goalDeltaKcal}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        goalDeltaKcal: Number(e.target.value) || 0,
                      }))
                    }
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Impacto proyectado por semana:{' '}
                    <strong>
                      {formatNumberES((draft.goalDeltaKcal * 7) / 7.7, 0)} g
                    </strong>{' '}
                    ({formatNumberES((draft.goalDeltaKcal * 7) / 7700, 2)} kg/sem)
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedNotice ? (
                <span className="text-sm font-medium text-emerald-600">
                  Perfil biométrico guardado y cálculos actualizados.
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Todos los cálculos del dashboard se actualizan en tiempo real.
                </span>
              )}
              <Button type="submit">Guardar Perfil</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Panel de resultados biométricos en vivo */}
      <div className="space-y-4 lg:col-span-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-500" />
                Tasa Metabólica Basal (TMB)
              </span>
              <Badge variant="info">{tmb.formula}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-3xl font-bold tracking-tight">
              {formatKcal(tmb.kcal)}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                / día en reposo
              </span>
            </div>
            {tmb.leanBodyMassKg !== null ? (
              <p className="text-xs text-muted-foreground">
                Masa corporal magra estimada:{' '}
                <strong>{formatNumberES(tmb.leanBodyMassKg, 1)} kg</strong> (
                {formatNumberES(draft.weightKg - tmb.leanBodyMassKg, 1)} kg de
                masa grasa).
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Ingresá tu % de grasa corporal para activar la ecuación de
                Katch-McArdle basada en masa magra.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-sky-600" />
                Índice de Masa Corporal (IMC)
              </span>
              <Badge variant={bmi.tone}>{bmi.category}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold tracking-tight">
              {formatNumberES(bmi.value, 1)}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                kg/m²
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 text-center text-[10px]">
              <div className="rounded bg-sky-100 py-1 text-sky-800">
                &lt;18,5 Bajo
              </div>
              <div className="rounded bg-emerald-100 py-1 text-emerald-800">
                18,5–24,9 Normal
              </div>
              <div className="rounded bg-amber-100 py-1 text-amber-800">
                25–29,9 Sobrep.
              </div>
              <div className="rounded bg-rose-100 py-1 text-rose-800">
                ≥30 Obesidad
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-emerald-950">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Requerimiento Calórico Diario Objetivo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold text-emerald-700">
                {formatKcal(tdee.targetIntake)}
              </span>
              <span className="text-xs font-medium text-emerald-900">
                TDEE hoy: {formatKcal(tdee.total)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-white/80 p-2 border border-emerald-100">
                <div className="text-muted-foreground">TMB Base</div>
                <div className="font-semibold">{formatKcal(tdee.tmb)}</div>
              </div>
              <div className="rounded-md bg-white/80 p-2 border border-emerald-100">
                <div className="text-muted-foreground">NEAT Diario</div>
                <div className="font-semibold">{formatKcal(tdee.neat)}</div>
              </div>
              <div className="rounded-md bg-white/80 p-2 border border-emerald-100">
                <div className="text-muted-foreground">TEF (Digestión)</div>
                <div className="font-semibold">{formatKcal(tdee.tef)}</div>
              </div>
              <div className="rounded-md bg-white/80 p-2 border border-emerald-100">
                <div className="text-muted-foreground flex items-center gap-1">
                  <Activity className="h-3 w-3" /> Ejercicio hoy
                </div>
                <div className="font-semibold">{formatKcal(tdee.exercise)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
