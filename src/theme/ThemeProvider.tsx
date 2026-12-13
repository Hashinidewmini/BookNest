import React, { createContext, useContext, useEffect } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { useAppSelector } from '../app/hooks';
import {
  type ColorScheme,
  lightTheme,
  type Theme,
  themes,
} from './createTheme';
import { selectThemeMode, type ThemeMode } from './themeSlice';

/**
 * Holds the current theme for every component below <ThemeProvider>.
 * The default value is the light theme: a component rendered without a
 * provider (for example in a small test) still gets working colours.
 */
const ThemeContext = createContext<Theme>(lightTheme);

/**
 * Works out which look to show.
 * `system` follows the phone; the phone can answer `null` (unknown), and
 * then light is used.
 */
export function resolveColorScheme(
  mode: ThemeMode,
  systemScheme: string | null | undefined,
): ColorScheme {
  if (mode !== 'system') {
    return mode;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

/** Gives every screen the theme picked on Profile (or the phone's, for System). */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useAppSelector(selectThemeMode);
  // The phone's setting. React re-renders this component when it changes.
  const systemScheme = useColorScheme();
  const theme = themes[resolveColorScheme(mode, systemScheme)];

  // Tell Android too, so native parts we don't draw ourselves (keyboard,
  // system dialogs) match. 'auto' means "follow the phone" again.
  useEffect(() => {
    Appearance.setColorScheme(mode === 'system' ? 'auto' : mode);
  }, [mode]);

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

/** The current theme: `const { colors, spacing } = useTheme();` */
export function useTheme(): Theme {
  return useContext(ThemeContext);
}
