import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.disable('x-powered-by')

// Servir archivos estáticos con headers correctos
app.use('/public', express.static(path.join(__dirname, '../public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    } else if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    } else {
      res.setHeader('Cache-Control', 'public, max-age=31536000')
    }
    res.setHeader('X-Content-Type-Options', 'nosniff')
  }
}))

// Servir archivos de configuración
app.use('/config', express.static(path.join(__dirname, '../config'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    }
    res.setHeader('X-Content-Type-Options', 'nosniff')
  }
}))

app.use(express.json())

const PORT = process.env.PORT ?? 1234

// CSP Headers
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; script-src 'self' 'unsafe-inline' https://kit.fontawesome.com https://unpkg.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https:;"
  )
  next()
})

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/homepage.html'))
})

app.get('/views/:page', (req, res) => {
  const page = req.params.page
  res.sendFile(path.join(__dirname, `../views/${page}`))
})
app.listen(PORT, () => {
  console.log(`server listening on port http://localhost:${PORT}`)
})
