import { Pressable, StyleSheet } from 'react-native';

import { palette, radius, space } from '@/theme/tokens';

import { BText } from './Typography';

type Variant = 'primary' | 'secondary' | 'quiet';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
};

export function Button({ label, onPress, variant = 'primary' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed]}>
      <BText variant="label" color={variant === 'quiet' ? palette.muted : palette.night} style={styles.text}>
        {label}
      </BText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    alignItems: 'center',
  },
  primary: { backgroundColor: palette.bloom },
  secondary: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.hairline },
  quiet: { backgroundColor: 'transparent', paddingVertical: space.sm },
  pressed: { opacity: 0.8 },
  text: { fontSize: 15 },
});
