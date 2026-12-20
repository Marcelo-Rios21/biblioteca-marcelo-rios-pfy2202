export function LoadingState({ message }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-2xl border border-library-100 bg-library-50 p-6 text-library-800"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-library-100 border-t-library-700 motion-reduce:animate-none"
      />

      {message}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900"
    >
      <p className="font-semibold">
        No fue posible completar la consulta.
      </p>

      <p className="mt-2 text-sm">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-red-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-950"
      >
        Reintentar
      </button>
    </div>
  )
}

export function EmptyState({ message }) {
  return (
    <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
      {message}
    </p>
  )
}