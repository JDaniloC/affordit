export interface Envelope {
  id: number
  nome: string
  pct: number
}

export type Criterio = 'fluxo' | 'patrimonio' | 'roi'

export type TipoCompra = 'lazer' | 'ferramenta' | 'passivoAltoValor'

// Meta do planejador (Ciclo F) — NÃO MUDAR
export interface Meta {
  id: number
  nome: string
  valor: number
}

export interface Compromisso {
  id: number
  nome: string
  parcela: number
  prazo?: number          // meses restantes; undefined = recorrência
  prazoTotal?: number     // total de parcelas (habilita barra de progresso)
  taxa?: number           // % a.m.
}

export type Gasto =
  | { id: number; nome: string; tipo: 'valor'; valor: number }
  | { id: number; nome: string; tipo: 'pct'; pct: number }

export interface PerfilFinanceiro {
  renda: number
  envelopes: Envelope[]
  patrimonio: number
  reservaMeses: number
  rendimentoAnual: number
  metaValor: number
  compromissos: Compromisso[]
  gastos: Gasto[]
}

export interface Cenario {
  id: string
  nome: string
  itemNome: string
  itemValor: number
  tipoCompra: TipoCompra
  parcelas: number
  taxaJuros: number
  manutencaoMensal: number
  entradaValor: number
  despesaSubstituida: number
  criadoEm: number
  atualizadoEm: number
  /**
   * P2.8 — Taxa de inflação anual do item (% a.a.).
   * Quando > 0, o resultado mostra quanto o item custará no momento
   * em que o usuário terá o dinheiro para comprá-lo à vista.
   * Default 0 (sem inflação aplicada).
   */
  inflacaoAnual: number
  /**
   * Taxa de depreciação anual do item (% a.a.).
   * Quando > 0, o resultado mostra quanto o item valerá após a compra
   * em horizontes típicos (1 / 3 / 5 anos). Útil para carros, eletrônicos,
   * gadgets e outros bens não-imóveis que perdem valor com o tempo.
   * Default 0 (sem depreciação aplicada).
   */
  taxaDepreciacaoAnual: number
  /**
   * Subtipo do passivo de alto valor (só relevante quando tipoCompra === 'passivoAltoValor').
   * Ativa réguas de banco brasileiro mais específicas que as 3 genéricas
   * (entrada/DTI/margem): veículo (parcela < 20% da renda) e imóvel
   * (parcela < 35% da renda e novo custo fixo ≤ 50% da renda). 'outro'
   * ou omitido mantém só as regras genéricas.
   */
  subtipoPassivo?: 'veiculo' | 'imovel' | 'outro'
}

export interface AppState {
  perfil: PerfilFinanceiro
  cenarios: Cenario[]
  metas: Meta[]
  cenarioAtivoId: string | null
  onboardingConcluido: boolean
}

// Helpers de fábrica
export const PERFIL_VAZIO: PerfilFinanceiro = {
  renda: 0,
  envelopes: [],
  patrimonio: 0,
  reservaMeses: 6,
  rendimentoAnual: 0,
  metaValor: 0,
  compromissos: [],
  gastos: [],
}

export const APP_STATE_VAZIO: AppState = {
  perfil: PERFIL_VAZIO,
  cenarios: [],
  metas: [],
  cenarioAtivoId: null,
  onboardingConcluido: false,
}
