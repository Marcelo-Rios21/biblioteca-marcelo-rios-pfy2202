import { Link } from 'react-router'

import { formatDate } from '../utils/formatDate.js'

export default function BookCard({ book }) {
  return (
    <article
      data-cy="book-card"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-xl font-semibold">
        {book.title}
      </h2>

      <p className="mt-1 text-slate-600">
        {book.author}
      </p>

      <p className="mt-2 text-sm">
        ISBN: {book.isbn}
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded bg-slate-100 p-3">
          <dt className="text-sm">Totales</dt>
          <dd className="text-xl font-bold">
            {book.totalCopies}
          </dd>
        </div>

        <div className="rounded bg-amber-100 p-3">
          <dt className="text-sm">Prestadas</dt>
          <dd className="text-xl font-bold">
            {book.loanedCopies}
          </dd>
        </div>

        <div className="rounded bg-emerald-100 p-3">
          <dt className="text-sm">Disponibles</dt>
          <dd
            data-cy="available-copies"
            className="text-xl font-bold"
          >
            {book.availableCopies}
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t pt-4">
        <h3 className="font-semibold">
          Usuarios con préstamos activos
        </h3>

        {book.activeBorrowers.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No registra préstamos activos.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {book.activeBorrowers.map((borrower) => (
              <li
                key={borrower.loanId}
                data-cy="book-borrower"
                className="rounded bg-slate-50 p-3 text-sm"
              >
                <Link
                  to={`/usuarios/${borrower.userId}`}
                  className="font-medium text-blue-700 underline"
                >
                  {borrower.userName}
                </Link>

                <p>
                  Préstamo: {formatDate(borrower.loanDate)}
                </p>

                <p>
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