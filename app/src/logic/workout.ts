import type { Exercise, LoggedSet } from '../data/types';
import {
  hitsTarget,
  STEP_BY_EQUIPMENT,
  todaysTarget,
  type ProgressionSettings,
  type Target,
} from '../progression';
import { bestScore, score } from './score';

export const settingsOf = (e: Exercise): ProgressionSettings => ({
  repMin: e.repMin,
  repMax: e.repMax,
  step: STEP_BY_EQUIPMENT[e.equipment],
});

/** Today's target for an exercise: from every session before today. */
export function targetFor(e: Exercise, sets: readonly LoggedSet[], today: string): Target {
  const history = sets.filter((s) => s.exerciseId === e.id && s.date < today);
  return todaysTarget(history, settingsOf(e), today);
}

/** The target for the next session, counting today's sets too. */
export function nextTargetFor(e: Exercise, sets: readonly LoggedSet[], today: string): Target {
  const history = sets.filter((s) => s.exerciseId === e.id && s.date <= today);
  return todaysTarget(history, settingsOf(e), today);
}

export type SetFeedback =
  | { kind: 'pb' }
  | { kind: 'hit' }
  | { kind: 'progress'; reps: number; target: number }
  | { kind: 'saved' };

/**
 * Feedback after saving `set`. `others` are all the exercise's other sets (any day).
 * A new PB needs an earlier best to beat; it outranks a target hit.
 */
export function feedbackFor(
  set: { kg: number; reps: number },
  others: readonly { kg: number; reps: number }[],
  target: Target,
): SetFeedback {
  const best = bestScore(others);
  if (best !== null && score(set.kg, set.reps) > best + 1e-9) return { kind: 'pb' };
  if (hitsTarget(set, target)) return { kind: 'hit' };
  if (target.kind !== 'none' && Math.abs(set.kg - target.kg) < 1e-9) {
    return { kind: 'progress', reps: set.reps, target: target.reps };
  }
  return { kind: 'saved' };
}

export interface ExerciseSummary {
  exercise: Exercise;
  sets: LoggedSet[];
  target: Target;
  hit: boolean;
  next: Target;
}

export interface WorkoutSummary {
  items: ExerciseSummary[];
  /** Exercises that had a target today. */
  withTarget: number;
  hit: number;
}

/** Summary of the workout on `today`: each exercise trained, in the order first trained. */
export function workoutSummary(
  exercises: readonly Exercise[],
  sets: readonly LoggedSet[],
  today: string,
): WorkoutSummary {
  const todays = sets.filter((s) => s.date === today);
  const order: string[] = [];
  for (const s of todays) if (!order.includes(s.exerciseId)) order.push(s.exerciseId);

  const items: ExerciseSummary[] = [];
  for (const id of order) {
    const exercise = exercises.find((e) => e.id === id);
    if (!exercise) continue;
    const mine = todays.filter((s) => s.exerciseId === id);
    const target = targetFor(exercise, sets, today);
    items.push({
      exercise,
      sets: mine,
      target,
      hit: mine.some((s) => hitsTarget(s, target)),
      next: nextTargetFor(exercise, sets, today),
    });
  }
  const withTarget = items.filter((i) => i.target.kind !== 'none').length;
  return { items, withTarget, hit: items.filter((i) => i.hit).length };
}
