import api from '@/services/api'

/**
 * Ouvre une session de paiement LeekPay et renvoie son URL.
 *
 * La clé secrète LeekPay ne quitte jamais le backend : c'est lui qui appelle
 * l'API LeekPay et nous renvoie une `paymentUrl` à afficher.
 *
 * @param {string} declarationId
 * @param {string} ownerToken - Jeton reçu à la création de la déclaration
 * @returns {Promise<Object>} - { paymentUrl, checkoutId, expiresAt, ... }
 */
export async function createCheckout(declarationId, ownerToken) {
  const response = await api.post('/payments/leekpay/checkout/', {
    declaration_id: declarationId,
    owner_token: ownerToken
  })

  return response.data
}

/**
 * Demande au backend de relire le statut du paiement auprès de LeekPay.
 * Filet de sécurité au retour de paiement : si le webhook n'est jamais arrivé,
 * la déclaration n'est pas coincée en `pending`.
 *
 * @param {string} declarationId
 * @param {string} ownerToken
 * @returns {Promise<Object>} - { paymentStatus, providerStatus? }
 */
export async function verifyPayment(declarationId, ownerToken) {
  const response = await api.post('/payments/leekpay/verify/', {
    declaration_id: declarationId,
    owner_token: ownerToken
  })

  return response.data
}

/**
 * Gère le retour après paiement
 * @returns {Object|null} - Informations sur le paiement ou null
 */
export function handlePaymentReturn() {
  const pendingDeclarationStr = sessionStorage.getItem('pendingDeclaration')
  const paymentToken = sessionStorage.getItem('paymentToken')

  if (pendingDeclarationStr && paymentToken) {
    // Nettoyer le sessionStorage
    sessionStorage.removeItem('pendingDeclaration')
    sessionStorage.removeItem('paymentToken')

    try {
      const declaration = JSON.parse(pendingDeclarationStr)
      return {
        success: true,
        paymentToken,
        declaration
      }
    } catch (error) {
      console.error('Erreur parsing déclaration:', error)
      return null
    }
  }

  return null
}
