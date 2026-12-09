import { Text, type TextProps } from 'react-native';

import { palette, type as typeScale } from '@/theme/tokens';

type Variant = keyof typeof typeScale;

type Props = TextProps & { variant?: Variant; color?: string };

/** The only text component screens should use, so type stays consistent. */
export function BText({ variant = 'body', color = palette.night, style, ...rest }: Props) {
  return <Text {...rest} style={[typeScale[variant], { color }, style]} />;
}
