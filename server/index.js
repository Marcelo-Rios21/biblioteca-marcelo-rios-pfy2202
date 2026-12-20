import { createApp } from './app.js'

const PORT = 4000
const HOST = '127.0.0.1'

const app = createApp()

app.listen(PORT, HOST, () => {
  console.log('')
  console.log('Backend mock: Lecturas para Todos')
  console.log(`REST: http://${HOST}:${PORT}/api/users`)
  console.log(`GraphQL: http://${HOST}:${PORT}/graphql`)
  console.log(`Health: http://${HOST}:${PORT}/api/health`)
  console.log('')
})