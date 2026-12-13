import { darkColors, lightColors, type Palette } from './colors';
import { radius } from './radius';
import { sizes } from './sizes';
import { spacing } from './spacing';
import { fontSize, fontWeight, makeTypography } from './typography';

/** The two looks the app can have. */
export type ColorScheme = 'light' | 'dark';

/**
 * Builds every design token for one colour scheme. Only `colors` and
 * `typography` (which contains text colours) differ between light and dark.
 * Spacing, sizes and so on are the same in both.
 */
function createTheme(scheme: ColorScheme) {
  const colors: Palette = scheme === 'dark' ? darkColors : lightColors;
  return {
    scheme,
    colors,
    typography: makeTypography(colors),
    spacing,
    radius,
    sizes,
    fontSize,
    fontWeight,
  };
}

/** Everything a style needs: `theme.colors.text`, `theme.spacing.md`, ... */
export type Theme = ReturnType<typeof createTheme>;

/**
 * Built once, here. Every screen shares these two objects, so
 * `makeStyles` can cache styles per theme (see makeStyles.ts).
 */
export const lightTheme: Theme = createTheme('light');
export const darkTheme: Theme = createTheme('dark');

export const themes: Record<ColorScheme, Theme> = {
  light: lightTheme,
  dark: darkTheme,
};
