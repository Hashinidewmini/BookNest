/* eslint-env jest */
// Jest has no real phone screen, so safe-area insets don't exist.
// The library ships an official mock that pretends there is a screen.
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Keychain is native code, so Jest can't use the real one. This fake keeps
// entries in memory (a Map, one entry per `service`) and has the same
// functions our app calls. Tests can check what was saved through it.
jest.mock('react-native-keychain', () => {
  const entries = new Map();
  const serviceOf = options => options?.service ?? 'default';
  return {
    setGenericPassword: jest.fn(async (username, password, options) => {
      const service = serviceOf(options);
      entries.set(service, { username, password, service, storage: 'mock' });
      return { service, storage: 'mock' };
    }),
    getGenericPassword: jest.fn(
      async options => entries.get(serviceOf(options)) ?? false,
    ),
    resetGenericPassword: jest.fn(async options =>
      entries.delete(serviceOf(options)),
    ),
  };
});

// AsyncStorage is native code too. The library ships an official in-memory
// fake (including `createAsyncStorage`), so redux-persist works in tests.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);
