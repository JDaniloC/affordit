import type { NivelSaude } from '../logic/index'

export interface NivelVisual {
  label: string
  color: string
  bg: string
  border: string
}

export const NIVEL_VISUAL: Record<NivelSaude, NivelVisual> = {
  boa: {
    label: 'Boa',
    color: '#2E8B4F',
    bg: 'rgba(46,139,79,0.10)',
    border: 'rgba(46,139,79,0.3)',
  },
  regular: {
    label: 'Regular',
    color: '#B8791F',
    bg: 'rgba(184,121,31,0.10)',
    border: 'rgba(184,121,31,0.3)',
  },
  atencao: {
    label: 'Atenção',
    color: '#B23B2E',
    bg: 'rgba(178,59,46,0.10)',
    border: 'rgba(178,59,46,0.3)',
  },
}
