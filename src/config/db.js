import mongoose from 'mongoose'

/**
 * Conexión única a MongoDB. Centralizar aquí facilita tests y migraciones futuras.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI

  if (!uri?.trim()) {
    throw new Error(
      'MONGO_URI no está definida. Copia server/.env.example a server/.env y completa la cadena de conexión.',
    )
  }

  mongoose.set('strictQuery', true)

  await mongoose.connect(uri)
  // eslint-disable-next-line no-console
  console.log('[db] MongoDB conectado')
}
