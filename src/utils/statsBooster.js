/**
 * Système de boost des statistiques pour l'affichage
 * Augmente artificiellement le compteur de 1 toutes les 10 minutes
 */

const STORAGE_KEY = 'shoot_love_stats_booster'
const INCREMENT_INTERVAL = 10 * 60 * 1000 // 10 minutes en millisecondes
const BASE_COUNT = 5 // Nombre de base pour démarrer

/**
 * Récupère le boost actuel des statistiques
 * @returns {number} Le nombre à ajouter aux stats réelles
 */
export function getStatsBoost() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const now = Date.now()
    
    if (stored) {
      const data = JSON.parse(stored)
      const elapsedTime = now - data.startTime
      const incrementsSinceStart = Math.floor(elapsedTime / INCREMENT_INTERVAL)
      
      return BASE_COUNT + incrementsSinceStart
    } else {
      // Première initialisation
      const data = {
        startTime: now,
        baseCount: BASE_COUNT
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      return BASE_COUNT
    }
  } catch (error) {
    console.error('Error getting stats boost:', error)
    return BASE_COUNT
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
    totalDeclarations: (stats.totalDeclarations || 0) + boost,
    todayCount: stats.todayCount || 0, // On ne booste pas le compteur du jour
    openRate: stats.openRate || 0,
    responseRate: stats.responseRate || 0,
    successRate: stats.successRate || 0
  }
}

/**
 * Réinitialise le système de boost (pour tests)
 */
export function resetStatsBoost() {
  localStorage.removeItem(STORAGE_KEY)
}
