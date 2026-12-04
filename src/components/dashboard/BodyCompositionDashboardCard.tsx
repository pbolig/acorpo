'use client';

import React, { useMemo } from 'react';
import {
  Activity,
  BellRing,
  Bone,
  Dumbbell,
  Flame,
  HeartPulse,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateBodyCompositionBreakdown } from '@/lib/calculations';
import { formatNumberES, formatSignedNumberES } from '@/lib/utils';
import type {
  AutomaticBodyStudyResult,
  BodyCompositionLog,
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

interface BodyCompositionDashboardCardProps {
  logs: BodyCompositionLog[];
  autoStudy: AutomaticBodyStudyResult;
  reminder: WeightReminderStatus;
  onOpenBodyTab: () => void;
}

export function BodyCompositionDashboardCard({
  logs,
  autoStudy,
  reminder,
  onOpenBodyTab,
}: BodyCompositionDashboardCardProps) {
  const chronological = useMemo(
    () => [...logs].sort((a, b) => a.measuredAt.localeCompare(b.measuredAt)),
    [logs]
  );

  // Combina historial real + proyección automática a +7d y +30d para visualizar tendencia completa
  const chartData = useMemo(() => {
    const historyPoints = chronological.map((entry) => {
      const bd = calculateBodyCompositionBreakdown(entry);
      return {
        label: entry.measuredAt.slice(5),
        fullLabel: entry.measuredAt,
        Peso: entry.weightKg,
        Musculo: bd.muscleKg ?? autoStudy.current.muscleKg,
        Grasa: bd.fatKg ?? autoStudy.current.fatKg,
      };
    });

    if (historyPoints.length === 0) {
      historyPoints.push({
        label: 'Hoy',
        fullLabel: 'Hoy (estimación base)',
        Peso: autoStudy.current.weightKg,
        Musculo: autoStudy.current.muscleKg,
        Grasa: autoStudy.current.fatKg,
      });
    }

    return [
      ...historyPoints,
      {
        label: '+7 días',
        fullLabel: 'Proyección +7 días (alimentación + deporte)',
        Peso: autoStudy.projected7Days.weightKg,
        Musculo: autoStudy.projected7Days.muscleKg,
        Grasa: autoStudy.projected7Days.fatKg,
      },
      {
        label: '+30 días',
        fullLabel: 'Proyección +30 días (alimentación + deporte)',
        Peso: autoStudy.projected30Days.weightKg,
        Musculo: autoStudy.projected30Days.muscleKg,
        Grasa: autoStudy.projected30Days.fatKg,
      },
    ];
  }, [chronological, autoStudy]);

  const { current } = autoStudy;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-600" />
              Estudio Corporal Automático (Huesos, Grasa, Músculo y Órganos)
            </CardTitle>
            <CardDescription>{autoStudy.sourceLabel}</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                reminder.severity === 'overdue'
                  ? 'danger'
                  : reminder.severity === 'due'
                    ? 'warning'
                    : 'success'
              }
              className="gap-1"
            >
              <BellRing className="h-3 w-3" />
              {reminder.daysSinceLastWeighIn === null
                ? 'Sin pesaje reciente'
                : `Pesaje hace ${reminder.daysSinceLastWeighIn} d`}
            </Badge>
            <Button size="sm" variant="outline" onClick={onOpenBodyTab}>
              <Plus className="h-3.5 w-3.5" />
              Actualizar Peso / Ver Detalle
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Curva evolutiva + proyección automática a 7d y 30d */}
          <div className="lg:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Evolución histórica y proyección automática (+7d / +30d)
              </span>
              <span>
                Peso actual:{' '}
                <strong>{formatNumberES(current.weightKg, 1)} kg</strong> → 30d:{' '}
                <strong>
                  {formatNumberES(autoStudy.projected30Days.weightKg, 1)} kg
                </strong>
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    domain={['auto', 'auto']}
                    tickFormatter={(v) => `${v} kg`}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${formatNumberES(Number(value), 1)} kg`,
                      name,
                    ]}
                    labelFormatter={(label, payload) =>
                      payload?.[0]?.payload?.fullLabel ?? label
                    }
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="Peso"
                    name="Peso Total"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="Musculo"
                    name="Masa Muscular"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3.5 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="Grasa"
                    name="Masa Grasa"
                    stroke="#f43f5e"
                    strokeWidth={2}
                    dot={{ r: 3.5 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Desglose automático en 5 componentes */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                Fraccionamiento Estimado (5 Componentes)
              </span>
              <Badge variant="info" className="text-[10px]">
                Índice Músculo/Óseo (IMO):{' '}
                {formatNumberES(current.muscleToBoneRatio, 2)}
              </Badge>
            </div>

            {/* Barra proporcional */}
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="bg-emerald-500"
                style={{ width: `${current.musclePct}%` }}
                title={`Masa Muscular: ${current.musclePct}%`}
              />
              <div
                className="bg-rose-500"
                style={{ width: `${current.fatPct}%` }}
                title={`Masa Grasa: ${current.fatPct}%`}
              />
              <div
                className="bg-slate-600"
                style={{ width: `${current.bonePct}%` }}
                title={`Masa Ósea (Huesos): ${current.bonePct}%`}
              />
              <div
                className="bg-violet-500"
                style={{ width: `${current.residualPct}%` }}
                title={`Masa Residual (Órganos/Vísceras): ${current.residualPct}%`}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${current.skinPct}%` }}
                title={`Piel: ${current.skinPct}%`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-2.5">
                <div className="flex items-center justify-between text-emerald-900">
                  <span className="flex items-center gap-1 font-medium">
                    <Dumbbell className="h-3.5 w-3.5 text-emerald-600" />
                    Masa Muscular
                  </span>
                  <span className="font-semibold">
                    {formatNumberES(current.musclePct, 1)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-base font-bold text-emerald-950">
                    {formatNumberES(current.muscleKg, 1)} kg
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">
                    30d: {formatSignedNumberES(autoStudy.muscleDelta30dKg, 1)} kg
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-2.5">
                <div className="flex items-center justify-between text-rose-900">
                  <span className="flex items-center gap-1 font-medium">
                    <Flame className="h-3.5 w-3.5 text-rose-600" />
                    Masa Grasa
                  </span>
                  <span className="font-semibold">
                    {formatNumberES(current.fatPct, 1)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-base font-bold text-rose-950">
                    {formatNumberES(current.fatKg, 1)} kg
                  </span>
                  <span className="text-[11px] font-medium text-rose-700">
                    30d: {formatSignedNumberES(autoStudy.fatDelta30dKg, 1)} kg
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
                <div className="flex items-center justify-between text-slate-800">
                  <span className="flex items-center gap-1 font-medium">
                    <Bone className="h-3.5 w-3.5 text-slate-600" />
                    Masa Ósea (Huesos)
                  </span>
                  <span className="font-semibold">
                    {formatNumberES(current.bonePct, 1)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-base font-bold text-slate-900">
                    {formatNumberES(current.boneKg, 1)} kg
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Esqueleto
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-violet-200 bg-violet-50/40 p-2.5">
                <div className="flex items-center justify-between text-violet-900">
                  <span className="flex items-center gap-1 font-medium">
                    <HeartPulse className="h-3.5 w-3.5 text-violet-600" />
                    Residual (Órganos)
                  </span>
                  <span className="font-semibold">
                    {formatNumberES(current.residualPct, 1)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-base font-bold text-violet-950">
                    {formatNumberES(current.residualKg, 1)} kg
                  </span>
                  <span className="text-[11px] text-violet-700">
                    Vísceras y fluidos
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-md bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground space-y-1">
              <div className="flex items-center justify-between">
                <span>
                  <strong>Piel (5º comp. ISAK):</strong>{' '}
                  {formatNumberES(current.skinKg, 1)} kg (
                  {formatNumberES(current.skinPct, 1)}%)
                </span>
                <span>
                  Proteína:{' '}
                  <strong>{formatNumberES(autoStudy.proteinPerKg, 2)} g/kg</strong>
                </span>
              </div>
              <p className="text-foreground/80">{autoStudy.insightSummary}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
