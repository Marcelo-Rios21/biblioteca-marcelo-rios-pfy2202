import { Link } from 'react-router'

import { formatDate } from '../utils/formatDate.js'

export default function BookCard({ book }) {
  const hasCopies = book.availableCopies > 0

  return (
    <article
      data-cy="book-card"
      className="flex min-w-0 flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-3">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            hasCopies
              ? 'bg-library-100 text-library-950'
              : 'bg-amber-100 text-amber-900'
          }`}
        >
          {hasCopies ? 'Disponible' : 'Sin copias disponibles'}
        </span>
      </div>

      <h2 className="font-display text-2xl font-semibold leading-tight text-library-950">
        {book.title}
      </h2>

      <p className="mt-2 text-sm font-medium text-stone-600">
        {book.author}
      </p>

      <p className="mt-2 text-xs text-stone-500">
        ISBN: {book.isbn}
      </p>

      <dl
        aria-label="Resumen de copias"
        className="mt-5 grid grid-cols-3 gap-2 text-center"
      >
        <div className="rounded-xl bg-stone-100 px-1 py-3">
          <dt className="text-xs font-medium text-stone-600">
            Totales
          </dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums">
            {book.totalCopies}
          </dd>
        </div>

        <div className="rounded-xl bg-amber-50 px-1 py-3 text-amber-900">
          <dt className="text-xs font-medium">
            Prestadas
          </dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums">
            {book.loanedCopies}
          </dd>
        </div>

        <div className="rounded-xl bg-library-50 px-1 py-3 text-library-950">
          <dt className="text-xs font-medium">
            Disponibles
          </dt>
          <dd
            data-cy="available-copies"
            className="mt-1 text-2xl font-bold tabular-nums"
          >
            {book.availableCopies}
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-stone-200 pt-4">
        <h3 className="text-sm font-semibold text-library-950">
          Usuarios con préstamos activos
        </h3>

        {book.activeBorrowers.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">
            No registra préstamos activos.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {book.activeBorrowers.map((borrower) => (
              <li
                key={borrower.loanId}
                data-cy="book-borrower"
                className="rounded-xl bg-paper p-3 text-sm"
              >
                <Link
                  to={`/usuarios/${borrower.userId}`}
                  className="font-semibold text-library-700 underline underline-offset-2 hover:text-library-950"
                >
                  {borrower.userName}
                </Link>

                <p className="mt-1 text-xs text-stone-600">
                  Préstamo: {formatDate(borrower.loanDate)}
                </p>

                <p className="text-xs text-stone-600">
                  Devolución prevista: {formatDate(borrower.dueDate)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}