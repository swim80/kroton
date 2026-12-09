/**
 * Web fallback used only for browser previews and screenshots.
 * The iOS app uses SQLite (db.ts). Same Repo interface, backed by localStorage.
 */
import type { Exercise, LoggedSet, Repo } from './types';

const KEY = 'kroton.v1';

interface Snapshot {
  exercises: Exercise[];
  sets: LoggedSet[];
  nextId: number;
}

function read(): Snapshot {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (raw) return JSON.parse(raw) as Snapshot;
  } catch {
    // Corrupt or unavailable storage: start empty.
  }
  return { exercises: [], sets: [], nextId: 1 };
}

export function createRepo(): Repo {
  let snap = read();
  const write = () => globalThis.localStorage?.setItem(KEY, JSON.stringify(snap));

  return {
    load() {
      snap = read();
      return { exercises: [...snap.exercises], sets: [...snap.sets] };
    },
    upsertExercise(e) {
      const i = snap.exercises.findIndex((x) => x.id === e.id);
      if (i >= 0) snap.exercises[i] = e;
      else snap.exercises.push(e);
      write();
    },
    addSet(s) {
      const id = snap.nextId++;
      snap.sets.push({ ...s, id });
      write();
      return id;
    },
    updateSet(id, kg, reps) {
      snap.sets = snap.sets.map((s) => (s.id === id ? { ...s, kg, reps } : s));
      write();
    },
    deleteSet(id) {
      snap.sets = snap.sets.filter((s) => s.id !== id);
      write();
    },
  };
}
