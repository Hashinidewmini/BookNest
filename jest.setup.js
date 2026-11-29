/* eslint-env jest */
// Jest has no real phone screen, so safe-area insets don't exist.
// The library ships an official mock that pretends there is a screen.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
