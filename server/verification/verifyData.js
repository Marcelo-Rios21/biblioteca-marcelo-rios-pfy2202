import assert from 'node:assert/strict'

import {
  books,
  genres,
  users,
  loans,
} from '../data/mockData.js'

import {
  getGenres,
  getBooksByGenre,
  getBookById,
  getUsers,
  getUserById,
} from '../services/libraryService.js'

let passed = 0

function verify(name, callback) {
  callback()
  passed += 1
  console.log(`[OK] ${name}`)
}

verify('Cantidad de datos mock', () => {
  assert.equal(genres.length, 3)
  assert.equal(books.length, 22)
  assert.equal(users.length, 6)
  assert.equal(loans.length, 9)
})

verify('Identificadores e ISBN unicos', () => {
  assert.equal(
    new Set(books.map((book) => book.id)).size,
    books.length,
  )

  assert.equal(
    new Set(books.map((book) => book.isbn)).size,
    books.length,
  )

  assert.ok(
    books.every((book) => /^\d{13}$/.test(book.isbn)),
  )
})

verify('Integridad de referencias', () => {
  for (const book of books) {
    assert.ok(
      genres.some((genre) => genre.id === book.genreId),
    )
  }

  for (const loan of loans) {
    assert.ok(
      users.some((user) => user.id === loan.userId),
    )

    assert.ok(
      books.some((book) => book.id === loan.bookId),
    )

    assert.ok(loan.dueDate >= loan.loanDate)

    if (loan.returnedAt !== null) {
      assert.ok(loan.returnedAt >= loan.loanDate)
    }
  }
})

verify('Listado de generos', () => {
  const result = getGenres()

  assert.equal(result.length, 3)

  assert.equal(
    result.find(
      (genre) => genre.id === 'narrativa',
    ).bookCount,
    12,
  )
})

verify('Limite maximo de diez libros por genero', () => {
  assert.equal(
    getBooksByGenre({
      genreId: 'narrativa',
      limit: 100,
    }).length,
    10,
  )
})

verify('Filtrado correcto por genero', () => {
  const result = getBooksByGenre({
    genreId: 'misterio',
  })

  assert.equal(result.length, 5)

  assert.ok(
    result.every(
      (book) => book.genreId === 'misterio',
    ),
  )
})

verify('Copias disponibles y prestadas consistentes', () => {
  for (const book of books) {
    const result = getBookById(book.id)

    assert.ok(result.availableCopies >= 0)

    assert.equal(
      result.availableCopies + result.loanedCopies,
      result.totalCopies,
    )

    assert.equal(
      result.activeBorrowers.length,
      result.loanedCopies,
    )
  }
})

verify('Libro con disponibilidad parcial', () => {
  const result = getBookById('b01')

  assert.equal(result.totalCopies, 3)
  assert.equal(result.loanedCopies, 2)
  assert.equal(result.availableCopies, 1)
})

verify('Libro sin copias disponibles', () => {
  assert.equal(getBookById('b02').availableCopies, 0)
})

verify('Filtro de libros disponibles', () => {
  const result = getBooksByGenre({
    genreId: 'narrativa',
    availableOnly: true,
  })

  assert.ok(result.length <= 10)

  assert.ok(
    result.every((book) => book.availableCopies > 0),
  )

  assert.equal(
    result.some((book) => book.id === 'b02'),
    false,
  )
})

verify('Prestamos activos y devueltos', () => {
  const user = getUserById('u01')

  assert.equal(user.totalLoanCount, 2)
  assert.equal(user.activeLoanCount, 1)

  assert.ok(
    user.loans.some(
      (loan) => loan.status === 'RETURNED',
    ),
  )

  assert.ok(
    user.loans.every(
      (loan) =>
        loan.book.title &&
        loan.book.author &&
        loan.book.isbn,
    ),
  )
})

verify('Usuario sin prestamos', () => {
  const user = getUserById('u06')

  assert.equal(user.totalLoanCount, 0)
  assert.deepEqual(user.loans, [])
})

verify('Consultas inexistentes', () => {
  assert.equal(getBookById('invalid'), null)
  assert.equal(getUserById('invalid'), null)

  assert.deepEqual(
    getBooksByGenre({ genreId: 'invalid' }),
    [],
  )
})

verify('Consistencia entre usuarios y prestamos activos', () => {
  const activeByUsers = getUsers().reduce(
    (total, user) => total + user.activeLoanCount,
    0,
  )

  const activeByBooks = books.reduce(
    (total, book) =>
      total + getBookById(book.id).loanedCopies,
    0,
  )

  assert.equal(activeByUsers, activeByBooks)
  assert.equal(activeByUsers, 7)
})

console.log(`\nVerificaciones aprobadas: ${passed}`)
console.log('Modelo de datos mock validado correctamente.')