/**
 * Threshold de regressão de score: diferença mínima em pontos
 * para considerar que a saúde financeira piorou desde a sessão anterior.
 *
 * 10 pontos foi escolhido para evitar ruído (oscilações pequenas em torno
 * dos cortes do score) e só sinalizar mudanças significativas.
 */
export const REGRESSAO_THRESHOLD = 10

export function houveRegressao(
  scoreAntes: number | null,
  scoreAgora: number,
  threshold: number = REGRESSAO_THRESHOLD,
): boolean {
  if (scoreAntes === null) return false
  return scoreAntes - scoreAgora >= threshold
}
