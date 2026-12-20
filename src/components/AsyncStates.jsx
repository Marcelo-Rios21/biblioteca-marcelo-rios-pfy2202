export function LoadingState({ message }) {
  return (
    <div role="status" className="rounded-lg bg-blue-50 p-4">
      {message}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
      <p>{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded bg-red-700 px-4 py-2 text-white"
      >
        Reintentar
      </button>
    </div>
  )
}

export function EmptyState({ message }) {
  return (
    <p className="rounded-lg bg-slate-100 p-4 text-slate-600">
      {message}
    </p>
  )
}