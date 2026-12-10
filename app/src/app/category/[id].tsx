import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Chip, type ChipTone } from '../../components/Chip';
import { Txt } from '../../components/Txt';
import { CATEGORIES, type CategoryId } from '../../data/catalog';
import type { Exercise } from '../../data/types';
import { t } from '../../i18n';
import { localDay } from '../../logic/dates';
import { exerciseName, formatTarget } from '../../logic/format';
import { targetFor } from '../../logic/workout';
import type { Target } from '../../progression';
import { useStore } from '../../store/useStore';
import { colors, plateColors, radius, size, space } from '../../theme';
import { useLook } from '../../lib/useLook';

function chipFor(target: Target): { label: string; tone: ChipTone } | null {
  switch (target.kind) {
    case 'none':
      return null;
    case 'earned':
      return { label: t('target.chipEarned', { target: formatTarget(target) }), tone: 'accent' };
    case 'deload':
    case 'welcome':
      return { label: formatTarget(target), tone: 'muted' };
    default:
      return { label: formatTarget(target), tone: 'default' };
  }
}

function ExerciseRow({ exercise, target, plate }: { exercise: Exercise; target: Target; plate: string }) {
  const chip = chipFor(target);
  const look = useLook();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
      style={({ pressed }) => [styles.row, { borderColor: look.cardBorder }, pressed && styles.pressed]}
    >
      <View testID={`dot-${exercise.id}`} style={[styles.dot, { backgroundColor: plate }]} />
      <View style={styles.rowText}>
        <Txt variant="label">{exerciseName(exercise)}</Txt>
        {target.kind === 'none' && (
          <Txt variant="small" color={colors.muted}>
            {t('target.none', { min: exercise.repMin, max: exercise.repMax })}
          </Txt>
        )}
      </View>
      {chip && <Chip label={chip.label} tone={chip.tone} />}
    </Pressable>
  );
}

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category: CategoryId = CATEGORIES.includes(id as CategoryId) ? (id as CategoryId) : 'chest';
  const exercises = useStore((s) => s.exercises);
  const sets = useStore((s) => s.sets);
  const today = localDay();

  const rows = useMemo(
    () =>
      exercises
        .filter((e) => e.category === category)
        .map((e) => ({ exercise: e, target: targetFor(e, sets, today) })),
    [exercises, sets, category, today],
  );

  return (
    <>
      <Stack.Screen options={{ title: t(`category.${category}`) }} />
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        {rows.map(({ exercise, target }) => (
          <ExerciseRow key={exercise.id} exercise={exercise} target={target} plate={plateColors[category]} />
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/add-exercise', params: { category } })}
          style={({ pressed }) => [styles.row, styles.add, pressed && styles.pressed]}
        >
          <Txt variant="label" color={colors.muted}>
            {t('category.add')}
          </Txt>
        </Pressable>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s4, gap: space.s2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    minHeight: size.tapMin + space.s4,
    paddingHorizontal: space.s3,
    paddingVertical: space.s2,
    backgroundColor: colors.surface1,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  pressed: { opacity: 0.85 },
  dot: { width: space.s2, height: space.s2, borderRadius: radius.pill },
  rowText: { flex: 1 },
  add: { justifyContent: 'center', backgroundColor: 'transparent', borderStyle: 'dashed' },
});
