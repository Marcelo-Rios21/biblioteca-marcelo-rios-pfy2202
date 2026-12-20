import { buildSchema } from 'graphql'

import {
  getGenres,
  getBooksByGenre,
  getBookById,
} from '../services/libraryService.js'

export const schema = buildSchema(`
  type Genre {
    id: ID!
    name: String!
    bookCount: Int!
  }

  type Borrower {
    loanId: ID!
    userId: ID!
    userName: String!
    loanDate: String!
    dueDate: String!
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    genreId: ID!
    genreName: String!
    totalCopies: Int!
    loanedCopies: Int!
    availableCopies: Int!
    activeBorrowers: [Borrower!]!
  }

  type Query {
    genres: [Genre!]!

    books(
      genreId: ID!
      limit: Int! = 10
      availableOnly: Boolean! = false
    ): [Book!]!

    book(id: ID!): Book
  }
`)

export const rootValue = {
  genres: () => getGenres(),

  books: ({ genreId, limit, availableOnly }) =>
    getBooksByGenre({
      genreId,
      limit,
      availableOnly,
    }),

  book: ({ id }) => getBookById(id),
}