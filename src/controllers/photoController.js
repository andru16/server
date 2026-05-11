import { Photo } from '../models/Photo.js'
import { AppError } from '../utils/AppError.js'
import { deletePhotoById } from '../services/photoDeletion.js'
import { isVideoUpload } from '../utils/mediaUpload.js'
import {
  prettyTableLabel,
  sanitizeTableSlug,
  sanitizeText,
  sanitizeUploadSessionId,
} from '../utils/sanitize.js'
import {
  DEFAULT_SESSION_WINDOW_HOURS,
  MAX_FILES_PER_REQUEST,
  getSessionUploadLimit,
} from '../config/uploadLimits.js'

function getSessionQuotaConfig() {
  return {
    limit: getSessionUploadLimit(),
    windowHours: DEFAULT_SESSION_WINDOW_HOURS,
  }
}

async function countSessionUploadsSince(uploadSessionId, since) {
  return Photo.countDocuments({
    uploadSessionId,
    createdAt: { $gte: since },
  })
}

/**
 * Lista fotos ordenadas por más recientes.
 */
export async function listPhotos(_req, res) {
  const photos = await Photo.find().sort({ createdAt: -1 }).lean()
  res.json({ photos })
}

/**
 * Cuota por dispositivo (uploadSessionId del navegador), ventana móvil.
 */
export async function getUploadQuota(req, res) {
  const uploadSessionId = sanitizeUploadSessionId(req.query?.uploadSessionId)
  const { limit, windowHours } = getSessionQuotaConfig()
  const maxPerBatch = MAX_FILES_PER_REQUEST
  const sessionCapped = typeof limit === 'number' && limit > 0

  if (!sessionCapped) {
    res.json({
      unlimited: true,
      limit: null,
      used: 0,
      remaining: null,
      maxPerBatch,
      windowHours,
    })
    return
  }

  if (!uploadSessionId) {
    res.json({
      unlimited: false,
      limit,
      used: 0,
      remaining: limit,
      maxPerBatch,
      windowHours,
      hint: 'Abre la página desde el mismo navegador para contar tus subidas.',
    })
    return
  }

  const since = new Date(Date.now() - windowHours * 60 * 60 * 1000)
  const used = await countSessionUploadsSince(uploadSessionId, since)
  const remaining = Math.max(0, limit - used)

  res.json({
    unlimited: false,
    limit,
    used,
    remaining,
    maxPerBatch,
    windowHours,
  })
}

/**
 * Tras multer + Cloudinary, persiste metadatos en MongoDB.
 */
export async function createPhotosFromUpload(req, res) {
  const files = req.files
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError(
      'Envía al menos un archivo en el campo «images» (fotos o vídeos).',
      400,
    )
  }

  const tableSlug = sanitizeTableSlug(req.body?.table)
  const deviceInfo = sanitizeText(req.body?.deviceInfo, 500)
  const uploadSessionId = sanitizeUploadSessionId(req.body?.uploadSessionId)

  const { limit, windowHours } = getSessionQuotaConfig()
  if (uploadSessionId && typeof limit === 'number' && limit > 0) {
    const since = new Date(Date.now() - windowHours * 60 * 60 * 1000)
    const used = await countSessionUploadsSince(uploadSessionId, since)
    if (used + files.length > limit) {
      throw new AppError(
        `Límite por dispositivo: en las últimas ${windowHours}h ya subiste ${used} archivo(s). Máximo ${limit}. Quedan ${Math.max(0, limit - used)} huecos.`,
        429,
      )
    }
  }

  let uploadedFrom = sanitizeText(req.body?.uploadedFrom, 200)
  const tableLabel = tableSlug ? prettyTableLabel(tableSlug) : ''

  if (!uploadedFrom && tableSlug) {
    uploadedFrom = `Mesa — ${tableLabel}`
  }

  const docs = files.map((file) => ({
    imageUrl: file.path,
    publicId: file.filename,
    kind: isVideoUpload(file) ? 'video' : 'image',
    uploadedFrom,
    tableSlug,
    tableLabel,
    deviceInfo,
    uploadSessionId,
    ...(typeof file.size === 'number' && file.size > 0 ? { bytes: file.size } : {}),
  }))

  const created = await Photo.insertMany(docs)

  const videoCount = docs.filter((d) => d.kind === 'video').length
  const imageCount = docs.length - videoCount

  let summary = ''
  if (imageCount && videoCount) {
    summary = `${imageCount} imagen(es) y ${videoCount} vídeo(s) guardados en el jardín.`
  } else if (videoCount === 1) {
    summary = '1 vídeo guardado en el jardín de recuerdos.'
  } else if (videoCount > 1) {
    summary = `${videoCount} vídeos guardados en el jardín de recuerdos.`
  } else if (created.length === 1) {
    summary = '1 imagen guardada en el jardín de recuerdos.'
  } else {
    summary = `${created.length} imágenes guardadas en el jardín de recuerdos.`
  }

  res.status(201).json({
    message: summary,
    photos: created.map((p) => p.toObject()),
  })
}

/**
 * Elimina de MongoDB y de Cloudinary.
 */
export async function removePhoto(req, res) {
  const result = await deletePhotoById(req.params.id)
  res.json(result)
}
