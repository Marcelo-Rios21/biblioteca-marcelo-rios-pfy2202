import { jest } from '@jest/globals'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'

import App from '../../src/App.jsx'

import {
  createLibraryStore,
} from '../../src/store/store.js'

import {
  getGenres,
  getBooksByGenre,
  getUsers,
  getUserById,
} from '../../server/services/libraryService.js'

export function createMockApi() {
  return {
    getGenres: jest.fn(
      async () => getGenres(),
    ),

    getBooks: jest.fn(
      async (filters) => getBooksByGenre(filters),
    ),

    getUsers: jest.fn(
      async () => getUsers(),
    ),

    getUser: jest.fn(async (id) => {
      const user = getUserById(id)

      if (!user) {
        throw new Error('Usuario no encontrado')
      }

      return user
    }),
  }
}

export function deferred() {
  let resolve
  let reject

  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })

  return {
    promise,
    resolve,
    reject,
  }
}

export function renderApplication({
  path = '/',
  api = createMockApi(),
} = {}) {
  const store = createLibraryStore(api)
  const user = userEvent.setup()

  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )

  return {
    ...view,
    store,
    api,
    user,
  }
}