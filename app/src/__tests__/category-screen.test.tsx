import { render, screen, fireEvent } from '@testing-library/react-native';

import { memoryRepo } from '../test/memoryRepo';

const mockRepo = memoryRepo();
const mockPush = jest.fn();
let mockCategory = 'chest';

jest.mock('../data/db', () => ({ createRepo: () => mockRepo }));
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: mockCategory }),
}));

/* eslint-disable import/first -- imports must come after jest.mock() */
import { localDay } from '../logic/dates';
import { StyleSheet } from 'react-native';

import { useStore } from '../store/useStore';
import { plateColors } from '../theme';
import CategoryScreen from '../app/category/[id]';

/** YYYY-MM-DD, `n` days before today. */
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDay(d);
};

describe('screen: exercise list (Today\'s target chips)', () => {
  beforeAll(() => {
    const s = useStore.getState();
    s.init();
    // Bench: 12/12/12 at 80 → earned. Incline: 10/9 at 60 → next. Dumbbell press: 7 at 26 → hold.
    [12, 12, 12].forEach((r) => s.addSet('bench-press', daysAgo(2), 80, r));
    [10, 9].forEach((r) => s.addSet('incline-bench-press', daysAgo(2), 60, r));
    s.addSet('dumbbell-press', daysAgo(2), 26, 7);
  });
  beforeEach(() => {
    mockCategory = 'chest';
    mockPush.mockClear();
  });

  it('[UI-LIST-01] lists the 6 chest exercises', async () => {
    await render(<CategoryScreen />);
    for (const name of ['Bench press', 'Incline bench press', 'Dumbbell press', 'Cable crossover']) {
      expect(screen.getByText(name)).toBeTruthy();
    }
  });

  it('[UI-LIST-02] earned weight shows a ▲ chip with the next weight', async () => {
    await render(<CategoryScreen />);
    expect(screen.getByText('▲ 82.5 × 8')).toBeTruthy();
  });

  it('[UI-LIST-03] inside the range shows one more rep on the weakest set', async () => {
    await render(<CategoryScreen />);
    expect(screen.getByText('60 × 10')).toBeTruthy();
  });

  it('[UI-LIST-04] below the range holds the weight at the bottom of the range', async () => {
    await render(<CategoryScreen />);
    expect(screen.getByText('26 × 8')).toBeTruthy();
  });

  it('[UI-LIST-05] no history shows the "Pick a weight" hint instead of a chip', async () => {
    await render(<CategoryScreen />);
    expect(screen.getAllByText('Pick a weight you can lift 8–12 times').length).toBeGreaterThan(0);
  });

  it('[UI-LIST-06] tapping an exercise opens its log screen', async () => {
    await render(<CategoryScreen />);
    await fireEvent.press(screen.getByText('Bench press'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/exercise/[id]', params: { id: 'bench-press' } });
  });

  it('[UI-LIST-07] "+ Add exercise" opens the add screen for this category', async () => {
    mockCategory = 'arms';
    await render(<CategoryScreen />);
    await fireEvent.press(screen.getByText('+ Add exercise'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/add-exercise', params: { category: 'arms' } });
  });

  it('[UI-LIST-08] the dot before each exercise uses its group\'s plate colour', async () => {
    for (const group of ['chest', 'legs'] as const) {
      mockCategory = group;
      const { unmount } = await render(<CategoryScreen />);
      const dots = screen
        .getAllByTestId(/^dot-/)
        .map((n) => (StyleSheet.flatten(n.props.style) as { backgroundColor?: string }).backgroundColor);
      expect(dots.every((c) => c === plateColors[group])).toBe(true);
      expect(dots).toHaveLength(6);
      await unmount();
    }
  });
});
