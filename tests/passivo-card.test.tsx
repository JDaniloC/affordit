import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PassivoCard from '../src/components/cards/PassivoCard'

const passivoResultOk = { passouEntrada: true, passouDTI: true, passouMargem: true, aprovado: true }

function baseProps(overrides: Partial<React.ComponentProps<typeof PassivoCard>> = {}) {
  return {
    tipoCompra: 'passivoAltoValor' as const,
    passivoResult: passivoResultOk,
    renda: 5000,
    custo: 2000,
    reservaMeses: 6,
    itemValor: 20000,
    parcelas: 12,
    manutencaoMensal: 100,
    entradaValor: 0,
    despesaSubstituida: 0,
    ...overrides,
  }
}

describe('PassivoCard — checagem extra de subtipo', () => {
  it('não mostra linha extra quando subtipoPassivo não é informado', () => {
    render(<PassivoCard {...baseProps()} />)
    expect(screen.queryByText(/teto de 20%|teto de 35%/i)).toBeNull()
  })

  it('mostra linha extra reprovada quando subtipo é veículo e está acima do teto', () => {
    render(
      <PassivoCard
        {...baseProps({ subtipoPassivo: 'veiculo', subtipoPassivoAprovado: false, subtipoPassivoPct: 0.22 })}
      />,
    )
    expect(screen.getByText(/teto de 20%/i)).toBeTruthy()
  })

  it('mostra linha extra aprovada quando subtipo é imóvel e está dentro do teto', () => {
    render(
      <PassivoCard
        {...baseProps({ subtipoPassivo: 'imovel', subtipoPassivoAprovado: true, subtipoPassivoPct: 0.3 })}
      />,
    )
    expect(screen.getByText(/35%.*50%|50%.*35%/i)).toBeTruthy()
  })
})
