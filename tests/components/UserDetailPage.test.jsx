/** @jest-environment jsdom */

import {
  describe,
  expect,
  test,
} from '@jest/globals'

import {
  act,
  screen,
} from '@testing-library/react'

import '@testing-library/jest-dom'

import {
  createMockApi,
  deferred,
  renderApplication,
} from '../setup/renderApplication.jsx'

import {
  getUserById,
} from '../../server/services/libraryService.js'

describe('Detalle individual de usuarios', () => {
  test('muestra la carga y los préstamos del usuario', async () => {
    const api = createMockApi()
    const pending = deferred()

    api.getUser.mockReturnValueOnce(pending.promise)

    renderApplication({
      path: '/usuarios/u01',
      api,
    })

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent(
      'Cargando detalle del usuario...',
    )

    await act(async () => {
      pending.resolve(getUserById('u01'))
    })

    expect(
      await screen.findByRole('heading', {
        name: 'María González',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(2)

    expect(
      screen.getAllByText(/ISBN: \d{13}/),
    ).toHaveLength(2)
  })

  test('gestiona errores del detalle y permite reintentar', async () => {
    const api = createMockApi()

    api.getUser.mockRejectedValueOnce(
      new Error('Error de detalle'),
    )

    const { user } = renderApplication({
      path: '/usuarios/u01',
      api,
    })

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Error de detalle')

    await user.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'María González',
      }),
    ).toBeInTheDocument()
  })

  test('informa cuando el usuario solicitado no existe', async () => {
    const { user } = renderApplication({
      path: '/usuarios/invalid',
    })

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Usuario no encontrado')

    await user.click(
      screen.getByRole('link', {
        name: 'Volver a usuarios',
      }),
    )

    expect(
      await screen.findByText('6 usuarios registrados'),
    ).toBeInTheDocument()
  })
})