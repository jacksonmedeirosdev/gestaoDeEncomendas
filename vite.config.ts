import { Buffer } from 'node:buffer'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { POST as labelReaderHandler } from './api/label-reader.js'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function localLabelReaderApi(): Plugin {
  return {
    name: 'local-label-reader-api',
    configureServer(server) {
      server.middlewares.use('/api/label-reader', (request, response, next) => {
        void (async () => {
          const chunks: Buffer[] = []
          for await (const chunk of request) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
          }

          const headers = new Headers()
          for (const [name, value] of Object.entries(request.headers)) {
            if (typeof value === 'string') headers.set(name, value)
            else if (value) headers.set(name, value.join(', '))
          }

          const method = request.method ?? 'GET'
          const init: RequestInit = { method, headers }
          if (method !== 'GET' && method !== 'HEAD') {
            init.body = Buffer.concat(chunks).toString('utf8')
          }

          const host = request.headers.host ?? 'localhost'
          const apiRequest = new Request(
            new URL(request.url ?? '/', `http://${host}`),
            init,
          )
          const apiResponse = await labelReaderHandler(apiRequest)

          response.statusCode = apiResponse.status
          apiResponse.headers.forEach((value, name) => {
            response.setHeader(name, value)
          })
          response.end(await apiResponse.text())
        })().catch((error: unknown) => next(error))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && env.GOOGLE_GENERATIVE_AI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = env.GOOGLE_GENERATIVE_AI_API_KEY
  }
  if (!process.env.GEMINI_MODEL && env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL
  }

  return {
    plugins: [react(), tailwindcss(), localLabelReaderApi()],
  }
})
