import { describe, it, expect } from 'vitest'
import { validarVeiculo, validarImovel, calcNovoCustoFixoImovel } from '../src/logic/index.ts'

describe('validarVeiculo — teto de 20% da renda', () => {
  it('parcela abaixo de 20% da renda: aprovado', () => {
    expect(validarVeiculo(900, 5_000)).toBe(true)
  })

  it('parcela igual a 20% da renda: reprovado (teto exclusivo)', () => {
    expect(validarVeiculo(1_000, 5_000)).toBe(false)
  })

  it('parcela acima de 20% da renda: reprovado', () => {
    expect(validarVeiculo(1_500, 5_000)).toBe(false)
  })
})

describe('calcNovoCustoFixoImovel', () => {
  it('soma parcela e manutenção, subtrai despesa substituída (aluguel atual)', () => {
    // custo de vida 3000, aluguel substituído 1200, parcela 1000, condomínio/IPTU 300
    expect(calcNovoCustoFixoImovel(3_000, 1_200, 1_000, 300)).toBe(3_100)
  })
})

describe('validarImovel — teto de 35% (parcela) e 50% (novo custo fixo)', () => {
  it('parcela acima de 35% da renda: reprovado, mesmo com custo fixo baixo', () => {
    const ok = validarImovel({
      parcela: 2_000,
      renda: 5_000, // 40% > 35%
      novoCustoFixo: 2_000,
      baldeInvestimento: 10_000,
      baldeLazer: 500,
    })
    expect(ok).toBe(false)
  })

  it('parcela dentro do teto e novo custo fixo ≤ 50% da renda: aprovado', () => {
    const ok = validarImovel({
      parcela: 1_500,
      renda: 5_000, // 30% < 35%
      novoCustoFixo: 2_000, // 40% ≤ 50%
      baldeInvestimento: 0,
      baldeLazer: 0,
    })
    expect(ok).toBe(true)
  })

  it('novo custo fixo > 50% mas balde de investimento cobre a diferença e há sobra de lazer: aprovado (válvula de escape)', () => {
    const ok = validarImovel({
      parcela: 1_500,
      renda: 5_000, // 30% < 35%
      novoCustoFixo: 3_000, // 60% > 50% → diferença de 10% = 500
      baldeInvestimento: 600,
      baldeLazer: 200,
    })
    expect(ok).toBe(true)
  })

  it('novo custo fixo > 50% e balde de investimento não cobre a diferença: reprovado', () => {
    const ok = validarImovel({
      parcela: 1_500,
      renda: 5_000,
      novoCustoFixo: 3_000, // diferença de 500
      baldeInvestimento: 100,
      baldeLazer: 200,
    })
    expect(ok).toBe(false)
  })

  it('novo custo fixo > 50% e sobra de lazer zerada: reprovado mesmo com investimento suficiente', () => {
    const ok = validarImovel({
      parcela: 1_500,
      renda: 5_000,
      novoCustoFixo: 3_000,
      baldeInvestimento: 1_000,
      baldeLazer: 0,
    })
    expect(ok).toBe(false)
  })
})
