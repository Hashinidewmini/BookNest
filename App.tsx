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

import { store } from './src/app/store';
import { AppNavigator, navigationTheme } from './src/navigation';

function App() {
  return (
    // Provider makes the Redux store available to every screen below it.
    <Provider store={store}>
      <SafeAreaProvider>
        {/* The app only has a light theme, so the status bar always uses dark icons. */}
        <StatusBar barStyle="dark-content" />
        <NavigationContainer theme={navigationTheme}>
          {/* Restores the saved login, then shows Login or the main tabs. */}
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
