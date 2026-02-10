/**
 * Système de boost des statistiques pour l'affichage
 * Augmente artificiellement le compteur de 1 toutes les 10 minutes
 */

const STORAGE_KEY = 'shoot_love_stats_booster'
const INCREMENT_INTERVAL = 10 * 60 * 1000 // 10 minutes en millisecondes
const BASE_TODAY_COUNT = 5 // Compteur du jour démarre à 5
const BASE_TOTAL_COUNT = 5 // Total déclarations démarre à 150
const SUCCESS_RATE = 73 // Taux de succès fixe à 73%

/**
 * Récupère le boost actuel des statistiques
 * @returns {Object} Le boost pour aujourd'hui et le total
 */
export function getStatsBoost() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const now = Date.now()
    
    if (stored) {
      const data = JSON.parse(stored)
      const elapsedTime = now - data.startTime
      const incrementsSinceStart = Math.floor(elapsedTime / INCREMENT_INTERVAL)
      
      return {
        todayBoost: BASE_TODAY_COUNT + incrementsSinceStart,
        totalBoost: BASE_TOTAL_COUNT + incrementsSinceStart
      }
    } else {
      // Première initialisation
      const data = {
        startTime: now
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      return {
        todayBoost: BASE_TODAY_COUNT,
        totalBoost: BASE_TOTAL_COUNT
      }
    }
  } catch (error) {
    console.error('Error getting stats boost:', error)
    return {
      todayBoost: BASE_TODAY_COUNT,
      totalBoost: BASE_TOTAL_COUNT
    }
  }
}

/**
 * Applique le boost aux statistiques
 * @param {Object} stats - Les stats réelles du backend
 * @returns {Object} Les stats avec le boost appliqué
 */
export function applyStatsBoost(stats) {
  const boost = getStatsBoost()
  
  return {
    ...stats,
    totalDeclarations: (stats.totalDeclarations || 0) + boost.totalBoost,
    todayCount: (stats.todayCount || 0) + boost.todayBoost,
    openRate: stats.openRate || 0,
    responseRate: stats.responseRate || 0,
    successRate: SUCCESS_RATE // Toujours 73%
  }
}

/**
 * Réinitialise le système de boost (pour tests)
 */
export function resetStatsBoost() {
  localStorage.removeItem(STORAGE_KEY)
}
