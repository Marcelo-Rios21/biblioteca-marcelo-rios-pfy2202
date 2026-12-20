import {
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'

import {
  createLibraryApi,
} from '../../src/api/libraryApi.js'

function jsonResponse(body, status = 200) {
  return new Response(
    JSON.stringify(body),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
}

describe('Cliente de servicios bibliotecarios', () => {
  test('consulta los usuarios mediante REST', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        jsonResponse([{ id: 'u01' }]),
      )

    const api = createLibraryApi()

    await expect(api.getUsers()).resolves.toEqual([
      { id: 'u01' },
    ])

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users',
      { signal: undefined },
    )
  })

  test('codifica el identificador de usuario en la URL', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        jsonResponse({ id: 'u/01' }),
      )

    const api = createLibraryApi({
      baseUrl: 'http://mock.test',
    })

    const controller = new AbortController()

    await api.getUser('u/01', {
      signal: controller.signal,
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'http://mock.test/api/users/u%2F01',
      { signal: controller.signal },
    )
  })

  test('envía una consulta GraphQL para los géneros', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        jsonResponse({
          data: {
            genres: [{ id: 'narrativa' }],
          },
        }),
      )

    const api = createLibraryApi()

    await expect(api.getGenres()).resolves.toEqual([
      { id: 'narrativa' },
    ])

    const [url, options] = fetchMock.mock.calls[0]

    expect(url).toBe('/graphql')
    expect(options.method).toBe('POST')

    expect(
      JSON.parse(options.body).query,
    ).toContain('query GetGenres')
  })

  test('envía las variables del catálogo a GraphQL', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () =>
        jsonResponse({
          data: {
            books: [{ id: 'b01' }],
          },
        }),
      )

    const api = createLibraryApi()

    await api.getBooks({
      genreId: 'narrativa',
    })

    await api.getBooks({
      genreId: 'misterio',
      availableOnly: true,
    })

    const first = JSON.parse(
      fetchMock.mock.calls[0][1].body,
    )

    const second = JSON.parse(
      fetchMock.mock.calls[1][1].body,
    )

    expect(first.variables).toEqual({
      genreId: 'narrativa',
      availableOnly: false,
    })

    expect(second.variables).toEqual({
      genreId: 'misterio',
      availableOnly: true,
    })

    expect(second.query).toContain('limit: 10')
  })

  test('propaga mensajes de error HTTP', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        error: 'Usuario no encontrado',
      }, 404),
    )

    const api = createLibraryApi()

    await expect(
      api.getUser('invalid'),
    ).rejects.toThrow('Usuario no encontrado')
  })

  test('genera mensajes para errores HTTP sin descripción', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({}, 500),
    )

    const api = createLibraryApi()

    await expect(
      api.getUsers(),
    ).rejects.toThrow('Error HTTP 500')
  })

  test('detecta respuestas que no son JSON', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Bad Gateway', {
        status: 502,
      }),
    )

    const api = createLibraryApi()

    await expect(
      api.getUsers(),
    ).rejects.toThrow(
      'Respuesta no válida del servidor (HTTP 502)',
    )
  })

  test('detecta los errores devueltos por GraphQL', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        errors: [
          { message: 'Consulta inválida' },
        ],
      }),
    )

    const api = createLibraryApi()

    await expect(
      api.getGenres(),
    ).rejects.toThrow('Consulta inválida')
  })

  test('detecta respuestas GraphQL sin datos', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({}),
    )

    const api = createLibraryApi()

    await expect(
      api.getGenres(),
    ).rejects.toThrow('Respuesta GraphQL sin datos')
  })

  test('propaga errores de conexión', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(
      new Error('Servidor no disponible'),
    )

    const api = createLibraryApi()

    await expect(
      api.getUsers(),
    ).rejects.toThrow('Servidor no disponible')
  })
})