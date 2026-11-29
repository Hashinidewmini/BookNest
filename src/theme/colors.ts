/**
 * Colour palette. Every colour in the app comes from here.
 * Names describe the colour's *job* (e.g. `textMuted`), not its look,
 * so the palette can change without renaming anything.
 *
 * Style: black for main actions, orange as the accent (e-reader feel).
 * White text on orange is hard to read, so orange is used with dark text
 * (`onAccent`) or for decoration (borders, spinners), never under white text.
 */
export const colors = {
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
} as const;

export type ColorName = keyof typeof colors;
