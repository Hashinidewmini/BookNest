/**
 * Design tokens.
 *
 * Values that are the same in light and dark (spacing, radius, sizes, font
 * sizes) are plain exports. Colours and text styles depend on the theme, so
 * they come from `useTheme()` or `makeStyles(...)` instead. There is no fixed
 * `colors` export on purpose: it would ignore the Light/Dark setting.
 */
export { radius } from './radius';
export { sizes } from './sizes';
export { spacing } from './spacing';
export { fontSize, fontWeight } from './typography';

export { darkColors, lightColors } from './colors';
export type { ColorName, Palette } from './colors';
export { darkTheme, lightTheme, themes } from './createTheme';
export type { ColorScheme, Theme } from './createTheme';
export { makeStyles } from './makeStyles';
export { resolveColorScheme, ThemeProvider, useTheme } from './ThemeProvider';
export {
  selectThemeMode,
  setThemeMode,
  themeReducer,
  type ThemeMode,
  type ThemeState,
} from './themeSlice';
