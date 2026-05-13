import React, { useEffect, useMemo, useState } from 'react'
import { useHashRoute } from '../hooks/useHashRoute'
import { AppState, Cenario, Meta } from '../types'
import Header from './Header'
import InicioPage from '../pages/InicioPage'
import PerfilPage from '../pages/PerfilPage'
import CenariosPage from '../pages/CenariosPage'
import CompararPage from '../pages/CompararPage'
import MetasPage from '../pages/MetasPage'
import { ScoreSaudeResult, calcStatusReserva, calcLazerPct } from '../logic/index'
import { somaGastos } from '../utils/gastos'
import { encodeShareUrl } from '../state/share'
import { diasDesde, formatDiasDesde, isStale } from '../utils/staleness'
import { houveRegressao } from '../utils/regressao'

interface Props {
  state: AppState
  cenario: Cenario | null
  lastUpdatedAtBoot: number | null
  lastScoreAtBoot: number | null
  setPerfil: (patch: Partial<AppState['perfil']>) => void
  setCenario: (patch: Partial<Cenario>) => void
  setMetas: (next: Meta[]) => void
  setEnvelopes: React.Dispatch<React.SetStateAction<AppState['perfil']['envelopes']>>
  scoreSaude: ScoreSaudeResult
  sobraLazerMensal: number
  rendimentoMensalEfetivo: number
  setCenarioAtivoId: (id: string) => void
  criarCenarioVazio: () => void
  duplicarCenarioAtivo: () => void
  excluirCenario: (id: string) => void
  onAdicionarItemAFila: () => void
  onAbrirMetas: () => void
  onSimularMeta: (m: Meta) => void
  onRefazerSetup: () => void
  vindoDeCompartilhamento: boolean
  onDispensarBannerCompartilhamento: () => void
}

const SS_KEY_STALENESS_DISMISSED = 'affordit_staleness_dismissed'

