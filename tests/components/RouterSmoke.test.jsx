/** @jest-environment jsdom */

import {
  expect,
  test,
} from '@jest/globals'

import {
  render,
  screen,
} from '@testing-library/react'

import { MemoryRouter } from 'react-router'

import '@testing-library/jest-dom'

import App from '../../src/App.jsx'

test('muestra una página de error para rutas inexistentes', () => {
  render(
    <MemoryRouter initialEntries={['/ruta-inexistente']}>
      <App />
    </MemoryRouter>,
  )

  expect(
    screen.getByRole('heading', {
      name: 'Página no encontrada',
    }),
  ).toBeInTheDocument()

  expect(
    screen.getByRole('link', {
      name: 'Volver al catálogo',
    }),
  ).toHaveAttribute('href', '/catalogo')
})