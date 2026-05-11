import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import apiRoutes from './routes/index.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'
import { buildCorsConfig } from './config/corsOptions.js'
import { apiLimiter } from './middleware/rateLimits.js'

/**
 * Fábrica de la aplicación Express: facilita pruebas y desacopla el servidor HTTP.
 */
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
