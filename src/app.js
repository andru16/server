import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import { configureCloudinary } from '../config/cloudinary.js'
import apiRoutes from './routes/index.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'
import { buildCorsConfig } from './config/corsOptions.js'
import { apiLimiter } from './middleware/rateLimits.js'
import { connectDB } from './config/db.js'
import { vercelRecoverRequestUrl } from './middleware/vercelRecoverUrl.js'

export function createApp() {
  const app = express()
  const isProd = process.env.NODE_ENV === 'production'

  app.use(vercelRecoverRequestUrl)

  if (process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1)
  }

  if (isProd) {
    app.use(
      helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
        contentSecurityPolicy: false,
      }),
    )
  }

  app.use(
    compression({
      threshold: 1024,
      filter: (req, res) => {
        if (req.originalUrl?.includes('download-all')) return false
        return compression.filter(req, res)
      },
    }),
  )

  app.use(cors(buildCorsConfig()))

  app.get('/', (_req, res) => {
    res.redirect(302, '/api/health')
  })

  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true, limit: '10mb' }))

  app.use('/api', apiLimiter, apiRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}

/** Instancia única por invocación serverless (Vercel). `server.js` no usa este default. */
let appInstance
let bootstrapPromise

function sanitizeClientMessage(msg) {
  return String(msg)
    .replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, 'mongodb://***')
    .slice(0, 500)
}

function ensureServerlessReady() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      configureCloudinary()
      await connectDB()
      appInstance = createApp()
    })().catch((e) => {
      bootstrapPromise = null
      appInstance = null
      throw e
    })
  }
  return bootstrapPromise
}

/**
 * Default export para Vercel: debe ser una función. Inicializa Cloudinary + Mongo como `server.js`.
 * En local, sigue usando `node src/server.js` con `import { createApp }`.
 */
export default async function vercelHandler(req, res) {
  try {
    await ensureServerlessReady()
    return appInstance(req, res)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[vercel] bootstrap', err)
    if (!res.headersSent) {
      const detail = sanitizeClientMessage(err instanceof Error ? err.message : String(err))
      res.statusCode = 500
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end(
        `No se pudo arrancar el API.\n\nDetalle: ${detail || 'error desconocido'}\n\n` +
          'Revisa en Vercel → Settings → Environment Variables (Production y Preview):\n' +
          '• MONGO_URI o MONGODB_URI (cadena completa de Atlas, con usuario y contraseña)\n' +
          '• CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET\n\n' +
          'Si el detalle habla de timeout o conexión: en MongoDB Atlas → Network Access, ' +
          'añade 0.0.0.0/0 (todas las IPs) para que Vercel pueda conectar.',
      )
    }
  }
}