import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { PhaseRange } from '@/domain/phases';
import { palette, phaseColors } from '@/theme/tokens';

import { BText } from './Typography';

type Props = {
  day: number;
  cycleLength: number;
  ranges: PhaseRange[];
  size?: number;
};

/** The cycle as a ring of phase-colored arcs, with a marker on today. */
export function CycleRing({ day, cycleLength, ranges, size = 200 }: Props) {
  const stroke = 14;
  const r = (size - stroke) / 2 - 6;
  const c = size / 2;
  const circumference = 2 * Math.PI * r;
  const gap = 4;

  // The whole ring is rotated -90deg (see styles.rotated) so day 1 starts at the top.
  // A late period parks the marker at the end of the ring.
  const markerDay = Math.min(day, cycleLength);
  const markerAngle = ((markerDay - 0.5) / cycleLength) * 2 * Math.PI;
  const mx = c + r * Math.cos(markerAngle);
  const my = c + r * Math.sin(markerAngle);
  const current = ranges.find((x) => day >= x.startDay && day <= x.endDay);

  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`Day ${day} of your cycle`}>
      <Svg width={size} height={size} style={styles.rotated}>
        {ranges.map((range) => {
          const start = ((range.startDay - 1) / cycleLength) * circumference;
          const length = ((range.endDay - range.startDay + 1) / cycleLength) * circumference;
          return (
            <Circle
              key={range.phase}
              cx={c}
              cy={c}
              r={r}
              fill="none"
              stroke={phaseColors[range.phase].color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${Math.max(length - gap - stroke, 1)} ${circumference}`}
              strokeDashoffset={-(start + (gap + stroke) / 2)}
            />
          );
        })}
        <Circle cx={mx} cy={my} r={11} fill={palette.mist} stroke={palette.night} strokeWidth={3} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        <BText variant="hero">Day {day}</BText>
        {current && (
          <BText variant="label" color={phaseColors[current.phase].ink}>
            {phaseColors[current.phase].label} phase
          </BText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  rotated: { transform: [{ rotate: '-90deg' }] },
});
