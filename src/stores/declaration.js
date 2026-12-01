import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { createDeclaration, fetchDeclaration } from '@/services/api'

const OWNER_TOKENS_KEY = 'shoot_love_owner_tokens'
const DRAFT_KEY = 'shoot_love_draft'
// Au-delà, le brouillon n'a plus d'intérêt et on repart propre.
const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000

function emptyDeclaration() {
  return {
    id: null,
    template: null,
    senderName: '',
    senderPhone: '',
    isAnonymous: false,
    teaserMode: 'none',
    challengeEnabled: false,
    recipientName: '',
    message: '',
    music: null,
    youtubeUrl: '',
    media: null,
    emojis: [],
    contactType: 'sms', // sms, email, link
    deliverAt: null, // ISO : envoi programmé, null = dès le paiement
    recipientContact: '',
    senderEmail: '',
    ownerToken: '',
    paymentStatus: 'pending',
    createdAt: null
  }
}

/** Recharger un brouillon récent pour ne pas perdre la saisie sur refresh. */
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null

    const draft = JSON.parse(raw)
    if (!draft?.savedAt || Date.now() - draft.savedAt > DRAFT_MAX_AGE_MS) {
      localStorage.removeItem(DRAFT_KEY)
      return null
    }

    // Une déclaration déjà envoyée ne doit pas être rechargée comme brouillon.
    if (draft.declaration?.id) {
      localStorage.removeItem(DRAFT_KEY)
      return null
    }

    const declaration = { ...emptyDeclaration(), ...draft.declaration }
    // Brouillon antérieur au passage au SMS automatique.
    if (declaration.contactType === 'whatsapp') declaration.contactType = 'sms'

    return {
      declaration,
      step: draft.step >= 1 && draft.step <= 4 ? draft.step : 1
    }
  } catch {
    return null
  }
}

export const useDeclarationStore = defineStore('declaration', () => {
  const savedDraft = loadDraft()

  // État de la déclaration en cours de création
  const currentDeclaration = ref(savedDraft?.declaration || emptyDeclaration())

  // Étape actuelle du processus de création
  // 1: template, 2: personnalisation, 3: prévisualisation, 4: paiement, 5: confirmation
  const currentStep = ref(savedDraft?.step || 1)

  // Sauvegarde continue du brouillon (hors confirmation).
  watch(
    [currentDeclaration, currentStep],
    () => {
      try {
        if (currentDeclaration.value.id || currentStep.value >= 5) return
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            declaration: currentDeclaration.value,
            step: currentStep.value,
            savedAt: Date.now()
          })
        )
      } catch {
        // Quota plein ou mode privé : le brouillon est un bonus, on ignore.
      }
    },
    { deep: true }
  )

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
  }

  // Fonction pour réinitialiser la déclaration
  function resetDeclaration() {
    currentDeclaration.value = emptyDeclaration()
    currentStep.value = 1
    clearDraft()
  }

  // Fonction pour sauvegarder une déclaration via l'API
  async function saveDeclaration() {
    try {
      const result = await createDeclaration(currentDeclaration.value)
      currentDeclaration.value.id = result.id
      currentDeclaration.value.createdAt = new Date().toISOString()
      // Jeton de suivi : seul l'expéditeur peut consulter le statut.
      currentDeclaration.value.ownerToken = result.ownerToken || ''
      currentDeclaration.value.paymentStatus = result.paymentStatus || 'pending'

      if (result.ownerToken) {
        persistOwnerToken(result.id, result.ownerToken)
      }

      return result.id
    } catch (error) {
      console.error('Error saving declaration:', error)
      throw error
    }
  }

  /**
   * Conserver le jeton localement pour que l'expéditeur retrouve le suivi
   * de sa déclaration même après avoir fermé l'onglet.
   */
  function persistOwnerToken(id, token) {
    try {
      const raw = localStorage.getItem(OWNER_TOKENS_KEY)
      const tokens = raw ? JSON.parse(raw) : {}
      tokens[id] = token
      localStorage.setItem(OWNER_TOKENS_KEY, JSON.stringify(tokens))
    } catch (error) {
      console.warn('Impossible de sauvegarder le jeton de suivi:', error)
    }
  }

  function getOwnerToken(id) {
    if (currentDeclaration.value.id === id && currentDeclaration.value.ownerToken) {
      return currentDeclaration.value.ownerToken
    }
    try {
      const raw = localStorage.getItem(OWNER_TOKENS_KEY)
      return raw ? (JSON.parse(raw)[id] || '') : ''
    } catch {
      return ''
    }
  }

  // Fonction pour récupérer une déclaration via l'API
  async function getDeclaration(id) {
    try {
      return await fetchDeclaration(id)
    } catch (error) {
      // 402 = créée mais paiement non confirmé : ce n'est pas un lien invalide.
      if (error?.response?.status === 402) {
        return { unavailable: 'payment' }
      }
      // 423 = envoi programmé : le message est scellé jusqu'à `deliverAt`.
      if (error?.response?.status === 423) {
        const { deliverAt, serverTime } = error.response.data || {}
        // Écart serveur/appareil mesuré dès la réponse : l'horloge d'un
        // téléphone peut être fausse de plusieurs heures.
        const serverTimestamp = Date.parse(serverTime)
        const clockOffset = Number.isNaN(serverTimestamp) ? 0 : serverTimestamp - Date.now()
        return { unavailable: 'scheduled', deliverAt, clockOffset }
      }
      console.error('Error fetching declaration:', error)
      return null
    }
  }

  // Fonction pour passer à l'étape suivante
  function nextStep() {
    if (currentStep.value < 5) {
      currentStep.value++
    }
  }

  // Fonction pour revenir à l'étape précédente
  function previousStep() {
    if (currentStep.value > 1) {
      currentStep.value--
    }
  }

  // Fonction pour aller directement à une étape
  function setStep(step) {
    if (step >= 1 && step <= 5) {
      currentStep.value = step
    }
  }

  return {
    currentDeclaration,
    currentStep,
    resetDeclaration,
    clearDraft,
    saveDeclaration,
    getDeclaration,
    getOwnerToken,
    nextStep,
    previousStep,
    setStep
  }
})
