import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components/PrimaryButton';
import { Txt } from '../components/Txt';
import { t, tn } from '../i18n';
import { localDay } from '../logic/dates';
import { exerciseName, formatSet } from '../logic/format';
import { headline, nextTime } from '../logic/summaryText';
import { workoutSummary } from '../logic/workout';
import { useStore } from '../store/useStore';
import { colors, plateColors, radius, space } from '../theme';
import { useLook } from '../lib/useLook';

export default function Summary() {
  const exercises = useStore((s) => s.exercises);
  const sets = useStore((s) => s.sets);
  const insets = useSafeAreaInsets();
  const summary = useMemo(() => workoutSummary(exercises, sets, localDay()), [exercises, sets]);
  const next = nextTime(summary);
  const look = useLook();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + space.s5, paddingBottom: insets.bottom + space.s5 }]}
    >
      <View style={[styles.card, { borderColor: look.cardBorder }]}>
        <Txt variant="small" color={colors.muted}>
          {t('summary.title')}
        </Txt>
        {summary.items.length === 0 ? (
          <Txt variant="body" color={colors.muted}>
            {t('summary.empty')}
          </Txt>
        ) : (
          <>
            <Txt variant="title">{headline(summary)}</Txt>
            {next && (
              <Txt variant="label" color={colors.muted}>
                {next}
              </Txt>
            )}
            <View style={styles.list}>
              {summary.items.map((i) => {
                const top = i.sets.reduce((a, b) => (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a));
                return (
                  <View key={i.exercise.id} style={styles.item}>
                    <View style={[styles.dot, { backgroundColor: plateColors[i.exercise.category] }]} />
                    <View style={styles.itemText}>
                      <Txt variant="label">{exerciseName(i.exercise)}</Txt>
                      <Txt variant="small" color={colors.muted} number>
                        {`${tn('summary.sets', i.sets.length)} · ${formatSet(top.kg, top.reps)}`}
                      </Txt>
                    </View>
                    <Txt variant="label" color={i.hit ? colors.success : colors.muted} number>
                      {i.target.kind === 'none' ? '' : i.hit ? '✓' : '–'}
                    </Txt>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>
      <PrimaryButton label={t('summary.done')} onPress={() => router.dismissAll()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.s4, gap: space.s5 },
  card: {
    backgroundColor: colors.surface1,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: space.s4,
    gap: space.s2,
  },
  list: { marginTop: space.s2, gap: space.s2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.s3 },
  dot: { width: space.s2, height: space.s2, borderRadius: radius.pill },
  itemText: { flex: 1 },
});
