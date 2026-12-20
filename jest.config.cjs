module.exports = {
  testEnvironment: 'node',

  extensionsToTreatAsEsm: ['.jsx'],

  testMatch: [
    '<rootDir>/tests/**/*.test.js',
    '<rootDir>/tests/**/*.test.jsx',
  ],

  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          [
            '@babel/preset-env',
            {
              targets: { node: 'current' },
              modules: false,
            },
          ],
          [
            '@babel/preset-react',
            { runtime: 'automatic' },
          ],
        ],
      },
    ],
  },

  setupFiles: [
    '<rootDir>/tests/setup/polyfills.js',
  ],

  clearMocks: true,
  restoreMocks: true,

  coverageProvider: 'babel',
  coverageDirectory: 'coverage/jest',

  coverageReporters: [
    'text',
    'html',
    'lcov',
    'json-summary',
  ],

  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    'server/**/*.js',

    '!src/main.jsx',
    '!server/index.js',
    '!server/verification/**',
  ],

  coverageThreshold: {
    global: {
      statements: 95,
      branches: 95,
      functions: 95,
      lines: 95,
    },
  },
}