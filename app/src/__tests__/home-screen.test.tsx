import { act, render, screen, fireEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { memoryRepo } from '../test/memoryRepo';

const mockRepo = memoryRepo();
const mockPush = jest.fn();

jest.mock('../data/db', () => ({ createRepo: () => mockRepo }));
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
}));

/* eslint-disable import/first -- imports must come after jest.mock() */
import { localDay } from '../logic/dates';
import { useStore } from '../store/useStore';
import { brand, colors, look, plateColors } from '../theme';
import Home from '../app/index';

const borderOf = (el: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(el.props.style as never) as { borderColor?: string } | undefined)?.borderColor;

describe('screen: Home', () => {
  beforeAll(() => useStore.getState().init());
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('[UI-HOME-01] shows the logo lockup and the tagline', async () => {
    await render(<Home />);
    expect(screen.getByTestId('home-logo')).toBeTruthy();
    expect(screen.getByLabelText('Kroton')).toBeTruthy();
    expect(screen.getByText('Progressive overload')).toBeTruthy();
  });

  it('[UI-HOME-02] lists the five muscle groups in order', async () => {
    await render(<Home />);
    const titles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'];
    const ys = titles.map((name) => screen.getByText(name));
    expect(ys).toHaveLength(5);
    const all = screen.getAllByText(/^(Chest|Back|Legs|Shoulders|Arms)$/).map((n) => n.props.children);
    expect(all).toEqual(titles);
  });

  it('[UI-HOME-03] a group card opens its exercise list', async () => {
    await render(<Home />);
    await fireEvent.press(screen.getByText('Legs'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/category/[id]', params: { id: 'legs' } });
  });

  it('[UI-HOME-04] "Finish workout" appears only after a set is logged today', async () => {
    await render(<Home />);
    expect(screen.queryByText('Finish workout')).toBeNull();
    await act(async () => {
      useStore.getState().addSet('bench-press', localDay(), 80, 10);
    });
    expect(screen.getByText('Today: 1 set')).toBeTruthy();
    expect(screen.getByText('✓ Trained today')).toBeTruthy();
    await fireEvent.press(screen.getByText('Finish workout'));
    expect(mockPush).toHaveBeenCalledWith('/summary');
  });

  // UI-HOME-05 (A/B look switch) retired 2026-12-10 when look B was chosen. IDs are never reused.

  it('[UI-HOME-06] the look never uses a plate colour', () => {
    const used = [look.cardBorder, ...look.action, look.earned.border, look.earned.fill, ...look.headerGlow];
    for (const plate of Object.values(plateColors)) expect(used).not.toContain(plate);
  });

  it('[UI-HOME-07] cards use the look\'s blue-tinted border', async () => {
    await render(<Home />);
    // Walk up from the card's title to the first element that has a border colour: the card.
    type Node = { parent: Node | null; props: { style?: unknown } };
    let node: Node | null = screen.getByText('Back') as unknown as Node;
    while (node && !borderOf(node)) node = node.parent;
    expect(node && borderOf(node)).toBe(look.cardBorder);
  });

  it('[UI-HOME-08] plate colours come from the logo palette: five distinct colours, none of them the action/success teal', () => {
    const plates = Object.values(plateColors).map((c) => c.toLowerCase());
    expect(new Set(plates).size).toBe(5);
    expect(plates).not.toContain(colors.accent.toLowerCase());
    expect(plates).not.toContain(colors.success.toLowerCase());
    // Chest and legs moved into the palette on 2026-12-10 (no more red and yellow).
    expect(plateColors.chest.toLowerCase()).toBe('#f472b6');
    expect(plateColors.legs.toLowerCase()).toBe('#22d3ee');
    expect(brand.teal.toLowerCase()).toBe(colors.accent.toLowerCase());
  });
});
