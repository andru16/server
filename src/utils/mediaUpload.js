/** MIME de vídeo permitidos en subida (debe coincidir con multer / Cloudinary). */
export const VIDEO_UPLOAD_MIME = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
])

/**
 * @param {import('multer').File | { mimetype?: string }} file
 */
export function isVideoUpload(file) {
  return Boolean(file?.mimetype && VIDEO_UPLOAD_MIME.has(file.mimetype))
}
