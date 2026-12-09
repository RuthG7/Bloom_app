import type { Phase } from '@/theme/tokens';

export type PhaseRange = { phase: Phase; startDay: number; endDay: number };

/**
 * Estimated phase ranges for one cycle, by cycle day (day 1 = first day of the period).
 * Ovulation is placed about 14 days before the next period, the standard estimate.
 * Ranges stay valid for short cycles and long periods: a phase that would be
 * empty (for example follicular in a very short cycle) is left out.
 */
export function estimatePhases(cycleLength = 28, periodLength = 5): PhaseRange[] {
  const period = Math.max(1, Math.min(periodLength, cycleLength - 3));
  const ovulationDay = Math.max(cycleLength - 14, period + 2);
  const ovStart = Math.max(period + 1, ovulationDay - 1);
  const ovEnd = Math.min(cycleLength, ovulationDay + 1);

  const ranges: PhaseRange[] = [
    { phase: 'menstrual', startDay: 1, endDay: period },
    { phase: 'follicular', startDay: period + 1, endDay: ovStart - 1 },
    { phase: 'ovulation', startDay: ovStart, endDay: ovEnd },
    { phase: 'luteal', startDay: ovEnd + 1, endDay: cycleLength },
  ];
  return ranges.filter((r) => r.startDay <= r.endDay);
}

export function phaseForDay(day: number, ranges: PhaseRange[]): Phase {
  return ranges.find((r) => day >= r.startDay && day <= r.endDay)?.phase ?? 'luteal';
}
