/**
 * Mise en forme des statistiques affichées.
 *
 * ⚠️ Historique : ce fichier gonflait artificiellement les compteurs
 * (+1 / 30 min via localStorage) et forçait un taux de succès de 73 %.
 * C'était faux, incohérent d'un visiteur à l'autre (chaque navigateur avait
 * son propre compteur) et le « today » ne se réinitialisait jamais.
 *
 * On affiche désormais les vrais chiffres du backend. Quand le volume est
 * encore faible, on masque les compteurs plutôt que de les inventer, et on
 * met en avant des signaux honnêtes (early adopter, taux d'ouverture réel).
 */

// En dessous de ce volume, un compteur brut nuit plus qu'il n'aide.
const MIN_MEANINGFUL_COUNT = 20

// En dessous de ce nombre de réponses, un pourcentage n'a pas de sens
// statistique (1 réponse positive sur 1 = « 100 % » trompeur).
const MIN_RESPONSES_FOR_RATE = 10

export function normalizeStats(raw = {}) {
  const totalDeclarations = Number(raw.totalDeclarations) || 0
  const todayCount = Number(raw.todayCount) || 0
  const respondedCount = Number(raw.respondedCount) || 0
  const openRate = Number(raw.openRate) || 0
  const responseRate = Number(raw.responseRate) || 0
  const successRate = Number(raw.successRate) || 0

  return {
    totalDeclarations,
    todayCount,
    respondedCount,
    openRate,
    responseRate,
    successRate,

    // Drapeaux d'affichage : l'UI décide quoi montrer sans refaire la logique.
    hasMeaningfulVolume: totalDeclarations >= MIN_MEANINGFUL_COUNT,
    hasMeaningfulSuccessRate: respondedCount >= MIN_RESPONSES_FOR_RATE,
    isEmpty: totalDeclarations === 0,
  }
}

export function formatCount(value) {
  const n = Number(value) || 0
  if (n >= 1000) {
    return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',')}k`
  }
  return String(n)
}
