'use client';

import React, { useMemo, useState } from 'react';
import { Calculator, Scale, TrendingDown, TrendingUp } from 'lucide-react';
import {
  calculateCaloricWeightImpact,
  formatKcal,
  formatWeightDeltaGrams,
  getThermodynamicReferenceRows,
  KCAL_PER_GRAM,
  KCAL_PER_KG,
} from '@/lib/calculations';
import { formatNumberES, formatSignedNumberES } from '@/lib/utils';
import type { DailyMetabolicSummary } from '@/types/metabolic';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface CaloricWeightTableProps {
  weekSummaries: DailyMetabolicSummary[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function CaloricWeightTable({
  weekSummaries,
  selectedDate,
  onSelectDate,
}: CaloricWeightTableProps) {
  const [simKcal, setSimKcal] = useState<string>('1000');

  const weeklyTotals = useMemo(() => {
    const intake = weekSummaries.reduce((acc, d) => acc + d.intakeKcal, 0);
    const expenditure = weekSummaries.reduce((acc, d) => acc + d.tdee.total, 0);
    const balance = intake - expenditure;
    const weeklyImpact = calculateCaloricWeightImpact(balance);
    // Proyección mensual (30 días manteniendo la media diaria de la semana)
    const dailyAvgBalance = balance / 7;
    const monthlyImpact = calculateCaloricWeightImpact(dailyAvgBalance * 30);

    return {
      intake,
      expenditure,
      weeklyImpact,
      monthlyImpact,
    };
  }, [weekSummaries]);

  const referenceRows = useMemo(() => getThermodynamicReferenceRows(), []);
  const simulatedImpact = useMemo(
    () => calculateCaloricWeightImpact(Number(simKcal) || 0),
    [simKcal]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-emerald-600" />
                Tabla de Equivalencia: Calorías → Gramos de Peso Corporal
              </CardTitle>
              <CardDescription>
                Basado en la regla termodinámica estándar:{' '}
                <strong>{formatNumberES(KCAL_PER_KG, 0)} kcal = 1 kg</strong>{' '}
                (<strong>{formatNumberES(KCAL_PER_GRAM, 1)} kcal = 1 gramo</strong>{' '}
                de masa corporal).
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  weeklyTotals.weeklyImpact.status === 'deficit'
                    ? 'success'
                    : weeklyTotals.weeklyImpact.status === 'surplus'
                      ? 'danger'
                      : 'info'
                }
              >
                Semanal: {formatWeightDeltaGrams(weeklyTotals.weeklyImpact.gramsDelta)}
              </Badge>
              <Badge variant="outline">
                Proy. 30 días:{' '}
                {formatWeightDeltaGrams(weeklyTotals.monthlyImpact.gramsDelta)}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-3">Día</th>
                  <th className="py-2.5 px-3 text-right">Consumidas</th>
                  <th className="py-2.5 px-3 text-right">Gastadas (TDEE)</th>
                  <th className="py-2.5 px-3 text-right">Balance</th>
                  <th className="py-2.5 px-3 text-right">Impacto en Peso</th>
                  <th className="py-2.5 pl-3">Equivalencia Termodinámica Explícita</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {weekSummaries.map((day) => {
                  const isSelected = day.date === selectedDate;
                  const { balanceKcal, gramsDelta, status, humanSummary } =
                    day.impact;

                  return (
                    <tr
                      key={day.date}
                      onClick={() => onSelectDate(day.date)}
                      className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                        isSelected ? 'bg-emerald-50/50' : ''
                      }`}
                    >
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="font-medium">{day.dayLabel}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {day.date}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {formatKcal(day.intakeKcal)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {formatKcal(day.tdee.total)}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-semibold whitespace-nowrap ${
                          status === 'deficit'
                            ? 'text-emerald-700'
                            : status === 'surplus'
                              ? 'text-rose-700'
                              : 'text-sky-700'
                        }`}
                      >
                        {formatSignedNumberES(balanceKcal, 0)} kcal
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <Badge
                          variant={
                            status === 'deficit'
                              ? 'success'
                              : status === 'surplus'
                                ? 'danger'
                                : 'info'
                          }
                        >
                          {formatSignedNumberES(gramsDelta, 1)} g
                        </Badge>
                      </td>
                      <td className="py-3 pl-3 text-xs text-muted-foreground">
                        {humanSummary}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border bg-muted/40 font-semibold">
                  <td className="py-3 pr-3">Acumulado Semanal (7 días)</td>
                  <td className="py-3 px-3 text-right">
                    {formatKcal(weeklyTotals.intake)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatKcal(weeklyTotals.expenditure)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatSignedNumberES(
                      weeklyTotals.weeklyImpact.balanceKcal,
                      0
                    )}{' '}
                    kcal
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatWeightDeltaGrams(weeklyTotals.weeklyImpact.gramsDelta)}
                  </td>
                  <td className="py-3 pl-3 text-xs font-medium">
                    {weeklyTotals.weeklyImpact.humanSummary}
                  </td>
                </tr>
                <tr className="border-t border-border bg-slate-50 font-semibold">
                  <td className="py-3 pr-3">Proyección Mensual (30 días)</td>
                  <td className="py-3 px-3 text-right text-muted-foreground">
                    ~{formatKcal((weeklyTotals.intake / 7) * 30)}
                  </td>
                  <td className="py-3 px-3 text-right text-muted-foreground">
                    ~{formatKcal((weeklyTotals.expenditure / 7) * 30)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatSignedNumberES(
                      weeklyTotals.monthlyImpact.balanceKcal,
                      0
                    )}{' '}
                    kcal
                  </td>
                  <td className="py-3 px-3 text-right">
                    {formatWeightDeltaGrams(weeklyTotals.monthlyImpact.gramsDelta)}
                  </td>
                  <td className="py-3 pl-3 text-xs font-medium">
                    {weeklyTotals.monthlyImpact.humanSummary}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Simulador rápido + Tabla de Referencia Termodinámica */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Calculator className="h-4 w-4 text-sky-600" />
            Simulador y Escala de Referencia (7,7 kcal = 1 gramo)
          </CardTitle>
          <CardDescription>
            Ingresá cualquier superávit (+) o déficit (-) calórico para ver su
            impacto exacto en gramos de masa corporal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 sm:w-56">
              <Input
                type="number"
                step={50}
                value={simKcal}
                onChange={(e) => setSimKcal(e.target.value)}
                aria-label="Simular balance calórico en kcal"
              />
              <span className="text-xs font-medium text-muted-foreground">
                kcal
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
              {simulatedImpact.status === 'surplus' ? (
                <TrendingUp className="h-4 w-4 text-rose-600 shrink-0" />
              ) : simulatedImpact.status === 'deficit' ? (
                <TrendingDown className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : null}
              <span>{simulatedImpact.humanSummary}</span>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {referenceRows
              .filter((r) => r.kcal !== 0)
              .map((row) => (
                <button
                  key={row.kcal}
                  type="button"
                  onClick={() => setSimKcal(String(row.kcal))}
                  className="rounded-lg border border-border p-2.5 text-left text-xs transition hover:bg-muted/50"
                >
                  <div className="font-semibold">
                    {formatSignedNumberES(row.kcal, 0)} kcal →{' '}
                    <span
                      className={
                        row.kcal < 0 ? 'text-emerald-700' : 'text-rose-700'
                      }
                    >
                      {formatSignedNumberES(row.grams, 1)} g
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {row.description}
                  </div>
                </button>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
