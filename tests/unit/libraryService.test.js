import {
  describe,
  expect,
  test,
} from '@jest/globals'

import { books } from '../../server/data/mockData.js'

import {
  getGenres,
  getBooksByGenre,
  getBookById,
  getUsers,
  getUserById,
} from '../../server/services/libraryService.js'

describe('Servicio bibliotecario', () => {
  test('devuelve los tres géneros y sus cantidades', () => {
    expect(getGenres()).toEqual([
      {
        id: 'narrativa',
        name: 'Narrativa',
        bookCount: 12,
      },
      {
        id: 'misterio',
        name: 'Misterio',
        bookCount: 5,
      },
      {
        id: 'ciencia-ficcion',
        name: 'Ciencia ficción',
        bookCount: 5,
      },
    ])
  })

  test('limita el resultado a diez libros', () => {
    expect(
      getBooksByGenre({
        genreId: 'narrativa',
        limit: 100,
      }),
    ).toHaveLength(10)
  })

  test('respeta un límite inferior a diez', () => {
    expect(
      getBooksByGenre({
        genreId: 'narrativa',
        limit: 3,
      }),
    ).toHaveLength(3)
  })

  test('normaliza límites no enteros', () => {
    expect(
      getBooksByGenre({
        genreId: 'narrativa',
        limit: 2.5,
      }),
    ).toHaveLength(10)
  })

  test('normaliza límites negativos', () => {
    expect(
      getBooksByGenre({
        genreId: 'narrativa',
        limit: -1,
      }),
    ).toEqual([])
  })

  test('devuelve una lista vacía sin género seleccionado', () => {
    expect(getBooksByGenre()).toEqual([])
  })

  test('filtra libros por género literario', () => {
    const result = getBooksByGenre({
      genreId: 'misterio',
    })

    expect(result).toHaveLength(5)

    expect(
      result.every(
        (book) => book.genreId === 'misterio',
      ),
    ).toBe(true)
  })

  test('filtra exclusivamente libros disponibles', () => {
    const result = getBooksByGenre({
      genreId: 'narrativa',
      availableOnly: true,
    })

    expect(
      result.every(
        (book) => book.availableCopies > 0,
      ),
    ).toBe(true)

    expect(
      result.some((book) => book.id === 'b02'),
    ).toBe(false)
  })

  test('calcula disponibilidad parcial', () => {
    const book = getBookById('b01')

    expect(book.totalCopies).toBe(3)
    expect(book.loanedCopies).toBe(2)
    expect(book.availableCopies).toBe(1)
    expect(book.activeBorrowers).toHaveLength(2)
  })

  test('detecta libros sin copias disponibles', () => {
    const book = getBookById('b02')

    expect(book.availableCopies).toBe(0)
    expect(book.loanedCopies).toBe(1)
  })

  test('excluye préstamos devueltos del cálculo de disponibilidad', () => {
    const book = getBookById('b03')

    expect(book.loanedCopies).toBe(0)
    expect(book.availableCopies).toBe(4)
    expect(book.activeBorrowers).toEqual([])
  })

  test('devuelve null para un libro inexistente', () => {
    expect(getBookById('invalid')).toBeNull()
  })

  test('lista los seis usuarios registrados', () => {
    const result = getUsers()

    expect(result).toHaveLength(6)

    expect(
      result.every(
        (user) => Array.isArray(user.loans),
      ),
    ).toBe(true)
  })

  test('incluye préstamos activos y devueltos del usuario', () => {
    const user = getUserById('u01')

    expect(user.totalLoanCount).toBe(2)
    expect(user.activeLoanCount).toBe(1)

    expect(user.loans).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          status: 'ACTIVE',
          returnedAt: null,
        }),
        expect.objectContaining({
          status: 'RETURNED',
          returnedAt: '2026-11-28',
        }),
      ]),
    )
  })

  test('admite usuarios sin préstamos', () => {
    const user = getUserById('u06')

    expect(user.totalLoanCount).toBe(0)
    expect(user.activeLoanCount).toBe(0)
    expect(user.loans).toEqual([])
  })

  test('devuelve null para usuarios inexistentes', () => {
    expect(getUserById('invalid')).toBeNull()
  })

  test('mantiene consistencia entre las copias y los préstamos', () => {
    const activeLoans = getUsers().reduce(
      (total, user) => total + user.activeLoanCount,
      0,
    )

    const loanedCopies = books.reduce(
      (total, book) =>
        total + getBookById(book.id).loanedCopies,
      0,
    )

    expect(activeLoans).toBe(7)
    expect(loanedCopies).toBe(activeLoans)
  })
})