import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import istanbul from 'istanbul-lib-instrument'

const { createInstrumenter } = istanbul

const sourceRoot = normalizePath(
  fileURLToPath(new URL('./src', import.meta.url)),
) + '/'

const proxy = {
  '/api': 'http://127.0.0.1:4000',
  '/graphql': 'http://127.0.0.1:4000',
}

function coveragePlugin() {
  return {
    name: 'library-e2e-coverage',
    enforce: 'pre',
    apply: 'serve',

    transform(code, id) {
      const filename = normalizePath(id)

      if (
        !filename.startsWith(sourceRoot) ||
        !/\.jsx?$/.test(filename)
      ) {
        return null
      }

      const instrumenter = createInstrumenter({
        esModules: true,
        produceSourceMap: true,
        compact: false,
        parserPlugins: ['jsx'],
        coverageVariable: '__coverage__',
      })

      return {
        code: instrumenter.instrumentSync(code, filename),
        map: instrumenter.lastSourceMap(),
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const coverageEnabled = mode === 'e2e'

  return {
    plugins: [
      ...(coverageEnabled ? [coveragePlugin()] : []),
      react(),
      tailwindcss(),
    ],

    server: {
      proxy,
      watch: {
        ignored: [
          '**/coverage/**',
          '**/.nyc_output/**',
        ],
      },
    },

    preview: {
      proxy,
    },

    build: {
      sourcemap: coverageEnabled,
    },
  }
})