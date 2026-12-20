import {
  books,
  genres,
  users,
  loans,
} from '../data/mockData.js'

export function getGenres() {
  return genres.map((genre) => ({
    ...genre,
    bookCount: books.filter(
      (book) => book.genreId === genre.id,
    ).length,
  }))
}

function enrichBook(book) {
  const activeLoans = loans.filter(
    (loan) =>
      loan.bookId === book.id && loan.returnedAt === null,
  )

  return {
    ...book,
    genreName: genres.find(
      (genre) => genre.id === book.genreId,
    ).name,
    loanedCopies: activeLoans.length,
    availableCopies: book.totalCopies - activeLoans.length,

    activeBorrowers: activeLoans.map((loan) => {
      const user = users.find(
        (item) => item.id === loan.userId,
      )

      return {
        loanId: loan.id,
        userId: user.id,
        userName: user.name,
        loanDate: loan.loanDate,
        dueDate: loan.dueDate,
      }
    }),
  }
}

export function getBooksByGenre({
  genreId,
  limit = 10,
  availableOnly = false,
} = {}) {
  const safeLimit = Number.isInteger(limit)
    ? Math.min(10, Math.max(0, limit))
    : 10

  return books
    .filter((book) => book.genreId === genreId)
    .map(enrichBook)
    .filter(
      (book) => !availableOnly || book.availableCopies > 0,
    )
    .slice(0, safeLimit)
}

export function getBookById(bookId) {
  const book = books.find((item) => item.id === bookId)

  return book ? enrichBook(book) : null
}

function enrichUser(user) {
  const userLoans = loans
    .filter((loan) => loan.userId === user.id)
    .map((loan) => {
      const book = books.find(
        (item) => item.id === loan.bookId,
      )

      return {
        id: loan.id,
        loanDate: loan.loanDate,
        dueDate: loan.dueDate,
        returnedAt: loan.returnedAt,
        status: loan.returnedAt === null
          ? 'ACTIVE'
          : 'RETURNED',
        book: {
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
        },
      }
    })

  return {
    ...user,
    loans: userLoans,
    activeLoanCount: userLoans.filter(
      (loan) => loan.status === 'ACTIVE',
    ).length,
    totalLoanCount: userLoans.length,
  }
}

export function getUsers() {
  return users.map(enrichUser)
}

export function getUserById(userId) {
  const user = users.find((item) => item.id === userId)

  return user ? enrichUser(user) : null
}