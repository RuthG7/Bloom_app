import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CycleRing } from '@/components/CycleRing';
import { Screen } from '@/components/Screen';
import { BText } from '@/components/Typography';
import {
  encouragementFor,
  guidance,
  headlines,
  welcomeEncouragement,
  type Encouragement,
} from '@/content/today';
import { useCycle } from '@/data/CycleProvider';
import type { CycleStatus } from '@/domain/cycle';
import { formatShort } from '@/domain/dates';
import { palette, phaseColors, radius, space } from '@/theme/tokens';

function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

type IconName = ComponentProps<typeof Ionicons>['name'];

const cards: { key: 'body' | 'mood' | 'food' | 'move'; label: string; icon: IconName; ink: string }[] = [
  { key: 'body', label: 'Body', icon: 'water-outline', ink: '#9E4E6D' },
  { key: 'mood', label: 'Mood', icon: 'happy-outline', ink: '#6E55A8' },
  { key: 'food', label: 'Food', icon: 'leaf-outline', ink: '#4F7A5A' },
  { key: 'move', label: 'Move', icon: 'walk-outline', ink: '#4F6AA8' },
];

export default function TodayScreen() {
  const { loaded, status, today, startPeriodOn, endPeriodOn } = useCycle();
  const [message, setMessage] = useState<string | null>(null);

  if (!loaded) return <Screen>{null}</Screen>;

  const run = async (action: Promise<string | null>) => setMessage(await action);

  if (!status) {
    return (
      <Screen>
        <View>
          <BText variant="label" color={palette.muted}>
            {greeting()}
          </BText>
          <BText variant="hero">Welcome to Bloom</BText>
        </View>
        <View style={styles.panel}>
          <BText variant="body">
            Bloom helps you understand your cycle and what your body is doing each week. Let&rsquo;s
            start with your period.
          </BText>
          <Button label="My period started today" onPress={() => run(startPeriodOn(today))} />
          <Button
            variant="secondary"
            label="It started on another day"
            onPress={() => router.navigate('/calendar')}
          />
        </View>
        <EncouragementCard enc={welcomeEncouragement} />
      </Screen>
    );
  }

  const { phase } = status;
  const tips = guidance[phase];

  return (
    <Screen>
      <View>
        <BText variant="label" color={palette.muted}>
          {greeting()}
        </BText>
        <BText variant="hero">{headlines[phase]}</BText>
      </View>

      <View style={styles.ringWrap}>
        <CycleRing day={status.cycleDay} cycleLength={status.cycleLength} ranges={status.ranges} />
      </View>

      <StatusPanel
        status={status}
        message={message}
        onStarted={() => run(startPeriodOn(today))}
        onEnded={() => run(endPeriodOn(today))}
      />

      <EncouragementCard enc={encouragementFor(phase)} />

      <View style={styles.grid}>
        {cards.map((c) => (
          <View key={c.key} style={styles.card}>
            <View style={styles.row}>
              <Ionicons name={c.icon} size={14} color={c.ink} />
              <BText variant="label" color={c.ink}>
                {c.label}
              </BText>
            </View>
            <BText variant="body">{tips[c.key]}</BText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

function StatusPanel({
  status,
  message,
  onStarted,
  onEnded,
}: {
  status: CycleStatus;
  message: string | null;
  onStarted: () => void;
  onEnded: () => void;
}) {
  const { onPeriod, isLate, daysUntilNext, prediction, currentPeriod, cycleDay } = status;
  const periodOpen = onPeriod && currentPeriod.endDate === null;

  let line: string;
  if (onPeriod) line = `Period day ${cycleDay}`;
  else if (isLate)
    line = "Your period may be a little late. That's common, and cycles can vary.";
  else if (daysUntilNext <= 0) line = 'Your period may start any day now';
  else if (daysUntilNext === 1) line = 'Your period may start tomorrow';
  else line = `Next period in about ${daysUntilNext} days (around ${formatShort(prediction.expected)})`;

  const showStarted = !onPeriod && (isLate || daysUntilNext <= 5);

  return (
    <View style={styles.panel}>
      <View style={styles.row}>
        <View style={[styles.phaseDot, { backgroundColor: phaseColors[status.phase].color }]} />
        <BText variant="body">{line}</BText>
      </View>
      {periodOpen && <Button variant="secondary" label="My period ended today" onPress={onEnded} />}
      {showStarted && <Button label="My period started today" onPress={onStarted} />}
      {message && (
        <BText variant="caption" color={phaseColors.menstrual.ink}>
          {message}
        </BText>
      )}
    </View>
  );
}

function EncouragementCard({ enc }: { enc: Encouragement }) {
  return (
    <View style={styles.encouragement}>
      <View style={styles.row}>
        <Ionicons name="heart-outline" size={14} color={palette.lavender} />
        <BText variant="caption" color={palette.lavender}>
          Today&rsquo;s encouragement
        </BText>
      </View>
      <BText variant="verse" color={palette.mist}>
        “{enc.text}”
      </BText>
      {enc.reference && (
        <BText variant="caption" color={palette.lavender}>
          {enc.reference}
        </BText>
      )}
      <BText variant="body" color={palette.lavenderSoft}>
        {enc.reflection}
      </BText>
    </View>
  );
}

const styles = StyleSheet.create({
  ringWrap: { alignItems: 'center', paddingVertical: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  phaseDot: { width: 10, height: 10, borderRadius: 5, marginRight: space.xs },
  panel: {
    backgroundColor: palette.white,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.md,
  },
  encouragement: {
    backgroundColor: palette.dusk,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: {
    backgroundColor: palette.white,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.xs,
    flexBasis: '47%',
    flexGrow: 1,
  },
});
