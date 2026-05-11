import { Router } from 'express'
import healthRoutes from './health.routes.js'
import photoRoutes from './photo.routes.js'
import adminRoutes from './admin.routes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/photos', photoRoutes)
router.use('/admin', adminRoutes)

export default router
