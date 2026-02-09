import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Helper function to convert camelCase to snake_case
function toSnakeCase(obj) {
  const result = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && obj[key] !== null && obj[key] !== undefined) {
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
      result[snakeKey] = obj[key]
    }
  }
  return result
}

// Helper function to convert snake_case to camelCase
function toCamelCase(obj) {
  const result = {}
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
      result[camelKey] = obj[key]
    }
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

// Récupérer les statistiques
export async function fetchStats() {
  try {
    const response = await api.get('/declarations/stats/')
    return toCamelCase(response.data)
  } catch (error) {
    console.error('Error fetching stats:', error)
    throw error
  }
}

// Récupérer les statistiques par période
export async function fetchStatsByPeriod(period = 'week') {
  try {
    const response = await api.get(`/stats/period/${period}`)
    return response.data
  } catch (error) {
    console.error('Error fetching period stats:', error)
    throw error
  }
}

// Récupérer les top templates
export async function fetchTopTemplates() {
  try {
    const response = await api.get('/stats/templates')
    return response.data
  } catch (error) {
    console.error('Error fetching top templates:', error)
    throw error
  }
}

export default api
