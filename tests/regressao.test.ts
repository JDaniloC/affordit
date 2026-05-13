import { describe, it, expect } from 'vitest'
import { houveRegressao, REGRESSAO_THRESHOLD } from '../src/utils/regressao'

describe('houveRegressao', () => {
  it('null antes não conta (primeira sessão)', () => {
    expect(houveRegressao(null, 50)).toBe(false)
  })

  it('queda menor que threshold não conta', () => {
    expect(houveRegressao(75, 70)).toBe(false) // 5 < 10
  })

  it('queda exatamente no threshold conta', () => {
    expect(houveRegressao(75, 65)).toBe(true) // 10 >= 10
  })

  it('queda grande conta', () => {
    expect(houveRegressao(80, 50)).toBe(true)
  })

  it('score subindo nunca conta', () => {
    expect(houveRegressao(50, 75)).toBe(false)
  })

  it('mesmo score não conta', () => {
    expect(houveRegressao(70, 70)).toBe(false)
  })

  it('threshold customizado é respeitado', () => {
    expect(houveRegressao(75, 70, 3)).toBe(true)
    expect(houveRegressao(75, 73, 3)).toBe(false)
  })

  it('threshold default é 10', () => {
    expect(REGRESSAO_THRESHOLD).toBe(10)
  })
})
