/** Estimated 1RM (Epley): kg × (1 + reps/30); reps = 1 → kg; bodyweight (kg = 0) → reps. */
export function score(kg: number, reps: number): number {
  if (kg <= 0) return reps;
  if (reps === 1) return kg;
  return kg * (1 + reps / 30);
}

/** Best score among sets, or null when there are none. */
export function bestScore(sets: readonly { kg: number; reps: number }[]): number | null {
  let best: number | null = null;
  for (const s of sets) {
    const v = score(s.kg, s.reps);
    if (best === null || v > best) best = v;
  }
  return best;
}
