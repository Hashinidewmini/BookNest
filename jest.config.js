module.exports = {
  preset: '@react-native/jest-preset',
  // Jest normally skips transforming node_modules. These packages ship modern
  // JS/TS that must be transformed, so they are let through.
  transformIgnorePatterns: [
    'node_modules/(?!(\\.pnpm/|((jest-)?react-native|@react-native(-community)?|@react-native-vector-icons|@react-navigation|@reduxjs|react-redux|immer|@react-native-async-storage)/))',
  ],
  // Runs before every test file (mocks for native modules).
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Font files can't be loaded in Jest, so swap them for an empty object.
  moduleNameMapper: {
    '\\.(ttf)$': '<rootDir>/__mocks__/file-mock.js',
  },
};
