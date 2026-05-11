/**
 * Orígenes permitidos en producción (lista separada por comas).
 * En desarrollo, si la lista está vacía, se refleja el `Origin` entrante (comportamiento permisivo).
 */
export function buildCorsConfig() {
  const raw = process.env.CLIENT_ORIGINS?.trim()
  const list = raw
    ? raw
        .split(',')
        .map((s) => s.trim().replace(/\/$/, ''))
        .filter(Boolean)
    : []

  const isProd = process.env.NODE_ENV === 'production'

  return {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true)
        return
      }
      if (!isProd && list.length === 0) {
        callback(null, true)
        return
      }
      if (list.length === 0) {
        callback(null, false)
        return
      }
      if (list.includes(origin)) {
        callback(null, true)
        return
      }
      callback(null, false)
    },
    credentials: true,
  }
}
