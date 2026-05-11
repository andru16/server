/**
 * Endpoint mínimo para verificar despliegue, balanceadores y monitoreo.
 */
export function getHealth(_req, res) {
  res.json({ status: 'ok' })
}
