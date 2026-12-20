import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { fetchUsers } from '../store/usersSlice.js'
import UserCard from '../components/UserCard.jsx'

import {
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components/AsyncStates.jsx'

export default function UsersPage() {
  const dispatch = useDispatch()

  const {
    items,
    status,
    error,
  } = useSelector((state) => state.users)

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchUsers())
    }
  }, [dispatch, status])

  return (
    <section>
      <h1 className="mb-7 font-display text-4xl font-semibold tracking-tight text-library-950 sm:text-5xl">
        Usuarios y préstamos
      </h1>

      {status === 'idle' || status === 'loading' ? (
        <LoadingState message="Cargando usuarios..." />
      ) : status === 'failed' ? (
        <ErrorState
          message={error}
          onRetry={() => dispatch(fetchUsers())}
        />
      ) : items.length === 0 ? (
        <EmptyState message="No hay usuarios registrados." />
      ) : (
        <>
          <p className="mb-5 text-sm font-semibold text-library-950">
            {items.length} usuarios registrados
          </p>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}