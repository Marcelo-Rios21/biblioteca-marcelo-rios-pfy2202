import express from 'express'
import { graphql } from 'graphql'

import {
  getUsers,
  getUserById,
} from './services/libraryService.js'

import {
  schema,
  rootValue,
} from './graphql/schema.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(express.json({ limit: '100kb' }))

  // REST: estado del servidor
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'biblioteca-mock',
    })
  })

  // REST: listado de usuarios
  app.get('/api/users', (_req, res) => {
    res.json(getUsers())
  })

  // REST: detalle de usuario
  app.get('/api/users/:id', (req, res) => {
    const user = getUserById(req.params.id)

    if (!user) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
      })
    }

    return res.json(user)
  })

  // GraphQL: consultas del catalogo
  app.post('/graphql', async (req, res) => {
    const {
      query,
      variables,
      operationName,
    } = req.body ?? {}

    if (typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({
        errors: [
          {
            message: 'Se requiere una consulta GraphQL',
          },
        ],
      })
    }

    const result = await graphql({
      schema,
      source: query,
      rootValue,
      variableValues: variables,
      operationName,
    })

    return res.json(result)
  })

  // Rutas inexistentes u operaciones no soportadas
  app.use((_req, res) => {
    res.status(404).json({
      error: 'Endpoint no disponible',
    })
  })

  return app
}