/**
 * Envuelve controladores async para que rechazos vayan a `errorHandler`.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
