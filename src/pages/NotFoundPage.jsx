import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="rounded-xl bg-white p-8 text-center">
      <h1 className="text-3xl font-bold">
        Página no encontrada
      </h1>

      <p className="mt-3 text-slate-600">
        La dirección solicitada no está disponible.
      </p>

      <Link
        to="/catalogo"
        className="mt-5 inline-block rounded-lg bg-blue-700 px-4 py-2 text-white"
      >
        Volver al catálogo
      </Link>
    </section>
  )
}