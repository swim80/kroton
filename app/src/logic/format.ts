import type { Exercise } from '../data/types';
import { t, tMaybe } from '../i18n';
import type { Target } from '../progression';

/** 80 → "80", 82.5 → "82.5". */
export function formatKg(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : String(Math.round(kg * 100) / 100);
}

/** "82.5 × 8", or "BW × 12" for bodyweight. */
export function formatSet(kg: number, reps: number): string {
  return t('format.set', { kg: kg > 0 ? formatKg(kg) : t('format.bw'), reps });
}

export function formatTarget(target: Target): string {
  return target.kind === 'none' ? '' : formatSet(target.kg, target.reps);
}

export function exerciseName(e: Exercise): string {
  return e.builtin ? tMaybe(`exercise.${e.id}`, e.name) : e.name;
}
