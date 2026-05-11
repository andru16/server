import { Router } from 'express'
import { asyncHandler } from '../middleware/asyncHandler.js'
import { uploadLimiter } from '../middleware/rateLimits.js'
import { uploadGuestPhotos, validateUploadSizes } from '../middleware/upload.js'
import {
  createPhotosFromUpload,
  getUploadQuota,
  listPhotos,
  removePhoto,
} from '../controllers/photoController.js'
import { downloadAllPhotosZip } from '../controllers/photoZipController.js'

const router = Router()

router.get('/download-all', asyncHandler(downloadAllPhotosZip))
router.get('/quota', asyncHandler(getUploadQuota))
router.get('/', asyncHandler(listPhotos))

router.post(
  '/upload',
  uploadLimiter,
  uploadGuestPhotos,
  validateUploadSizes,
  asyncHandler(createPhotosFromUpload),
)

router.delete('/:id', asyncHandler(removePhoto))

export default router
