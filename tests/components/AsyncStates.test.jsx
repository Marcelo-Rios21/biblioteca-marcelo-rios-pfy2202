/** @jest-environment jsdom */

import {
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'

import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react'

import '@testing-library/jest-dom'

import {
  LoadingState,
  ErrorState,
  EmptyState,
} from '../../src/components/AsyncStates.jsx'

describe('Estados de interfaz', () => {
  test('muestra el estado de carga accesible', () => {
    render(
      <LoadingState message="Cargando libros..." />,
    )

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Cargando libros...')
  })

  test('muestra el error y permite reintentar', () => {
    const retry = jest.fn()

    render(
      <ErrorState
        message="Error del servidor"
        onRetry={retry}
      />,
    )

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent('Error del servidor')

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      }),
    )

    expect(retry).toHaveBeenCalledTimes(1)
  })

  test('muestra información cuando no hay registros', () => {
    render(
      <EmptyState message="Sin registros disponibles" />,
    )

    expect(
      screen.getByText('Sin registros disponibles'),
    ).toBeInTheDocument()
  })
})