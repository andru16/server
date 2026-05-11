import multer from 'multer'

/**
 * Middleware central de errores. En producción no se filtra el stack al cliente.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE:
        'Uno de los archivos supera el tamaño máximo permitido (consulta límites de imagen/vídeo en la app).',
      LIMIT_FILE_COUNT:
        'Solo puedes subir hasta 10 archivos por envío.',
      LIMIT_UNEXPECTED_FILE:
        'Solo puedes subir hasta 10 archivos por envío.',
    }
    const message =
      messages[err.code] || 'No pudimos procesar los archivos. Revisa el formato y el tamaño.'
    // eslint-disable-next-line no-console
    console.error('[error] multer', err.code, err.message)
    return res.status(400).json({ message })
  }

  const status = err.statusCode || err.status || 500
  const isDev = process.env.NODE_ENV !== 'production'

  // eslint-disable-next-line no-console
  console.error('[error]', err)

  res.status(status).json({
    message: err.message || 'Error interno del servidor',
    ...(isDev && { stack: err.stack }),
  })
}
