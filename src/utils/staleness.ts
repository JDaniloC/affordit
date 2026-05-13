export const STALENESS_THRESHOLD_DIAS = 30

const MS_POR_DIA = 1000 * 60 * 60 * 24

export function diasDesde(timestamp: number, agora: number = Date.now()): number {
  const diff = agora - timestamp
  if (diff <= 0) return 0
  return Math.floor(diff / MS_POR_DIA)
}

export function isStale(
  timestamp: number | null,
  agora: number = Date.now(),
  threshold: number = STALENESS_THRESHOLD_DIAS,
): boolean {
  if (timestamp === null) return false
  return diasDesde(timestamp, agora) >= threshold
}

export function formatDiasDesde(dias: number): string {
  if (dias <= 0) return 'hoje'
  if (dias === 1) return 'ontem'
  if (dias < 30) return `há ${dias} dias`
  const meses = Math.floor(dias / 30)
  if (meses === 1) return 'há 1 mês'
  if (meses < 12) return `há ${meses} meses`
  const anos = Math.floor(meses / 12)
  if (anos === 1) return 'há 1 ano'
  return `há ${anos} anos`
}
