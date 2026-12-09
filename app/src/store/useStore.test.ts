import { memoryRepo } from '../test/memoryRepo';

const mockRepo = memoryRepo();
jest.mock('../data/db', () => ({ createRepo: () => mockRepo }));

/* eslint-disable import/first -- imports must come after jest.mock() */
// Imported after the mock so the store uses the in-memory mockRepo.
import { DEFAULT_EXERCISES } from '../data/catalog';
import { useStore } from './useStore';

const s = () => useStore.getState();

describe('store: exercises and sets', () => {
  beforeAll(() => s().init());

  it('[STO-01] first launch seeds all 30 default exercises with an 8–12 range', () => {
    expect(s().exercises).toHaveLength(DEFAULT_EXERCISES.length);
    expect(DEFAULT_EXERCISES).toHaveLength(30);
    expect(s().exercises.every((e) => e.repMin === 8 && e.repMax === 12 && e.builtin)).toBe(true);
    expect(mockRepo.dump().exercises).toHaveLength(30);
  });

  it('[STO-02] init is idempotent: a second call does not duplicate exercises', () => {
    s().init();
    expect(s().exercises).toHaveLength(30);
  });

  it('[STO-03] saving a set stores it in memory and in the database', () => {
    const saved = s().addSet('bench-press', '2026-12-09', 82.5, 8);
    expect(s().sets).toContainEqual(saved);
    expect(mockRepo.dump().sets.find((x) => x.id === saved.id)).toMatchObject({ kg: 82.5, reps: 8 });
  });

  it('[STO-04] editing a set updates memory and the database', () => {
    const saved = s().addSet('bench-press', '2026-12-09', 80, 10);
    s().updateSet(saved.id, 80, 11);
    expect(s().sets.find((x) => x.id === saved.id)?.reps).toBe(11);
    expect(mockRepo.dump().sets.find((x) => x.id === saved.id)?.reps).toBe(11);
  });

  it('[STO-05] deleting a set removes it from memory and the database', () => {
    const saved = s().addSet('bench-press', '2026-12-09', 80, 9);
    s().deleteSet(saved.id);
    expect(s().sets.some((x) => x.id === saved.id)).toBe(false);
    expect(mockRepo.dump().sets.some((x) => x.id === saved.id)).toBe(false);
  });

  it('[STO-06] a custom exercise is added to its category with a trimmed name', () => {
    const e = s().addExercise('arms', '  Hammer curl  ', 'dumbbell');
    expect(e).toMatchObject({ category: 'arms', name: 'Hammer curl', equipment: 'dumbbell', builtin: false });
    expect(s().exercises.filter((x) => x.category === 'arms')).toHaveLength(7);
  });

  it('[STO-07] changing equipment or rep range is saved', () => {
    s().updateExercise('bench-press', { equipment: 'machine', repMin: 6, repMax: 10 });
    expect(mockRepo.dump().exercises.find((x) => x.id === 'bench-press')).toMatchObject({
      equipment: 'machine',
      repMin: 6,
      repMax: 10,
    });
  });
});
