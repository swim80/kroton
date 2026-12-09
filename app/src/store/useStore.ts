import { create } from 'zustand';

import { DEFAULT_EXERCISES, type CategoryId } from '../data/catalog';
import { createRepo } from '../data/db';
import type { Exercise, LoggedSet, Repo } from '../data/types';
import { DEFAULT_REP_MAX, DEFAULT_REP_MIN, type Equipment } from '../progression';
import type { LookId } from '../theme';

interface State {
  ready: boolean;
  /** Design look being compared (A subtle / B bolder). Long-press the Home logo to switch. Not persisted. */
  look: LookId;
  toggleLook(): void;
  exercises: Exercise[];
  sets: LoggedSet[];
  init(): void;
  addExercise(category: CategoryId, name: string, equipment: Equipment): Exercise;
  updateExercise(id: string, patch: Partial<Pick<Exercise, 'equipment' | 'repMin' | 'repMax'>>): void;
  addSet(exerciseId: string, date: string, kg: number, reps: number): LoggedSet;
  updateSet(id: number, kg: number, reps: number): void;
  deleteSet(id: number): void;
}

let repo: Repo | null = null;
const getRepo = () => (repo ??= createRepo());

/** Inserts any default exercise the database doesn't have yet. */
function seedDefaults(existing: Exercise[], r: Repo): Exercise[] {
  const have = new Set(existing.map((e) => e.id));
  const added: Exercise[] = [];
  DEFAULT_EXERCISES.forEach((d, i) => {
    if (have.has(d.id)) return;
    const e: Exercise = {
      id: d.id,
      category: d.category,
      name: d.name,
      equipment: d.equipment,
      repMin: DEFAULT_REP_MIN,
      repMax: DEFAULT_REP_MAX,
      builtin: true,
      sort: i,
      createdAt: 0,
    };
    r.upsertExercise(e);
    added.push(e);
  });
  return [...existing, ...added].sort((a, b) => a.sort - b.sort || a.createdAt - b.createdAt);
}

export const useStore = create<State>((set, get) => ({
  ready: false,
  look: 'A',
  toggleLook() {
    set({ look: get().look === 'A' ? 'B' : 'A' });
  },
  exercises: [],
  sets: [],

  init() {
    if (get().ready) return;
    const r = getRepo();
    const { exercises, sets } = r.load();
    set({ ready: true, exercises: seedDefaults(exercises, r), sets });
  },

  addExercise(category, name, equipment) {
    const now = Date.now();
    const e: Exercise = {
      id: `custom-${now.toString(36)}`,
      category,
      name: name.trim(),
      equipment,
      repMin: DEFAULT_REP_MIN,
      repMax: DEFAULT_REP_MAX,
      builtin: false,
      sort: 1000 + get().exercises.length,
      createdAt: now,
    };
    getRepo().upsertExercise(e);
    set({ exercises: [...get().exercises, e] });
    return e;
  },

  updateExercise(id, patch) {
    const exercises = get().exercises.map((e) => (e.id === id ? { ...e, ...patch } : e));
    const updated = exercises.find((e) => e.id === id);
    if (!updated) return;
    getRepo().upsertExercise(updated);
    set({ exercises });
  },

  addSet(exerciseId, date, kg, reps) {
    const s = { exerciseId, date, kg, reps, createdAt: Date.now() };
    const id = getRepo().addSet(s);
    const saved: LoggedSet = { ...s, id };
    set({ sets: [...get().sets, saved] });
    return saved;
  },

  updateSet(id, kg, reps) {
    getRepo().updateSet(id, kg, reps);
    set({ sets: get().sets.map((s) => (s.id === id ? { ...s, kg, reps } : s)) });
  },

  deleteSet(id) {
    getRepo().deleteSet(id);
    set({ sets: get().sets.filter((s) => s.id !== id) });
  },
}));
