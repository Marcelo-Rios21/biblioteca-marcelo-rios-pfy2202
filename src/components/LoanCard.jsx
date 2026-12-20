import { formatDate } from '../utils/formatDate.js'

export default function LoanCard({ loan }) {
  const isActive = loan.status === 'ACTIVE'

  return (
    <article
      data-cy="loan-card"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {loan.book.title}
        </h2>

        <span
          className={`rounded px-3 py-1 text-sm font-medium ${
            isActive
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {isActive ? 'Activo' : 'Devuelto'}
        </span>
      </div>

      <p className="mt-1 text-slate-600">
        {loan.book.author}
      </p>

      <p className="mt-2 text-sm">
        ISBN: {loan.book.isbn}
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <dt className="text-sm font-medium">
            Fecha de préstamo
          </dt>

          <dd>{formatDate(loan.loanDate)}</dd>
        </div>

        <div>
          <dt className="text-sm font-medium">
            Devolución prevista
          </dt>

          <dd>{formatDate(loan.dueDate)}</dd>
        </div>

        <div>
          <dt className="text-sm font-medium">
            Devolución efectiva
          </dt>

          <dd>{formatDate(loan.returnedAt)}</dd>
        </div>
      </dl>
    </article>
  )
}