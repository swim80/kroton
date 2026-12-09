import type { Exercise, LoggedSet, NewSet, Repo } from '../data/types';

/** In-memory Repo for tests: same contract as SQLite (db.ts) and web (db.web.ts). */
export function memoryRepo(seed: { exercises?: Exercise[]; sets?: LoggedSet[] } = {}): Repo & {
  dump(): { exercises: Exercise[]; sets: LoggedSet[] };
} {
  const exercises = new Map((seed.exercises ?? []).map((e) => [e.id, { ...e }]));
  const sets = new Map((seed.sets ?? []).map((s) => [s.id, { ...s }]));
  let nextId = Math.max(0, ...sets.keys()) + 1;
  return {
    load: () => ({ exercises: [...exercises.values()], sets: [...sets.values()] }),
    upsertExercise: (e) => void exercises.set(e.id, { ...e }),
    addSet: (s: NewSet) => {
      const id = nextId++;
      sets.set(id, { ...s, id });
      return id;
    },
    updateSet: (id, kg, reps) => {
      const s = sets.get(id);
      if (s) sets.set(id, { ...s, kg, reps });
    },
    deleteSet: (id) => void sets.delete(id),
    dump: () => ({ exercises: [...exercises.values()], sets: [...sets.values()] }),
  };
}
