import assert from 'node:assert/strict'
import { once } from 'node:events'

import { createApp } from '../app.js'

const server = createApp().listen(0, '127.0.0.1')

await once(server, 'listening')

const baseUrl =
  `http://127.0.0.1:${server.address().port}`

let passed = 0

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

async function queryGraphql(query, variables = {}) {
  return request('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  })
}

async function verify(name, callback) {
  await callback()

  passed += 1
  console.log(`[OK] ${name}`)
}

try {
  await verify('REST: estado del servidor', async () => {
    const result = await request('/api/health')

    assert.equal(result.status, 200)
    assert.equal(result.body.status, 'ok')
  })

  await verify('REST: listado de usuarios', async () => {
    const result = await request('/api/users')

    assert.equal(result.status, 200)
    assert.equal(result.body.length, 6)

    assert.ok(
      result.body.every(
        (user) => Array.isArray(user.loans),
      ),
    )
  })

  await verify('REST: detalle de usuario', async () => {
    const result = await request('/api/users/u01')

    assert.equal(result.status, 200)
    assert.equal(result.body.totalLoanCount, 2)
    assert.equal(result.body.activeLoanCount, 1)

    assert.ok(
      result.body.loans.every(
        (loan) =>
          loan.book.title &&
          loan.book.author &&
          loan.book.isbn &&
          loan.loanDate &&
          loan.dueDate,
      ),
    )
  })

  await verify('REST: usuario inexistente', async () => {
    const result = await request('/api/users/invalid')

    assert.equal(result.status, 404)
  })

  await verify('REST: operaciones de escritura ausentes', async () => {
    const result = await request('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Usuario no permitido',
      }),
    })

    assert.equal(result.status, 404)
  })

  await verify('GraphQL: listado de generos', async () => {
    const result = await queryGraphql(`
      query {
        genres {
          id
          name
          bookCount
        }
      }
    `)

    assert.equal(result.status, 200)
    assert.equal(result.body.errors, undefined)
    assert.equal(result.body.data.genres.length, 3)
  })

  await verify('GraphQL: limite de diez libros', async () => {
    const result = await queryGraphql(`
      query($genreId: ID!) {
        books(genreId: $genreId, limit: 100) {
          id
          title
          author
          isbn
          genreId
        }
      }
    `, {
      genreId: 'narrativa',
    })

    assert.equal(result.body.errors, undefined)
    assert.equal(result.body.data.books.length, 10)

    assert.ok(
      result.body.data.books.every(
        (book) => book.genreId === 'narrativa',
      ),
    )
  })

  await verify('GraphQL: filtro de disponibilidad', async () => {
    const result = await queryGraphql(`
      query {
        books(
          genreId: "narrativa"
          availableOnly: true
        ) {
          id
          availableCopies
        }
      }
    `)

    assert.equal(result.body.errors, undefined)

    assert.ok(
      result.body.data.books.every(
        (book) => book.availableCopies > 0,
      ),
    )
  })

  await verify('GraphQL: detalle y usuarios prestatarios', async () => {
    const result = await queryGraphql(`
      query {
        book(id: "b01") {
          id
          totalCopies
          loanedCopies
          availableCopies
          activeBorrowers {
            loanId
            userId
            userName
            loanDate
            dueDate
          }
        }
      }
    `)

    assert.equal(result.body.errors, undefined)

    const book = result.body.data.book

    assert.equal(book.totalCopies, 3)
    assert.equal(book.loanedCopies, 2)
    assert.equal(book.availableCopies, 1)
    assert.equal(book.activeBorrowers.length, 2)
  })

  await verify('GraphQL: solicitud invalida', async () => {
    const result = await queryGraphql('')

    assert.equal(result.status, 400)
    assert.ok(result.body.errors.length > 0)
  })

  await verify('GraphQL: mutaciones no disponibles', async () => {
    const result = await queryGraphql(`
      mutation {
        createUser
      }
    `)

    assert.ok(result.body.errors.length > 0)
  })

  await verify('Consistencia REST y GraphQL', async () => {
    const rest = await request('/api/users')
    const expected = []
    const bookIds = new Set()

    for (const user of rest.body) {
      for (const loan of user.loans) {
        if (loan.status === 'ACTIVE') {
          expected.push(
            `${loan.id}:${user.id}:${loan.book.id}`,
          )

          bookIds.add(loan.book.id)
        }
      }
    }

    const actual = []

    for (const bookId of bookIds) {
      const result = await queryGraphql(`
        query($id: ID!) {
          book(id: $id) {
            id
            activeBorrowers {
              loanId
              userId
            }
          }
        }
      `, {
        id: bookId,
      })

      assert.equal(result.body.errors, undefined)

      const book = result.body.data.book

      for (const borrower of book.activeBorrowers) {
        actual.push(
          `${borrower.loanId}:${borrower.userId}:${book.id}`,
        )
      }
    }

    assert.equal(expected.length, 7)
    assert.deepEqual(actual.sort(), expected.sort())
  })

  console.log(`\nVerificaciones HTTP aprobadas: ${passed}`)
  console.log('Backend mock validado correctamente.')
} finally {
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