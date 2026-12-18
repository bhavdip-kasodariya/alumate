module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/tests/setup/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testPathIgnorePatterns: [
    '/node_modules/',
    '/tests/setup/',
    '/tests/fixtures/',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|@supabase)/)',
  ],
};
