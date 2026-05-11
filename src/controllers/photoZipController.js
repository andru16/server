import archiver from 'archiver'
import { Readable } from 'node:stream'
import { Photo } from '../models/Photo.js'
import { AppError } from '../utils/AppError.js'

function extensionFromUrl(url) {
  try {
    const pathname = new URL(url).pathname
    const match = pathname.match(/\.([a-zA-Z0-9]+)$/)
    if (match) return `.${match[1].toLowerCase()}`
  } catch {
    /* URL inválida */
  }
  return '.jpg'
}

function extensionFromPhoto(photo) {
  const fromUrl = extensionFromUrl(photo.imageUrl)
  if (fromUrl !== '.jpg') return fromUrl
  return photo.kind === 'video' ? '.mp4' : '.jpg'
}

function zipEntryName(index, photo) {
  const ext = extensionFromPhoto(photo)
  const dateStr = photo.createdAt
    ? new Date(photo.createdAt).toISOString().slice(0, 10)
    : 'sin-fecha'
  return `recuerdos/${String(index + 1).padStart(3, '0')}_${dateStr}_${photo._id}${ext}`
}

/**
 * Genera un ZIP por streaming: sin archivo temporal en disco.
 * Las imágenes se leen en flujo desde Cloudinary/CDN y se añaden al archivo.
 */
export async function downloadAllPhotosZip(_req, res) {
  const photos = await Photo.find().sort({ createdAt: 1 }).lean()

  if (!photos.length) {
    throw new AppError('No hay archivos para empaquetar.', 404)
  }

  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  const filename = `wonderland-recuerdos-${stamp}.zip`

  res.setHeader('Content-Type', 'application/zip')
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
  )
  res.setHeader('Cache-Control', 'no-store')

  const archive = archiver('zip', { zlib: { level: 6 } })

  archive.on('warning', (err) => {
    // eslint-disable-next-line no-console
    console.warn('[photos/zip] warning', err)
  })

  archive.on('error', (err) => {
    // eslint-disable-next-line no-console
    console.error('[photos/zip] archive', err)
  })

  archive.pipe(res)

  try {
    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i]
      const name = zipEntryName(i, photo)
      const response = await fetch(photo.imageUrl)

      if (!response.ok) {
        throw new AppError(
          `El archivo ${i + 1} no está disponible en el almacenamiento (${response.status}).`,
          502,
        )
      }

      if (!response.body) {
        throw new AppError(`No se pudo leer el flujo del archivo ${i + 1}.`, 502)
      }

      archive.append(Readable.fromWeb(response.body), { name })
    }

    await archive.finalize()
  } catch (err) {
    try {
      archive.abort()
    } catch {
      /* ignore */
    }

    // eslint-disable-next-line no-console
    console.error('[photos/zip]', err)

    if (!res.headersSent) {
      throw err instanceof AppError
        ? err
        : new AppError('No se pudo generar el archivo ZIP.', 500)
    }

    if (!res.writableEnded) {
      res.end()
    }
  }
}
