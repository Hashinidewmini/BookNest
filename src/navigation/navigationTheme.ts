import {
  DarkTheme,
  DefaultTheme,
  type Theme as NavigationTheme,
} from '@react-navigation/native';

import { darkTheme, lightTheme, type Theme } from '../theme';

/**
 * React Navigation's own look (headers, tab bar, screen background),
 * recoloured with one of our themes. It starts from React Navigation's
 * light or dark theme, so anything we don't set still fits.
 */
function buildNavigationTheme(
  base: NavigationTheme,
  { colors }: Theme,
): NavigationTheme {
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };
}

// Built once: NavigationContainer gets the same object until the theme changes.
const lightNavigationTheme = buildNavigationTheme(DefaultTheme, lightTheme);
const darkNavigationTheme = buildNavigationTheme(DarkTheme, darkTheme);

/** The navigation theme that matches our current theme. */
export function getNavigationTheme(theme: Theme): NavigationTheme {
  return theme.scheme === 'dark' ? darkNavigationTheme : lightNavigationTheme;
}
