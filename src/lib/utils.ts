import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { DayOfWeek } from '@/types/metabolic';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumberES(value: number, decimals = 0): string {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedNumberES(value: number, decimals = 0): string {
  const rounded = Number(value.toFixed(decimals));
  const prefix = rounded > 0 ? '+' : '';
  return `${prefix}${formatNumberES(rounded, decimals)}`;
}

export function formatSplitSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0:00';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  if (secs === 60) {
    return `${mins + 1}:00`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function parseSplitToSeconds(split: string): number {
  const cleaned = split.trim();
  if (!cleaned) return 0;
  if (cleaned.includes(':')) {
    const [mStr, sStr] = cleaned.split(':');
    const mins = Number(mStr) || 0;
    const secs = Number(sStr) || 0;
    return mins * 60 + secs;
  }
  return Number(cleaned) || 0;
}

export function formatPaceMinPerKm(paceMin: number): string {
  if (!Number.isFinite(paceMin) || paceMin <= 0) return '0:00';
  const mins = Math.floor(paceMin);
  const secs = Math.round((paceMin - mins) * 60);
  if (secs === 60) {
    return `${mins + 1}:00`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Devuelve 1 (Lunes) a 7 (Domingo) para una fecha YYYY-MM-DD */
export function getDayOfWeekFromISO(dateStr: string): DayOfWeek {
  const d = parseISODate(dateStr);
  const jsDay = d.getDay(); // 0=Dom, 1=Lun ... 6=Sab
  return (jsDay === 0 ? 7 : jsDay) as DayOfWeek;
}

/** Devuelve las 7 fechas YYYY-MM-DD de la semana (Lunes a Domingo) que contiene a referenceDateStr */
export function getWeekDates(referenceDateStr: string): string[] {
  const ref = parseISODate(referenceDateStr);
  const dow = getDayOfWeekFromISO(referenceDateStr); // 1..7
  const monday = new Date(ref);
  monday.setDate(ref.getDate() - (dow - 1));

  return Array.from({ length: 7 }, (_, idx) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + idx);
    return toISODate(current);
  });
}

export const DAY_LABELS: Record<DayOfWeek, { full: string; short: string }> = {
  1: { full: 'Lunes', short: 'Lun' },
  2: { full: 'Martes', short: 'Mar' },
  3: { full: 'Miércoles', short: 'Mié' },
  4: { full: 'Jueves', short: 'Jue' },
  5: { full: 'Viernes', short: 'Vie' },
  6: { full: 'Sábado', short: 'Sáb' },
  7: { full: 'Domingo', short: 'Dom' },
};
