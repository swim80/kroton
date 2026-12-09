import {
  hitsTarget,
  roundDownToStep,
  SetEntry,
  todaysTarget,
  workingWeight,
  type ProgressionSettings,
} from './progression';

const TODAY = '2026-12-08';
const range = (step: number): ProgressionSettings => ({ repMin: 8, repMax: 12, step });

/** One session `daysAgo` days before TODAY. */
function session(daysAgo: number, kg: number | number[], reps: number[]): SetEntry[] {
  const d = new Date(Date.parse(`${TODAY}T00:00:00Z`) - daysAgo * 86_400_000);
  const date = d.toISOString().slice(0, 10);
  return reps.map((r, i) => ({ date, kg: Array.isArray(kg) ? kg[i] : kg, reps: r }));
}

describe('todaysTarget: test cases from docs/progression.md', () => {
  it('[TGT-01] none → no target, "Pick a weight…"', () => {
    expect(todaysTarget([], range(2.5), TODAY)).toEqual({ kind: 'none' });
  });

  it('[TGT-02] 80 kg: 12, 12, 12 → 82.5 × 8', () => {
    const t = todaysTarget(session(2, 80, [12, 12, 12]), range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'earned', kg: 82.5, reps: 8 });
  });

  it('[TGT-03] 80 kg: 12, 11, 10 → 80 × 11', () => {
    const t = todaysTarget(session(2, 80, [12, 11, 10]), range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'next', kg: 80, reps: 11 });
  });

  it('[TGT-04] 80 kg: 9, 8, 7 → 80 × 8 (rule 5)', () => {
    const t = todaysTarget(session(2, 80, [9, 8, 7]), range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'hold', kg: 80, reps: 8 });
  });

  it('[TGT-05] 20 kg DB: 12, 12, 12 → 22 × 8', () => {
    const t = todaysTarget(session(2, 20, [12, 12, 12]), range(2), TODAY);
    expect(t).toMatchObject({ kind: 'earned', kg: 22, reps: 8 });
  });

  it('[TGT-06] 45 kg machine: 12, 12 → 50 × 8', () => {
    const t = todaysTarget(session(2, 45, [12, 12]), range(5), TODAY);
    expect(t).toMatchObject({ kind: 'earned', kg: 50, reps: 8 });
  });

  it('[TGT-07] 80 kg ×3 sessions, totals 30 → 30 → 29 → 70 × 8 (deload)', () => {
    const history = [
      ...session(7, 80, [10, 10, 10]),
      ...session(5, 80, [10, 10, 10]),
      ...session(2, 80, [10, 10, 9]),
    ];
    const t = todaysTarget(history, range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'deload', kg: 70, reps: 8 });
  });

  it('[TGT-08] 80 kg: 12, 12, 12, logged 30 days ago → 80 × 12 (rule 2 wins over rule 4)', () => {
    const t = todaysTarget(session(30, 80, [12, 12, 12]), range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'welcome', kg: 80, reps: 12 });
  });

  it('[TGT-09] sets at 80, 80, 77.5 → W = 80 (most sets)', () => {
    const sets = session(2, [80, 80, 77.5], [10, 10, 12]);
    expect(workingWeight(sets)).toBe(80);
    const t = todaysTarget(sets, range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'next', kg: 80, reps: 11, last: { kg: 80, reps: [10, 10] } });
  });
  it('[TGT-10] 80 kg ×3 sessions all 12, 12, 12 → 82.5 × 8 (earned wins over deload)', () => {
    const history = [
      ...session(7, 80, [12, 12, 12]),
      ...session(5, 80, [12, 12, 12]),
      ...session(2, 80, [12, 12, 12]),
    ];
    const t = todaysTarget(history, range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'earned', kg: 82.5, reps: 8 });
  });
});

