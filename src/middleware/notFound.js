/**
 * Respuesta uniforme para rutas no registradas bajo /api.
 */
export function notFound(req, res) {
  res.status(404).json({
    message: 'Recurso no encontrado',
    path: req.originalUrl,
  })
}
