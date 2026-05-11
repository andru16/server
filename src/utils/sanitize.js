/**
 * Utilidades de saneo para entradas de invitados (sin HTML, longitud acotada).
 */

const CTRL = /[\u0000-\u001F\u007F]/g

export function stripControlChars(str) {
  return str.replace(CTRL, '')
}

/**
 * @param {unknown} value
 * @param {number} maxLength
 */
export function sanitizeText(value, maxLength) {
  if (value == null) return ''
  const s = stripControlChars(String(value)).trim()
  if (!s) return ''
  return s.length > maxLength ? s.slice(0, maxLength) : s
}

/**
 * Slug de mesa desde QR (?table=). Solo ASCII alfanumérico, guiones y guiones bajos.
 * @param {unknown} value
 */
export function sanitizeTableSlug(value) {
  const raw = sanitizeText(value, 64)
  if (!raw) return ''
  const normalized = raw.replace(/\s+/g, '-').toLowerCase()
  if (!/^[a-z0-9]([a-z0-9_-]{0,62}[a-z0-9])?$/.test(normalized)) {
    return ''
  }
  return normalized
}

/**
 * UUID / id de sesión enviado por el cliente.
 * @param {unknown} value
 */
export function sanitizeUploadSessionId(value) {
  const s = sanitizeText(value, 64)
  if (!s) return ''
  if (/^[a-f0-9-]{8,64}$/i.test(s)) return s
  return ''
}

/**
 * Convierte slug de mesa en etiqueta legible para UI y metadatos.
 * @param {string} slug
 */
export function prettyTableLabel(slug) {
  if (!slug) return ''
  return slug
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
