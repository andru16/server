import { v2 as cloudinary } from 'cloudinary'

/**
 * Configura el SDK de Cloudinary desde variables de entorno.
 * Nunca incluir credenciales en el código: solo process.env.
 */
export function configureCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const api_key = process.env.CLOUDINARY_API_KEY?.trim()
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim()

  if (!cloud_name || !api_key || !api_secret) {
    throw new Error(
      'Faltan credenciales de Cloudinary: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET (en server/.env local o en Vercel → Environment Variables).',
    )
  }

  if (cloud_name.length > 80 || /[\s:=\/'"?#]/.test(cloud_name)) {
    throw new Error(
      'CLOUDINARY_CLOUD_NAME debe ser solo el nombre del cloud (como en el dashboard de Cloudinary), sin URL, sin CLOUDINARY_URL= ni comillas. Tres líneas en .env: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.',
    )
  }

  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true,
  })
}

export { cloudinary }
