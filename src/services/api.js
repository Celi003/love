import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Helper function to convert camelCase to snake_case
function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

function toSnakeCase(value) {
  if (Array.isArray(value)) {
    return value.map(toSnakeCase)
  }

  if (!isPlainObject(value)) {
    return value
  }

  const result = {}
  for (const key in value) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) continue
    const item = value[key]
    if (item === null || item === undefined) continue

    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
    result[snakeKey] = toSnakeCase(item)
  }
  return result
}

// Helper function to convert snake_case to camelCase
function toCamelCase(value) {
  if (Array.isArray(value)) {
    return value.map(toCamelCase)
  }

  if (!isPlainObject(value)) {
    return value
  }

  const result = {}
  for (const key in value) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) continue
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camelKey] = toCamelCase(value[key])
  }
  return result
}

// Créer une déclaration
export async function createDeclaration(declaration) {
  try {
    const snakeCaseData = toSnakeCase(declaration)
    const response = await api.post('/declarations/', snakeCaseData)
    return toCamelCase(response.data)
  } catch (error) {
    console.error('Error creating declaration:', error)
    throw error
  }
}

// Récupérer une déclaration
export async function fetchDeclaration(id) {
  try {
    const response = await api.get(`/declarations/${id}/`)
    return toCamelCase(response.data)
  } catch (error) {
    console.error('Error fetching declaration:', error)
    throw error
  }
}

/**
 * Statut d'une déclaration pour son expéditeur.
 * Nécessite le ownerToken renvoyé à la création (aucune donnée du
 * destinataire n'est exposée sans ce jeton).
 */
export async function fetchDeclarationStatus(id, ownerToken) {
  try {
    const response = await api.get(`/declarations/${id}/status/`, {
      params: ownerToken ? { token: ownerToken } : {}
    })
    return toCamelCase(response.data)
  } catch (error) {
    console.error('Error fetching declaration status:', error)
    throw error
  }
}

// Envoyer une réponse
export async function sendResponse(declarationId, response) {
  try {
    const snakeCaseData = toSnakeCase(response)
    const result = await api.post(`/declarations/${declarationId}/respond/`, snakeCaseData)
    return toCamelCase(result.data)
  } catch (error) {
    console.error('Error sending response:', error)
    throw error
  }
}

// Secret Match: vérifier si le destinataire a deviné le numéro de l'expéditeur
export async function checkSecretMatch(declarationId, matchGuess) {
  try {
    const payload = toSnakeCase({ matchGuess })
    const result = await api.post(`/declarations/${declarationId}/secret-match/`, payload)
    return toCamelCase(result.data)
  } catch (error) {
    console.error('Error checking secret match:', error)
    throw error
  }
}

// Réaction rapide (emoji)
export async function sendQuickReaction(declarationId, emoji) {
  try {
    const payload = toSnakeCase({ emoji })
    const result = await api.post(`/declarations/${declarationId}/react/`, payload)
    return toCamelCase(result.data)
  } catch (error) {
    console.error('Error sending quick reaction:', error)
    throw error
  }
}

// Message additionnel (thread)
export async function sendThreadMessage(declarationId, message) {
  try {
    const payload = toSnakeCase({ message })
    const result = await api.post(`/declarations/${declarationId}/message/`, payload)
    return toCamelCase(result.data)
  } catch (error) {
    console.error('Error sending thread message:', error)
    throw error
  }
}

// Récupérer les statistiques (agrégées, sans données personnelles)
export async function fetchStats() {
  try {
    const response = await api.get('/declarations/stats/')
    return toCamelCase(response.data)
  } catch (error) {
    console.error('Error fetching stats:', error)
    throw error
  }
}

/**
 * Templates les plus utilisés, dérivés de /declarations/stats/.
 * (Il n'existe pas d'endpoint dédié côté backend : les anciens appels à
 * /stats/templates et /stats/period/:p renvoyaient un 404.)
 */
export async function fetchTopTemplates(limit = 5) {
  const stats = await fetchStats()
  const templateStats = stats.templateStats || []

  return templateStats
    .map((item) => ({
      template: item.template,
      count: item.count || 0,
      successRate: item.count
        ? Math.round(((item.responded || 0) / item.count) * 100)
        : 0
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export default api
