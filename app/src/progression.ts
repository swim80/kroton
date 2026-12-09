/**
 * "Today's target" — implements docs/progression.md exactly (double progression).
 * Pure: no I/O, no clock. The caller passes the history to consider and today's date.
 */

export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'bodyweight';

/** One logged set. `date` is a local calendar day, `YYYY-MM-DD`. */
export interface SetEntry {
  date: string;
  kg: number;
  reps: number;
}

export interface ProgressionSettings {
  repMin: number;
  repMax: number;
  /** Weight step in kg (barbell 2.5, dumbbell 2, machine/cable 5, bodyweight added weight 2.5). */
  step: number;
}

/**
 * none     – rule 1, no history: "Pick a weight you can lift 8–12 times"
 * welcome  – rule 2, long break: match last time
 * deload   – rule 3, −10% after 3 sessions without progress
 * earned   – rule 4, every set at the top of the range: add one step
 * hold     – rule 5, a set below the range: hold the weight at repMin
 * next     – rule 6, one more rep on the weakest set
 */
export type TargetKind = 'none' | 'welcome' | 'deload' | 'earned' | 'hold' | 'next';

export interface LastSession {
  date: string;
  /** Working weight W of the last session. */
  kg: number;
  /** Reps of each set done at W, in logging order. */
  reps: number[];
}

export type Target =
  | { kind: 'none' }
  | { kind: Exclude<TargetKind, 'none'>; kg: number; reps: number; last: LastSession };

export const LONG_BREAK_DAYS = 21;
export const DELOAD_SESSIONS = 3;
export const DELOAD_FACTOR = 0.9;

export const DEFAULT_REP_MIN = 8;
export const DEFAULT_REP_MAX = 12;

export const STEP_BY_EQUIPMENT: Record<Equipment, number> = {
  barbell: 2.5,
  dumbbell: 2,
  machine: 5,
  bodyweight: 2.5,
};

const EPS = 1e-9;

/** Round to 2 decimals to keep float noise (e.g. 72.00000001) out of weights. */
const clean = (n: number) => Math.round(n * 100) / 100;

export const roundDownToStep = (kg: number, step: number) =>
  clean(Math.floor(kg / step + EPS) * step);

/** The next multiple of `step` strictly above `kg`. */
const nextStepAbove = (kg: number, step: number) => clean(roundDownToStep(kg, step) + step);

interface Session {
  date: string;
  sets: SetEntry[];
}

/** Groups sets by day, oldest first. Sets keep their input order within a day. */
export function sessionsOf(history: SetEntry[]): Session[] {
  const byDate = new Map<string, SetEntry[]>();
  for (const s of history) {
    const list = byDate.get(s.date);
    if (list) list.push(s);
    else byDate.set(s.date, [s]);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, sets]) => ({ date, sets }));
}

/** W: the weight used in the most sets; on a tie, the heavier one. */
export function workingWeight(sets: SetEntry[]): number {
  const counts = new Map<number, number>();
  for (const s of sets) counts.set(s.kg, (counts.get(s.kg) ?? 0) + 1);
  let best = -Infinity;
  let bestCount = 0;
  for (const [kg, count] of counts) {
    if (count > bestCount || (count === bestCount && kg > best)) {
      best = kg;
      bestCount = count;
    }
  }
  return best;
}

const repsAt = (sets: SetEntry[], kg: number) => sets.filter((s) => s.kg === kg).map((s) => s.reps);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** A session made progress over the one before it: heavier W, or more total reps at the same W. */
export function madeProgress(prev: Session, cur: Session): boolean {
  const wPrev = workingWeight(prev.sets);
  const wCur = workingWeight(cur.sets);
  if (wCur > wPrev) return true;
  if (wCur < wPrev) return false;
  return sum(repsAt(cur.sets, wCur)) > sum(repsAt(prev.sets, wPrev));
}

/** Whole days from `from` to `to` (both `YYYY-MM-DD`). */
export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

export function todaysTarget(
  history: SetEntry[],
  settings: ProgressionSettings,
  today: string,
): Target {
  const { repMin, repMax, step } = settings;
  const sessions = sessionsOf(history);

  // Rule 1: no history.
  if (sessions.length === 0) return { kind: 'none' };

  const S = sessions[sessions.length - 1];
  const W = workingWeight(S.sets);
  const reps = repsAt(S.sets, W);
  const minReps = Math.min(...reps);
  const last: LastSession = { date: S.date, kg: W, reps };

  // Rule 2: long break.
  if (daysBetween(S.date, today) > LONG_BREAK_DAYS) {
    return { kind: 'welcome', kg: W, reps: minReps, last };
  }

  // Pure bodyweight (no added weight): reps only, one more rep on the weakest set.
  if (W <= 0) {
    return { kind: 'next', kg: 0, reps: minReps + 1, last };
  }

  // Rule 3: deload. The last 3 sessions were all at W and none made progress.
  // The oldest of the three is compared with the session before it, if there is one.
  if (sessions.length >= DELOAD_SESSIONS) {
    const lastN = sessions.slice(-DELOAD_SESSIONS);
    const firstIndex = sessions.length - DELOAD_SESSIONS;
    const allAtW = lastN.every((s) => workingWeight(s.sets) === W);
    const noProgress = lastN.every((s, i) => {
      const prev = sessions[firstIndex + i - 1];
      return !prev || !madeProgress(prev, s);
    });
    // Not when every set already reached repMax: "earned it" wins (spec rule 3, note).
    const allAtTop = reps.every((r) => r >= repMax);
    if (allAtW && noProgress && !allAtTop) {
      return { kind: 'deload', kg: roundDownToStep(W * DELOAD_FACTOR, step), reps: repMin, last };
    }
  }

  // Rule 4: earned it.
  if (reps.every((r) => r >= repMax)) {
    return { kind: 'earned', kg: nextStepAbove(W, step), reps: repMin, last };
  }

  // Rule 5: below range, hold the weight.
  if (reps.some((r) => r < repMin)) {
    return { kind: 'hold', kg: W, reps: repMin, last };
  }

  // Rule 6: one more rep on the weakest set.
  return { kind: 'next', kg: W, reps: Math.min(repMax, minReps + 1), last };
}

/** Did a set reach the target? Same or more weight and same or more reps. */
export function hitsTarget(set: { kg: number; reps: number }, target: Target): boolean {
  if (target.kind === 'none') return false;
  return set.kg + EPS >= target.kg && set.reps >= target.reps;
}
