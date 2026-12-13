import React from 'react';
import { Text, useColorScheme } from 'react-native';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import { ProfileScreen } from '../src/features/profile/screens/ProfileScreen';
import {
  darkColors,
  lightColors,
  type Palette,
  resolveColorScheme,
  setThemeMode,
  themeReducer,
  ThemeProvider,
  type ThemeMode,
  useTheme,
} from '../src/theme';

const emily = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
};

// React Native's Jest setup replaces useColorScheme with a mock that says
// 'light'. Tests change it to pretend the phone is in dark mode.
const mockedColorScheme = jest.mocked(useColorScheme);

afterEach(() => {
  mockedColorScheme.mockReturnValue('light');
});

describe('themeSlice', () => {
  test('starts on "system" (follow the phone)', () => {
    expect(themeReducer(undefined, { type: 'init' })).toEqual({
      mode: 'system',
    });
  });

  test('setThemeMode saves the choice', () => {
    const state = themeReducer(undefined, setThemeMode('dark'));
    expect(state.mode).toBe('dark');
  });
});

describe('resolveColorScheme', () => {
  test.each<[ThemeMode, string | null, string]>([
    ['system', 'light', 'light'],
    ['system', 'dark', 'dark'],
    ['system', null, 'light'], // phone doesn't say: use light
    ['light', 'dark', 'light'], // the user's choice wins over the phone
    ['dark', 'light', 'dark'],
  ])('mode %s + phone %s → %s', (mode, phone, expected) => {
    expect(resolveColorScheme(mode, phone)).toBe(expected);
  });
});

describe('palettes', () => {
  test('light and dark have a colour for every job', () => {
    expect(Object.keys(darkColors).sort()).toEqual(
      Object.keys(lightColors).sort(),
    );
  });

  // WCAG contrast ratio between two "#RRGGBB" colours (1 to 21).
  function contrast(a: string, b: string) {
    // How bright one colour channel ("RR", "GG" or "BB") looks to the eye.
    const channel = (hex: string, start: number) => {
      const c = parseInt(hex.slice(start, start + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (hex: string) =>
      0.2126 * channel(hex, 1) +
      0.7152 * channel(hex, 3) +
      0.0722 * channel(hex, 5);
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  // Text colour + what it sits on. 4.5:1 is the WCAG AA minimum for normal
  // text. Disabled buttons are left out: WCAG doesn't require contrast there.
  const pairs: [keyof Palette, keyof Palette][] = [
    ['text', 'background'],
    ['text', 'surface'],
    ['textMuted', 'background'],
    ['textMuted', 'surface'],
    ['onPrimary', 'primary'],
    ['onAccent', 'accent'],
    ['error', 'surface'],
    ['error', 'background'],
    ['success', 'surface'],
  ];

  test.each([
    ['light', lightColors],
    ['dark', darkColors],
  ] as const)('%s palette: text is readable (at least 4.5:1)', (_, colors) => {
    for (const [text, behind] of pairs) {
      const ratio = contrast(colors[text], colors[behind]);
      // The message names the pair if one ever fails.
      expect({ pair: `${text} on ${behind}`, ok: ratio >= 4.5 }).toEqual({
        pair: `${text} on ${behind}`,
        ok: true,
      });
    }
  });
});

describe('ThemeProvider', () => {
  /** Shows which theme the components below the provider receive. */
  function SchemeProbe() {
    return <Text>{useTheme().scheme}</Text>;
  }

  async function renderWithMode(mode: ThemeMode) {
    const store = makeStore();
    store.dispatch(setThemeMode(mode));
    await render(
      <Provider store={store}>
        <ThemeProvider>
          <SchemeProbe />
        </ThemeProvider>
      </Provider>,
    );
  }

  test('without a provider, components get the light theme', async () => {
    await render(<SchemeProbe />);
    expect(screen.getByText('light')).toBeOnTheScreen();
  });

  test('"System" follows the phone in dark mode', async () => {
    mockedColorScheme.mockReturnValue('dark');
    await renderWithMode('system');
    expect(screen.getByText('dark')).toBeOnTheScreen();
  });

  test('"Light" stays light even when the phone is dark', async () => {
    mockedColorScheme.mockReturnValue('dark');
    await renderWithMode('light');
    expect(screen.getByText('light')).toBeOnTheScreen();
  });
});

describe('Profile Appearance setting', () => {
  async function renderProfile() {
    const store = makeStore({
      auth: { user: emily, token: 'tok', status: 'ready' },
    });
    await render(
      <Provider store={store}>
        <ThemeProvider>
          <ProfileScreen />
        </ThemeProvider>
      </Provider>,
    );
    return store;
  }

  test('"System" is checked at first', async () => {
    await renderProfile();

    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Dark' })).not.toBeChecked();
  });

  test('pressing "Dark" saves the choice and recolours the screen', async () => {
    const store = await renderProfile();
    const name = screen.getByText('Emily Johnson');
    expect(name).toHaveStyle({ color: lightColors.text });

    await userEvent.setup().press(screen.getByRole('radio', { name: 'Dark' }));

    expect(store.getState().theme.mode).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'System' })).not.toBeChecked();
    // The same text is now drawn with the dark theme's text colour.
    expect(screen.getByText('Emily Johnson')).toHaveStyle({
      color: darkColors.text,
    });
  });
});
