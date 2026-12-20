const baseConfig = require('./jest.config.cjs')

module.exports = {
  ...baseConfig,

  testMatch: [
    '<rootDir>/tests/unit/**/*.test.js',
    '<rootDir>/tests/components/**/*.test.jsx',
  ],

  coverageDirectory: 'coverage/unit',

  coverageThreshold: {
    global: {
      statements: 71,
      branches: 71,
      functions: 71,
      lines: 71,
    },
  },
}