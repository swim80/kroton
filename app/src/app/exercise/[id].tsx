import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Feedback, type FeedbackMessage } from '../../components/Feedback';
import { OptionChips } from '../../components/OptionChips';
import { PrimaryButton } from '../../components/PrimaryButton';
import { nearestIndex, Reel } from '../../components/Reel';
import { Txt } from '../../components/Txt';
import { EQUIPMENT, MAX_KG, MAX_REPS } from '../../data/catalog';
import type { Exercise, LoggedSet } from '../../data/types';
import { t } from '../../i18n';
import { saved as savedHaptic, tap } from '../../lib/haptics';
import { localDay } from '../../logic/dates';
import { exerciseName, formatKg, formatSet, formatTarget } from '../../logic/format';
import { feedbackFor, targetFor, type SetFeedback } from '../../logic/workout';
import { STEP_BY_EQUIPMENT, type Equipment, type Target } from '../../progression';
import { useStore } from '../../store/useStore';
import { colors, radius, size, space, type } from '../../theme';
import { useLook } from '../../lib/useLook';

const REPS = Array.from({ length: MAX_REPS }, (_, i) => i + 1);
const RANGES = ['6-10', '8-12', '10-15', '12-20'] as const;
type RangeKey = (typeof RANGES)[number];

/** Starting weight when there is no target yet. */
const START_KG: Record<Equipment, number> = { barbell: 20, dumbbell: 10, machine: 20, bodyweight: 0 };
const START_REPS = 10;

function kgValues(equipment: Equipment): number[] {
  const step = STEP_BY_EQUIPMENT[equipment];
  const n = Math.floor(MAX_KG[equipment] / step);
  return Array.from({ length: n + 1 }, (_, i) => Math.round(i * step * 100) / 100);
}

function feedbackText(f: SetFeedback): FeedbackMessage['text'] {
  switch (f.kind) {
    case 'pb':
      return t('feedback.pb');
    case 'hit':
      return t('feedback.hit');
    case 'progress':
      return t('feedback.progress', { reps: f.reps, target: f.target });
    default:
      return t('feedback.saved');
  }
}

function targetNote(target: Target, exercise: Exercise): string | null {
  switch (target.kind) {
    case 'none':
      return t('target.none', { min: exercise.repMin, max: exercise.repMax });
    case 'welcome':
      return t('target.welcome');
    case 'deload':
      return t('target.deload');
    case 'earned':
      return t('target.earned', { step: formatKg(STEP_BY_EQUIPMENT[exercise.equipment]) });
    default:
      return null;
  }
}

const MARK = '\u0000';

/** "Last time 80 × 12/12/12 → today 82.5 × 8", with today's target in the accent. */
function LastToToday({ target }: { target: Exclude<Target, { kind: 'none' }> }) {
  const last = `${target.last.kg > 0 ? formatKg(target.last.kg) : t('format.bw')} × ${target.last.reps.join('/')}`;
  const [before, after = ''] = t('target.line', { last, target: MARK }).split(MARK);
  return (
    <Txt variant="label" color={colors.muted}>
      {before}
      <Txt variant="label" color={colors.accent}>
        {formatTarget(target)}
      </Txt>
      {after}
    </Txt>
  );
}

function TargetLine({ target, exercise }: { target: Target; exercise: Exercise }) {
  const note = targetNote(target, exercise);
  const look = useLook();
  return (
    <View style={[styles.targetCard, { borderColor: look.cardBorder }]}>
      {target.kind !== 'none' && <LastToToday target={target} />}
      {note && (
        <Txt variant="small" color={target.kind === 'earned' ? colors.accent : colors.muted}>
          {note}
        </Txt>
      )}
    </View>
  );
}

