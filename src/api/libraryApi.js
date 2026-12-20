export function createLibraryApi({ baseUrl = '' } = {}) {
  async function requestJson(path, options = {}) {
    const response = await fetch(
      `${baseUrl}${path}`,
      options,
    )

    let result

    try {
      result = await response.json()
    } catch {
      throw new Error(
        `Respuesta no válida del servidor (HTTP ${response.status})`,
      )
    }

    if (!response.ok) {
      throw new Error(
        result.error ?? `Error HTTP ${response.status}`,
      )
    }

    return result
  }

  async function queryGraphql(query, variables, signal) {
    const result = await requestJson('/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
      signal,
    })

    if (result.errors?.length) {
      throw new Error(result.errors[0].message)
    }

    if (!result.data) {
      throw new Error('Respuesta GraphQL sin datos')
    }

    return result.data
  }

  return {
    // REST

    getUsers({ signal } = {}) {
      return requestJson('/api/users', { signal })
    },

    getUser(userId, { signal } = {}) {
      return requestJson(
        `/api/users/${encodeURIComponent(userId)}`,
        { signal },
      )
    },

    // GraphQL

    async getGenres({ signal } = {}) {
      const result = await queryGraphql(`
        query GetGenres {
          genres {
            id
            name
            bookCount
          }
        }
      `, {}, signal)

      return result.genres
    },

    async getBooks(
      { genreId, availableOnly = false },
      { signal } = {},
    ) {
      const result = await queryGraphql(`
        query GetBooks(
          $genreId: ID!
          $availableOnly: Boolean!
        ) {
          books(
            genreId: $genreId
            limit: 10
            availableOnly: $availableOnly
          ) {
            id
            title
            author
            isbn
            genreId
            genreName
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
      `, {
        genreId,
        availableOnly,
      }, signal)

      return result.books
    },
  }
}

export const libraryApi = createLibraryApi()