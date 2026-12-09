import type { Exercise, LoggedSet } from '../data/types';
import { score } from './score';
import { feedbackFor, targetFor, workoutSummary } from './workout';

const TODAY = '2026-12-08';
const bench: Exercise = {
  id: 'bench-press',
  category: 'chest',
  name: 'Bench press',
  equipment: 'barbell',
  repMin: 8,
  repMax: 12,
  builtin: true,
  sort: 0,
  createdAt: 0,
};
const curl: Exercise = { ...bench, id: 'dumbbell-curl', category: 'arms', equipment: 'dumbbell' };

let nextId = 1;
const set = (exerciseId: string, date: string, kg: number, reps: number): LoggedSet => ({
  id: nextId++,
  exerciseId,
  date,
  kg,
  reps,
  createdAt: nextId,
});

describe('score (Epley)', () => {
  it('[WRK-01] follows the spec', () => {
    expect(score(100, 1)).toBe(100);
    expect(score(0, 15)).toBe(15);
    expect(score(80, 12)).toBeCloseTo(112);
  });
});

describe('targetFor', () => {
  it("[WRK-02] ignores today's sets", () => {
    const sets = [set('bench-press', '2026-12-05', 80, 12), set('bench-press', TODAY, 82.5, 8)];
    expect(targetFor(bench, sets, TODAY)).toMatchObject({ kind: 'earned', kg: 82.5, reps: 8 });
  });
});

describe('feedbackFor', () => {
  const target = targetFor(bench, [set('bench-press', '2026-12-05', 80, 10)], TODAY); // 80 × 11
  const others = [{ kg: 80, reps: 10 }];

  it('[WRK-03] new PB beats target hit', () => {
    expect(feedbackFor({ kg: 80, reps: 11 }, others, target)).toEqual({ kind: 'pb' });
  });
  it('[WRK-04] target hit without a PB', () => {
    expect(feedbackFor({ kg: 80, reps: 11 }, [{ kg: 100, reps: 5 }], target)).toEqual({ kind: 'hit' });
  });
  it('[WRK-05] x of y at the target weight', () => {
    expect(feedbackFor({ kg: 80, reps: 9 }, others, target)).toEqual({
      kind: 'progress',
      reps: 9,
      target: 11,
    });
  });
  it('[WRK-06] first set ever is not a PB', () => {
    expect(feedbackFor({ kg: 60, reps: 8 }, [], { kind: 'none' })).toEqual({ kind: 'saved' });
  });
});

describe('workoutSummary', () => {
  it('[WRK-07] counts targets hit and next targets', () => {
    const sets = [
      set('bench-press', '2026-12-05', 80, 12),
      set('bench-press', '2026-12-05', 80, 12),
      set('dumbbell-curl', '2026-12-05', 14, 10),
      set('bench-press', TODAY, 82.5, 8),
      set('bench-press', TODAY, 82.5, 7),
      set('dumbbell-curl', TODAY, 14, 10),
    ];
    const s = workoutSummary([bench, curl], sets, TODAY);
    expect(s.items.map((i) => i.exercise.id)).toEqual(['bench-press', 'dumbbell-curl']);
    expect(s.withTarget).toBe(2);
    expect(s.hit).toBe(1);
    expect(s.items[0].next).toMatchObject({ kind: 'hold', kg: 82.5, reps: 8 });
  });
});
