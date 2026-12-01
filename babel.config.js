module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // zod v4 uses `export * as name from '...'`, which the React Native preset
    // can't transform on its own. Without this, Metro fails with a 500 error.
    '@babel/plugin-transform-export-namespace-from',
  ],
};
