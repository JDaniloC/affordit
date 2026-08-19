import { describe, it, expect } from 'vitest'
import { formatChipRisco } from '../src/components/ChipsDeRisco.tsx'

describe('formatChipRisco — passivo de alto valor e subtipos', () => {
  it('passivo_reprovado: severidade amarela, texto aponta para o detalhamento', () => {
    const c = formatChipRisco({ tipo: 'passivo_reprovado' })
    expect(c.severidade).toBe('amarelo')
    expect(c.texto).toMatch(/entrada|custo|margem/i)
  })

  it('veiculo_acima_teto: severidade amarela, texto cita o percentual e o teto de 20%', () => {
    const c = formatChipRisco({ tipo: 'veiculo_acima_teto', pct: 0.22 })
    expect(c.severidade).toBe('amarelo')
    expect(c.texto).toContain('22%')
    expect(c.texto).toMatch(/20%/)
  })

  it('imovel_acima_teto: severidade amarela, texto cita o percentual e o teto de 50%', () => {
    const c = formatChipRisco({ tipo: 'imovel_acima_teto', pct: 0.55 })
    expect(c.severidade).toBe('amarelo')
    expect(c.texto).toContain('55%')
    expect(c.texto).toMatch(/50%/)
  })
})
