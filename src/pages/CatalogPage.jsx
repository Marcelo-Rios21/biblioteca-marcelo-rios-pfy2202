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
      <h1 className="font-display text-4xl font-semibold tracking-tight text-library-950 sm:text-5xl">
        Catálogo de libros
      </h1>

      {genresStatus === 'idle' ||
       genresStatus === 'loading' ? (
        <div className="mt-6">
          <LoadingState message="Cargando géneros..." />
        </div>
      ) : genresStatus === 'failed' ? (
        <div className="mt-6">
          <ErrorState
            message={genresError}
            onRetry={() => dispatch(fetchGenres())}
          />
        </div>
      ) : genres.length === 0 ? (
        <div className="mt-6">
          <EmptyState message="No hay géneros registrados." />
        </div>
      ) : (
        <>
          <div className="my-7 flex flex-col gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <label
                htmlFor="genre-select"
                className="mb-2 block text-sm font-semibold text-library-950"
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
                className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm"
              >
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name} ({genre.bookCount})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 rounded-xl bg-library-50 px-4 py-3 text-sm font-medium text-library-950">
              <input
                type="checkbox"
                data-cy="available-only"
                checked={availableOnly}
                onChange={(event) =>
                  dispatch(setAvailableOnly(event.target.checked))
                }
                className="h-5 w-5 accent-library-700"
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
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <p
                  data-cy="book-count"
                  aria-live="polite"
                  className="text-sm font-semibold text-library-950"
                >
                  {books.length} libros mostrados
                </p>

                <p className="text-xs text-stone-500">
                  Máximo 10 libros por género
                </p>
              </div>

              <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}