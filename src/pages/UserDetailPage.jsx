import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router'

import { fetchUserDetail } from '../store/usersSlice.js'
import LoanCard from '../components/LoanCard.jsx'

import {
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components/AsyncStates.jsx'

export default function UserDetailPage() {
  const { userId } = useParams()
  const dispatch = useDispatch()

  const {
    detail,
    detailId,
    detailStatus,
    detailError,
  } = useSelector((state) => state.users)

  useEffect(() => {
    dispatch(fetchUserDetail(userId))
  }, [dispatch, userId])

  return (
    <section>
      <Link
        to="/usuarios"
        data-cy="back-to-users"
        className="mb-5 inline-block text-blue-700 underline"
      >
        Volver a usuarios
      </Link>

      {detailId !== userId ||
       detailStatus === 'idle' ||
       detailStatus === 'loading' ? (
        <LoadingState message="Cargando detalle del usuario..." />
      ) : detailStatus === 'failed' ? (
        <ErrorState
          message={detailError}
          onRetry={() => dispatch(fetchUserDetail(userId))}
        />
      ) : (
        <>
          <h1 className="text-3xl font-bold">
            {detail.name}
          </h1>

          <p className="my-4 text-slate-600">
            {detail.activeLoanCount} préstamos activos de {detail.totalLoanCount} registrados.
          </p>

          {detail.loans.length === 0 ? (
            <EmptyState message="El usuario no tiene préstamos registrados." />
          ) : (
            <div className="space-y-4">
              {detail.loans.map((loan) => (
                <LoanCard key={loan.id} loan={loan} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}