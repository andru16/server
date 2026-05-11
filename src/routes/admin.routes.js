import { Router } from 'express'
import { asyncHandler } from '../middleware/asyncHandler.js'
import {
  getAdminAnalytics,
  getAdminStats,
  removeAdminPhoto,
} from '../controllers/adminController.js'

const router = Router()

router.get('/stats', asyncHandler(getAdminStats))
router.get('/analytics', asyncHandler(getAdminAnalytics))
router.delete('/photo/:id', asyncHandler(removeAdminPhoto))

export default router
