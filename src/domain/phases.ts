import type { Phase } from '@/theme/tokens';

export type PhaseRange = { phase: Phase; startDay: number; endDay: number };

/**
 * Estimated phase ranges for one cycle, by cycle day (day 1 = first day of the period).
 * Ovulation is placed about 14 days before the next period, a standard estimate.
 * This is a first version; the full cycle engine (Phase 2) will learn from her own history.
 */
export function estimatePhases(cycleLength = 28, periodLength = 5): PhaseRange[] {
  const ovulationDay = cycleLength - 14;
  return [
    { phase: 'menstrual', startDay: 1, endDay: periodLength },
    { phase: 'follicular', startDay: periodLength + 1, endDay: ovulationDay - 2 },
    { phase: 'ovulation', startDay: ovulationDay - 1, endDay: ovulationDay + 1 },
    { phase: 'luteal', startDay: ovulationDay + 2, endDay: cycleLength },
  ];
}

export function phaseForDay(day: number, ranges: PhaseRange[]): Phase {
  return ranges.find((r) => day >= r.startDay && day <= r.endDay)?.phase ?? 'luteal';
}
