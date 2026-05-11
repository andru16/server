/**
 * Punto de entrada serverless en Vercel. La lógica vive en `src/app.js`.
 * `vercel.json` reescribe todas las rutas hacia `/api`.
 */
import handler from '../src/app.js'

export default handler
