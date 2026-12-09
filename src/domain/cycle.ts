/**
 * Bloom's cycle engine: pure functions, no UI, no storage.
 * Everything here is an estimate, and the UI should say so. Cycles in the
 * first years after a first period are often irregular, so predictions are
 * given as a window, and the window widens when cycles vary.
 */
import type { Phase } from '@/theme/tokens';

import { addDays, diffDays, type ISODate } from './dates';
import { estimatePhases, phaseForDay, type PhaseRange } from './phases';

export type PeriodEntry = { id: number; startDate: ISODate; endDate: ISODate | null };

export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_LENGTH = 5;
/** Gaps outside this range are probably a missed log, not a real cycle. */
const MIN_CYCLE = 15;
const MAX_CYCLE = 60;
const RECENT = 6;
/** An open period (no end logged) counts as ongoing for at most this many days. */
const MAX_OPEN_PERIOD = 10;
const IRREGULAR_RANGE = 7;

export type Confidence = 'none' | 'low' | 'medium' | 'high';

export type CycleStats = {
  averageCycleLength: number;
  averagePeriodLength: number;
  cycleLengths: number[];
  /** Longest minus shortest recent cycle, in days. */
  variability: number;
  isIrregular: boolean;
  confidence: Confidence;
};

export type Prediction = {
  expected: ISODate;
  earliest: ISODate;
  latest: ISODate;
  confidence: Confidence;
};

export type CycleStatus = {
  cycleDay: number;
  cycleLength: number;
  phase: Phase;
  onPeriod: boolean;
  /** Past the expected cycle length with no new period logged. */
  isLate: boolean;
  daysUntilNext: number;
  currentPeriod: PeriodEntry;
  prediction: Prediction;
  ranges: PhaseRange[];
  stats: CycleStats;
};

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function sortByStart(periods: PeriodEntry[]): PeriodEntry[] {
  return [...periods].sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
}

export function computeStats(periods: PeriodEntry[]): CycleStats {
  const sorted = sortByStart(periods);

  const cycleLengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const len = diffDays(sorted[i - 1].startDate, sorted[i].startDate);
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) cycleLengths.push(len);
  }
  const recentCycles = cycleLengths.slice(-RECENT);

  const periodLengths = sorted
    .filter((p) => p.endDate !== null)
    .map((p) => diffDays(p.startDate, p.endDate as ISODate) + 1)
    .filter((len) => len >= 1 && len <= 14)
    .slice(-RECENT);

  const averageCycleLength = recentCycles.length
    ? Math.round(mean(recentCycles))
    : DEFAULT_CYCLE_LENGTH;
  const averagePeriodLength = periodLengths.length
    ? Math.round(mean(periodLengths))
    : DEFAULT_PERIOD_LENGTH;
  const variability =
    recentCycles.length >= 2 ? Math.max(...recentCycles) - Math.min(...recentCycles) : 0;
  const isIrregular = variability > IRREGULAR_RANGE;

  let confidence: Confidence;
  if (sorted.length === 0) confidence = 'none';
  else if (recentCycles.length === 0 || isIrregular) confidence = 'low';
  else if (recentCycles.length >= 3 && variability <= 4) confidence = 'high';
  else confidence = 'medium';

  return {
    averageCycleLength,
    averagePeriodLength,
    cycleLengths: recentCycles,
    variability,
    isIrregular,
    confidence,
  };
}

export function predictNextPeriod(
  periods: PeriodEntry[],
  stats: CycleStats = computeStats(periods),
): Prediction | null {
  const sorted = sortByStart(periods);
  const last = sorted[sorted.length - 1];
  if (!last) return null;

  const expected = addDays(last.startDate, stats.averageCycleLength);
  let margin = stats.confidence === 'high' ? 1 : stats.confidence === 'medium' ? 2 : 3;
  if (stats.isIrregular) margin = Math.max(margin, Math.ceil(stats.variability / 2));

  return {
    expected,
    earliest: addDays(expected, -margin),
    latest: addDays(expected, margin),
    confidence: stats.confidence,
  };
}

/** Whether a period entry covers this date (an open period runs up to today). */
export function periodCovers(p: PeriodEntry, date: ISODate, today: ISODate): boolean {
  if (date < p.startDate) return false;
  if (p.endDate) return date <= p.endDate;
  return date <= today && diffDays(p.startDate, date) < MAX_OPEN_PERIOD;
}

export function cycleStatus(periods: PeriodEntry[], today: ISODate): CycleStatus | null {
  // Ignore anything logged in the future.
  const past = periods.filter((p) => p.startDate <= today);
  if (past.length === 0) return null;

  const stats = computeStats(past);
  const prediction = predictNextPeriod(past, stats) as Prediction;
  const sorted = sortByStart(past);
  const currentPeriod = sorted[sorted.length - 1];

  const cycleDay = diffDays(currentPeriod.startDate, today) + 1;
  const cycleLength = stats.averageCycleLength;
  const ranges = estimatePhases(cycleLength, stats.averagePeriodLength);
  const onPeriod = periodCovers(currentPeriod, today, today);
  const isLate = !onPeriod && cycleDay > cycleLength;

  let phase: Phase;
  if (onPeriod) phase = 'menstrual';
  else if (isLate) phase = 'luteal';
  else {
    phase = phaseForDay(cycleDay, ranges);
    // Her period ended earlier than average: she's already in the follicular phase.
    if (phase === 'menstrual') phase = 'follicular';
  }

  return {
    cycleDay,
    cycleLength,
    phase,
    onPeriod,
    isLate,
    daysUntilNext: diffDays(today, prediction.expected),
    currentPeriod,
    prediction,
    ranges,
    stats,
  };
}

export type DayInfo = {
  /** A logged period day. */
  logged: boolean;
  /** Inside the predicted window for an upcoming period. */
  predicted: boolean;
  /** Estimated phase, from the latest period onward; null before it. */
  phase: Phase | null;
};

/** What the calendar should show for one date. */
export function dayInfo(
  date: ISODate,
  periods: PeriodEntry[],
  status: CycleStatus | null,
  today: ISODate,
): DayInfo {
  const logged = periods.some((p) => periodCovers(p, date, today));
  if (!status) return { logged, predicted: false, phase: null };

  const since = diffDays(status.currentPeriod.startDate, date);
  if (since < 0) return { logged, predicted: false, phase: null };

  const { cycleLength, ranges, prediction, stats } = status;
  let predicted = false;
  if (date > today) {
    // The next predicted period, then the ones after it, one average cycle apart.
    for (let k = 0; k < 6; k++) {
      const start = addDays(prediction.expected, k * cycleLength);
      const offset = diffDays(start, date);
      if (offset >= 0 && offset < stats.averagePeriodLength) predicted = true;
    }
  }

  let phase: Phase;
  if (logged || predicted) {
    phase = 'menstrual';
  } else if (since >= cycleLength) {
    // Beyond the current cycle: a late stretch, or a future cycle counted from the prediction.
    const fromNext = diffDays(prediction.expected, date);
    phase = fromNext < 0 ? 'luteal' : phaseForDay((fromNext % cycleLength) + 1, ranges);
  } else {
    phase = phaseForDay(since + 1, ranges);
    // A day in the estimated period range that isn't logged: her period already ended,
    // unless it's still ongoing and this day is ahead of today.
    if (phase === 'menstrual' && !(status.onPeriod && date > today)) phase = 'follicular';
  }

  return { logged, predicted, phase };
}
