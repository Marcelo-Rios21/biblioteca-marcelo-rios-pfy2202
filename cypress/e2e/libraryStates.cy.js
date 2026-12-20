/* global cy, describe, it */

describe('Lecturas para Todos - Estados y recuperación', () => {
  it('E2E-07: recupera un error al consultar géneros', () => {
    let failed = false

    cy.intercept('POST', '/graphql', (request) => {
      if (
        !failed &&
        request.body?.query?.includes('GetGenres')
      ) {
        failed = true

        request.reply({
          statusCode: 200,
          body: {
            errors: [
              {
                message: 'Error simulado de géneros',
              },
            ],
          },
        })

        return
      }

      request.continue()
    })

    cy.visit('/catalogo')

    cy.get('[role="alert"]')
      .should('contain.text', 'Error simulado de géneros')

    cy.contains('button', 'Reintentar').click()

    cy.get('[data-cy="book-card"]')
      .should('have.length', 10)
  })

  it('E2E-08: recupera un error al consultar libros', () => {
    let failed = false

    cy.intercept('POST', '/graphql', (request) => {
      if (
        !failed &&
        request.body?.query?.includes('GetBooks')
      ) {
        failed = true

        request.reply({
          statusCode: 200,
          body: {
            errors: [
              {
                message: 'Error simulado de libros',
              },
            ],
          },
        })

        return
      }

      request.continue()
    })

    cy.visit('/catalogo')

    cy.get('[role="alert"]')
      .should('contain.text', 'Error simulado de libros')

    cy.contains('button', 'Reintentar').click()

    cy.get('[data-cy="book-card"]')
      .should('have.length', 10)
  })

  it('E2E-09: recupera un error en el servicio REST', () => {
    cy.intercept(
      {
        method: 'GET',
        url: '/api/users',
        times: 1,
      },
      {
        statusCode: 500,
        body: {
          error: 'Error simulado de usuarios',
        },
      },
    )

    cy.visit('/usuarios')

    cy.get('[role="alert"]')
      .should('contain.text', 'Error simulado de usuarios')

    cy.contains('button', 'Reintentar').click()

    cy.get('[data-cy="user-card"]')
      .should('have.length', 6)
  })

  it('E2E-10: informa cuando un usuario no existe', () => {
    cy.intercept(
      'GET',
      '/api/users/invalid',
    ).as('missingUser')

    cy.visit('/usuarios/invalid')

    cy.wait('@missingUser')
      .its('response.statusCode')
      .should('eq', 404)

    cy.get('[role="alert"]')
      .should('contain.text', 'Usuario no encontrado')

    cy.get('[data-cy="back-to-users"]').click()

    cy.get('[data-cy="user-card"]')
      .should('have.length', 6)
  })

  it('E2E-11: consulta un usuario sin préstamos', () => {
    cy.visit('/usuarios/u06')

    cy.contains('h1', 'Matías Herrera')
      .should('be.visible')

    cy.contains(
      'El usuario no tiene préstamos registrados.',
    ).should('be.visible')

    cy.get('[data-cy="loan-card"]')
      .should('not.exist')
  })

  it('E2E-12: permite volver desde una ruta inexistente', () => {
    cy.visit('/ruta-inexistente')

    cy.contains('h1', 'Página no encontrada')
      .should('be.visible')

    cy.contains('a', 'Volver al catálogo').click()

    cy.location('pathname')
      .should('eq', '/catalogo')

    cy.get('[data-cy="book-card"]')
      .should('have.length', 10)
  })

  it('E2E-13: informa cuando no hay libros disponibles', () => {
    cy.intercept('POST', '/graphql', (request) => {
      if (request.body?.query?.includes('GetBooks')) {
        request.reply({
          statusCode: 200,
          body: {
            data: {
              books: [],
            },
          },
        })

        return
      }

      request.continue()
    })

    cy.visit('/catalogo')

    cy.contains(
      'No hay libros para los filtros seleccionados.',
    ).should('be.visible')
  })

  it('E2E-14: informa cuando no hay usuarios registrados', () => {
    cy.intercept('GET', '/api/users', {
      statusCode: 200,
      body: [],
    })

    cy.visit('/usuarios')

    cy.contains(
      'No hay usuarios registrados.',
    ).should('be.visible')
  })

  it('E2E-15: recupera un error en el detalle del usuario', () => {
    cy.intercept(
      {
        method: 'GET',
        url: '/api/users/u01',
        times: 1,
      },
      {
        statusCode: 500,
        body: {
          error: 'Error simulado de detalle',
        },
      },
    )

    cy.visit('/usuarios/u01')

    cy.get('[role="alert"]')
      .should('contain.text', 'Error simulado de detalle')

    cy.contains('button', 'Reintentar').click()

    cy.contains('h1', 'María González')
      .should('be.visible')

    cy.get('[data-cy="loan-card"]')
      .should('have.length', 2)
  })
})