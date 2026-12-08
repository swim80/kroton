import { t, tn } from '../i18n';
import { STEP_BY_EQUIPMENT } from '../progression';
import { exerciseName, formatKg, formatTarget } from './format';
import type { WorkoutSummary } from './workout';

/** "3 of 5 targets hit" */
export function headline(s: WorkoutSummary): string {
  return s.withTarget > 0
    ? t('summary.targetsHit', { hit: s.hit, total: s.withTarget })
    : tn('summary.noTargets', s.items.length);
}

/** "next time: Bench press +2.5 kg" — the earned weight jumps, else the first exercise's target. */
export function nextTime(s: WorkoutSummary): string | null {
  const earned = s.items.filter((i) => i.next.kind === 'earned');
  const parts = earned.length
    ? earned.slice(0, 2).map((i) =>
        t('summary.nextEarned', {
          name: exerciseName(i.exercise),
          step: formatKg(STEP_BY_EQUIPMENT[i.exercise.equipment]),
        }),
      )
    : s.items
        .filter((i) => i.next.kind !== 'none')
        .slice(0, 1)
        .map((i) => t('summary.nextTarget', { name: exerciseName(i.exercise), target: formatTarget(i.next) }));
  return parts.length ? t('summary.nextTime', { items: parts.join(', ') }) : null;
}
