import {
  afterAll,
  beforeAll,
  describe,
  expect,
  test,
} from '@jest/globals'

import { once } from 'node:events'
import { createApp } from '../../server/app.js'

let server
let baseUrl

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1')

  await once(server, 'listening')

  baseUrl = `http://127.0.0.1:${server.address().port}`
})

afterAll(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error)
        } else {
          resolve()
        }
      })
    })
  }
})

async function request(path, options = {}) {
  const response = await fetch(
    `${baseUrl}${path}`,
    options,
  )

  return {
    status: response.status,
    body: await response.json(),
  }
}

function graphqlRequest(query, variables = {}, operationName) {
  return request('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables,
      operationName,
    }),
  })
}

describe('Integración REST', () => {
  test('comprueba el estado del servidor', async () => {
    const result = await request('/api/health')

    expect(result.status).toBe(200)
    expect(result.body.status).toBe('ok')
  })

  test('lista los usuarios con sus préstamos', async () => {
    const result = await request('/api/users')

    expect(result.status).toBe(200)
    expect(result.body).toHaveLength(6)

    expect(result.body.every((user) => Array.isArray(user.loans))).toBe(true)
  })

  test('consulta el detalle de un usuario', async () => {
    const result = await request('/api/users/u01')

    expect(result.status).toBe(200)
    expect(result.body.id).toBe('u01')
    expect(result.body.totalLoanCount).toBe(2)
    expect(result.body.activeLoanCount).toBe(1)
  })

  test('retorna HTTP 404 para usuarios inexistentes', async () => {
    const result = await request('/api/users/invalid')

    expect(result.status).toBe(404)

    expect(result.body.error).toBe(
      'Usuario no encontrado',
    )
  })

  test('no permite crear usuarios', async () => {
    const result = await request('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Usuario nuevo',
      }),
    })

    expect(result.status).toBe(404)
    expect(result.body.error).toBe('Endpoint no disponible')
  })
})

describe('Integración GraphQL', () => {
  test('consulta los géneros literarios', async () => {
    const result = await graphqlRequest(`
      query {
        genres {
          id
          name
          bookCount
        }
      }
    `)

    expect(result.status).toBe(200)
    expect(result.body.errors).toBeUndefined()
    expect(result.body.data.genres).toHaveLength(3)
  })

  test('respeta el máximo de diez libros por género', async () => {
    const result = await graphqlRequest(`
      query GetBooks($genre: ID!) {
        books(genreId: $genre, limit: 100) {
          id
          genreId
        }
      }
    `, {
      genre: 'narrativa',
    }, 'GetBooks')

    expect(result.body.errors).toBeUndefined()
    expect(result.body.data.books).toHaveLength(10)

    expect(
      result.body.data.books.every(
        (book) => book.genreId === 'narrativa',
      ),
    ).toBe(true)
  })

  test('filtra libros con copias disponibles', async () => {
    const result = await graphqlRequest(`
      query {
        books(
          genreId: "narrativa"
          availableOnly: true
        ) {
          availableCopies
        }
      }
    `)

    expect(result.body.errors).toBeUndefined()

    expect(
      result.body.data.books.every(
        (book) => book.availableCopies > 0,
      ),
    ).toBe(true)
  })

  test('devuelve copias y usuarios prestatarios', async () => {
    const result = await graphqlRequest(`
      query {
        book(id: "b01") {
          totalCopies
          loanedCopies
          availableCopies
          activeBorrowers {
            loanId
            userName
          }
        }
      }
    `)

    expect(result.body.data.book).toMatchObject({
      totalCopies: 3,
      loanedCopies: 2,
      availableCopies: 1,
    })

    expect(
      result.body.data.book.activeBorrowers,
    ).toHaveLength(2)
  })

  test('rechaza solicitudes sin consulta', async () => {
    const result = await graphqlRequest('')

    expect(result.status).toBe(400)
    expect(result.body.errors).toHaveLength(1)

    const emptyRequest = await request('/graphql', {
      method: 'POST',
    })

    expect(emptyRequest.status).toBe(400)
  })

  test('no expone mutaciones GraphQL', async () => {
    const result = await graphqlRequest(`
      mutation {
        createUser
      }
    `)

    expect(result.body.errors.length).toBeGreaterThan(0)
  })

  test('devuelve null para libros inexistentes', async () => {
    const result = await graphqlRequest(`
      query {
        book(id: "invalid") {
          id
        }
      }
    `)

    expect(result.body.errors).toBeUndefined()
    expect(result.body.data.book).toBeNull()
  })
})