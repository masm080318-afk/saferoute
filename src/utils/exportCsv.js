// Converts hazard report array to a downloadable CSV
export function exportReportsCsv(reports) {
  const headers = ['id', 'type', 'description', 'lat', 'lng', 'timestamp', 'resolved']
  const rows = reports.map((r) => [
    r.id,
    r.type,
    `"${(r.description || '').replace(/"/g, '""')}"`,
    r.lat ?? '',
    r.lng ?? '',
    r.timestamp,
    r.resolved ? 'true' : 'false',
  ])

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `saferoute-hazards-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
