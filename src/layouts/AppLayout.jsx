import { NavLink, Outlet } from 'react-router'

function navClass({ isActive }) {
  return [
    'rounded-lg px-4 py-2 font-medium transition-colors',
    isActive
      ? 'bg-blue-700 text-white'
      : 'text-slate-700 hover:bg-slate-100',
  ].join(' ')
}

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 p-6">
          <NavLink to="/catalogo" className="text-xl font-bold">
            Lecturas para Todos
          </NavLink>

          <nav aria-label="Navegación principal" className="flex gap-2">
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

      <main className="mx-auto max-w-7xl p-6">
        <Outlet />
      </main>
    </div>
  )
}