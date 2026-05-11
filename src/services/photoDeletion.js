import mongoose from 'mongoose'
import { Photo } from '../models/Photo.js'
import { cloudinary } from '../../config/cloudinary.js'
import { AppError } from '../utils/AppError.js'

/**
 * Elimina un documento Photo y su recurso en Cloudinary.
 * @param {string} id
 */
export async function deletePhotoById(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Identificador de foto no válido.', 400)
  }

  const photo = await Photo.findById(id)
  if (!photo) {
    throw new AppError('No encontramos esa imagen.', 404)
  }

  try {
    await cloudinary.uploader.destroy(photo.publicId, {
      invalidate: true,
      resource_type: photo.kind === 'video' ? 'video' : 'image',
    })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[photos] Cloudinary destroy:', err)
    throw new AppError(
      'No se pudo eliminar el archivo en el almacenamiento. Intenta de nuevo.',
      502,
    )
  }

  await photo.deleteOne()

  return { id: photo._id, message: 'Archivo eliminado del jardín y del almacenamiento.' }
}
