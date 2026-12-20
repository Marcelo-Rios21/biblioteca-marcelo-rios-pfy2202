import { NavLink, Outlet } from 'react-router'

function navClass({ isActive }) {
  return [
    'flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors sm:flex-none',
    isActive
      ? 'bg-white text-library-950'
      : 'text-library-100 hover:bg-library-800',
  ].join(' ')
}

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="bg-library-950 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <NavLink
            to="/catalogo"
            className="self-start font-display text-2xl font-bold tracking-tight"
          >
            Lecturas para Todos
          </NavLink>

          <nav
            aria-label="Navegación principal"
            className="flex w-full gap-2 sm:w-auto"
          >
            <NavLink
              to="/catalogo"
              className={navClass}
              data-cy="nav-catalog"
            >
              Catálogo
            </NavLink>

            <NavLink
              to="/usuarios"
              className={navClass}
              data-cy="nav-users"
            >
              Usuarios
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-stone-600 sm:px-6 lg:px-8">
          Lecturas para Todos · Proyecto académico con datos simulados
        </div>
      </footer>
    </div>
  )
}