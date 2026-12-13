import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * The user's Appearance choice on the Profile screen.
 * - `system`: follow the phone's own dark-mode setting (the default)
 * - `light` / `dark`: always use that look
 *
 * This slice is saved to AsyncStorage with redux-persist (see app/persist.ts),
 * so the choice is remembered after the app closes.
 */
export type ThemeMode = 'system' | 'light' | 'dark';

export type ThemeState = {
  mode: ThemeMode;
};

const initialState: ThemeState = {
  mode: 'system',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
});

export const { setThemeMode } = themeSlice.actions;
export const themeReducer = themeSlice.reducer;

// Like the favourites selectors, this only needs its own part of the state.
type StateWithTheme = { theme: ThemeState };

export const selectThemeMode = (state: StateWithTheme) => state.theme.mode;
