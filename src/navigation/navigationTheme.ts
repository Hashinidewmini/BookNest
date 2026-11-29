import { DefaultTheme, type Theme } from '@react-navigation/native';

import { colors } from '../theme';

/** React Navigation's default look, recoloured with our theme (headers, tab bar, screen background). */
export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};
