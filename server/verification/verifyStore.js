import assert from 'node:assert/strict'
import { once } from 'node:events'

import { createApp } from '../app.js'

import {
  createLibraryApi,
} from '../../src/api/libraryApi.js'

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

const server = createApp().listen(0, '127.0.0.1')

await once(server, 'listening')

const baseUrl =
  `http://127.0.0.1:${server.address().port}`

const api = createLibraryApi({ baseUrl })
const store = createLibraryStore(api)

let passed = 0

async function verify(name, callback) {
  await callback()
  passed += 1
  console.log(`[OK] ${name}`)
}

try {
  await verify('Redux: estado inicial', () => {
    const state = store.getState()

    assert.equal(state.catalog.genresStatus, 'idle')
    assert.equal(state.catalog.genreId, null)
    assert.equal(state.users.status, 'idle')
  })

  await verify('GraphQL: carga de generos en Redux', async () => {
    const pending = store.dispatch(fetchGenres())

    assert.equal(
      store.getState().catalog.genresStatus,
      'loading',
    )

    await pending.unwrap()

    const catalog = store.getState().catalog

    assert.equal(catalog.genresStatus, 'succeeded')
    assert.equal(catalog.genres.length, 3)
    assert.equal(catalog.genreId, 'narrativa')
  })

  await verify('GraphQL: carga del catalogo', async () => {
    await store.dispatch(fetchBooks()).unwrap()

    const catalog = store.getState().catalog

    assert.equal(catalog.booksStatus, 'succeeded')
    assert.equal(catalog.books.length, 10)

    assert.ok(
      catalog.books.every(
        (book) => book.genreId === 'narrativa',
      ),
    )
  })

  await verify('Redux: cambio de genero', async () => {
    store.dispatch(setGenre('misterio'))

    assert.equal(
      store.getState().catalog.booksStatus,
      'idle',
    )

    await store.dispatch(fetchBooks()).unwrap()

    const catalog = store.getState().catalog

    assert.equal(catalog.genreId, 'misterio')
    assert.equal(catalog.books.length, 5)

    assert.ok(
      catalog.books.every(
        (book) => book.genreId === 'misterio',
      ),
    )
  })

  await verify('Redux: filtro de disponibilidad', async () => {
    store.dispatch(setGenre('narrativa'))
    store.dispatch(setAvailableOnly(true))

    await store.dispatch(fetchBooks()).unwrap()

    const catalog = store.getState().catalog

    assert.equal(catalog.availableOnly, true)

    assert.ok(
      catalog.books.every(
        (book) => book.availableCopies > 0,
      ),
    )

    assert.ok(catalog.books.length <= 10)
  })

  await verify('REST: carga de usuarios en Redux', async () => {
    const pending = store.dispatch(fetchUsers())

    assert.equal(
      store.getState().users.status,
      'loading',
    )

    await pending.unwrap()

    const users = store.getState().users

    assert.equal(users.status, 'succeeded')
    assert.equal(users.items.length, 6)
  })

  await verify('REST: detalle de usuario', async () => {
    await store.dispatch(
      fetchUserDetail('u01'),
    ).unwrap()

    const users = store.getState().users

    assert.equal(users.detailStatus, 'succeeded')
    assert.equal(users.detail.id, 'u01')
    assert.equal(users.detail.totalLoanCount, 2)
    assert.equal(users.detail.activeLoanCount, 1)
  })

  await verify('Redux: gestion de error HTTP 404', async () => {
    const result = await store.dispatch(
      fetchUserDetail('invalid'),
    )

    assert.equal(
      result.meta.requestStatus,
      'rejected',
    )

    const users = store.getState().users

    assert.equal(users.detailStatus, 'failed')
    assert.equal(users.detail, null)
    assert.equal(
      users.detailError,
      'Usuario no encontrado',
    )
  })

  await verify('Redux: recuperacion despues de error', async () => {
    await store.dispatch(
      fetchUserDetail('u06'),
    ).unwrap()

    const users = store.getState().users

    assert.equal(users.detailStatus, 'succeeded')
    assert.equal(users.detailError, null)
    assert.equal(users.detail.totalLoanCount, 0)
  })

  await verify('Redux: descartar respuestas desactualizadas', async () => {
    let resolveOld
    let resolveNew

    const controlledApi = {
      getGenres: async () => [
        { id: 'old', name: 'Anterior' },
        { id: 'new', name: 'Nuevo' },
      ],

      getBooks: ({ genreId }) =>
        new Promise((resolve) => {
          if (genreId === 'old') {
            resolveOld = resolve
          } else {
            resolveNew = resolve
          }
        }),
    }

    const raceStore = createLibraryStore(controlledApi)

    await raceStore.dispatch(fetchGenres()).unwrap()

    const oldRequest = raceStore.dispatch(fetchBooks())

    raceStore.dispatch(setGenre('new'))

    const newRequest = raceStore.dispatch(fetchBooks())

    await Promise.resolve()

    resolveOld([{ id: 'obsolete' }])
    await oldRequest

    assert.equal(
      raceStore.getState().catalog.booksStatus,
      'loading',
    )

    assert.deepEqual(
      raceStore.getState().catalog.books,
      [],
    )

    resolveNew([{ id: 'current' }])
    await newRequest.unwrap()

    assert.deepEqual(
      raceStore.getState().catalog.books,
      [{ id: 'current' }],
    )
  })

  console.log(`\nVerificaciones Redux aprobadas: ${passed}`)
  console.log('Integracion frontend-backend validada.')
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