function SetRow({
  set,
  n,
  editing,
  onEdit,
  onDelete,
}: {
  set: LoggedSet;
  n: number;
  editing: boolean;
  onEdit(): void;
  onDelete(): void;
}) {
  const [armed, setArmed] = useState(false);
  const look = useLook();
  return (
    <View style={[styles.setRow, { borderColor: look.cardBorder }, editing && styles.setRowEditing]}>
      <Txt variant="small" color={colors.muted} style={styles.setN} number>
        {t('log.setN', { n })}
      </Txt>
      <Txt variant="heading" style={styles.setValue} number>
        {formatSet(set.kg, set.reps)}
      </Txt>
      <Pressable accessibilityRole="button" onPress={onEdit} style={styles.setAction}>
        <Txt variant="small" color={colors.muted}>
          {t('log.edit')}
        </Txt>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          if (armed) onDelete();
          else {
            tap();
            setArmed(true);
            setTimeout(() => setArmed(false), 3000);
          }
        }}
        style={[styles.setAction, armed && styles.armed]}
      >
        <Txt variant="small" color={armed ? colors.ink : colors.muted}>
          {armed ? t('log.confirmDelete') : t('log.delete')}
        </Txt>
      </Pressable>
    </View>
  );
}

export default function ExerciseScreen() {
  const look = useLook();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useStore((s) => s.exercises.find((e) => e.id === id));
  const allSets = useStore((s) => s.sets);
  const { addSet, updateSet, deleteSet, updateExercise } = useStore.getState();
  const insets = useSafeAreaInsets();
  const today = localDay();

  const sets = useMemo(() => allSets.filter((s) => s.exerciseId === id), [allSets, id]);
  const todays = useMemo(() => sets.filter((s) => s.date === today), [sets, today]);
  const target = useMemo(
    () => (exercise ? targetFor(exercise, allSets, today) : ({ kind: 'none' } as Target)),
    [exercise, allSets, today],
  );

  // Reels start at the target (one tap saves), else at the last set, else a sensible start.
  const [start] = useState(() => {
    const last = sets[sets.length - 1];
    if (target.kind !== 'none') return { kg: target.kg, reps: target.reps };
    if (last) return { kg: last.kg, reps: last.reps };
    return { kg: START_KG[exercise?.equipment ?? 'barbell'], reps: START_REPS };
  });
  const [kgState, setKg] = useState(start.kg);
  const [reps, setReps] = useState(start.reps);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState<FeedbackMessage | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const msgId = useRef(0);

  const kgList = useMemo(() => kgValues(exercise?.equipment ?? 'barbell'), [exercise?.equipment]);

  if (!exercise) return null;

  const show = (text: string, tone: FeedbackMessage['tone']) =>
    setMessage({ id: ++msgId.current, text, tone });

  const save = () => {
    savedHaptic();
    // Weights are always on the exercise's step grid (what the reel shows).
    const kg = kgList[nearestIndex(kgList, kgState)];
    if (editingId !== null) {
      updateSet(editingId, kg, reps);
      setEditingId(null);
      show(t('feedback.updated'), 'ink');
      return;
    }
    const f = feedbackFor({ kg, reps }, sets, target);
    addSet(exercise.id, today, kg, reps);
    show(feedbackText(f), f.kind === 'pb' || f.kind === 'hit' ? 'accent' : 'ink');
  };

  const startEdit = (s: LoggedSet) => {
    tap();
    setEditingId(s.id);
    setKg(s.kg);
    setReps(s.reps);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const remove = (s: LoggedSet) => {
    if (editingId === s.id) setEditingId(null);
    deleteSet(s.id);
  };

  const range = `${exercise.repMin}-${exercise.repMax}` as RangeKey;

  return (
    <>
      <Stack.Screen options={{ title: exerciseName(exercise) }} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.s5 }]}
        contentInsetAdjustmentBehavior="automatic"
      >
        <TargetLine target={target} exercise={exercise} />

        <View style={[styles.reels, { borderColor: look.cardBorder }]}>
          <Reel
            values={kgList}
            value={kgState}
            onChange={setKg}
            format={(v) => (v > 0 ? formatKg(v) : t('format.bw'))}
            label={exercise.equipment === 'dumbbell' ? t('log.kgPerHand') : t('log.kg')}
            accessibilityLabel={t('a11y.kgReel')}
          />
          <Txt variant="heading" color={colors.muted} style={styles.times}>
            ×
          </Txt>
          <Reel
            values={REPS}
            value={reps}
            onChange={setReps}
            format={String}
            label={t('log.reps')}
            accessibilityLabel={t('a11y.repsReel')}
          />
        </View>

        <View style={styles.saveBlock}>
          <PrimaryButton label={editingId !== null ? t('log.update') : t('log.save')} onPress={save} />
          {editingId !== null ? (
            <Pressable accessibilityRole="button" onPress={cancelEdit} style={styles.cancel}>
              <Txt variant="label" color={colors.muted}>
                {t('log.cancelEdit')}
              </Txt>
            </Pressable>
          ) : (
            <Feedback message={message} />
          )}
        </View>

        <View style={styles.section}>
          <Txt variant="heading">{t('log.todaysSets')}</Txt>
          {todays.length === 0 ? (
            <Txt variant="small" color={colors.muted}>
              {t('log.noSets')}
            </Txt>
          ) : (
            todays.map((s, i) => (
              <SetRow
                key={s.id}
                set={s}
                n={i + 1}
                editing={editingId === s.id}
                onEdit={() => startEdit(s)}
                onDelete={() => remove(s)}
              />
            ))
          )}
        </View>

        <View style={styles.section}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showSettings }}
            onPress={() => setShowSettings((v) => !v)}
            style={styles.settingsToggle}
          >
            <Txt variant="label" color={colors.muted}>
              {`${t('log.equipment')} · ${t(`equipment.${exercise.equipment}`)} · ${exercise.repMin}–${exercise.repMax} ${showSettings ? '▴' : '▾'}`}
            </Txt>
          </Pressable>
          {showSettings && (
            <View style={styles.settings}>
              <OptionChips<Equipment>
                value={exercise.equipment}
                onChange={(equipment) => updateExercise(exercise.id, { equipment })}
                options={EQUIPMENT.map((e) => ({ value: e, label: t(`equipment.${e}`) }))}
              />
              <Txt variant="small" color={colors.muted}>
                {t('log.repRange')}
              </Txt>
              <OptionChips<RangeKey>
                value={range}
                onChange={(r) => {
                  const [repMin, repMax] = r.split('-').map(Number);
                  updateExercise(exercise.id, { repMin, repMax });
                }}
                options={RANGES.map((r) => ({ value: r, label: r.replace('-', '–') }))}
              />
            </View>
          )}
          <Txt variant="small" color={colors.muted}>
            {t('target.safety')}
          </Txt>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.s4, gap: space.s4 },
  targetCard: {
    backgroundColor: colors.surface1,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.s3,
    gap: space.s1,
  },
  reels: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface1,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: space.s2,
  },
  times: { paddingTop: type.small.lineHeight, width: space.s5, textAlign: 'center' },
  saveBlock: { gap: space.s1 },
  cancel: { minHeight: size.tapMin, alignItems: 'center', justifyContent: 'center' },
  section: { gap: space.s2 },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
    minHeight: size.tapMin + space.s2,
    paddingHorizontal: space.s3,
    borderRadius: radius.md,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.line,
  },
  setRowEditing: { borderColor: colors.ink },
  setN: { width: space.s5 * 2 },
  setValue: { flex: 1 },
  setAction: {
    minWidth: size.tapMin,
    minHeight: size.tapMin,
    paddingHorizontal: space.s1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  armed: { backgroundColor: colors.surface2 },
  settingsToggle: { minHeight: size.tapMin, justifyContent: 'center' },
  settings: { gap: space.s2 },
});
