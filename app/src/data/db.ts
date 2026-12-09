import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import type { CategoryId } from './catalog';
import type { Exercise, LoggedSet, NewSet, Repo } from './types';
import type { Equipment } from '../progression';

const SCHEMA_VERSION = 1;

function migrate(db: SQLiteDatabase) {
  const { user_version } = db.getFirstSync<{ user_version: number }>('PRAGMA user_version') ?? {
    user_version: 0,
  };
  if (user_version >= SCHEMA_VERSION) return;
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      equipment TEXT NOT NULL,
      rep_min INTEGER NOT NULL,
      rep_max INTEGER NOT NULL,
      builtin INTEGER NOT NULL,
      sort INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id TEXT NOT NULL,
      date TEXT NOT NULL,
      kg REAL NOT NULL,
      reps INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sets_by_exercise ON sets (exercise_id, date);
    PRAGMA user_version = ${SCHEMA_VERSION};
  `);
}

interface ExerciseRow {
  id: string;
  category: string;
  name: string;
  equipment: string;
  rep_min: number;
  rep_max: number;
  builtin: number;
  sort: number;
  created_at: number;
}

interface SetRow {
  id: number;
  exercise_id: string;
  date: string;
  kg: number;
  reps: number;
  created_at: number;
}

export function createRepo(): Repo {
  const db = openDatabaseSync('kroton.db');
  migrate(db);

  return {
    load() {
      const exercises = db
        .getAllSync<ExerciseRow>('SELECT * FROM exercises ORDER BY sort, created_at')
        .map(
          (r): Exercise => ({
            id: r.id,
            category: r.category as CategoryId,
            name: r.name,
            equipment: r.equipment as Equipment,
            repMin: r.rep_min,
            repMax: r.rep_max,
            builtin: r.builtin === 1,
            sort: r.sort,
            createdAt: r.created_at,
          }),
        );
      const sets = db
        .getAllSync<SetRow>('SELECT * FROM sets ORDER BY date, created_at, id')
        .map(
          (r): LoggedSet => ({
            id: r.id,
            exerciseId: r.exercise_id,
            date: r.date,
            kg: r.kg,
            reps: r.reps,
            createdAt: r.created_at,
          }),
        );
      return { exercises, sets };
    },
    upsertExercise(e) {
      db.runSync(
        `INSERT INTO exercises (id, category, name, equipment, rep_min, rep_max, builtin, sort, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, equipment = excluded.equipment,
           rep_min = excluded.rep_min, rep_max = excluded.rep_max, sort = excluded.sort`,
        e.id,
        e.category,
        e.name,
        e.equipment,
        e.repMin,
        e.repMax,
        e.builtin ? 1 : 0,
        e.sort,
        e.createdAt,
      );
    },
    addSet(s: NewSet) {
      return db.runSync(
        'INSERT INTO sets (exercise_id, date, kg, reps, created_at) VALUES (?, ?, ?, ?, ?)',
        s.exerciseId,
        s.date,
        s.kg,
        s.reps,
        s.createdAt,
      ).lastInsertRowId;
    },
    updateSet(id, kg, reps) {
      db.runSync('UPDATE sets SET kg = ?, reps = ? WHERE id = ?', kg, reps, id);
    },
    deleteSet(id) {
      db.runSync('DELETE FROM sets WHERE id = ?', id);
    },
  };
}
