import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AppShell from '../src/components/AppShell'
import { APP_STATE_VAZIO, AppState, Cenario } from '../src/types'

const cenarioBase: Cenario = {
  id: 'c1',
  nome: 'Cenário 1',
  itemNome: '',
  itemValor: 0,
  tipoCompra: 'lazer',
  parcelas: 1,
  taxaJuros: 0,
  manutencaoMensal: 0,
  entradaValor: 0,
  despesaSubstituida: 0,
  criadoEm: 0,
  atualizadoEm: 0,
  inflacaoAnual: 0,
  taxaDepreciacaoAnual: 0,
}

const stateBase: AppState = {
  ...APP_STATE_VAZIO,
  cenarios: [cenarioBase],
  cenarioAtivoId: 'c1',
  onboardingConcluido: true,
}

const propsCommon = {
  state: stateBase,
  cenario: cenarioBase as typeof cenarioBase | null,
  lastUpdatedAtBoot: null as number | null,
  lastScoreAtBoot: null as number | null,
  setPerfil: () => {},
  setCenario: () => {},
  setMetas: () => {},
  setEnvelopes: () => {},
  scoreSaude: {
    pontuacao: 70,
    nivel: 'regular' as const,
    fatores: [],
  },
  sobraLazerMensal: 100,
  rendimentoMensalEfetivo: 0,
  setCenarioAtivoId: () => {},
  criarCenarioVazio: () => {},
  duplicarCenarioAtivo: () => {},
  excluirCenario: () => {},
  onAdicionarItemAFila: () => {},
  onAbrirMetas: () => {},
  onSimularMeta: () => {},
  onRefazerSetup: () => {},
  vindoDeCompartilhamento: false,
  onDispensarBannerCompartilhamento: () => {},
}

describe('AppShell', () => {
  beforeEach(() => {
    window.location.hash = ''
    try { sessionStorage.removeItem('affordit_staleness_dismissed') } catch {}
  })

  it('renderiza Início quando hash está vazio', () => {
    render(<AppShell {...propsCommon} />)
    expect(screen.getByRole('heading', { name: /posso comprar/i })).toBeTruthy()
  })

  it('renderiza Cenários quando hash é #/cenarios', async () => {
    window.location.hash = '#/cenarios'
    render(<AppShell {...propsCommon} />)
    // Cenário 1 aparece tanto na sidebar quanto no h1 — queryAllByText evita erro de múltiplos
    expect(screen.queryAllByText(/Cenário 1/).length).toBeGreaterThan(0)
  })

  it('marca tab ativa com aria-current', () => {
    window.location.hash = '#/comparar'
    render(<AppShell {...propsCommon} />)
    const compararTab = screen.getByRole('button', { name: 'Comparar' })
    expect(compararTab.getAttribute('aria-current')).toBe('page')
  })

  it('navega para outra aba ao clicar', () => {
    render(<AppShell {...propsCommon} />)
    const tab = screen.getByRole('button', { name: 'Comparar' })
    fireEvent.click(tab)
    expect(window.location.hash).toBe('#/comparar')
  })

  describe('banner de staleness', () => {
    const DIA = 1000 * 60 * 60 * 24

    it('não aparece quando lastUpdatedAtBoot é null (primeira sessão)', () => {
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={null} />)
      expect(screen.queryByText(/Seus dados foram atualizados/i)).toBeNull()
    })

    it('não aparece quando dados são recentes (<30 dias)', () => {
      const recente = Date.now() - 5 * DIA
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={recente} />)
      expect(screen.queryByText(/Seus dados foram atualizados/i)).toBeNull()
    })

    it('aparece quando dados são stale (>=30 dias)', () => {
      const stale = Date.now() - 60 * DIA
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={stale} />)
      expect(screen.getByText(/Seus dados foram atualizados/i)).toBeTruthy()
      expect(screen.getByText(/há 2 meses/i)).toBeTruthy()
    })

    it('dispensar oculta o banner e persiste em sessionStorage', () => {
      const stale = Date.now() - 60 * DIA
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={stale} />)
      fireEvent.click(screen.getByLabelText(/dispensar lembrete/i))
      expect(screen.queryByText(/Seus dados foram atualizados/i)).toBeNull()
      expect(sessionStorage.getItem('affordit_staleness_dismissed')).toBe('1')
    })

    it('banner respeita sessionStorage no mount', () => {
      sessionStorage.setItem('affordit_staleness_dismissed', '1')
      const stale = Date.now() - 60 * DIA
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={stale} />)
      expect(screen.queryByText(/Seus dados foram atualizados/i)).toBeNull()
    })

    it('CTA "Revisar perfil" navega para /perfil e dispensa banner', () => {
      const stale = Date.now() - 60 * DIA
      render(<AppShell {...propsCommon} lastUpdatedAtBoot={stale} />)
      fireEvent.click(screen.getByRole('button', { name: /revisar perfil/i }))
      expect(window.location.hash).toBe('#/perfil')
      expect(sessionStorage.getItem('affordit_staleness_dismissed')).toBe('1')
    })
  })
})
