import type { TextStyle } from 'react-native';

import { colors } from './colors';

export const fontSize = {
  caption: 12,
  body: 16,
  subtitle: 18,
  title: 22,
  heading: 28,
  /** Big, short text such as the initials in the profile avatar. */
  display: 36,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

/** Ready-made text styles. Spread them into a StyleSheet: `{ ...typography.body }`. */
export const typography = {
  display: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  heading: {
    fontSize: fontSize.heading,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  title: {
    fontSize: fontSize.title,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.subtitle,
    fontWeight: fontWeight.medium,
    color: colors.text,
  },
  body: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.regular,
    color: colors.text,
  },
  caption: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.regular,
    color: colors.textMuted,
  },
  button: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.medium,
  },
} as const satisfies Record<string, TextStyle>;
