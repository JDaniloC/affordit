import { describe, it, expect } from 'vitest'
import {
  diasDesde,
  isStale,
  formatDiasDesde,
  STALENESS_THRESHOLD_DIAS,
} from '../src/utils/staleness'

const DIA = 1000 * 60 * 60 * 24

describe('diasDesde', () => {
  it('mesmo instante = 0 dias', () => {
    const t = 1_700_000_000_000
    expect(diasDesde(t, t)).toBe(0)
  })

  it('1 dia atrás = 1', () => {
    const agora = 1_700_000_000_000
    expect(diasDesde(agora - DIA, agora)).toBe(1)
  })

  it('30 dias atrás = 30', () => {
    const agora = 1_700_000_000_000
    expect(diasDesde(agora - 30 * DIA, agora)).toBe(30)
  })

  it('timestamp futuro retorna 0 (clamp)', () => {
    const agora = 1_700_000_000_000
    expect(diasDesde(agora + DIA, agora)).toBe(0)
  })

  it('arredonda para baixo (12h = 0 dias)', () => {
    const agora = 1_700_000_000_000
    expect(diasDesde(agora - DIA / 2, agora)).toBe(0)
  })
})

describe('isStale', () => {
  const agora = 1_700_000_000_000

  it('null timestamp não é stale (primeira sessão)', () => {
    expect(isStale(null, agora)).toBe(false)
  })

  it('1 dia atrás não é stale', () => {
    expect(isStale(agora - DIA, agora)).toBe(false)
  })

  it('29 dias atrás não é stale', () => {
    expect(isStale(agora - 29 * DIA, agora)).toBe(false)
  })

  it('30 dias atrás é stale (limiar inclusivo)', () => {
    expect(isStale(agora - 30 * DIA, agora)).toBe(true)
  })

  it('90 dias atrás é stale', () => {
    expect(isStale(agora - 90 * DIA, agora)).toBe(true)
  })

  it('threshold é 30 dias', () => {
    expect(STALENESS_THRESHOLD_DIAS).toBe(30)
  })
})

describe('formatDiasDesde', () => {
  it('0 dias = "hoje"', () => {
    expect(formatDiasDesde(0)).toBe('hoje')
  })

  it('1 dia = "ontem"', () => {
    expect(formatDiasDesde(1)).toBe('ontem')
  })

  it('5 dias = "há 5 dias"', () => {
    expect(formatDiasDesde(5)).toBe('há 5 dias')
  })

  it('30 dias = "há 1 mês"', () => {
    expect(formatDiasDesde(30)).toBe('há 1 mês')
  })

  it('60 dias = "há 2 meses"', () => {
    expect(formatDiasDesde(60)).toBe('há 2 meses')
  })

  it('365 dias = "há 1 ano"', () => {
    expect(formatDiasDesde(365)).toBe('há 1 ano')
  })

  it('730 dias = "há 2 anos"', () => {
    expect(formatDiasDesde(730)).toBe('há 2 anos')
  })
})