export default function AppShell(props: Props) {
  const { route, navigate } = useHashRoute()
  const [sidebarAberta, setSidebarAberta] = useState(false)
  const [statusCompartilhar, setStatusCompartilhar] = useState<
    'idle' | 'copiado' | 'erro'
  >('idle')
  const [bannerStaleDismissed, setBannerStaleDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SS_KEY_STALENESS_DISMISSED) === '1'
    } catch {
      return false
    }
  })

  function dispensarBannerStaleness() {
    setBannerStaleDismissed(true)
    try {
      sessionStorage.setItem(SS_KEY_STALENESS_DISMISSED, '1')
    } catch {
      // sessionStorage indisponível — silencioso
    }
  }

  const mostrarBannerStaleness =
    !bannerStaleDismissed && isStale(props.lastUpdatedAtBoot)
  const diasStale =
    props.lastUpdatedAtBoot !== null ? diasDesde(props.lastUpdatedAtBoot) : 0

  async function compartilhar() {
    const url = encodeShareUrl(props.state)
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url)
        setStatusCompartilhar('copiado')
      } else {
        // Fallback para navegadores sem Clipboard API
        window.prompt('Copie este link para compartilhar sua simulação:', url)
        setStatusCompartilhar('copiado')
      }
    } catch {
      setStatusCompartilhar('erro')
    }
    setTimeout(() => setStatusCompartilhar('idle'), 3000)
  }

  // Fecha sidebar automaticamente ao trocar de rota
  useEffect(() => {
    setSidebarAberta(false)
  }, [route.path])

  // Reconcilia cenarioAtivoId quando URL traz ?id=X em #/cenarios
  useEffect(() => {
    if (route.path !== 'cenarios') return
    const id = route.params.id
    if (!id) return
    if (id === props.state.cenarioAtivoId) return
    if (props.state.cenarios.some(c => c.id === id)) {
      props.setCenarioAtivoId(id)
    }
  }, [route, props.state.cenarios, props.state.cenarioAtivoId])

  const alertas = useMemo(() => {
    const p = props.state.perfil
    const totalGastos = somaGastos(p)
    const reservaAlvo = totalGastos * p.reservaMeses
    const lazerPct = calcLazerPct(p.renda, totalGastos, p.envelopes)
    const statusSobra: 'ok' | 'atencao' | 'critico' =
      lazerPct >= 20 ? 'ok' : lazerPct >= 10 ? 'atencao' : 'critico'
    const regrediu = houveRegressao(props.lastScoreAtBoot, props.scoreSaude.pontuacao)
    return {
      statusReserva: calcStatusReserva(p.patrimonio, reservaAlvo),
      statusSobra,
      nivelScore: props.scoreSaude.nivel,
      reservaAlvo,
      scoreRegrediu: regrediu,
      scoreAnterior: regrediu ? props.lastScoreAtBoot : null,
    }
  }, [props.state.perfil, props.scoreSaude.nivel, props.scoreSaude.pontuacao, props.lastScoreAtBoot])

  return (
    <div id="app" className="app-shell">
      <Header
        routeAtual={route.path}
        onNavigate={navigate}
        perfil={{
          renda: props.state.perfil.renda,
          patrimonio: props.state.perfil.patrimonio,
          sobraLazerMensal: props.sobraLazerMensal,
          scorePontuacao: props.scoreSaude.pontuacao,
        }}
        alertas={alertas}
        mostrarHamburger={route.path === 'cenarios'}
        onToggleSidebar={() => setSidebarAberta(v => !v)}
      />

      {mostrarBannerStaleness && (
        <div className="banner-staleness" role="status">
          <span>
            🕓 Seus dados foram atualizados {formatDiasDesde(diasStale)}. Quer revisar
            renda, gastos e patrimônio?
          </span>
          <div className="banner-staleness-acoes">
            <button
              type="button"
              className="banner-staleness-cta"
              onClick={() => {
                dispensarBannerStaleness()
                navigate('perfil')
              }}
            >
              Revisar perfil
            </button>
            <button
              type="button"
              className="banner-staleness-fechar"
              onClick={dispensarBannerStaleness}
              aria-label="Dispensar lembrete"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {props.vindoDeCompartilhamento && (
        <div className="banner-compartilhamento" role="status">
          <span>
            🔗 Você abriu uma simulação compartilhada. Mudanças que você fizer agora
            sobrescrevem sua simulação local.
          </span>
          <button
            type="button"
            className="banner-compartilhamento-fechar"
            onClick={props.onDispensarBannerCompartilhamento}
            aria-label="Dispensar aviso"
          >
            ×
          </button>
        </div>
      )}

      <main className="app-shell-main">
        {route.path === 'inicio' && (
          <InicioPage
            perfil={props.state.perfil}
            cenario={props.cenario}
            metas={props.state.metas}
            onPerfilChange={props.setPerfil}
            onCenarioChange={props.setCenario}
            onAdicionarItemAFila={props.onAdicionarItemAFila}
            onAbrirPlanejador={() => navigate('metas')}
            onAbrirShell={() => navigate('cenarios')}
          />
        )}

        {route.path === 'perfil' && (
          <PerfilPage
            renda={props.state.perfil.renda}
            onRendaChange={v => props.setPerfil({ renda: v })}
            gastos={props.state.perfil.gastos}
            onGastosChange={(next) => props.setPerfil({ gastos: next })}
            envelopes={props.state.perfil.envelopes}
            onEnvelopesChange={props.setEnvelopes}
            compromissos={props.state.perfil.compromissos}
            onCompromissosChange={(next) => props.setPerfil({ compromissos: next })}
            patrimonio={props.state.perfil.patrimonio}
            onPatrimonioChange={v => props.setPerfil({ patrimonio: v })}
            reservaMeses={props.state.perfil.reservaMeses}
            onReservaMesesChange={v => props.setPerfil({ reservaMeses: v })}
            metaValor={props.state.perfil.metaValor}
            onMetaValorChange={v => props.setPerfil({ metaValor: v })}
            rendimentoAnual={props.state.perfil.rendimentoAnual}
            onRendimentoAnualChange={v => props.setPerfil({ rendimentoAnual: v })}
            scoreSaude={props.scoreSaude}
            onRefazerSetup={props.onRefazerSetup}
          />
        )}

        {route.path === 'cenarios' && (
          <CenariosPage
            perfil={props.state.perfil}
            cenario={props.cenario}
            cenarios={props.state.cenarios}
            cenarioAtivoId={props.state.cenarioAtivoId}
            metas={props.state.metas}
            onCenarioChange={props.setCenario}
            onSelecionarCenario={(id) => navigate('cenarios', { id })}
            onCriarVazio={props.criarCenarioVazio}
            onDuplicar={props.duplicarCenarioAtivo}
            onExcluir={props.excluirCenario}
            onAdicionarItemAFila={props.onAdicionarItemAFila}
            onAbrirPlanejador={() => navigate('metas')}
            sidebarAberta={sidebarAberta}
            onFecharSidebar={() => setSidebarAberta(false)}
          />
        )}

        {route.path === 'comparar' && (
          <CompararPage perfil={props.state.perfil} cenarios={props.state.cenarios} />
        )}

        {route.path === 'metas' && (
          <MetasPage
            perfil={props.state.perfil}
            metas={props.state.metas}
            onMetasChange={props.setMetas}
            rendimentoMensalEfetivo={props.rendimentoMensalEfetivo}
            sobraLazerMensal={props.sobraLazerMensal}
            onNavegarParaCenario={props.onSimularMeta}
            onVoltarParaCenarios={() => navigate('cenarios')}
          />
        )}
      </main>

      <footer className="app-shell-footer">
        <p>Seus dados são salvos localmente no seu navegador. Nenhuma informação é enviada.</p>
        <div className="footer-actions">
          <button
            type="button"
            className="btn-compartilhar"
            onClick={compartilhar}
            aria-label="Compartilhar simulação via link"
          >
            🔗 Compartilhar simulação
          </button>
          {statusCompartilhar === 'copiado' && (
            <span className="footer-feedback ok">Link copiado para a área de transferência!</span>
          )}
          {statusCompartilhar === 'erro' && (
            <span className="footer-feedback erro">Não foi possível copiar — tente novamente.</span>
          )}
        </div>
      </footer>
    </div>
  )
}
