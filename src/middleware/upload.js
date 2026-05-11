import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import { cloudinary } from '../../config/cloudinary.js'
import { AppError } from '../utils/AppError.js'
import { VIDEO_UPLOAD_MIME, isVideoUpload } from '../utils/mediaUpload.js'
import { MAX_FILES_PER_REQUEST } from '../config/uploadLimits.js'

const IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const MEDIA_FOLDER = 'alice-quince-mern/guest-media'

const MAX_BYTES_IMAGE = Number(process.env.MAX_UPLOAD_BYTES_IMAGE) || 15 * 1024 * 1024
const MAX_BYTES_VIDEO = Number(process.env.MAX_UPLOAD_BYTES_VIDEO) || 120 * 1024 * 1024
const MAX_CHUNK = Math.max(MAX_BYTES_IMAGE, MAX_BYTES_VIDEO)

const MAX_FILES = MAX_FILES_PER_REQUEST

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, file) => {
    if (VIDEO_UPLOAD_MIME.has(file.mimetype)) {
      return {
        folder: MEDIA_FOLDER,
        resource_type: 'video',
      }
    }

    return {
      folder: MEDIA_FOLDER,
      resource_type: 'image',
      transformation: [
        {
          width: 1920,
          height: 1920,
          crop: 'limit',
          quality: 'auto',
          fetch_format: 'auto',
        },
      ],
    }
  },
})

function isAllowedMime(mimetype) {
  return IMAGE_MIME.has(mimetype) || VIDEO_UPLOAD_MIME.has(mimetype)
}

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_CHUNK,
    files: MAX_FILES,
  },
  fileFilter(_req, file, cb) {
    if (isAllowedMime(file.mimetype)) {
      cb(null, true)
      return
    }
    cb(
      new AppError(
        'Formato no permitido. Imágenes: JPG, PNG, WebP o GIF. Vídeos: MP4, WebM o MOV.',
        400,
      ),
    )
  },
})

/**
 * Tras Multer / Cloudinary, valida tamaño por tipo antes de persistir en MongoDB.
 */
export function validateUploadSizes(req, _res, next) {
  const files = req.files
  if (!Array.isArray(files)) {
    next()
    return
  }

  for (const file of files) {
    const isVideo = isVideoUpload(file)
    const cap = isVideo ? MAX_BYTES_VIDEO : MAX_BYTES_IMAGE
    const sz = typeof file.size === 'number' ? file.size : 0
    if (sz > cap) {
      next(
        new AppError(
          isVideo
            ? `Cada vídeo puede pesar como máximo ${Math.round(cap / (1024 * 1024))} MB.`
            : `Cada imagen puede pesar como máximo ${Math.round(cap / (1024 * 1024))} MB.`,
          400,
        ),
      )
      return
    }
  }
  next()
}

/** Middleware: hasta MAX_FILES_PER_REQUEST archivos en el campo `images` (fotos o vídeos). */
export const uploadGuestPhotos = upload.array('images', MAX_FILES)
