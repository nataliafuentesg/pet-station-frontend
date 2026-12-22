import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'
import { build as viteBuild } from 'vite'
import { pathToFileURL } from 'url'

// Ni la web ni la página de clínicas muestran precios de ortopedia: las dos leen este JSON sin el campo
// precio, para que los valores no salgan del repo. El cotizador importa 'virtual:ortopedia-diagnosticos'
// y la página de clínicas (public/ortopedia-clinicas, HTML estático) lee procedimientos.json.
const PRECIOS_ORTOPEDIA = path.resolve(__dirname, 'src/components/ortopedia/ortopediaPrecios.json')
const DIAGNOSTICOS_SIN_PRECIO = 'virtual:ortopedia-diagnosticos'
const sinPrecios = () =>
  JSON.stringify(JSON.parse(fs.readFileSync(PRECIOS_ORTOPEDIA, 'utf8')), (k, v) => (k === 'precio' || k === 'interno' ? undefined : v))
function preciosOrtopedia() {
  return {
    name: 'precios-ortopedia',
    resolveId(id) {
      if (id === DIAGNOSTICOS_SIN_PRECIO) return '\0' + DIAGNOSTICOS_SIN_PRECIO
    },
    load(id) {
      if (id !== '\0' + DIAGNOSTICOS_SIN_PRECIO) return
      this.addWatchFile(PRECIOS_ORTOPEDIA)
      return `export default ${sinPrecios()}`
    },
    configureServer(server) {
      server.middlewares.use('/ortopedia-clinicas/procedimientos.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(sinPrecios())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'ortopedia-clinicas/procedimientos.json', source: sinPrecios() })
    },
  }
}

// /servicios/ortopedia se publica ya armada (título, metas, JSON-LD y contenido) para que Google y
// WhatsApp la lean sin ejecutar JavaScript. Al cargar, la app de Vue la reemplaza como cualquier ruta.
const escaparAtributo = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
function prerenderOrtopedia() {
  let config
  return {
    name: 'prerender-ortopedia',
    apply: 'build',
    configResolved(c) { config = c },
    async closeBundle() {
      if (config.build.ssr || process.env.PRERENDER_SSR) return
      const ssrDir = path.resolve(__dirname, 'node_modules/.prerender')
      process.env.PRERENDER_SSR = '1'
      try {
        await viteBuild({
          configFile: path.resolve(__dirname, 'vite.config.js'),
          logLevel: 'warn',
          build: { ssr: 'src/prerender/ortopedia.js', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false },
        })
      } finally {
        delete process.env.PRERENDER_SSR
      }
      const { render } = await import(pathToFileURL(path.join(ssrDir, 'ortopedia.js')).href + '?t=' + Date.now())
      const { html, seo, jsonLd } = await render()

      const distDir = path.resolve(config.root, config.build.outDir)
      let pagina = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
      const cambiar = (patron, valor) => {
        if (!patron.test(pagina)) throw new Error('prerender-ortopedia: no encontré ' + patron)
        pagina = pagina.replace(patron, valor)
      }
      const titulo = escaparAtributo(seo.titulo)
      const desc = escaparAtributo(seo.descripcion)
      cambiar(/<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
      cambiar(/(<meta name="description"\s+content=")[^"]*/, `$1${desc}`)
      cambiar(/(<link rel="canonical" href=")[^"]*/, `$1${seo.url}`)
      cambiar(/(<meta property="og:url" content=")[^"]*/, `$1${seo.url}`)
      cambiar(/(<meta property="og:title" content=")[^"]*/, `$1${titulo}`)
      cambiar(/(<meta property="og:description"\s+content=")[^"]*/, `$1${desc}`)
      cambiar(/(<meta property="og:image" content=")[^"]*/, `$1${seo.imagen}`)
      cambiar(/(<meta property="og:image:alt" content=")[^"]*/, `$1${titulo}`)
      cambiar(/(<meta name="twitter:title" content=")[^"]*/, `$1${titulo}`)
      cambiar(/(<meta name="twitter:description"\s+content=")[^"]*/, `$1${desc}`)
      cambiar(/(<meta name="twitter:image" content=")[^"]*/, `$1${seo.imagen}`)
      const ld = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
      cambiar(/<\/head>/, `<script id="jsonld-page" type="application/ld+json">${ld}</script>\n</head>`)
      cambiar(/<div id="app"><\/div>/, `<div id="app">${html}</div>`)

      fs.mkdirSync(path.join(distDir, 'servicios'), { recursive: true })
      fs.writeFileSync(path.join(distDir, 'servicios/ortopedia.html'), pagina)
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    preciosOrtopedia(),
    prerenderOrtopedia(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})