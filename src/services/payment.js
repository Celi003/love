import axios from 'axios'
import { MONEYFUSION_API_URL } from '@/utils/constants'

/**
 * Initialise un paiement avec MoneyFusion
 * @param {Object} paymentData - Données du paiement
 * @returns {Promise<Object>} - Réponse de l'API avec l'URL de paiement
 */
export async function initiatePayment(paymentData) {
  try {
    const response = await axios.post(MONEYFUSION_API_URL, paymentData, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    return response.data
  } catch (error) {
    console.error('MoneyFusion payment error:', error)
    throw error
  }
}

/**
 * Vérifie le statut d'un paiement
 * @param {string} token - Token de paiement
 * @returns {Promise<Object>} - Statut du paiement
 */
export async function checkPaymentStatus(token) {
  try {
    const response = await axios.get(
      `https://www.pay.moneyfusion.net/paiementNotif/${token}`
    )
    
    return response.data
  } catch (error) {
    console.error('Payment status check error:', error)
    throw error
  }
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
