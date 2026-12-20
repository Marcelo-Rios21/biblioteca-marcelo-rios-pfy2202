import { defineConfig } from 'cypress'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const registerCoverage = require(
  '@cypress/code-coverage/task',
)

export default defineConfig({
  video: false,
  screenshotOnRunFailure: true,

  viewportWidth: 1440,
  viewportHeight: 900,

  defaultCommandTimeout: 10000,

  e2e: {
    baseUrl: 'http://127.0.0.1:5174',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    testIsolation: true,

    setupNodeEvents(on, config) {
      registerCoverage(on, config)

      return config
    },
  },
})