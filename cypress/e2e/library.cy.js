/* global cy, describe, it, expect */

function registerGraphqlAliases() {
  cy.intercept('POST', '/graphql', (request) => {
    const query = request.body?.query ?? ''

    if (query.includes('GetGenres')) {
      request.alias = 'genres'
    }

    if (query.includes('GetBooks')) {
      request.alias = 'books'
    }
  })
}

describe('Lecturas para Todos - Flujos principales', () => {
  it('E2E-01: accede al catálogo y consulta GraphQL', () => {
    registerGraphqlAliases()

    cy.visit('/')

    cy.location('pathname').should('eq', '/catalogo')

    cy.wait('@genres')
      .its('response.statusCode')
      .should('eq', 200)

    cy.wait('@books')
      .its('response.statusCode')
      .should('eq', 200)

    cy.contains('h1', 'Catálogo de libros').should('be.visible')

    cy.get('[data-cy="book-card"]')
      .should('have.length', 10)

    cy.contains(
      '[data-cy="book-card"]',
      'El jardín de los recuerdos',
    ).within(() => {
      cy.contains('Elena Vargas').should('be.visible')
      cy.contains(/ISBN: \d{13}/).should('be.visible')
      cy.contains('María González').should('be.visible')

      cy.get('[data-cy="available-copies"]')
        .should('have.text', '1')
    })
  })

  it('E2E-02: filtra libros por género literario', () => {
    registerGraphqlAliases()

    cy.visit('/catalogo')
    cy.wait('@genres')
    cy.wait('@books')

    cy.get('[data-cy="genre-select"]')
      .select('misterio')

    cy.wait('@books').then(({ request, response }) => {
      expect(request.body.variables.genreId)
        .to.equal('misterio')

      expect(response.statusCode).to.equal(200)
    })

    cy.get('[data-cy="book-card"]')
      .should('have.length', 5)

    cy.contains('La habitación cerrada')
      .should('be.visible')

    cy.get('[data-cy="genre-select"]')
      .select('ciencia-ficcion')

    cy.wait('@books').then(({ request }) => {
      expect(request.body.variables.genreId)
        .to.equal('ciencia-ficcion')
    })

    cy.get('[data-cy="book-card"]')
      .should('have.length', 5)

    cy.contains('Más allá de Orión')
      .should('be.visible')
  })

  it('E2E-03: muestra solamente libros disponibles', () => {
    registerGraphqlAliases()

    cy.visit('/catalogo')
    cy.wait('@genres')
    cy.wait('@books')

    cy.contains(
      '[data-cy="book-card"]',
      'Cartas de invierno',
    ).should('contain.text', 'Sin copias disponibles')

    cy.get('[data-cy="available-only"]').check()

    cy.wait('@books').then(({ request }) => {
      expect(request.body.variables.availableOnly)
        .to.equal(true)
    })

    cy.contains(
      '[data-cy="book-card"]',
      'Cartas de invierno',
    ).should('not.exist')

    cy.get('[data-cy="available-copies"]').each(($copy) => {
      expect(Number($copy.text())).to.be.greaterThan(0)
    })

    cy.get('[data-cy="book-card"]')
      .its('length')
      .should('be.lte', 10)

    cy.get('[data-cy="available-only"]').uncheck()

    cy.wait('@books')

    cy.contains(
      '[data-cy="book-card"]',
      'Cartas de invierno',
    ).should('exist')
  })

  it('E2E-04: consulta usuarios y préstamos mediante REST', () => {
    cy.intercept('GET', '/api/users').as('users')

    cy.intercept(
      'GET',
      '/api/users/*',
    ).as('userDetail')

    cy.visit('/usuarios')

    cy.wait('@users')
      .its('response.statusCode')
      .should('eq', 200)

    cy.get('[data-cy="user-card"]')
      .should('have.length', 6)

    cy.contains(
      '[data-cy="user-card"]',
      'María González',
    ).within(() => {
      cy.get('[data-cy="user-detail-link"]').click()
    })

    cy.wait('@userDetail')
      .its('response.statusCode')
      .should('eq', 200)

    cy.location('pathname')
      .should('eq', '/usuarios/u01')

    cy.get('[data-cy="loan-card"]')
      .should('have.length', 2)

    cy.contains('Activo').should('be.visible')
    cy.contains('Devuelto').should('be.visible')
    cy.contains('05/12/2026').should('be.visible')
    cy.contains('28/11/2026').should('be.visible')

    cy.get('[data-cy="back-to-users"]').click()

    cy.location('pathname').should('eq', '/usuarios')
  })

  it('E2E-05: navega desde un libro al prestatario', () => {
    registerGraphqlAliases()

    cy.intercept(
      'GET',
      '/api/users/u01',
    ).as('borrower')

    cy.visit('/catalogo')

    cy.wait('@genres')
    cy.wait('@books')

    cy.contains(
      '[data-cy="book-card"]',
      'El jardín de los recuerdos',
    ).within(() => {
      cy.contains('a', 'María González').click()
    })

    cy.wait('@borrower')
      .its('response.statusCode')
      .should('eq', 200)

    cy.location('pathname')
      .should('eq', '/usuarios/u01')

    cy.contains('h1', 'María González').should('be.visible')

    cy.get('[data-cy="loan-card"]')
      .should('have.length', 2)
  })

  it('E2E-06: funciona correctamente en pantalla móvil', () => {
    cy.viewport(390, 844)

    registerGraphqlAliases()

    cy.visit('/catalogo')

    cy.wait('@genres')
    cy.wait('@books')

    cy.get('[data-cy="genre-select"]')
      .should('be.visible')

    cy.document().then((document) => {
      expect(
        document.documentElement.scrollWidth,
      ).to.be.lte(
        document.documentElement.clientWidth + 1,
      )
    })

    cy.get('[data-cy="genre-select"]')
      .select('misterio')

    cy.wait('@books')

    cy.get('[data-cy="book-card"]')
      .should('have.length', 5)

    cy.get('[data-cy="nav-users"]').click()

    cy.get('[data-cy="user-card"]')
      .should('have.length', 6)
  })
})