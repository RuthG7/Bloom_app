import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CalendarLegend, MonthCalendar } from '@/components/MonthCalendar';
import { Screen } from '@/components/Screen';
import { BText } from '@/components/Typography';
import { useCycle } from '@/data/CycleProvider';
import { dayInfo, periodCovers, sortByStart } from '@/domain/cycle';
import { diffDays, formatShort, weekday, type ISODate } from '@/domain/dates';
import { palette, phaseColors, radius, space } from '@/theme/tokens';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function CalendarScreen() {
  const { loaded, today, periods, status, startPeriodOn, endPeriodOn, removePeriod } = useCycle();
  const [view, setView] = useState(() => ({
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)),
  }));
  const [selected, setSelected] = useState<ISODate>(today);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  if (!loaded) return <Screen>{null}</Screen>;

  const changeMonth = (delta: number) => {
    setView(({ year, month }) => {
      const m = month + delta;
      if (m < 1) return { year: year - 1, month: 12 };
      if (m > 12) return { year: year + 1, month: 1 };
      return { year, month: m };
    });
  };

  const select = (date: ISODate) => {
    setSelected(date);
    setMessage(null);
    setConfirmRemove(false);
  };

  const run = async (action: Promise<string | null>) => {
    setMessage(await action);
    setConfirmRemove(false);
  };

  const info = dayInfo(selected, periods, status, today);
  const coveringPeriod = periods.find((p) => periodCovers(p, selected, today));
  const latestBefore = [...sortByStart(periods)].reverse().find((p) => p.startDate < selected);
  const isFuture = selected > today;
  const canEndHere =
    !isFuture &&
    latestBefore !== undefined &&
    diffDays(latestBefore.startDate, selected) < 14 &&
    // An open period, or a small correction a day or two past the logged end.
    (latestBefore.endDate === null || diffDays(latestBefore.endDate, selected) <= 2);

  let description: string;
  if (coveringPeriod) {
    description = `Period day ${diffDays(coveringPeriod.startDate, selected) + 1}`;
  } else if (info.predicted) {
    description = 'Your period may come around this day';
  } else if (info.phase) {
    description = `${isFuture ? 'Estimated' : 'Likely'} ${phaseColors[info.phase].label.toLowerCase()} phase`;
  } else {
    description = isFuture ? 'A future day' : 'Nothing logged';
  }

  return (
    <Screen>
      <BText variant="hero">Calendar</BText>

      <PredictionCard />

      <MonthCalendar
        year={view.year}
        month={view.month}
        today={today}
        selected={selected}
        periods={periods}
        status={status}
        onSelect={select}
        onChangeMonth={changeMonth}
      />
      <CalendarLegend />

      <View style={styles.panel}>
        <BText variant="title">
          {WEEKDAY_NAMES[weekday(selected)]}, {formatShort(selected)}
        </BText>
        <BText variant="body" color={palette.muted}>
          {description}
        </BText>

        {isFuture ? (
          <BText variant="caption" color={palette.muted}>
            Predictions are gentle estimates. Your body may keep its own timing.
          </BText>
        ) : coveringPeriod ? (
          <View style={styles.actions}>
            {coveringPeriod.endDate !== selected && (
              <Button label="My period ended this day" onPress={() => run(endPeriodOn(selected))} />
            )}
            <Button
              variant="quiet"
              label={confirmRemove ? 'Tap again to remove this period' : 'Remove this period'}
              onPress={() => {
                if (!confirmRemove) return setConfirmRemove(true);
                removePeriod(coveringPeriod.id).then(() => setConfirmRemove(false));
              }}
            />
          </View>
        ) : (
          <View style={styles.actions}>
            <Button label="My period started this day" onPress={() => run(startPeriodOn(selected))} />
            {canEndHere && (
              <Button
                variant="secondary"
                label="My period ended this day"
                onPress={() => run(endPeriodOn(selected))}
              />
            )}
          </View>
        )}

        {message && (
          <BText variant="caption" color={phaseColors.menstrual.ink}>
            {message}
          </BText>
        )}
      </View>
    </Screen>
  );
}

function PredictionCard() {
  const { status } = useCycle();

  if (!status) {
    return (
      <View style={styles.prediction}>
        <BText variant="label" color={palette.lavender}>
          Getting started
        </BText>
        <BText variant="body" color={palette.mist}>
          Tap the day your last period started, then choose &ldquo;My period started this day.&rdquo;
        </BText>
      </View>
    );
  }

  const { prediction, stats } = status;
  return (
    <View style={styles.prediction}>
      <BText variant="label" color={palette.lavender}>
        Next period
      </BText>
      <BText variant="title" color={palette.mist}>
        Around {formatShort(prediction.expected)}
      </BText>
      <BText variant="caption" color={palette.lavenderSoft}>
        Likely between {formatShort(prediction.earliest)} and {formatShort(prediction.latest)}
      </BText>
      {(stats.confidence === 'low' || stats.isIrregular) && (
        <BText variant="caption" color={palette.lavenderSoft}>
          Cycles often vary, especially in the first few years. Predictions get better as you log.
        </BText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  prediction: {
    backgroundColor: palette.dusk,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.xs,
  },
  panel: {
    backgroundColor: palette.white,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  actions: { gap: space.sm, marginTop: space.xs },
});
