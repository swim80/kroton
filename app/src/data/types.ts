import type { Equipment } from '../progression';
import type { CategoryId } from './catalog';

export interface Exercise {
  id: string;
  category: CategoryId;
  /** Custom exercises: the user's name. Default exercises: English fallback (UI uses i18n). */
  name: string;
  equipment: Equipment;
  repMin: number;
  repMax: number;
  builtin: boolean;
  /** Order within the category. */
  sort: number;
  createdAt: number;
}

export interface LoggedSet {
  id: number;
  exerciseId: string;
  /** Local calendar day, YYYY-MM-DD. A workout is all sets logged on one day. */
  date: string;
  kg: number;
  reps: number;
  createdAt: number;
}

export type NewSet = Omit<LoggedSet, 'id'>;

/** Local storage. SQLite on iOS (db.ts); localStorage on web for previews (db.web.ts). */
export interface Repo {
  load(): { exercises: Exercise[]; sets: LoggedSet[] };
  upsertExercise(e: Exercise): void;
  addSet(s: NewSet): number;
  updateSet(id: number, kg: number, reps: number): void;
  deleteSet(id: number): void;
}
