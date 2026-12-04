'use client';

import React, { useMemo, useState } from 'react';
import {
  Apple,
  Coffee,
  Moon,
  Plus,
  Star,
  Sun,
  Trash2,
  Utensils,
} from 'lucide-react';
import { formatKcal } from '@/lib/calculations';
import { formatNumberES } from '@/lib/utils';
import type { FavoriteFood, FoodLogItem, MealSlot } from '@/types/metabolic';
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

export const MEAL_SLOTS: Array<{
  id: MealSlot;
  label: string;
  timeHint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'desayuno', label: 'Desayuno', timeHint: 'Mañana', icon: Coffee },
  { id: 'colacion', label: 'Colación', timeHint: 'Media mañana / Post-entreno', icon: Apple },
  { id: 'almuerzo', label: 'Almuerzo', timeHint: 'Mediodía', icon: Sun },
  { id: 'merienda', label: 'Merienda', timeHint: 'Tarde', icon: Utensils },
  { id: 'cena', label: 'Cena', timeHint: 'Noche', icon: Moon },
];

interface NutritionLoggerProps {
  selectedDate: string;
  foodLogs: FoodLogItem[];
  favoriteFoods: FavoriteFood[];
  targetIntakeKcal: number;
  onAddFood: (item: Omit<FoodLogItem, 'id'>, saveAsFavorite: boolean) => void;
  onDeleteFood: (id: string) => void;
  onQuickAddFavorite: (fav: FavoriteFood, mealSlot: MealSlot) => void;
  onDeleteFavorite: (id: string) => void;
}

