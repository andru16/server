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

export function createApp() {
  const app = express()
  const isProd = process.env.NODE_ENV === 'production'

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

async function ensureServerlessReady() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      configureCloudinary()
      await connectDB()
      appInstance = createApp()
    })()
  }
  await bootstrapPromise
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
    console.error('[vercel]', err)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end('Error de configuración del servidor (revisa env en Vercel).')
    }
  }
}