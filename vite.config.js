import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'

// La página de clínicas (public/ortopedia-clinicas) es HTML estático y lee los mismos precios
// que el cotizador de la web: se publica una copia del JSON junto a ella.
const PRECIOS_ORTOPEDIA = path.resolve(__dirname, 'src/components/ortopedia/ortopediaPrecios.json')
function preciosOrtopedia() {
  return {
    name: 'precios-ortopedia',
    configureServer(server) {
      server.middlewares.use('/ortopedia-clinicas/precios.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(fs.readFileSync(PRECIOS_ORTOPEDIA))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'ortopedia-clinicas/precios.json', source: fs.readFileSync(PRECIOS_ORTOPEDIA, 'utf8') })
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    preciosOrtopedia(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})