import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function khoRouteRewritePlugin(): Plugin {
  return {
    name: 'kho-route-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/kho' || req.url === '/kho/' || req.url?.startsWith('/kho?')) {
          const queryIdx = req.url.indexOf('?')
          const query = queryIdx >= 0 ? req.url.slice(queryIdx) : ''
          req.url = `/kho.html${query}`
        }
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/kho' || req.url === '/kho/' || req.url?.startsWith('/kho?')) {
          const queryIdx = req.url.indexOf('?')
          const query = queryIdx >= 0 ? req.url.slice(queryIdx) : ''
          req.url = `/kho.html${query}`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), khoRouteRewritePlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        kho: resolve(__dirname, 'kho.html'),
      },
    },
  },
})
