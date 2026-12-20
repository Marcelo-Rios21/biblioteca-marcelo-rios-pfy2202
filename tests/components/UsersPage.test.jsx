/** @jest-environment jsdom */

import {
  describe,
  expect,
  test,
} from '@jest/globals'

import {
  act,
  screen,
  within,
} from '@testing-library/react'

import '@testing-library/jest-dom'

import {
  createMockApi,
  deferred,
  renderApplication,
} from '../setup/renderApplication.jsx'

import {
  getUsers,
} from '../../server/services/libraryService.js'

describe('Listado de usuarios', () => {
  test('lista usuarios y permite consultar usuarios sin préstamos', async () => {
    const { user } = renderApplication({
      path: '/usuarios',
    })

    expect(
      await screen.findByText('6 usuarios registrados'),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(6)

    expect(
      screen.getByRole('link', {
        name: 'Usuarios',
        exact: true,
      }),
    ).toHaveAttribute('aria-current', 'page')

    const card = screen.getByRole('heading', {
      name: 'Matías Herrera',
    }).closest('article')

    expect(
      within(card).getByText('Sin préstamos registrados.'),
    ).toBeInTheDocument()

    await user.click(
      within(card).getByRole('link', {
        name: 'Ver detalle',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Matías Herrera',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'El usuario no tiene préstamos registrados.',
      ),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('link', {
        name: 'Volver a usuarios',
      }),
    )

    expect(
      await screen.findByText('6 usuarios registrados'),
    ).toBeInTheDocument()
  })

  test('muestra la carga de usuarios', async () => {
    const api = createMockApi()
    const pending = deferred()

    api.getUsers.mockReturnValueOnce(pending.promise)

    renderApplication({
      path: '/usuarios',
      api,
    })

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Cargando usuarios...')

    await act(async () => {
      pending.resolve(getUsers())
    })

    expect(
      await screen.findByText('6 usuarios registrados'),
    ).toBeInTheDocument()
  })

  test('gestiona errores REST y permite reintentar', async () => {
    const api = createMockApi()

    api.getUsers.mockRejectedValueOnce(
      new Error('Error al cargar usuarios'),
    )

    const { user } = renderApplication({
      path: '/usuarios',
      api,
    })

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Error al cargar usuarios')

    await user.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      }),
    )

    expect(
      await screen.findByText('6 usuarios registrados'),
    ).toBeInTheDocument()
  })

  test('informa cuando no existen usuarios registrados', async () => {
    const api = createMockApi()

    api.getUsers.mockResolvedValueOnce([])

    renderApplication({
      path: '/usuarios',
      api,
    })

    expect(
      await screen.findByText(
        'No hay usuarios registrados.',
      ),
    ).toBeInTheDocument()
  })
})