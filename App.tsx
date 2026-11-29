/**
 * Root component: sets up the providers every screen needs.
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator, navigationTheme } from './src/navigation';

// Temporary: flip to `true` to see the logged-in tabs.
// This will be replaced by the auth state from Redux later.
const IS_LOGGED_IN = false;

function App() {
  return (
    <SafeAreaProvider>
      {/* The app only has a light theme, so the status bar always uses dark icons. */}
      <StatusBar barStyle="dark-content" />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator isLoggedIn={IS_LOGGED_IN} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
