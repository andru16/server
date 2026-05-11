/**
 * En Vercel, el rewrite hacia la función `/api` a veces deja `req.url` truncado (`/` o `/api`)
 * mientras `req.originalUrl` conserva `/api/photos/upload`. Sin esto, Express no enruta el POST.
 */
export function vercelRecoverRequestUrl(req, _res, next) {
  if (!process.env.VERCEL) {
    next()
    return
  }
  const orig = req.originalUrl
  if (typeof orig !== 'string' || !orig.startsWith('/api')) {
    next()
    return
  }
  const cur = typeof req.url === 'string' ? req.url : ''
  const broken = cur === '/' || cur === '' || !cur.startsWith('/api')
  if (broken) {
    req.url = orig
  }
  next()
}
