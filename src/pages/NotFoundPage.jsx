import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-12">
      <h1 className="font-display text-4xl font-semibold text-library-950">
        Página no encontrada
      </h1>

      <p className="mt-4 text-stone-600">
        La dirección solicitada no está disponible.
      </p>

      <Link
        to="/catalogo"
        className="mt-6 inline-block rounded-xl bg-library-800 px-5 py-3 text-sm font-semibold text-white hover:bg-library-950"
      >
        Volver al catálogo
      </Link>
    </section>
  )
}