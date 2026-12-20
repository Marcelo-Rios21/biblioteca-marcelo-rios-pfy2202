import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  fetchGenres,
  fetchBooks,
  setGenre,
  setAvailableOnly,
} from '../store/catalogSlice.js'

import BookCard from '../components/BookCard.jsx'

import {
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components/AsyncStates.jsx'

export default function CatalogPage() {
  const dispatch = useDispatch()

  const {
    genres,
    genreId,
    availableOnly,
    books,
    genresStatus,
    genresError,
    booksStatus,
    booksError,
  } = useSelector((state) => state.catalog)

  useEffect(() => {
    if (genresStatus === 'idle') {
      dispatch(fetchGenres())
    }
  }, [dispatch, genresStatus])

  useEffect(() => {
    if (genreId && booksStatus === 'idle') {
      dispatch(fetchBooks())
    }
  }, [dispatch, genreId, availableOnly, booksStatus])

  return (
    <section>
      <h1 className="text-3xl font-bold">
        Catálogo de libros
      </h1>

      {genresStatus === 'idle' ||
       genresStatus === 'loading' ? (
        <div className="mt-5">
          <LoadingState message="Cargando géneros..." />
        </div>
      ) : genresStatus === 'failed' ? (
        <div className="mt-5">
          <ErrorState
            message={genresError}
            onRetry={() => dispatch(fetchGenres())}
          />
        </div>
      ) : genres.length === 0 ? (
        <div className="mt-5">
          <EmptyState message="No hay géneros registrados." />
        </div>
      ) : (
        <>
          <div className="my-6 flex flex-wrap items-end gap-5 rounded-xl bg-white p-5">
            <div>
              <label
                htmlFor="genre-select"
                className="mb-2 block font-semibold"
              >
                Género literario
              </label>

              <select
                id="genre-select"
                data-cy="genre-select"
                value={genreId ?? ''}
                onChange={(event) =>
                  dispatch(setGenre(event.target.value))
                }
                className="rounded-lg border border-slate-300 bg-white p-3"
              >
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 py-3">
              <input
                type="checkbox"
                data-cy="available-only"
                checked={availableOnly}
                onChange={(event) =>
                  dispatch(setAvailableOnly(event.target.checked))
                }
              />

              Solo libros disponibles
            </label>
          </div>

          {booksStatus === 'idle' ||
           booksStatus === 'loading' ? (
            <LoadingState message="Cargando libros..." />
          ) : booksStatus === 'failed' ? (
            <ErrorState
              message={booksError}
              onRetry={() => dispatch(fetchBooks())}
            />
          ) : books.length === 0 ? (
            <EmptyState message="No hay libros para los filtros seleccionados." />
          ) : (
            <>
              <p
                data-cy="book-count"
                className="mb-4 text-sm text-slate-600"
              >
                {books.length} libros mostrados
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}