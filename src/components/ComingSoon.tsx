import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { palette, radius, space } from '@/theme/tokens';

import { Screen } from './Screen';
import { BText } from './Typography';

type Props = {
  title: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  headline: string;
  body: string;
};

/** Placeholder for tabs whose features arrive in later build phases. */
export function ComingSoon({ title, icon, headline, body }: Props) {
  return (
    <Screen>
      <BText variant="hero">{title}</BText>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={28} color={palette.dusk} />
        </View>
        <BText variant="title" style={styles.center}>
          {headline}
        </BText>
        <BText variant="body" color={palette.muted} style={styles.center}>
          {body}
        </BText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.white,
    borderRadius: radius.lg,
    padding: space.xl,
    alignItems: 'center',
    gap: space.sm,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: palette.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  center: { textAlign: 'center' },
});
