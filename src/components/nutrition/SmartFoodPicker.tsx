'use client';

import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, Sparkles, Star } from 'lucide-react';
import {
  calculateComposedFood,
  FOOD_CATALOG,
  FOOD_CATEGORY_LABELS,
  FOOD_EXTRAS,
  type CatalogFoodItem,
  type FoodCategory,
} from '@/lib/food-catalog';
import { formatNumberES } from '@/lib/utils';
import type { MealSlot } from '@/types/metabolic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface PickedFoodPayload {
  foodName: string;
  quantity: number;
  unit: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  saveAsFavorite: boolean;
}

interface SmartFoodPickerProps {
  mealSlot: MealSlot;
  mealSlotLabel: string;
  compact?: boolean;
  onAddPickedFood: (payload: PickedFoodPayload) => void;
}

export function SmartFoodPicker({
  mealSlot,
  mealSlotLabel,
  compact = false,
  onAddPickedFood,
}: SmartFoodPickerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [selectedFood, setSelectedFood] = useState<CatalogFoodItem>(
    () => FOOD_CATALOG.find((f) => f.id === 'cafe') ?? FOOD_CATALOG[0]
  );
  const [selectedPortionId, setSelectedPortionId] = useState<string>(
    () =>
      (FOOD_CATALOG.find((f) => f.id === 'cafe') ?? FOOD_CATALOG[0]).portions[1]
        ?.id ??
      (FOOD_CATALOG.find((f) => f.id === 'cafe') ?? FOOD_CATALOG[0]).portions[0]
        .id
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [extrasQty, setExtrasQty] = useState<Record<string, number>>({});
  const [saveAsFavorite, setSaveAsFavorite] = useState<boolean>(false);

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      const inName = item.name.toLowerCase().includes(q);
      const inKeywords = (item.keywords ?? []).some((k) =>
        k.toLowerCase().includes(q)
      );
      return inName || inKeywords;
    }).sort((a, b) => {
      // Priorizar alimentos típicos del momento seleccionado cuando no hay búsqueda
      if (!q && category === 'all') {
        const aMatch = a.defaultMealSlots.includes(mealSlot) ? 0 : 1;
        const bMatch = b.defaultMealSlots.includes(mealSlot) ? 0 : 1;
        return aMatch - bMatch;
      }
      return 0;
    });
  }, [query, category, mealSlot]);

  const activePortion = useMemo(() => {
    return (
      selectedFood.portions.find((p) => p.id === selectedPortionId) ??
      selectedFood.portions[0]
    );
  }, [selectedFood, selectedPortionId]);

  const composed = useMemo(() => {
    return calculateComposedFood({
      food: selectedFood,
      portion: activePortion,
      quantity,
      extrasQty,
    });
  }, [selectedFood, activePortion, quantity, extrasQty]);

  const handleSelectFood = (item: CatalogFoodItem) => {
    setSelectedFood(item);
    // Selecciona por defecto la porción mediana si existe
    const defaultPortion =
      item.portions.length >= 2 ? item.portions[1] : item.portions[0];
    setSelectedPortionId(defaultPortion.id);
    setQuantity(1);
    setExtrasQty({});
  };

  const adjustExtra = (extraId: string, delta: number) => {
    const extra = FOOD_EXTRAS[extraId];
    if (!extra) return;
    const max = extra.maxQty ?? 6;
    setExtrasQty((prev) => {
      const nextVal = Math.min(max, Math.max(0, (prev[extraId] ?? 0) + delta));
      return { ...prev, [extraId]: nextVal };
    });
  };

  const handleConfirmAdd = () => {
    onAddPickedFood({
      foodName: composed.displayName,
      quantity,
      unit: composed.unitLabel,
      grams: composed.grams,
      calories: composed.calories,
      proteinG: composed.proteinG,
      carbsG: composed.carbsG,
      fatG: composed.fatG,
      saveAsFavorite,
    });
    setExtrasQty({});
    setQuantity(1);
    setSaveAsFavorite(false);
  };

  return (
    <div className="space-y-4">
      {/* Buscador y categorías */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscá ej: café, gin tonic, salame, jamón crudo, queso azul, asado, vacío, manzana..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              category === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Todos
          </button>
          {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                category === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {FOOD_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Grilla visual de alimentos de referencia */}
      <div
        className={`grid gap-2 overflow-y-auto pr-1 ${
          compact
            ? 'max-h-44 grid-cols-2 sm:grid-cols-3'
            : 'max-h-52 grid-cols-2 sm:grid-cols-3'
        }`}
      >
        {filteredFoods.map((item) => {
          const refPortion =
            item.portions.length >= 2 ? item.portions[1] : item.portions[0];
          const refKcal = Math.round(
            (item.per100g.calories * refPortion.grams) / 100
          );
          const isSelected = selectedFood.id === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectFood(item)}
              className={`flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                  : 'border-border bg-background hover:bg-muted/50'
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {item.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold">
                  {item.name}
                </div>
                <div className="truncate text-[10px] text-muted-foreground">
                  {refKcal} kcal · {refPortion.sizeHint}
                </div>
              </div>
            </button>
          );
        })}
        {filteredFoods.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            No encontramos ese alimento en el catálogo. Podés cargarlo en la
            pestaña &quot;Carga manual&quot;.
          </div>
        )}
      </div>

      {/* Configurador visual detallado del alimento elegido */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-3xl shadow-sm border border-emerald-100">
              {selectedFood.emoji}
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-950">
                {selectedFood.name}
              </div>
              <div className="text-[11px] text-emerald-900/80">
                Referencia cada 100 g/ml: {selectedFood.per100g.calories} kcal ·
                P {selectedFood.per100g.proteinG}g · C{' '}
                {selectedFood.per100g.carbsG}g · G {selectedFood.per100g.fatG}g
              </div>
            </div>
          </div>
          <Badge variant="success" className="shrink-0">
            {composed.calories} kcal
          </Badge>
        </div>

        {/* Selector de tamaño / medida visual */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-emerald-950">
            1. Elegí el tamaño o medida:
          </div>
          <div className="grid grid-cols-2 gap-2">
            {selectedFood.portions.map((p) => {
              const pKcal = Math.round(
                (selectedFood.per100g.calories * p.grams) / 100
              );
              const active = activePortion.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPortionId(p.id)}
                  className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                    active
                      ? 'border-emerald-600 bg-white text-emerald-950 shadow-sm font-semibold'
                      : 'border-emerald-200/70 bg-white/60 hover:bg-white'
                  }`}
                >
                  <div className="truncate">{p.label}</div>
                  <div className="text-[10px] font-normal text-muted-foreground">
                    {p.sizeHint} · {pKcal} kcal
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cantidad */}
        <div className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2 border border-emerald-100">
          <span className="text-xs font-medium text-emerald-950">
            2. Cantidad ({activePortion.unitLabel}):
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="h-7 w-7"
              onClick={() => setQuantity((q) => Math.max(0.5, Number((q - 0.5).toFixed(1))))}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-10 text-center text-sm font-bold">
              {formatNumberES(quantity, quantity % 1 === 0 ? 0 : 1)}
            </span>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="h-7 w-7"
              onClick={() => setQuantity((q) => Math.min(10, Number((q + 0.5).toFixed(1))))}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Agregados / Extras (Azúcar, leche, aceite, manteca, etc.) */}
        {selectedFood.suggestedExtras && selectedFood.suggestedExtras.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-xs font-semibold text-emerald-950">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              3. ¿Le agregás algo? (azúcar, leche, aceite, etc.):
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {selectedFood.suggestedExtras.map((extraId) => {
                const extra = FOOD_EXTRAS[extraId];
                if (!extra) return null;
                const count = extrasQty[extraId] ?? 0;

                return (
                  <div
                    key={extra.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                      count > 0
                        ? 'border-emerald-500 bg-white shadow-sm'
                        : 'border-emerald-100 bg-white/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{extra.name}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {extra.unitLabel} · +{extra.caloriesPerUnit} kcal
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustExtra(extra.id, -1)}
                        disabled={count === 0}
                        className="flex h-6 w-6 items-center justify-center rounded border border-input bg-background disabled:opacity-40"
                        aria-label={`Quitar ${extra.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-semibold">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustExtra(extra.id, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-input bg-background hover:bg-muted"
                        aria-label={`Sumar ${extra.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Total exacto en vivo */}
        <div className="rounded-lg bg-white p-3 border border-emerald-200 space-y-2">
          <div className="text-xs font-semibold text-foreground">
            {composed.displayName}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              Peso exacto: <strong>{composed.grams} g</strong>
            </span>
            <span className="flex items-center gap-2 font-medium">
              <span className="text-sky-700">P {composed.proteinG}g</span>
              <span className="text-amber-700">C {composed.carbsG}g</span>
              <span className="text-rose-700">G {composed.fatG}g</span>
            </span>
            <span className="text-base font-bold text-emerald-700">
              {composed.calories} kcal
            </span>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={saveAsFavorite}
            onChange={(e) => setSaveAsFavorite(e.target.checked)}
            className="rounded border-input"
          />
          <Star className="h-3.5 w-3.5 text-amber-500" />
          Guardar esta combinación en mis comidas favoritas
        </label>

        <Button type="button" className="w-full" onClick={handleConfirmAdd}>
          <Plus className="h-4 w-4" />
          Agregar a {mealSlotLabel} ({composed.calories} kcal)
        </Button>
      </div>
    </div>
  );
}
