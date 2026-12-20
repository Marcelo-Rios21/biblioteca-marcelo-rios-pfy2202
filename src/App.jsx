import {
  Navigate,
  Route,
  Routes,
} from 'react-router'

import AppLayout from './layouts/AppLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import UsersPage from './pages/UsersPage.jsx'
import UserDetailPage from './pages/UserDetailPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          index
          element={<Navigate to="/catalogo" replace />}
        />

        <Route
          path="catalogo"
          element={<CatalogPage />}
        />

        <Route
          path="usuarios"
          element={<UsersPage />}
        />

        <Route
          path="usuarios/:userId"
          element={<UserDetailPage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Route>
    </Routes>
  )
}