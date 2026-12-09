import { describe, expect, it } from '@jest/globals';

import {
  computeStats,
  cycleStatus,
  dayInfo,
  predictNextPeriod,
  type PeriodEntry,
} from '../cycle';
import { addDays, diffDays } from '../dates';
import { estimatePhases } from '../phases';

let nextId = 1;
const p = (startDate: string, endDate: string | null = null): PeriodEntry => ({
  id: nextId++,
  startDate,
  endDate,
});

describe('dates', () => {
  it('counts days across a daylight-saving change', () => {
    expect(diffDays('2026-03-07', '2026-03-09')).toBe(2);
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02');
  });

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
});

describe('estimatePhases', () => {
  it('uses the standard layout for a 28-day cycle', () => {
    expect(estimatePhases(28, 5)).toEqual([
      { phase: 'menstrual', startDay: 1, endDay: 5 },
      { phase: 'follicular', startDay: 6, endDay: 12 },
      { phase: 'ovulation', startDay: 13, endDay: 15 },
      { phase: 'luteal', startDay: 16, endDay: 28 },
    ]);
  });

  it('stays valid for a short cycle with a long period', () => {
    const ranges = estimatePhases(21, 7);
    for (const r of ranges) expect(r.startDay).toBeLessThanOrEqual(r.endDay);
    expect(ranges[0]).toEqual({ phase: 'menstrual', startDay: 1, endDay: 7 });
    expect(ranges[ranges.length - 1].endDay).toBe(21);
  });
});

describe('computeStats', () => {
  it('falls back to 28 and 5 with no history', () => {
    const s = computeStats([]);
    expect(s.averageCycleLength).toBe(28);
    expect(s.averagePeriodLength).toBe(5);
    expect(s.confidence).toBe('none');
  });

  it('has low confidence with a single period', () => {
    expect(computeStats([p('2026-01-01', '2026-01-05')]).confidence).toBe('low');
  });

  it('averages recent cycles and periods', () => {
    const s = computeStats([
      p('2026-01-01', '2026-01-05'),
      p('2026-01-31', '2026-02-04'), // 30
      p('2026-03-02', '2026-03-07'), // 30
      p('2026-03-30', '2026-04-03'), // 28
    ]);
    expect(s.cycleLengths).toEqual([30, 30, 28]);
    expect(s.averageCycleLength).toBe(29);
    expect(s.averagePeriodLength).toBe(5);
    expect(s.confidence).toBe('high');
    expect(s.isIrregular).toBe(false);
  });

  it('ignores gaps too long to be one cycle (a missed log)', () => {
    const s = computeStats([p('2026-01-01'), p('2026-01-29'), p('2026-05-01')]);
    expect(s.cycleLengths).toEqual([28]);
  });

  it('flags irregular cycles and lowers confidence', () => {
    const s = computeStats([p('2026-01-01'), p('2026-01-23'), p('2026-03-01'), p('2026-03-27')]);
    expect(s.cycleLengths).toEqual([22, 37, 26]);
    expect(s.isIrregular).toBe(true);
    expect(s.confidence).toBe('low');
  });

  it('does not depend on input order', () => {
    const a = computeStats([p('2026-03-01'), p('2026-01-01'), p('2026-01-29')]);
    expect(a.cycleLengths).toEqual([28, 31]);
  });
});

describe('predictNextPeriod', () => {
  it('returns null with no periods', () => {
    expect(predictNextPeriod([])).toBeNull();
  });

  it('predicts one average cycle after the last start, as a window', () => {
    const pred = predictNextPeriod([p('2026-01-01'), p('2026-01-29'), p('2026-02-26'), p('2026-03-26')]);
    expect(pred).toEqual({
      expected: '2026-04-23',
      earliest: '2026-04-22',
      latest: '2026-04-24',
      confidence: 'high',
    });
  });

  it('widens the window when cycles are irregular', () => {
    const pred = predictNextPeriod([p('2026-01-01'), p('2026-01-23'), p('2026-03-01'), p('2026-03-27')]);
    expect(pred).not.toBeNull();
    expect(diffDays(pred!.earliest, pred!.latest)).toBeGreaterThanOrEqual(14);
  });
});

describe('cycleStatus', () => {
  it('is null before anything is logged', () => {
    expect(cycleStatus([], '2026-03-01')).toBeNull();
  });

  it('is on her period during an open period', () => {
    const s = cycleStatus([p('2026-03-01')], '2026-03-03')!;
    expect(s.cycleDay).toBe(3);
    expect(s.onPeriod).toBe(true);
    expect(s.phase).toBe('menstrual');
    expect(s.daysUntilNext).toBe(26);
  });

  it('moves to follicular once the period has ended, even if shorter than average', () => {
    const s = cycleStatus([p('2026-03-01', '2026-03-03')], '2026-03-04')!;
    expect(s.onPeriod).toBe(false);
    expect(s.phase).toBe('follicular');
  });

  it('estimates ovulation and luteal phases', () => {
    expect(cycleStatus([p('2026-03-01', '2026-03-05')], '2026-03-14')!.phase).toBe('ovulation');
    expect(cycleStatus([p('2026-03-01', '2026-03-05')], '2026-03-20')!.phase).toBe('luteal');
  });

  it('marks the period as late after the expected cycle length', () => {
    const s = cycleStatus([p('2026-03-01', '2026-03-05')], '2026-04-02')!;
    expect(s.cycleDay).toBe(33);
    expect(s.isLate).toBe(true);
    expect(s.phase).toBe('luteal');
    expect(s.daysUntilNext).toBeLessThan(0);
  });

  it('treats an open period as over after 10 days', () => {
    expect(cycleStatus([p('2026-03-01')], '2026-03-12')!.onPeriod).toBe(false);
  });

  it('ignores periods logged in the future', () => {
    const s = cycleStatus([p('2026-03-01', '2026-03-05'), p('2026-04-10')], '2026-03-10')!;
    expect(s.currentPeriod.startDate).toBe('2026-03-01');
  });
});

describe('dayInfo', () => {
  const periods = [p('2026-03-01', '2026-03-05')];
  const today = '2026-03-10';
  const status = cycleStatus(periods, today);

  it('marks logged period days', () => {
    expect(dayInfo('2026-03-03', periods, status, today)).toEqual({
      logged: true,
      predicted: false,
      phase: 'menstrual',
    });
  });

  it('marks the predicted next period', () => {
    const d = dayInfo('2026-03-30', periods, status, today);
    expect(d.predicted).toBe(true);
    expect(d.phase).toBe('menstrual');
    expect(dayInfo('2026-04-04', periods, status, today).predicted).toBe(false);
  });

  it('predicts the period after next, one cycle later', () => {
    expect(dayInfo('2026-04-27', periods, status, today).predicted).toBe(true);
  });

  it('never predicts a period in the past', () => {
    const late = cycleStatus(periods, '2026-04-05');
    expect(dayInfo('2026-03-30', periods, late, '2026-04-05').predicted).toBe(false);
  });

  it('shows no phase before the latest period', () => {
    expect(dayInfo('2026-02-20', periods, status, today).phase).toBeNull();
  });

  it('estimates phases for upcoming days', () => {
    expect(dayInfo('2026-03-14', periods, status, today).phase).toBe('ovulation');
    expect(dayInfo('2026-03-20', periods, status, today).phase).toBe('luteal');
  });
});
