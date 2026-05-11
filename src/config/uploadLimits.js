/**
 * Límites técnicos de subida (servidor + cuota opcional por sesión).
 * Sin MAX_UPLOADS_PER_SESSION (o valor ≤0): no hay tope por dispositivo; solo
 * importan el máximo por petición HTTP, rate-limit por IP y planes Mongo/Cloudinary.
 */
export const MAX_FILES_PER_REQUEST =
  Number(process.env.MAX_FILES_PER_UPLOAD) > 0
    ? Number(process.env.MAX_FILES_PER_UPLOAD)
    : 50

/**
 * @returns {number | null} Entero >0 = tope por sesión en la ventana; null = ilimitado.
 */
export function getSessionUploadLimit() {
  const raw = process.env.MAX_UPLOADS_PER_SESSION
  if (raw === undefined || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : null
}

export const DEFAULT_SESSION_WINDOW_HOURS =
  Number(process.env.MAX_UPLOADS_SESSION_WINDOW_HOURS) > 0
    ? Number(process.env.MAX_UPLOADS_SESSION_WINDOW_HOURS)
    : 24
