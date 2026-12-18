module.exports = {
  preset: '@react-native/jest-preset',
  resolver: '<rootDir>/jest-resolver.cjs',
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  setupFilesAfterEnv: ['./jest.setup.js'],
  modulePathIgnorePatterns: ['<rootDir>/lib/', '<rootDir>/example/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|react-native-(reanimated|worklets))/)',
  ],
};
