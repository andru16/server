import mongoose from 'mongoose'

const photoSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: [true, 'La URL del archivo es obligatoria'],
      trim: true,
    },
    /** Contenido: imagen o vídeo hospedado en Cloudinary (mismo campo legacy `imageUrl` = URL secure). */
    kind: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
      index: true,
    },
    publicId: {
      type: String,
      required: [true, 'El public_id de Cloudinary es obligatorio'],
      trim: true,
    },
    uploadedFrom: {
      type: String,
      trim: true,
      maxlength: [200, 'El origen no puede superar 200 caracteres'],
      default: '',
    },
    /** Tamaño en bytes informado por Cloudinary al subir (opcional en documentos antiguos). */
    bytes: {
      type: Number,
      default: null,
      min: 0,
    },
    /**
     * Preparación futura: varios eventos / instancias sin romper el esquema actual.
     * No filtrar aún en las rutas públicas: todo queda en el evento por defecto.
     */
    eventSlug: {
      type: String,
      trim: true,
      default: 'wonderland-xv',
      index: true,
    },
    /**
     * Identificador de mesa desde QR (?table=). Vacío si el invitado entró sin código.
     */
    tableSlug: {
      type: String,
      trim: true,
      default: '',
      maxlength: 64,
      index: true,
    },
    /** Etiqueta legible derivada del slug (p. ej. «Mesa 7»). */
    tableLabel: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    /** User-Agent u otra pista no sensible del dispositivo (opcional). */
    deviceInfo: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    /** Id de sesión de subida en el cliente (UUID), para correlación futura. */
    uploadSessionId: {
      type: String,
      trim: true,
      default: '',
      maxlength: 64,
      index: true,
    },
    /** Reservado para moderación y filtros (fase posterior). */
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
      index: true,
    },
  },
  {
    timestamps: true,
  },
)

photoSchema.index({ createdAt: -1 })
photoSchema.index({ tableSlug: 1, createdAt: -1 })

export const Photo = mongoose.model('Photo', photoSchema)
