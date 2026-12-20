import { Link } from 'react-router'

export default function UserCard({ user }) {
  return (
    <article
      data-cy="user-card"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-xl font-semibold">
        {user.name}
      </h2>

      <p className="mt-2 text-sm text-slate-600">
        Préstamos registrados: {user.totalLoanCount}
      </p>

      <p className="text-sm text-slate-600">
        Préstamos activos: {user.activeLoanCount}
      </p>

      {user.loans.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Sin préstamos registrados.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {user.loans.map((loan) => (
            <li
              key={loan.id}
              className="rounded bg-slate-50 p-2 text-sm"
            >
              {loan.book.title}

              <span className="ml-2 font-medium">
                {loan.status === 'ACTIVE'
                  ? '(Activo)'
                  : '(Devuelto)'}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link
        data-cy="user-detail-link"
        to={`/usuarios/${user.id}`}
        className="mt-5 inline-block rounded-lg bg-blue-700 px-4 py-2 text-white"
      >
        Ver detalle
      </Link>
    </article>
  )
}