import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { dayInfo, type CycleStatus, type PeriodEntry } from '@/domain/cycle';
import { daysInMonth, MONTH_NAMES, monthStart, addDays, weekday, type ISODate } from '@/domain/dates';
import { palette, phaseColors, radius, space } from '@/theme/tokens';

import { BText } from './Typography';

type Props = {
  year: number;
  month: number; // 1-12
  today: ISODate;
  selected: ISODate;
  periods: PeriodEntry[];
  status: CycleStatus | null;
  onSelect: (date: ISODate) => void;
  onChangeMonth: (delta: number) => void;
};

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const CELL = 42;

export function MonthCalendar({
  year,
  month,
  today,
  selected,
  periods,
  status,
  onSelect,
  onChangeMonth,
}: Props) {
  const first = monthStart(year, month);
  const blanks = weekday(first);
  const count = daysInMonth(year, month);
  const days = Array.from({ length: count }, (_, i) => addDays(first, i));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Previous month" hitSlop={12} onPress={() => onChangeMonth(-1)}>
          <Ionicons name="chevron-back" size={22} color={palette.dusk} />
        </Pressable>
        <BText variant="title">
          {MONTH_NAMES[month - 1]} {year}
        </BText>
        <Pressable accessibilityLabel="Next month" hitSlop={12} onPress={() => onChangeMonth(1)}>
          <Ionicons name="chevron-forward" size={22} color={palette.dusk} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((w, i) => (
          <View key={`w${i}`} style={styles.cell}>
            <BText variant="caption" color={palette.muted}>
              {w}
            </BText>
          </View>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`b${i}`} style={styles.cell} />
        ))}
        {days.map((date) => {
          const info = dayInfo(date, periods, status, today);
          const isToday = date === today;
          const isSelected = date === selected;
          const rose = phaseColors.menstrual;
          const showDot = info.phase && info.phase !== 'menstrual';
          return (
            <Pressable
              key={date}
              accessibilityRole="button"
              accessibilityLabel={`${date}${info.logged ? ', period' : ''}${info.predicted ? ', predicted period' : ''}`}
              onPress={() => onSelect(date)}
              style={styles.cell}>
              <View
                style={[
                  styles.day,
                  isSelected && styles.selected,
                  info.predicted && { borderColor: rose.color, borderStyle: 'dashed', borderWidth: 2 },
                  info.logged && { backgroundColor: rose.color },
                  isToday && !info.logged && styles.today,
                  isSelected && info.logged && styles.selectedLogged,
                ]}>
                <BText
                  variant="label"
                  color={info.logged ? palette.white : info.predicted ? rose.ink : palette.night}>
                  {Number(date.slice(8))}
                </BText>
              </View>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: showDot ? phaseColors[info.phase!].color : 'transparent' },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function CalendarLegend() {
  const rose = phaseColors.menstrual;
  const items = [
    { label: 'Period', swatch: { backgroundColor: rose.color } },
    { label: 'Predicted', swatch: { borderColor: rose.color, borderWidth: 2, borderStyle: 'dashed' as const } },
    { label: 'Follicular', swatch: { backgroundColor: phaseColors.follicular.color } },
    { label: 'Ovulation', swatch: { backgroundColor: phaseColors.ovulation.color } },
    { label: 'Luteal', swatch: { backgroundColor: phaseColors.luteal.color } },
  ];
  return (
    <View style={styles.legend}>
      {items.map((it) => (
        <View key={it.label} style={styles.legendItem}>
          <View style={[styles.swatch, it.swatch]} />
          <BText variant="caption" color={palette.muted}>
            {it.label}
          </BText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.white,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xs,
    paddingBottom: space.xs,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  day: {
    width: CELL - 6,
    height: CELL - 6,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: palette.lavenderSoft },
  today: { borderWidth: 2, borderColor: palette.dusk },
  selectedLogged: { borderWidth: 2, borderColor: palette.night },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  swatch: { width: 12, height: 12, borderRadius: 6 },
});
