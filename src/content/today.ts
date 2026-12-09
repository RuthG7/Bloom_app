import type { Phase } from '@/theme/tokens';

/**
 * Starter content for the Today screen: one entry per phase.
 * DRAFT: every line here should be reviewed (health content by a clinician,
 * tone by you) before launch. Verses are from the World English Bible (public domain).
 */

export type Encouragement = {
  id: string;
  phase: Phase;
  faith: boolean;
  text: string;
  reference?: string;
  reflection: string;
};

export type Guidance = { body: string; mood: string; food: string; move: string };

export const encouragements: Encouragement[] = [
  {
    id: 'enc-menstrual-1',
    phase: 'menstrual',
    faith: true,
    text: 'Come to me, all you who labor and are heavily burdened, and I will give you rest.',
    reference: 'Matthew 11:28 (WEB)',
    reflection: "Rest isn't weakness. It's part of how you were made.",
  },
  {
    id: 'enc-follicular-1',
    phase: 'follicular',
    faith: true,
    text: 'I can do all things through Christ, who strengthens me.',
    reference: 'Philippians 4:13 (WEB)',
    reflection: 'Your energy may be rising. It is a good week to try something new.',
  },
  {
    id: 'enc-ovulation-1',
    phase: 'ovulation',
    faith: true,
    text: 'I will give thanks to you, for I am fearfully and wonderfully made.',
    reference: 'Psalm 139:14 (WEB)',
    reflection: 'Your body is doing quiet, amazing work. You were made with care.',
  },
  {
    id: 'enc-luteal-1',
    phase: 'luteal',
    faith: true,
    text: 'Casting all your worries on him, because he cares for you.',
    reference: '1 Peter 5:7 (WEB)',
    reflection: "If feelings run bigger this week, there's a real reason. You're not too much.",
  },
];

export const guidance: Record<Phase, Guidance> = {
  menstrual: {
    body: 'Extra rest is welcome',
    mood: 'Feeling tender is normal',
    food: 'Iron-rich foods help',
    move: 'A gentle stretch or walk',
  },
  follicular: {
    body: 'Energy often rises now',
    mood: 'You may feel brighter',
    food: 'Fresh, colorful meals',
    move: 'Great days to get active',
  },
  ovulation: {
    body: 'You may feel your strongest',
    mood: 'A social, confident time',
    food: 'Keep drinking water',
    move: 'Try something energetic',
  },
  luteal: {
    body: 'You may tire more easily',
    mood: 'Be patient with yourself',
    food: 'Steady snacks help moods',
    move: 'Yoga, walks, or rest',
  },
};

/** The big line at the top of Today. */
export const headlines: Record<Phase, string> = {
  menstrual: 'Be gentle with yourself today',
  follicular: 'Something fresh is blooming',
  ovulation: 'You were made with care',
  luteal: 'Slow down and be kind to yourself',
};

/** Shown before she has logged a period. */
export const welcomeEncouragement: Encouragement = encouragements[2];

export function encouragementFor(phase: Phase): Encouragement {
  return encouragements.find((e) => e.phase === phase) ?? encouragements[0];
}
