// Utilitaires de formatage

import { PRICE } from '@/utils/constants'

export function formatPrice(currency = 'XOF') {
  // Les montants viennent de constants.js pour éviter deux sources
  // de vérité qui se désynchronisent.
  const formatters = {
    XOF: (v) => `${v} F CFA`,
    EUR: (v) => `${v.toFixed(2).replace('.', ',')} €`,
    USD: (v) => `$${v.toFixed(2)}`
  }

  const format = formatters[currency] || formatters.XOF
  const amount = PRICE[currency] ?? PRICE.XOF
  return format(amount)
}

export function formatDate(dateString) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export function getShareUrl(id) {
  const baseUrl = window.location.origin
  return `${baseUrl}/d/${id}`
}

export function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text)
  } else {
    // Fallback pour navigateurs plus anciens
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    try {
      document.execCommand('copy')
      textArea.remove()
      return Promise.resolve()
    } catch (error) {
      textArea.remove()
      return Promise.reject(error)
    }
  }
}
