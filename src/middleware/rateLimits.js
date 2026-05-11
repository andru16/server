import rateLimit from 'express-rate-limit'

const windowMsApi = Number(process.env.RATE_LIMIT_API_WINDOW_MS) || 15 * 60 * 1000
const maxApi = Number(process.env.RATE_LIMIT_API_MAX) || 400

const windowMsUpload = Number(process.env.RATE_LIMIT_UPLOAD_WINDOW_MS) || 60 * 60 * 1000
/** Peticiones de subida por IP/hora (cada POST puede llevar varios archivos + tandas). Eventos grandes: RATE_LIMIT_UPLOAD_MAX. */
const maxUpload = Number(process.env.RATE_LIMIT_UPLOAD_MAX) || 1200

/**
 * Límite general para la API (excepto donde se añada uno más estricto).
 */
export const apiLimiter = rateLimit({
  windowMs: windowMsApi,
  max: maxApi,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Demasiadas peticiones desde esta red. Espera unos minutos e intenta de nuevo.',
  },
})

/**
 * Límite específico para subida de imágenes (costosa en ancho de banda y CPU).
 */
export const uploadLimiter = rateLimit({
  windowMs: windowMsUpload,
  max: maxUpload,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Has subido demasiadas imágenes en poco tiempo. Vuelve a intentarlo más tarde.',
  },
})
