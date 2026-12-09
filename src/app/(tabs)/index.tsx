import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CycleRing } from '@/components/CycleRing';
import { Screen } from '@/components/Screen';
import { BText } from '@/components/Typography';
import { encouragementFor, guidance } from '@/content/today';
import { estimatePhases, phaseForDay } from '@/domain/phases';
import { palette, radius, space } from '@/theme/tokens';

// Sample cycle until period logging arrives in Phase 2.
const SAMPLE = { day: 3, cycleLength: 28, periodLength: 5 };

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
  const ranges = estimatePhases(SAMPLE.cycleLength, SAMPLE.periodLength);
  const phase = phaseForDay(SAMPLE.day, ranges);
  const enc = encouragementFor(phase);
  const tips = guidance[phase];

  return (
    <Screen>
      <View>
        <BText variant="label" color={palette.muted}>
          {greeting()}
        </BText>
        <BText variant="hero">Be gentle with yourself today</BText>
      </View>

      <View style={styles.ringWrap}>
        <CycleRing day={SAMPLE.day} cycleLength={SAMPLE.cycleLength} ranges={ranges} />
      </View>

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

      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [styles.checkIn, pressed && { opacity: 0.85 }]}>
        <BText variant="label" color={palette.night} style={{ fontSize: 15 }}>
          How are you feeling today?
        </BText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  ringWrap: { alignItems: 'center', paddingVertical: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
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
  checkIn: {
    backgroundColor: palette.bloom,
    borderRadius: radius.pill,
    paddingVertical: space.md + 2,
    alignItems: 'center',
  },
});
