import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleApiRequest } from './server/api.mjs'

function onlineLanguagePlugin(): Plugin {
  return {
    name: 'qwerty-prose-online-language',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!handleApiRequest(req, res, { mode: 'dev' })) {
          next()
        }
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!handleApiRequest(req, res, { mode: 'preview' })) {
          next()
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), onlineLanguagePlugin()],
})
