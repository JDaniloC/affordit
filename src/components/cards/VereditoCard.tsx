import React from 'react'
import type { Veredito, RiscoPatrimonio } from '../../logic/index'
import ChipsDeRisco, { formatChipRisco } from '../ChipsDeRisco'

interface Props {
  veredito: Veredito
  risco: RiscoPatrimonio
}

const VERDICT_MAP: Record<string, { titulo: string; sub: string }> = {
  aprovado: {
    titulo: 'Pode comprar',
    sub: 'Você seguiu as regras: tem reserva de emergência e dinheiro disponível.',
  },
  juntar: {
    titulo: 'Ainda não',
    sub: 'É possível mais à frente — antes, destrave os pontos abaixo.',
  },
  negado: {
    titulo: 'Não comprar',
    sub: 'Mas com disciplina, você chega lá. Veja o plano abaixo.',
  },
}

const NEEDLE_ROTATION: Record<string, number> = {
  aprovado: 60,
  juntar: 0,
  negado: -60,
}

export default function VereditoCard({ veredito, risco }: Props) {
  const baseUI = VERDICT_MAP[veredito.tipo] ?? { titulo: veredito.titulo, sub: veredito.subtitulo ?? '' }
  const chipMaisSevero = (() => {
    if (risco.motivos.length === 0) return null
    const formatted = risco.motivos.map(formatChipRisco)
    const ordem: Record<string, number> = { vermelho: 0, laranja: 1, amarelo: 2 }
    return formatted.sort((a, b) => ordem[a.severidade] - ordem[b.severidade])[0]
  })()
  const veredictoUI =
    (veredito.tipo === 'juntar' || veredito.tipo === 'negado') && chipMaisSevero
      ? { titulo: baseUI.titulo, sub: chipMaisSevero.texto }
      : baseUI
  const rotacao = NEEDLE_ROTATION[veredito.tipo] ?? 0

  return (
    <div id="veredito-principal" className={veredito.tipo}>
      <div className="gauge gauge-big" role="img" aria-label={`Sinal: ${veredictoUI.titulo}`}>
        <div className="g-arc" />
        <div className="g-hole" />
        <div className="g-needle" style={{ transform: `translateX(-50%) rotate(${rotacao}deg)` }} />
      </div>
      <div className="veredito-titulo">{veredictoUI.titulo}</div>
      <div className="veredito-subtitulo">{veredictoUI.sub}</div>
      <ChipsDeRisco risco={risco} />
    </div>
  )
}
