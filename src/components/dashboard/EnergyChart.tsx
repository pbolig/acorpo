'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatKcal } from '@/lib/calculations';
import { formatNumberES } from '@/lib/utils';
import type { DailyMetabolicSummary } from '@/types/metabolic';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface EnergyChartProps {
  weekSummaries: DailyMetabolicSummary[];
  selectedSummary: DailyMetabolicSummary;
}

export function EnergyChart({
  weekSummaries,
  selectedSummary,
}: EnergyChartProps) {
  const chartData = weekSummaries.map((d) => ({
    name: d.dayShortLabel,
    date: d.date,
    Consumidas: Math.round(d.intakeKcal),
    Gastadas: Math.round(d.tdee.total),
    Balance: Math.round(d.impact.balanceKcal),
  }));

  const { tmb, neat, tef, exercise, total } = selectedSummary.tdee;
  const pct = (part: number) =>
    total > 0 ? Math.round((part / total) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle>Calorías Consumidas vs. Gastadas (Semana Actual)</CardTitle>
          <CardDescription>
            Comparativa diaria Lunes a Domingo entre ingesta real y Gasto Energético
            Total Diario (TDEE = TMB + NEAT + TEF + Ejercicio).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => formatNumberES(Number(v), 0)}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `${formatNumberES(value, 0)} kcal`,
                    name,
                  ]}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="Consumidas"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="Gastadas"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>Desglose del TDEE ({selectedSummary.dayLabel})</CardTitle>
          <CardDescription>
            Total gastado estimado: <strong>{formatKcal(total)}</strong>
            {selectedSummary.usedScheduleFallback
              ? ' (incluye plan semanal)'
              : ' (con entrenamientos reales)'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Barra apilada visual */}
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="bg-slate-700"
              style={{ width: `${pct(tmb)}%` }}
              title={`TMB: ${tmb} kcal`}
            />
            <div
              className="bg-emerald-500"
              style={{ width: `${pct(neat)}%` }}
              title={`NEAT: ${neat} kcal`}
            />
            <div
              className="bg-amber-400"
              style={{ width: `${pct(tef)}%` }}
              title={`TEF: ${tef} kcal`}
            />
            <div
              className="bg-orange-500"
              style={{ width: `${pct(exercise)}%` }}
              title={`Ejercicio: ${exercise} kcal`}
            />
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                Metabolismo Basal (TMB)
              </span>
              <span className="font-semibold">
                {formatKcal(tmb)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  ({pct(tmb)}%)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Actividad Diaria (NEAT)
              </span>
              <span className="font-semibold">
                {formatKcal(neat)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  ({pct(neat)}%)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                Efecto Térmico Alimentos (TEF)
              </span>
              <span className="font-semibold">
                {formatKcal(tef)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  ({pct(tef)}%)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                Ejercicio / Deporte
              </span>
              <span className="font-semibold">
                {formatKcal(exercise)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  ({pct(exercise)}%)
                </span>
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            <strong>Fórmula aplicada:</strong> TDEE = TMB + NEAT + TEF (25% P /
            7% C / 2,5% G) + Gasto Deportivo.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
