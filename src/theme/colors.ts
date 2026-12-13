/**
 * Colour palettes. Every colour in the app comes from here.
 * Names describe the colour's *job* (e.g. `textMuted`), not its look,
 * so each palette can choose its own values without renaming anything.
 *
 * Style: black for main actions, orange as the accent (e-reader feel).
 * White text on orange is hard to read, so orange is used with dark text
 * (`onAccent`) or for decoration (borders, spinners), never under white text.
 *
 * Screens never import a palette directly. They get the current one from
 * `useTheme()` (or `makeStyles`), so they follow the Light/Dark setting.
 */
export const lightColors = {
  primary: '#141414',
  primaryPressed: '#3A3A3A',
  onPrimary: '#FFFFFF',

  accent: '#FF9900',
  accentPressed: '#E68A00',
  onAccent: '#141414',

  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfacePressed: '#F0ECE6',

  text: '#141414',
  textMuted: '#5F6670',
  border: '#D9D4CC',

  error: '#B3261E',
  success: '#2E7D32',

  disabled: '#D6D3CE',
  onDisabled: '#6F6B66',

  transparent: 'transparent',
};

/** The job of each colour, e.g. `'textMuted'`. */
export type ColorName = keyof typeof lightColors;

/** A full palette: one colour for every job. */
export type Palette = Record<ColorName, string>;

/**
 * Dark palette: the same jobs as the light one, with values for a dark screen.
 * `satisfies Palette` makes TypeScript complain if a colour is missing here.
 *
 * - Background is a warm near-black (not pure black), matching the paper-like light theme.
 * - `primary` flips: main buttons are light with dark text.
 * - The orange accent stays the same: it already has dark text on top.
 * - `error` and `success` are lighter so they are readable on the dark background.
 *
 * Contrast for every text colour is checked in __tests__/theme.test.tsx.
 */
export const darkColors = {
  primary: '#F2EFEA',
  primaryPressed: '#D6D1C9',
  onPrimary: '#141414',

  accent: '#FF9900',
  accentPressed: '#FFAD33',
  onAccent: '#141414',

  background: '#121110',
  surface: '#1E1C1A',
  surfacePressed: '#2A2724',

  text: '#F2EFEA',
  textMuted: '#A9A39B',
  border: '#3D3934',

  error: '#F2B8B5',
  success: '#81C995',

  disabled: '#3A3632',
  onDisabled: '#A39D95',

  transparent: 'transparent',
} satisfies Palette;
