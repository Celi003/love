import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createDeclaration, fetchDeclaration } from '@/services/api'

export const useDeclarationStore = defineStore('declaration', () => {
  // État de la déclaration en cours de création
  const currentDeclaration = ref({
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
    contactType: 'whatsapp', // whatsapp, email, link
    recipientContact: '',
    senderEmail: '',
    createdAt: null
  })

  // Étape actuelle du processus de création
  const currentStep = ref(1) // 1: template, 2: personnalisation, 3: prévisualisation, 4: paiement, 5: confirmation

  // Fonction pour réinitialiser la déclaration
  function resetDeclaration() {
    currentDeclaration.value = {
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
      contactType: 'whatsapp',
      recipientContact: '',
      senderEmail: '',
      createdAt: null
    }
    currentStep.value = 1
  }

  // Fonction pour sauvegarder une déclaration via l'API
  async function saveDeclaration() {
    try {
      const result = await createDeclaration(currentDeclaration.value)
      currentDeclaration.value.id = result.id
      currentDeclaration.value.createdAt = new Date().toISOString()
      currentDeclaration.value.whatsappUrl = result.whatsappUrl // Pour ouvrir WhatsApp automatiquement
      return result.id
    } catch (error) {
      console.error('Error saving declaration:', error)
      throw error
    }
  }

  // Fonction pour récupérer une déclaration via l'API
  async function getDeclaration(id) {
    try {
      const declaration = await fetchDeclaration(id)
      return declaration
    } catch (error) {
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
    saveDeclaration,
    getDeclaration,
    nextStep,
    previousStep,
    setStep
  }
})
