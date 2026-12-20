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
  getGenres,
  getBooksByGenre,
} from '../../server/services/libraryService.js'

describe('Catálogo de libros', () => {
  test('accede directamente al catálogo sin login', async () => {
    renderApplication()

    expect(
      await screen.findByRole('heading', {
        name: 'Catálogo de libros',
      }),
    ).toBeInTheDocument()

    expect(
      await screen.findByText('10 libros mostrados'),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(10)

    const book = screen.getByRole('heading', {
      name: 'El jardín de los recuerdos',
    }).closest('article')

    expect(
      within(book).getByText('Elena Vargas'),
    ).toBeInTheDocument()

    expect(
      within(book).getByText(/ISBN: \d{13}/),
    ).toBeInTheDocument()

    expect(
      within(book).getByText('Disponible'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', {
        name: 'Catálogo',
        exact: true,
      }),
    ).toHaveAttribute('aria-current', 'page')
  })

  test('permite seleccionar los géneros literarios', async () => {
    const { user } = renderApplication({
      path: '/catalogo',
    })

    await screen.findByText('10 libros mostrados')

    const select = screen.getByRole('combobox', {
      name: 'Género literario',
    })

    await user.selectOptions(select, 'misterio')

    expect(
      await screen.findByRole('heading', {
        name: 'La habitación cerrada',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(5)

    await user.selectOptions(select, 'ciencia-ficcion')

    expect(
      await screen.findByRole('heading', {
        name: 'Más allá de Orión',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(5)
  })

  test('filtra los libros sin copias disponibles', async () => {
    const { user, api } = renderApplication({
      path: '/catalogo',
    })

    await screen.findByText('10 libros mostrados')

    const exhaustedBook = screen.getByRole('heading', {
      name: 'Cartas de invierno',
    }).closest('article')

    expect(
      within(exhaustedBook).getByText(
        'Sin copias disponibles',
      ),
    ).toBeInTheDocument()

    const checkbox = screen.getByRole('checkbox', {
      name: 'Solo libros disponibles',
    })

    await user.click(checkbox)

    expect(
      await screen.findByRole('heading', {
        name: 'El tiempo entre nosotros',
      }),
    ).toBeInTheDocument()

    expect(checkbox).toBeChecked()

    expect(
      screen.queryByRole('heading', {
        name: 'Cartas de invierno',
      }),
    ).not.toBeInTheDocument()

    expect(api.getBooks).toHaveBeenLastCalledWith(
      {
        genreId: 'narrativa',
        availableOnly: true,
      },
      { signal: expect.anything() },
    )

    await user.click(checkbox)

    expect(
      await screen.findByRole('heading', {
        name: 'Cartas de invierno',
      }),
    ).toBeInTheDocument()
  })

  test('navega desde un prestatario al detalle del usuario', async () => {
    const { user } = renderApplication({
      path: '/catalogo',
    })

    await screen.findByText('10 libros mostrados')

    const book = screen.getByRole('heading', {
      name: 'El jardín de los recuerdos',
    }).closest('article')

    await user.click(
      within(book).getByRole('link', {
        name: 'María González',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'María González',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getAllByRole('article'),
    ).toHaveLength(2)

    expect(screen.getByText('Activo')).toBeInTheDocument()
    expect(screen.getByText('Devuelto')).toBeInTheDocument()
    expect(screen.getByText('05/12/2026')).toBeInTheDocument()
    expect(screen.getByText('28/11/2026')).toBeInTheDocument()
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })

  test('conserva los filtros al navegar entre páginas', async () => {
    const { user } = renderApplication({
      path: '/catalogo',
    })

    await screen.findByText('10 libros mostrados')

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Género literario',
      }),
      'misterio',
    )

    await screen.findByRole('heading', {
      name: 'La habitación cerrada',
    })

    await user.click(
      screen.getByRole('link', {
        name: 'Usuarios',
        exact: true,
      }),
    )

    await screen.findByText('6 usuarios registrados')

    await user.click(
      screen.getByRole('link', {
        name: 'Catálogo',
        exact: true,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'La habitación cerrada',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('combobox', {
        name: 'Género literario',
      }),
    ).toHaveValue('misterio')
  })

  test('muestra los estados de carga de géneros y libros', async () => {
    const api = createMockApi()
    const genres = deferred()
    const books = deferred()

    api.getGenres.mockReturnValueOnce(genres.promise)
    api.getBooks.mockReturnValueOnce(books.promise)

    renderApplication({
      path: '/catalogo',
      api,
    })

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent('Cargando géneros...')

    await act(async () => {
      genres.resolve(getGenres())
    })

    expect(
      await screen.findByText('Cargando libros...'),
    ).toBeInTheDocument()

    await act(async () => {
      books.resolve(
        getBooksByGenre({ genreId: 'narrativa' }),
      )
    })

    expect(
      await screen.findByText('10 libros mostrados'),
    ).toBeInTheDocument()
  })

  test('gestiona errores en géneros y permite reintentar', async () => {
    const api = createMockApi()

    api.getGenres.mockRejectedValueOnce(
      new Error('Error de géneros'),
    )

    const { user } = renderApplication({
      path: '/catalogo',
      api,
    })

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Error de géneros')

    await user.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      }),
    )

    expect(
      await screen.findByText('10 libros mostrados'),
    ).toBeInTheDocument()
  })

  test('informa cuando no hay géneros registrados', async () => {
    const api = createMockApi()

    api.getGenres.mockResolvedValueOnce([])

    renderApplication({
      path: '/catalogo',
      api,
    })

    expect(
      await screen.findByText(
        'No hay géneros registrados.',
      ),
    ).toBeInTheDocument()
  })

  test('gestiona errores de libros y permite reintentar', async () => {
    const api = createMockApi()

    api.getBooks.mockRejectedValueOnce(
      new Error('Error de libros'),
    )

    const { user } = renderApplication({
      path: '/catalogo',
      api,
    })

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Error de libros')

    await user.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      }),
    )

    expect(
      await screen.findByText('10 libros mostrados'),
    ).toBeInTheDocument()
  })

  test('informa cuando los filtros no devuelven libros', async () => {
    const api = createMockApi()

    api.getBooks.mockResolvedValueOnce([])

    renderApplication({
      path: '/catalogo',
      api,
    })

    expect(
      await screen.findByText(
        'No hay libros para los filtros seleccionados.',
      ),
    ).toBeInTheDocument()
  })
})