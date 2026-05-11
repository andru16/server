import 'dotenv/config'
import { configureCloudinary } from '../config/cloudinary.js'
import { createApp } from './app.js'
import { connectDB } from './config/db.js'

const PORT = Number(process.env.PORT) || 5000

async function bootstrap() {
  configureCloudinary()
  await connectDB()
  const app = createApp()

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] API escuchando en http://localhost:${PORT}`)
    // eslint-disable-next-line no-console
    console.log(`[server] Health: http://localhost:${PORT}/api/health`)
  })
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[server] Error al iniciar:', err)
  process.exit(1)
})
