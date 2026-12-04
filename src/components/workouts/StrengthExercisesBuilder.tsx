'use client';

import React, { useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import {
  calculateStrengthTonnage,
  STRENGTH_EQUIPMENT_LABELS,
  STRENGTH_EXERCISE_PRESETS,
} from '@/lib/calculations';
import { formatNumberES } from '@/lib/utils';
import type {
  StrengthEquipment,
  StrengthExerciseEntry,
} from '@/types/metabolic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface StrengthExercisesBuilderProps {
  exercises: StrengthExerciseEntry[];
  bodyWeightKg: number;
  rpe: string;
  onRpeChange: (rpe: string) => void;
  onChange: (next: StrengthExerciseEntry[]) => void;
}

const selectClasses =
  'flex h-8 w-full rounded-md border border-input bg-background px-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function StrengthExercisesBuilder({
  exercises,
  bodyWeightKg,
  rpe,
  onRpeChange,
  onChange,
}: StrengthExercisesBuilderProps) {
  const [name, setName] = useState('Curl de bíceps con barra');
  const [equipment, setEquipment] = useState<StrengthEquipment>('barbell');
  const [sets, setSets] = useState('4');
  const [reps, setReps] = useState('10');
  const [weightKg, setWeightKg] = useState('25');

  const handleSelectPreset = (presetName: string) => {
    const found = STRENGTH_EXERCISE_PRESETS.find((p) => p.name === presetName);
    if (!found) return;
    setName(found.name);
    setEquipment(found.defaultEquipment);
    setSets(String(found.defaultSets));
    setReps(String(found.defaultReps));
    setWeightKg(String(found.defaultWeightKg));
  };

  const handleAddExercise = () => {
    if (!name.trim()) return;
    const entry: StrengthExerciseEntry = {
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      equipment,
      sets: Math.max(1, Number(sets) || 1),
      reps: Math.max(1, Number(reps) || 1),
      weightKg: Math.max(0, Number(weightKg) || 0),
    };
    onChange([...exercises, entry]);
  };

  const handleRemove = (id: string) => {
    onChange(exercises.filter((e) => e.id !== id));
  };

  const tonnage = calculateStrengthTonnage(exercises, bodyWeightKg);

  return (
    <div className="space-y-3">
      {/* Selector rápido de ejercicios clásicos */}
      <div className="space-y-1">
        <Label htmlFor="strengthPreset">
          Elegir ejercicio rápido (brazos, pecho, espalda, piernas)
        </Label>
        <select
          id="strengthPreset"
          className={selectClasses}
          value={
            STRENGTH_EXERCISE_PRESETS.some((p) => p.name === name) ? name : ''
          }
          onChange={(e) => {
            if (e.target.value) handleSelectPreset(e.target.value);
          }}
        >
          <option value="">— Elegir de la lista o escribir abajo —</option>
          {['Brazos', 'Pecho', 'Hombros', 'Espalda', 'Piernas'].map((group) => (
            <optgroup key={group} label={group}>
              {STRENGTH_EXERCISE_PRESETS.filter(
                (p) => p.muscleGroup === group
              ).map((preset) => (
                <option key={preset.name} value={preset.name}>
                  {preset.name} ({STRENGTH_EQUIPMENT_LABELS[preset.defaultEquipment]})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Nombre + Equipo (Barra / Mancuernas / Polea / Máquina / Peso corporal) */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="exName">Ejercicio</Label>
          <Input
            id="exName"
            className="h-8 text-xs"
            placeholder="Ej: Curl de bíceps en polea"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="exEquipment">Equipo / Modalidad</Label>
          <select
            id="exEquipment"
            className={selectClasses}
            value={equipment}
            onChange={(e) =>
              setEquipment(e.target.value as StrengthEquipment)
            }
          >
            {(
              Object.keys(STRENGTH_EQUIPMENT_LABELS) as StrengthEquipment[]
            ).map((eq) => (
              <option key={eq} value={eq}>
                {STRENGTH_EQUIPMENT_LABELS[eq]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Series x Reps x Peso en kg */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label htmlFor="exSets">Series</Label>
          <Input
            id="exSets"
            type="number"
            min={1}
            max={20}
            className="h-8 text-xs"
            value={sets}
            onChange={(e) => setSets(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="exReps">Reps / serie</Label>
          <Input
            id="exReps"
            type="number"
            min={1}
            max={100}
            className="h-8 text-xs"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="exWeight">
            Peso total (kg)
          </Label>
          <Input
            id="exWeight"
            type="number"
            step="0.5"
            min={0}
            max={500}
            className="h-8 text-xs"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
          />
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">
        Tip: con <strong>barra</strong> poné el peso total (barra + discos); con{' '}
        <strong>mancuernas</strong> poné el peso sumado de ambas manos o el de la
        carga movida; con <strong>polea</strong> los kilos marcados en la torre.
      </p>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="w-full h-8 text-xs"
        onClick={handleAddExercise}
      >
        <Plus className="h-3.5 w-3.5" />
        Agregar ejercicio a la sesión ({sets}×{reps} con {weightKg} kg)
      </Button>

      {/* Lista de ejercicios agregados a la sesión */}
      {exercises.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-border bg-background p-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="flex items-center gap-1">
              <Dumbbell className="h-3.5 w-3.5 text-violet-600" />
              Ejercicios cargados ({exercises.length})
            </span>
            <Badge variant="secondary" className="text-[10px]">
              Tonelaje: {formatNumberES(tonnage.totalVolumeKg, 0)} kg
            </Badge>
          </div>
          <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
            {exercises.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-2 rounded bg-muted/40 px-2 py-1 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-medium">{ex.name}</span>{' '}
                  <span className="text-[10px] text-muted-foreground">
                    ({STRENGTH_EQUIPMENT_LABELS[ex.equipment]})
                  </span>
                  <div className="text-[10px] text-muted-foreground">
                    {ex.sets} series × {ex.reps} reps ·{' '}
                    <strong>
                      {ex.equipment === 'bodyweight' && ex.weightKg === 0
                        ? 'Peso corporal'
                        : `${ex.weightKg} kg`}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(ex.id)}
                  className="text-muted-foreground hover:text-destructive shrink-0"
                  aria-label="Quitar ejercicio"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Esfuerzo percibido general */}
      <div className="space-y-1">
        <Label htmlFor="strengthRpe">
          Intensidad general de la sesión (RPE 1–10): <strong>{rpe}/10</strong>
        </Label>
        <input
          id="strengthRpe"
          type="range"
          min={1}
          max={10}
          value={rpe}
          onChange={(e) => onRpeChange(e.target.value)}
          className="w-full accent-emerald-600"
        />
      </div>
    </div>
  );
}
