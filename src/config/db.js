import mongoose from 'mongoose'

/**
 * Conexión única a MongoDB. Centralizar aquí facilita tests y migraciones futuras.
 */
export async function connectDB() {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim()

  if (!uri) {
    throw new Error(
      'No hay cadena de MongoDB: define MONGO_URI (recomendado) o MONGODB_URI en Vercel → Settings → Environment Variables.',
    )
  }

  mongoose.set('strictQuery', true)

  await mongoose.connect(uri)
  // eslint-disable-next-line no-console
  console.log('[db] MongoDB conectado')
}
