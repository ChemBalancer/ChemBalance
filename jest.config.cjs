module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  transform: { '^.+\\.(ts|tsx)$': ['ts-jest', {tsconfig:'tsconfig.json'}] },
  moduleFileExtensions: ['ts','tsx','js','jsx','json'],
};
