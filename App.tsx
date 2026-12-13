/**
 * Root component: sets up the providers every screen needs.
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { persistor, store } from './src/app/store';
import { Loader } from './src/components';
import { AppNavigator, getNavigationTheme } from './src/navigation';
import { ThemeProvider, useTheme } from './src/theme';

/**
 * The part of the app that changes with the theme. It's a separate component
 * because `useTheme()` only works *inside* <ThemeProvider>.
 */
function ThemedNavigation() {
  const theme = useTheme();
  return (
    <>
      {/* Status bar icons: dark on the light theme, light on the dark theme. */}
      <StatusBar
        barStyle={theme.scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <NavigationContainer theme={getNavigationTheme(theme)}>
        {/* Restores the saved login, then shows Login or the main tabs. */}
        <AppNavigator />
      </NavigationContainer>
    </>
  );
}

function App() {
  return (
    // Provider makes the Redux store available to every screen below it.
    <Provider store={store}>
      {/* ThemeProvider reads the saved Light/Dark choice from the store, so it
          goes inside Provider. It wraps PersistGate so the loading spinner
          is themed too. */}
      <ThemeProvider>
        {/* Shows a spinner until saved favourites and the theme choice are
            loaded from the phone, so no screen shows the wrong data. */}
        <PersistGate loading={<Loader />} persistor={persistor}>
          <SafeAreaProvider>
            <ThemedNavigation />
          </SafeAreaProvider>
        </PersistGate>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
