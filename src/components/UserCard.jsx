import { Link } from 'react-router'

export default function UserCard({ user }) {
  return (
    <article
      data-cy="user-card"
      className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <h2 className="font-display text-2xl font-semibold text-library-950">
        {user.name}
      </h2>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-stone-100 p-3">
          <dt className="text-xs text-stone-600">
            Registrados
          </dt>

          <dd className="mt-1 text-xl font-bold tabular-nums">
            {user.totalLoanCount}
          </dd>
        </div>

        <div className="rounded-xl bg-library-50 p-3 text-library-950">
          <dt className="text-xs">Activos</dt>

          <dd className="mt-1 text-xl font-bold tabular-nums">
            {user.activeLoanCount}
          </dd>
        </div>
      </dl>

      {user.loans.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">
          Sin préstamos registrados.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {user.loans.map((loan) => (
            <li
              key={loan.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper p-3 text-sm"
            >
              <span>{loan.book.title}</span>

              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  loan.status === 'ACTIVE'
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-library-100 text-library-950'
                }`}
              >
                {loan.status === 'ACTIVE' ? 'Activo' : 'Devuelto'}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-5">
        <Link
          data-cy="user-detail-link"
          to={`/usuarios/${user.id}`}
          className="inline-flex w-full justify-center rounded-xl bg-library-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-library-950"
        >
          Ver detalle
        </Link>
      </div>
    </article>
  )
}