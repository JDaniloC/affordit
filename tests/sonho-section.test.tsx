import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SonhoSection from '../src/components/SonhoSection'

function baseProps(overrides: Partial<React.ComponentProps<typeof SonhoSection>> = {}) {
  return {
    itemNome: '',
    onItemNomeChange: () => {},
    itemValor: 0,
    onItemValorChange: () => {},
    tipoCompra: 'lazer' as const,
    onTipoCompraChange: () => {},
    manutencaoMensal: 0,
    onManutencaoMensalChange: () => {},
    entradaValor: 0,
    onEntradaValorChange: () => {},
    despesaSubstituida: 0,
    onDespesaSubstituida: () => {},
    ...overrides,
  }
}

describe('SonhoSection — seletor de subtipo do passivo', () => {
  it('não mostra o seletor de subtipo quando o tipo de compra não é Passivo de Alto Valor', () => {
    render(<SonhoSection {...baseProps({ tipoCompra: 'lazer' })} />)
    expect(screen.queryByRole('button', { name: /veículo/i })).toBeNull()
  })

  it('mostra o seletor de subtipo (Veículo/Imóvel/Outro) quando é Passivo de Alto Valor', () => {
    render(
      <SonhoSection
        {...baseProps({ tipoCompra: 'passivoAltoValor', onSubtipoPassivoChange: () => {} })}
      />,
    )
    expect(screen.getByRole('button', { name: 'Veículo' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Imóvel' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Outro' })).toBeTruthy()
  })

  it('clicar em Veículo chama onSubtipoPassivoChange com "veiculo"', async () => {
    const onSubtipoPassivoChange = vi.fn()
    render(
      <SonhoSection
        {...baseProps({ tipoCompra: 'passivoAltoValor', onSubtipoPassivoChange })}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Veículo' }))
    expect(onSubtipoPassivoChange).toHaveBeenCalledWith('veiculo')
  })

  it('clicar em Imóvel chama onSubtipoPassivoChange com "imovel"', async () => {
    const onSubtipoPassivoChange = vi.fn()
    render(
      <SonhoSection
        {...baseProps({ tipoCompra: 'passivoAltoValor', onSubtipoPassivoChange })}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Imóvel' }))
    expect(onSubtipoPassivoChange).toHaveBeenCalledWith('imovel')
  })
})