const selectClasses =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function NutritionLogger({
  selectedDate,
  foodLogs,
  favoriteFoods,
  targetIntakeKcal,
  onAddFood,
  onDeleteFood,
  onQuickAddFavorite,
  onDeleteFavorite,
}: NutritionLoggerProps) {
  const [entryMode, setEntryMode] = useState<'catalog' | 'manual'>('catalog');
  const [mealSlot, setMealSlot] = useState<MealSlot>('desayuno');
  const [foodName, setFoodName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('porción');
  const [grams, setGrams] = useState('150');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [saveAsFavorite, setSaveAsFavorite] = useState(false);

  const dayItems = useMemo(
    () => foodLogs.filter((f) => f.logDate === selectedDate),
    [foodLogs, selectedDate]
  );

  const totals = useMemo(() => {
    return dayItems.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        grams: acc.grams + item.grams,
        proteinG: acc.proteinG + item.proteinG,
        carbsG: acc.carbsG + item.carbsG,
        fatG: acc.fatG + item.fatG,
      }),
      { calories: 0, grams: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );
  }, [dayItems]);

  const handleAutoCalcKcal = () => {
    const p = Number(proteinG) || 0;
    const c = Number(carbsG) || 0;
    const f = Number(fatG) || 0;
    const estimated = Math.round(p * 4 + c * 4 + f * 9);
    if (estimated > 0) {
      setCalories(String(estimated));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;

    const p = Math.max(0, Number(proteinG) || 0);
    const c = Math.max(0, Number(carbsG) || 0);
    const f = Math.max(0, Number(fatG) || 0);
    const kcal =
      calories !== ''
        ? Math.max(0, Number(calories) || 0)
        : Math.round(p * 4 + c * 4 + f * 9);

    onAddFood(
      {
        logDate: selectedDate,
        mealSlot,
        foodName: foodName.trim(),
        quantity: Math.max(0.1, Number(quantity) || 1),
        unit: unit.trim() || 'porción',
        grams: Math.max(1, Number(grams) || 100),
        calories: kcal,
        proteinG: p,
        carbsG: c,
        fatG: f,
        isFavorite: saveAsFavorite,
      },
      saveAsFavorite
    );

    setFoodName('');
    setCalories('');
    setProteinG('');
    setCarbsG('');
    setFatG('');
    setSaveAsFavorite(false);
  };

  const handleAddFromCatalog = (payload: PickedFoodPayload) => {
    onAddFood(
      {
        logDate: selectedDate,
        mealSlot,
        foodName: payload.foodName,
        quantity: payload.quantity,
        unit: payload.unit,
        grams: payload.grams,
        calories: payload.calories,
        proteinG: payload.proteinG,
        carbsG: payload.carbsG,
        fatG: payload.fatG,
        isFavorite: payload.saveAsFavorite,
      },
      payload.saveAsFavorite
    );
  };

  const totalMacroGrams = totals.proteinG + totals.carbsG + totals.fatG;
  const pctP = totalMacroGrams > 0 ? Math.round((totals.proteinG * 4 / Math.max(1, totals.calories)) * 100) : 0;
  const pctC = totalMacroGrams > 0 ? Math.round((totals.carbsG * 4 / Math.max(1, totals.calories)) * 100) : 0;
  const pctF = totalMacroGrams > 0 ? Math.round((totals.fatG * 9 / Math.max(1, totals.calories)) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Barra superior de resumen diario nutricional */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-4">
          <div className="text-xs text-muted-foreground">Ingesta del día</div>
          <div className="mt-1 text-2xl font-bold">{formatKcal(totals.calories)}</div>
          <div className="text-[11px] text-muted-foreground">
            Objetivo: {formatKcal(targetIntakeKcal)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-muted-foreground">Peso total ingerido</div>
          <div className="mt-1 text-2xl font-bold">
            {formatNumberES(totals.grams, 0)} g
          </div>
          <div className="text-[11px] text-muted-foreground">
            {dayItems.length} ítems registrados
          </div>
        </Card>
        <Card className="p-4 border-sky-200 bg-sky-50/40">
          <div className="text-xs text-sky-800 font-medium">Proteínas</div>
          <div className="mt-1 text-2xl font-bold text-sky-900">
            {formatNumberES(totals.proteinG, 1)} g
          </div>
          <div className="text-[11px] text-sky-700">{pctP}% de kcal</div>
        </Card>
        <Card className="p-4 border-amber-200 bg-amber-50/40">
          <div className="text-xs text-amber-800 font-medium">Carbohidratos</div>
          <div className="mt-1 text-2xl font-bold text-amber-900">
            {formatNumberES(totals.carbsG, 1)} g
          </div>
          <div className="text-[11px] text-amber-700">{pctC}% de kcal</div>
        </Card>
        <Card className="p-4 border-rose-200 bg-rose-50/40">
          <div className="text-xs text-rose-800 font-medium">Grasas</div>
          <div className="mt-1 text-2xl font-bold text-rose-900">
            {formatNumberES(totals.fatG, 1)} g
          </div>
          <div className="text-[11px] text-rose-700">{pctF}% de kcal</div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Formulario de carga detallada */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-emerald-600" />
              Registrar Alimento ({selectedDate})
            </CardTitle>
            <CardDescription>
              Cargá peso exacto en gramos, porción y macronutrientes en cualquiera
              de los 5 momentos obligatorios.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Selector de momento + modo catálogo/manual */}
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="mealSlot">Momento del día</Label>
                <select
                  id="mealSlot"
                  className={selectClasses}
                  value={mealSlot}
                  onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                >
                  {MEAL_SLOTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} ({s.timeHint})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setEntryMode('catalog')}
                  className={`rounded-md py-1.5 text-xs font-semibold transition ${
                    entryMode === 'catalog'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground'
                  }`}
                >
                  Catálogo con Referencias
                </button>
                <button
                  type="button"
                  onClick={() => setEntryMode('manual')}
                  className={`rounded-md py-1.5 text-xs font-semibold transition ${
                    entryMode === 'manual'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground'
                  }`}
                >
                  Carga Manual (gramos)
                </button>
              </div>
            </div>

            {entryMode === 'catalog' ? (
              <SmartFoodPicker
                mealSlot={mealSlot}
                mealSlotLabel={
                  MEAL_SLOTS.find((s) => s.id === mealSlot)?.label ?? 'Comida'
                }
                onAddPickedFood={handleAddFromCatalog}
              />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="foodName">Nombre del alimento</Label>
                  <Input
                    id="foodName"
                    placeholder="Ej: Pechuga de pollo a la plancha"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="quantity">Cantidad</Label>
                    <Input
                      id="quantity"
                      type="number"
                      step="0.25"
                      min="0.1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="unit">Unidad / Porción</Label>
                    <Input
                      id="unit"
                      placeholder="plato, taza, u."
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="grams">Peso exacto (g)</Label>
                    <Input
                      id="grams"
                      type="number"
                      min="1"
                      step="1"
                      value={grams}
                      onChange={(e) => setGrams(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="prot">Proteínas (g)</Label>
                    <Input
                      id="prot"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="0"
                      value={proteinG}
                      onChange={(e) => setProteinG(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="carbs">Carbos (g)</Label>
                    <Input
                      id="carbs"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="0"
                      value={carbsG}
                      onChange={(e) => setCarbsG(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="fat">Grasas (g)</Label>
                    <Input
                      id="fat"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="0"
                      value={fatG}
                      onChange={(e) => setFatG(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="calories">Calorías totales (kcal)</Label>
                    <button
                      type="button"
                      onClick={handleAutoCalcKcal}
                      className="text-[11px] font-medium text-emerald-600 hover:underline"
                    >
                      Calcular desde macros (4/4/9)
                    </button>
                  </div>
                  <Input
                    id="calories"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Ej: 350 (o se calcula desde macros)"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={saveAsFavorite}
                    onChange={(e) => setSaveAsFavorite(e.target.checked)}
                    className="rounded border-input"
                  />
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  Guardar en comidas frecuentes / favoritas para carga rápida
                </label>

                <Button type="submit" className="w-full">
                  Agregar a {MEAL_SLOTS.find((s) => s.id === mealSlot)?.label}
                </Button>
              </form>
            )}

            {/* Comidas Frecuentes / Favoritas */}
            <div className="mt-6 border-t border-border pt-4">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  Comidas Favoritas (1 clic en {MEAL_SLOTS.find((s) => s.id === mealSlot)?.label})
                </h4>
                <span className="text-[11px] text-muted-foreground">
                  {favoriteFoods.length} guardadas
                </span>
              </div>
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {favoriteFoods.map((fav) => (
                  <div
                    key={fav.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{fav.foodName}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {fav.grams} g · <strong>{fav.calories} kcal</strong> · P:{fav.proteinG}g C:{fav.carbsG}g G:{fav.fatG}g
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => onQuickAddFavorite(fav, mealSlot)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => onDeleteFavorite(fav.id)}
                        aria-label="Eliminar favorito"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
                {favoriteFoods.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Marcá &quot;Guardar en comidas frecuentes&quot; para reutilizar tus comidas habituales.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Los 5 momentos obligatorios */}
        <div className="space-y-3 lg:col-span-7">
          {MEAL_SLOTS.map((slot) => {
            const Icon = slot.icon;
            const slotItems = dayItems.filter((item) => item.mealSlot === slot.id);
            const slotKcal = slotItems.reduce((sum, i) => sum + i.calories, 0);
            const slotGrams = slotItems.reduce((sum, i) => sum + i.grams, 0);

            return (
              <Card key={slot.id}>
                <CardHeader className="py-3.5 px-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <CardTitle className="text-sm">{slot.label}</CardTitle>
                        <CardDescription className="text-[11px]">
                          {slot.timeHint} · {formatNumberES(slotGrams, 0)} g totales
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={slotKcal > 0 ? 'secondary' : 'outline'}>
                        {formatKcal(slotKcal)}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                        onClick={() => setMealSlot(slot.id)}
                      >
                        + Cargar aquí
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-5 pb-4 pt-0">
                  {slotItems.length === 0 ? (
                    <div className="rounded-md border border-dashed border-border py-3 text-center text-xs text-muted-foreground">
                      Sin registros en {slot.label} para el {selectedDate}.
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {slotItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-sm"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 font-medium">
                              <span className="truncate">{item.foodName}</span>
                              {item.isFavorite && (
                                <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-500" />
                              )}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                              <span>
                                {item.quantity} {item.unit} ({item.grams} g)
                              </span>
                              <span>·</span>
                              <span className="text-sky-700">P {item.proteinG}g</span>
                              <span className="text-amber-700">C {item.carbsG}g</span>
                              <span className="text-rose-700">G {item.fatG}g</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold whitespace-nowrap">
                              {formatNumberES(item.calories, 0)} kcal
                            </span>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => onDeleteFood(item.id)}
                              aria-label="Eliminar alimento"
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
            );
          })}
        </div>
      </div>
    </div>
  );
}
