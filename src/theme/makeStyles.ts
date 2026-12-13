import {
  type ImageStyle,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import type { Theme } from './createTheme';
import { useTheme } from './ThemeProvider';

/** An object of named styles, like the one you pass to `StyleSheet.create`. */
type NamedStyles<T> = { [Name in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Like `StyleSheet.create`, but the styles are built from the current theme,
 * so they change when the user switches between light and dark.
 *
 * ```ts
 * const useStyles = makeStyles(({ colors, spacing }) => ({
 *   card: { backgroundColor: colors.surface, padding: spacing.md },
 * }));
 * // inside the component:
 * const styles = useStyles();
 * ```
 *
 * There are only two themes, so each style sheet is built at most twice and
 * then shared by every copy of the component (the `cache`).
 */
export function makeStyles<T extends NamedStyles<T>>(
  build: (theme: Theme) => T,
) {
  const cache = new Map<Theme, T>();

  return function useStyles(): T {
    const theme = useTheme();
    let styles = cache.get(theme);
    if (!styles) {
      styles = StyleSheet.create(build(theme));
      cache.set(theme, styles);
    }
    return styles;
  };
}
