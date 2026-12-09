/**
 * Bloom design tokens: Lavender & Dusk.
 * Every color, font, size and radius in the app comes from here.
 */

export const palette = {
  mist: '#F6F2FB', // app background
  white: '#FFFFFF', // cards
  lavenderSoft: '#EDE5F7', // subtle fills
  lavender: '#C9B6E8', // soft accent
  bloom: '#A98BDB', // primary
  dusk: '#3B3266', // encouragement card
  night: '#2E2650', // text
  muted: '#7A6F9B', // secondary text
  hairline: '#DCD2EE', // borders
} as const;

export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

/** Each phase has a color (rings, calendar) and a deeper ink for text on light surfaces. */
export const phaseColors: Record<Phase, { color: string; ink: string; label: string }> = {
  menstrual: { color: '#D88BA8', ink: '#9E4E6D', label: 'Menstrual' },
  follicular: { color: '#9FB4E6', ink: '#4F6AA8', label: 'Follicular' },
  ovulation: { color: '#E9C27F', ink: '#8A6420', label: 'Ovulation' },
  luteal: { color: '#A98BDB', ink: '#6E55A8', label: 'Luteal' },
};

export const fonts = {
  display: 'Fraunces_500Medium',
  body: 'Nunito_400Regular',
  bodySemibold: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
} as const;

export const type = {
  hero: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  verse: { fontFamily: fonts.display, fontSize: 17, lineHeight: 25 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 } as const;