describe('todaysTarget: edge cases', () => {
  it('[TGT-11] W tie → heavier weight', () => {
    expect(workingWeight(session(1, [80, 77.5], [8, 10]))).toBe(80);
  });

  it('[TGT-12] exactly 21 days ago is not a long break', () => {
    const t = todaysTarget(session(21, 80, [12, 12, 12]), range(2.5), TODAY);
    expect(t.kind).toBe('earned');
  });

  it('[TGT-13] 22 days ago is a long break: W × min(reps)', () => {
    const t = todaysTarget(session(22, 80, [12, 10, 9]), range(2.5), TODAY);
    expect(t).toMatchObject({ kind: 'welcome', kg: 80, reps: 9 });
  });

  it('[TGT-14] uses only the most recent session', () => {
    const history = [...session(4, 80, [12, 12, 12]), ...session(2, 82.5, [8, 8, 7])];
    expect(todaysTarget(history, range(2.5), TODAY)).toMatchObject({ kind: 'hold', kg: 82.5, reps: 8 });
  });

  it('[TGT-15] sessions are grouped by date, regardless of input order', () => {
    const history = [...session(2, 80, [12, 11, 10]), ...session(4, 77.5, [12, 12, 12])];
    expect(todaysTarget(history, range(2.5), TODAY)).toMatchObject({ kind: 'next', kg: 80, reps: 11 });
  });

  it('[TGT-16] one more rep never goes above repMax', () => {
    const t2 = todaysTarget(session(2, 80, [12, 12, 11]), range(2.5), TODAY);
    expect(t2).toMatchObject({ kind: 'next', reps: 12 });
  });

  it('[TGT-17] no deload when the oldest of the 3 sessions progressed over the one before it', () => {
    const history = [
      ...session(9, 77.5, [10, 10, 10]),
      ...session(7, 80, [10, 10, 10]),
      ...session(5, 80, [10, 10, 10]),
      ...session(2, 80, [10, 10, 9]),
    ];
    expect(todaysTarget(history, range(2.5), TODAY)).toMatchObject({ kind: 'next', kg: 80, reps: 10 });
  });

  it('[TGT-18] no deload when one of the last 3 sessions added reps', () => {
    const history = [
      ...session(7, 80, [10, 10, 10]),
      ...session(5, 80, [10, 10, 11]),
      ...session(2, 80, [10, 10, 10]),
    ];
    expect(todaysTarget(history, range(2.5), TODAY).kind).toBe('next');
  });

  it('[TGT-19] no deload when the last 3 sessions were not all at W', () => {
    const history = [
      ...session(7, 82.5, [10, 10, 10]),
      ...session(5, 80, [10, 10, 10]),
      ...session(2, 80, [10, 10, 9]),
    ];
    expect(todaysTarget(history, range(2.5), TODAY).kind).not.toBe('deload');
  });

  it('[TGT-20] deload rounds down to the step (machine 5 kg)', () => {
    const history = [
      ...session(7, 45, [10, 10]),
      ...session(5, 45, [10, 10]),
      ...session(2, 45, [10, 9]),
    ];
    expect(todaysTarget(history, range(5), TODAY)).toMatchObject({ kind: 'deload', kg: 40, reps: 8 });
  });

  it('[TGT-21] pure bodyweight (0 kg): reps only, one more rep, no cap', () => {
    expect(todaysTarget(session(2, 0, [12, 12, 12]), range(2.5), TODAY)).toMatchObject({
      kind: 'next',
      kg: 0,
      reps: 13,
    });
  });

  it('[TGT-22] earned weight lands on the step grid when W is off-grid', () => {
    const t = todaysTarget(session(2, 77.5, [12, 12]), range(5), TODAY);
    expect(t).toMatchObject({ kind: 'earned', kg: 80 });
  });

  it('[TGT-23] roundDownToStep handles float noise', () => {
    expect(roundDownToStep(72, 2.5)).toBe(70);
    expect(roundDownToStep(75, 2.5)).toBe(75);
    expect(roundDownToStep(0.1 + 0.2, 0.1)).toBe(0.3);
  });

  it('[TGT-24] hitsTarget', () => {
    const t = todaysTarget(session(2, 80, [12, 11, 10]), range(2.5), TODAY);
    expect(hitsTarget({ kg: 80, reps: 11 }, t)).toBe(true);
    expect(hitsTarget({ kg: 82.5, reps: 11 }, t)).toBe(true);
    expect(hitsTarget({ kg: 80, reps: 10 }, t)).toBe(false);
    expect(hitsTarget({ kg: 80, reps: 12 }, { kind: 'none' })).toBe(false);
  });
});
