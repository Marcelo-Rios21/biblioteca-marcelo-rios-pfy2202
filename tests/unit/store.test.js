import {
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'

import {
  createLibraryStore,
} from '../../src/store/store.js'

import {
  fetchGenres,
  fetchBooks,
  setGenre,
  setAvailableOnly,
} from '../../src/store/catalogSlice.js'

import {
  fetchUsers,
  fetchUserDetail,
} from '../../src/store/usersSlice.js'

function deferred() {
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

function makeApi() {
  return {
    getGenres: jest.fn().mockResolvedValue([
      { id: 'narrativa', name: 'Narrativa' },
      { id: 'misterio', name: 'Misterio' },
    ]),

    getBooks: jest.fn().mockImplementation(
      async ({ genreId }) => [
        { id: `${genreId}-book` },
      ],
    ),

    getUsers: jest.fn().mockResolvedValue([
      { id: 'u01', name: 'Usuario uno' },
    ]),

    getUser: jest.fn().mockImplementation(
      async (id) => ({ id }),
    ),
  }
}

describe('Redux: catálogo', () => {
  test('inicia con estado vacío y no consulta libros sin género', async () => {
    const api = makeApi()
    const store = createLibraryStore(api)

    const state = store.getState()

    expect(state.catalog.genreId).toBeNull()
    expect(state.catalog.booksStatus).toBe('idle')

    const result = await store.dispatch(fetchBooks())

    expect(result.meta.condition).toBe(true)
    expect(api.getBooks).not.toHaveBeenCalled()
  })

  test('carga géneros y selecciona el primero', async () => {
    const store = createLibraryStore(makeApi())

    const pending = store.dispatch(fetchGenres())

    expect(
      store.getState().catalog.genresStatus,
    ).toBe('loading')

    await pending.unwrap()

    expect(
      store.getState().catalog.genresStatus,
    ).toBe('succeeded')

    expect(
      store.getState().catalog.genreId,
    ).toBe('narrativa')
  })

  test('conserva un género válido al actualizar géneros', async () => {
    const store = createLibraryStore(makeApi())

    await store.dispatch(fetchGenres()).unwrap()

    store.dispatch(setGenre('misterio'))

    await store.dispatch(fetchGenres()).unwrap()

    expect(
      store.getState().catalog.genreId,
    ).toBe('misterio')
  })

  test('maneja el error de géneros y permite recuperarse', async () => {
    const api = makeApi()

    api.getGenres.mockRejectedValueOnce(
      new Error('Error de géneros'),
    )

    const store = createLibraryStore(api)

    await store.dispatch(fetchGenres())

    expect(
      store.getState().catalog.genresStatus,
    ).toBe('failed')

    expect(
      store.getState().catalog.genresError,
    ).toBe('Error de géneros')

    await store.dispatch(fetchGenres()).unwrap()

    expect(
      store.getState().catalog.genresError,
    ).toBeNull()
  })

  test('maneja una colección de géneros vacía', async () => {
    const api = makeApi()

    api.getGenres.mockResolvedValueOnce([])

    const store = createLibraryStore(api)

    await store.dispatch(fetchGenres()).unwrap()

    expect(
      store.getState().catalog.genreId,
    ).toBeNull()

    expect(
      store.getState().catalog.genres,
    ).toEqual([])
  })

  test('aplica filtros y conserva resultados al repetir el mismo filtro', async () => {
    const api = makeApi()
    const store = createLibraryStore(api)

    await store.dispatch(fetchGenres()).unwrap()
    await store.dispatch(fetchBooks()).unwrap()

    store.dispatch(setGenre('narrativa'))
    store.dispatch(setAvailableOnly(false))

    expect(
      store.getState().catalog.booksStatus,
    ).toBe('succeeded')

    store.dispatch(setGenre('misterio'))
    store.dispatch(setAvailableOnly(true))

    expect(
      store.getState().catalog.books,
    ).toEqual([])

    expect(
      store.getState().catalog.booksStatus,
    ).toBe('idle')

    await store.dispatch(fetchBooks()).unwrap()

    expect(api.getBooks).toHaveBeenLastCalledWith(
      {
        genreId: 'misterio',
        availableOnly: true,
      },
      { signal: expect.anything() },
    )
  })

  test('maneja errores de libros y recupera el catálogo', async () => {
    const api = makeApi()
    const store = createLibraryStore(api)

    await store.dispatch(fetchGenres()).unwrap()

    api.getBooks.mockRejectedValueOnce(
      new Error('Error de libros'),
    )

    await store.dispatch(fetchBooks())

    expect(
      store.getState().catalog.booksStatus,
    ).toBe('failed')

    expect(
      store.getState().catalog.booksError,
    ).toBe('Error de libros')

    await store.dispatch(fetchBooks()).unwrap()

    expect(
      store.getState().catalog.booksStatus,
    ).toBe('succeeded')
  })

  test('evita solicitudes duplicadas de géneros y libros', async () => {
    const api = makeApi()
    const genres = deferred()
    const books = deferred()

    api.getGenres.mockReturnValueOnce(genres.promise)
    api.getBooks.mockReturnValueOnce(books.promise)

    const store = createLibraryStore(api)

    const firstGenres = store.dispatch(fetchGenres())
    const duplicateGenres = await store.dispatch(fetchGenres())

    expect(duplicateGenres.meta.condition).toBe(true)

    genres.resolve([{ id: 'narrativa' }])
    await firstGenres.unwrap()

    const firstBooks = store.dispatch(fetchBooks())
    const duplicateBooks = await store.dispatch(fetchBooks())

    expect(duplicateBooks.meta.condition).toBe(true)

    books.resolve([{ id: 'b01' }])
    await firstBooks.unwrap()

    expect(api.getGenres).toHaveBeenCalledTimes(1)
    expect(api.getBooks).toHaveBeenCalledTimes(1)
  })

  test.each(['fulfilled', 'rejected'])(
    'ignora resultados desactualizados de libros: %s',
    async (status) => {
      const api = makeApi()
      const store = createLibraryStore(api)

      await store.dispatch(fetchGenres()).unwrap()

      const previous = deferred()
      const current = deferred()

      api.getBooks
        .mockReturnValueOnce(previous.promise)
        .mockReturnValueOnce(current.promise)

      const previousRequest = store.dispatch(fetchBooks())

      store.dispatch(setGenre('misterio'))

      const currentRequest = store.dispatch(fetchBooks())

      if (status === 'fulfilled') {
        previous.resolve([{ id: 'obsolete' }])
      } else {
        previous.reject(new Error('Error anterior'))
      }

      await previousRequest

      expect(
        store.getState().catalog.booksStatus,
      ).toBe('loading')

      current.resolve([{ id: 'current' }])

      await currentRequest.unwrap()

      expect(
        store.getState().catalog.books,
      ).toEqual([{ id: 'current' }])
    },
  )
})

describe('Redux: usuarios y préstamos', () => {
  test('carga los usuarios mediante un estado asíncrono', async () => {
    const store = createLibraryStore(makeApi())

    const pending = store.dispatch(fetchUsers())

    expect(store.getState().users.status).toBe('loading')

    await pending.unwrap()

    expect(
      store.getState().users.status,
    ).toBe('succeeded')

    expect(
      store.getState().users.items,
    ).toHaveLength(1)
  })

  test('maneja errores de usuarios y permite reintentar', async () => {
    const api = makeApi()
    const store = createLibraryStore(api)

    api.getUsers.mockRejectedValueOnce(
      new Error('Error de usuarios'),
    )

    await store.dispatch(fetchUsers())

    expect(store.getState().users.status).toBe('failed')

    expect(
      store.getState().users.error,
    ).toBe('Error de usuarios')

    await store.dispatch(fetchUsers()).unwrap()

    expect(
      store.getState().users.status,
    ).toBe('succeeded')
  })

  test('carga el detalle individual de un usuario', async () => {
    const store = createLibraryStore(makeApi())

    const pending = store.dispatch(fetchUserDetail('u01'))

    expect(
      store.getState().users.detailStatus,
    ).toBe('loading')

    await pending.unwrap()

    expect(
      store.getState().users.detail,
    ).toEqual({ id: 'u01' })
  })

  test('maneja errores de detalle y permite recuperar otro usuario', async () => {
    const api = makeApi()

    api.getUser.mockRejectedValueOnce(
      new Error('Usuario no encontrado'),
    )

    const store = createLibraryStore(api)

    await store.dispatch(fetchUserDetail('invalid'))

    expect(
      store.getState().users.detailStatus,
    ).toBe('failed')

    expect(
      store.getState().users.detailError,
    ).toBe('Usuario no encontrado')

    await store.dispatch(
      fetchUserDetail('u01'),
    ).unwrap()

    expect(
      store.getState().users.detailError,
    ).toBeNull()
  })

  test('evita solicitudes duplicadas de usuarios y detalles', async () => {
    const api = makeApi()
    const users = deferred()
    const detail = deferred()

    api.getUsers.mockReturnValueOnce(users.promise)
    api.getUser.mockReturnValueOnce(detail.promise)

    const store = createLibraryStore(api)

    const firstUsers = store.dispatch(fetchUsers())
    const duplicateUsers = await store.dispatch(fetchUsers())

    expect(duplicateUsers.meta.condition).toBe(true)

    users.resolve([])
    await firstUsers.unwrap()

    const firstDetail = store.dispatch(fetchUserDetail('u01'))

    const duplicateDetail = await store.dispatch(
      fetchUserDetail('u01'),
    )

    expect(duplicateDetail.meta.condition).toBe(true)

    detail.resolve({ id: 'u01' })
    await firstDetail.unwrap()

    expect(api.getUsers).toHaveBeenCalledTimes(1)
    expect(api.getUser).toHaveBeenCalledTimes(1)
  })

  test.each(['fulfilled', 'rejected'])(
    'ignora detalles de usuarios desactualizados: %s',
    async (status) => {
      const api = makeApi()
      const store = createLibraryStore(api)

      const previous = deferred()
      const current = deferred()

      api.getUser
        .mockReturnValueOnce(previous.promise)
        .mockReturnValueOnce(current.promise)

      const previousRequest = store.dispatch(
        fetchUserDetail('u01'),
      )

      const currentRequest = store.dispatch(
        fetchUserDetail('u02'),
      )

      if (status === 'fulfilled') {
        previous.resolve({ id: 'u01' })
      } else {
        previous.reject(new Error('Error anterior'))
      }

      await previousRequest

      expect(
        store.getState().users.detailStatus,
      ).toBe('loading')

      current.resolve({ id: 'u02' })

      await currentRequest.unwrap()

      expect(
        store.getState().users.detail,
      ).toEqual({ id: 'u02' })
    },
  )
})