import type { Equipment } from '../progression';

export type CategoryId = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms';

export const CATEGORIES: readonly CategoryId[] = ['chest', 'back', 'legs', 'shoulders', 'arms'];

export const EQUIPMENT: readonly Equipment[] = ['barbell', 'dumbbell', 'machine', 'bodyweight'];

export interface DefaultExercise {
  /** Stable id; the English name lives in i18n under `exercise.<id>`. */
  id: string;
  category: CategoryId;
  name: string;
  equipment: Equipment;
}

const d = (category: CategoryId, id: string, name: string, equipment: Equipment): DefaultExercise => ({
  id,
  category,
  name,
  equipment,
});

/** The 6 default exercises per category, from docs/product-spec.md, with their equipment. */
export const DEFAULT_EXERCISES: readonly DefaultExercise[] = [
  d('chest', 'bench-press', 'Bench press', 'barbell'),
  d('chest', 'incline-bench-press', 'Incline bench press', 'barbell'),
  d('chest', 'dumbbell-press', 'Dumbbell press', 'dumbbell'),
  d('chest', 'machine-chest-fly', 'Machine chest fly', 'machine'),
  d('chest', 'cable-crossover', 'Cable crossover', 'machine'),
  d('chest', 'weighted-dips', 'Weighted dips', 'bodyweight'),

  d('back', 'lat-pulldown', 'Lat pulldown', 'machine'),
  d('back', 'seated-cable-row', 'Seated cable row', 'machine'),
  d('back', 'barbell-row', 'Barbell row', 'barbell'),
  d('back', 'weighted-pull-ups', 'Weighted pull-ups', 'bodyweight'),
  d('back', 't-bar-row', 'T-bar row', 'barbell'),
  d('back', 'deadlift', 'Deadlift', 'barbell'),

  d('legs', 'squat', 'Squat', 'barbell'),
  d('legs', 'leg-press', 'Leg press', 'machine'),
  d('legs', 'romanian-deadlift', 'Romanian deadlift', 'barbell'),
  d('legs', 'leg-extension', 'Leg extension', 'machine'),
  d('legs', 'leg-curl', 'Leg curl', 'machine'),
  d('legs', 'calf-raise', 'Calf raise', 'machine'),

  d('shoulders', 'overhead-press', 'Overhead press', 'barbell'),
  d('shoulders', 'dumbbell-shoulder-press', 'Dumbbell shoulder press', 'dumbbell'),
  d('shoulders', 'lateral-raise', 'Lateral raise', 'dumbbell'),
  d('shoulders', 'rear-delt-fly', 'Rear delt fly', 'dumbbell'),
  d('shoulders', 'front-raise', 'Front raise', 'dumbbell'),
  d('shoulders', 'shrugs', 'Shrugs', 'barbell'),

  d('arms', 'barbell-curl', 'Barbell curl', 'barbell'),
  d('arms', 'dumbbell-curl', 'Dumbbell curl', 'dumbbell'),
  d('arms', 'hammer-curl', 'Hammer curl', 'dumbbell'),
  d('arms', 'triceps-pushdown', 'Triceps pushdown', 'machine'),
  d('arms', 'skull-crushers', 'Skull crushers', 'barbell'),
  d('arms', 'overhead-triceps-extension', 'Overhead triceps extension', 'dumbbell'),
];

/** Highest weight on the kg reel, per equipment (dumbbells are per hand). */
export const MAX_KG: Record<Equipment, number> = {
  barbell: 400,
  dumbbell: 80,
  machine: 400,
  bodyweight: 100,
};

export const MAX_REPS = 50;
