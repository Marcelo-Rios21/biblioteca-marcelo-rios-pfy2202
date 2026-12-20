/* global beforeEach, cy */

import '@cypress/code-coverage/support'

beforeEach(() => {
  cy.intercept(
    {
      url: '**/api/**',
      middleware: true,
    },
    (request) => {
      delete request.headers['if-none-match']
      delete request.headers['if-modified-since']

      request.on('before:response', (response) => {
        response.headers['cache-control'] = 'no-store'
      })
    },
  )
})