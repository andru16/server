import { Photo } from '../models/Photo.js'
import { deletePhotoById } from '../services/photoDeletion.js'
import { prettyTableLabel } from '../utils/sanitize.js'

const LATEST_LIMIT = 12
const HEURISTIC_BYTES = 780 * 1024
const ANALYTICS_LATEST = 20

/**
 * Estadísticas para el panel admin (sin autenticación: ruta secreta en frontend).
 */
export async function getAdminStats(_req, res) {
  const [totalPhotos, latestUploads, sumAgg, missingBytesCount] = await Promise.all([
    Photo.countDocuments(),
    Photo.find()
      .sort({ createdAt: -1 })
      .limit(LATEST_LIMIT)
      .select(
        'imageUrl kind uploadedFrom createdAt bytes publicId tableSlug tableLabel deviceInfo uploadSessionId',
      )
      .lean(),
    Photo.aggregate([
      { $match: { bytes: { $exists: true, $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$bytes' } } },
    ]),
    Photo.countDocuments({
      $or: [{ bytes: { $exists: false } }, { bytes: null }, { bytes: { $lte: 0 } }],
    }),
  ])

  const lastUploadDate = latestUploads[0]?.createdAt ?? null
  const knownStorageBytes = sumAgg[0]?.total ?? 0
  const estimatedStorageBytes = knownStorageBytes + missingBytesCount * HEURISTIC_BYTES

  res.json({
    totalPhotos,
    latestUploads,
    lastUploadDate,
    estimatedStorageBytes,
    knownStorageBytes,
    photosWithoutSize: missingBytesCount,
  })
}

/**
 * Misma lógica que el DELETE público; namespace admin para evolución futura (roles, auditoría).
 */
export async function removeAdminPhoto(req, res) {
  const result = await deletePhotoById(req.params.id)
  res.json(result)
}

/**
 * Analytics por mesa (QR) y actividad reciente.
 */
export async function getAdminAnalytics(_req, res) {
  const [totalUploads, byTableRaw, latestUploads] = await Promise.all([
    Photo.countDocuments(),
    Photo.aggregate([
      {
        $group: {
          _id: {
            $cond: [
              { $eq: [{ $ifNull: ['$tableSlug', ''] }, ''] },
              '__none__',
              '$tableSlug',
            ],
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Photo.find()
      .sort({ createdAt: -1 })
      .limit(ANALYTICS_LATEST)
      .select(
        'imageUrl kind uploadedFrom tableSlug tableLabel createdAt bytes uploadSessionId',
      )
      .lean(),
  ])

  const photosByTable = byTableRaw.map((row) => {
    const slug = row._id === '__none__' ? '' : row._id
    return {
      tableSlug: slug,
      tableLabel: slug ? prettyTableLabel(slug) : 'Sin mesa (acceso directo)',
      count: row.count,
    }
  })

  const mesasConQr = photosByTable.filter((t) => t.tableSlug)
  const topTables = mesasConQr.slice(0, 10)

  res.json({
    totalUploads,
    photosByTable,
    topTables,
    mostActiveTables: topTables,
    latestUploads,
  })
}
