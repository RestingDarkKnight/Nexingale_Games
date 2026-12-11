/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // Whole-game tests render every round; on a cold 2-core CI runner one took >5 s (Jest's default).
  testTimeout: 20_000,
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|@trading-arena/.*|standard-navigation)',
  ],
};
