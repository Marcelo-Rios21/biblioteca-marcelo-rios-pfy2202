import { formatDate } from '../utils/formatDate.js'

export default function LoanCard({ loan }) {
  const isActive = loan.status === 'ACTIVE'

  return (
    <article
      data-cy="loan-card"
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-library-950">
            {loan.book.title}
          </h2>

          <p className="mt-1 text-sm text-stone-600">
            {loan.book.author}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isActive
              ? 'bg-amber-100 text-amber-900'
              : 'bg-library-100 text-library-950'
          }`}
        >
          {isActive ? 'Activo' : 'Devuelto'}
        </span>
      </div>

      <p className="mt-3 text-xs text-stone-500">
        ISBN: {loan.book.isbn}
      </p>

      <dl className="mt-5 grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium text-stone-600">
            Fecha de préstamo
          </dt>

          <dd className="mt-1 font-semibold">
            {formatDate(loan.loanDate)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-600">
            Devolución prevista
          </dt>

          <dd className="mt-1 font-semibold">
            {formatDate(loan.dueDate)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-600">
            Devolución efectiva
          </dt>

          <dd className="mt-1 font-semibold">
            {formatDate(loan.returnedAt)}
          </dd>
        </div>
      </dl>
    </article>
  )
}