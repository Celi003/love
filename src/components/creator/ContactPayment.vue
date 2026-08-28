<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-4xl font-bold mb-4">Informations et Paiement 💳</h2>
      <p class="text-gray-400">Dernière étape avant d'envoyer ta déclaration</p>
    </div>

    <div class="max-w-3xl mx-auto space-y-8">
      <!-- Courage Boost -->
      <div class="glassmorphism rounded-2xl p-6 border border-orange-coral/30">
        <div class="flex items-center justify-center space-x-2 mb-4">
          <span class="text-3xl">💪</span>
          <h3 class="text-2xl font-bold">COURAGE BOOST</h3>
        </div>
        
        <transition name="fade" mode="out-in">
          <p :key="currentQuote" class="text-lg text-center italic mb-4">
            "{{ currentQuote }}"
          </p>
        </transition>

        <div class="w-full bg-white/10 rounded-full h-3 overflow-hidden">
          <div 
            class="bg-gradient-to-r from-orange-coral to-magenta h-full transition-all duration-500"
            :style="{ width: `${progress}%` }"
          ></div>
        </div>
        <p class="text-center text-sm text-gray-400 mt-2">
          Tu as déjà fait {{ progress }}% du chemin !
        </p>
      </div>

      <!-- Mode d'envoi -->
      <div class="card">
        <h3 class="text-xl font-bold mb-6">📤 Mode d'envoi</h3>

        <div class="space-y-4">
          <!-- WhatsApp -->
          <label 
            class="flex items-center p-4 rounded-xl cursor-pointer transition-all"
            :class="contactType === 'whatsapp' ? 'bg-green-500/20 border-2 border-green-500' : 'bg-white/5 border-2 border-transparent hover:bg-white/10'"
          >
            <input 
              type="radio" 
              v-model="contactType" 
              value="whatsapp"
              class="mr-4"
            />
            <div class="flex-1">
              <div class="flex items-center space-x-2 mb-2">
                <span class="text-2xl">📱</span>
                <div>
                  <span class="font-bold">WhatsApp</span>
                  <span class="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">⚡ Automatique</span>
                </div>
              </div>
              <p class="text-sm text-gray-400 mb-2">Message direct dans WhatsApp</p>
              <Input
                v-if="contactType === 'whatsapp'"
                v-model="declaration.recipientContact"
                placeholder="+229 XX XX XX XX"
                :error="errors.contact"
              />
            </div>
          </label>

          <!-- Email -->
          <label 
            class="flex items-center p-4 rounded-xl cursor-pointer transition-all"
            :class="contactType === 'email' ? 'bg-blue-500/20 border-2 border-blue-500' : 'bg-white/5 border-2 border-transparent hover:bg-white/10'"
          >
            <input 
              type="radio" 
              v-model="contactType" 
              value="email"
              class="mr-4"
            />
            <div class="flex-1">
              <div class="flex items-center space-x-2 mb-2">
                <span class="text-2xl">✉️</span>
                <div>
                  <span class="font-bold">Email</span>
                  <span class="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">⚡ Automatique</span>
                </div>
              </div>
              <Input
                v-if="contactType === 'email'"
                v-model="declaration.recipientContact"
                type="email"
                placeholder="exemple@email.com"
                :error="errors.contact"
              />
            </div>
          </label>

          <!-- Lien -->
          <label 
            class="flex items-center p-4 rounded-xl cursor-pointer transition-all"
            :class="contactType === 'link' ? 'bg-violet-electric/20 border-2 border-violet-electric' : 'bg-white/5 border-2 border-transparent hover:bg-white/10'"
          >
            <input 
              type="radio" 
              v-model="contactType" 
              value="link"
              class="mr-4"
            />
            <div class="flex-1">
              <div class="flex items-center space-x-2">
                <span class="text-2xl">🔗</span>
                <div>
                  <span class="font-bold">Copier le lien</span>
                  <p class="text-sm text-gray-400">Tu envoies toi-même via le canal de ton choix</p>
                </div>
              </div>
            </div>
          </label>
        </div>
      </div>

      <!-- Email de retour -->
      <div class="card">
        <h3 class="text-xl font-bold mb-4">📧 Ton email de retour</h3>
        <p class="text-sm text-gray-400 mb-4">Pour recevoir la réponse du/de la destinataire</p>
        
        <Input
          v-model="declaration.senderEmail"
          type="email"
          placeholder="ton.email@exemple.com"
          required
          :error="errors.email"
        />
      </div>

      <!-- Numéro de téléphone pour paiement -->
      <div class="card">
        <h3 class="text-xl font-bold mb-4">📱 Ton numéro de téléphone</h3>
        <p class="text-sm text-gray-400 mb-4">Pour le paiement Mobile Money (requis)</p>
        
        <Input
          v-model="senderPhone"
          type="tel"
          placeholder="Ex: 66123456"
          required
          :error="errors.phone"
        />
      </div>

      <!-- Paiement -->
      <div class="card border-2 border-violet-electric/50">
        <div class="text-center mb-6">
          <h3 class="text-2xl font-bold mb-2">💳 Paiement sécurisé</h3>
          <div class="text-5xl font-bold text-gradient mb-2">
            {{ formattedPrice }}
          </div>
          <p class="text-sm text-gray-400">
            ({{ PRICE.EUR }} € / {{ PRICE.USD }} $)
          </p>
        </div>

        <div class="space-y-3 mb-6">
          <div class="flex items-center justify-center space-x-2 text-sm text-gray-300">
            <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>Mobile Money (MTN, Moov, Celtiis)</span>
          </div>
          <div class="flex items-center justify-center space-x-2 text-sm text-gray-300">
            <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>Cartes bancaires</span>
          </div>
          <div class="flex items-center justify-center space-x-2 text-sm text-gray-300">
            <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>Paiement 100% sécurisé</span>
          </div>
        </div>

        <!-- Terms -->
        <div class="flex items-start space-x-3 mb-4">
          <input
            type="checkbox"
            id="terms"
            v-model="acceptedTerms"
            class="mt-1 w-5 h-5 rounded border-violet-electric/30 bg-white/5 text-violet-electric focus:ring-violet-electric"
          />
          <label for="terms" class="text-sm text-gray-300 cursor-pointer">
            J'accepte les conditions d'utilisation
          </label>
        </div>

        <Button 
          variant="primary"
          size="lg"
          class="w-full"
          :disabled="!canProceedToPayment"
          :loading="paymentProcessing"
          @click="handlePayment"
        >
          Payer et envoyer 💘
        </Button>
      </div>
    </div>

    <!-- Back Button -->
    <div class="flex justify-center">
      <Button 
        variant="secondary"
        @click="$emit('previous')"
      >
        ← Retour
      </Button>
    </div>

    <!-- Toast -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useDeclarationStore } from '@/stores/declaration'
import { COURAGE_QUOTES, PRICE } from '@/utils/constants'
import { validateEmail, validatePhone } from '@/utils/validation'
import { createCheckout } from '@/services/payment'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'
import Toast from '@/components/common/Toast.vue'

const emit = defineEmits(['next', 'previous'])

const store = useDeclarationStore()
const declaration = computed(() => store.currentDeclaration)

const contactType = computed({
  get: () => store.currentDeclaration.contactType,
  set: (value) => store.currentDeclaration.contactType = value
})

const acceptedTerms = ref(false)
const paymentProcessing = ref(false)
const currentQuoteIndex = ref(0)
const quoteInterval = ref(null)
const senderPhone = ref('')

const errors = ref({
  contact: '',
  email: '',
  phone: ''
})

const toast = ref({
  show: false,
  message: '',
  type: 'info'
})

const progress = computed(() => 80) // Nous sommes à l'étape 4/5

const currentQuote = computed(() => COURAGE_QUOTES[currentQuoteIndex.value])

const formattedPrice = computed(() => {
  return `${PRICE.XOF} F CFA`
})

const canProceedToPayment = computed(() => {
  return acceptedTerms.value && 
         validateEmail(declaration.value.senderEmail) &&
         validatePhone(senderPhone.value) &&
         (contactType.value === 'link' || declaration.value.recipientContact)
})

onMounted(() => {
  // Rotation des citations toutes les 5 secondes
  quoteInterval.value = setInterval(() => {
    currentQuoteIndex.value = (currentQuoteIndex.value + 1) % COURAGE_QUOTES.length
  }, 5000)
})

onUnmounted(() => {
  if (quoteInterval.value) {
    clearInterval(quoteInterval.value)
  }
})

function validateForm() {
  errors.value = {
    contact: '',
    email: '',
    phone: ''
  }

  let isValid = true

  if (!validateEmail(declaration.value.senderEmail)) {
    errors.value.email = 'Email invalide'
    isValid = false
  }

  if (!validatePhone(senderPhone.value)) {
    errors.value.phone = 'Numéro de téléphone invalide (ex: 66123456)'
    isValid = false
  }

  if (contactType.value === 'email' && !validateEmail(declaration.value.recipientContact)) {
    errors.value.contact = 'Email invalide'
    isValid = false
  }

  if (contactType.value === 'whatsapp' && !validatePhone(declaration.value.recipientContact)) {
    errors.value.contact = 'Numéro de téléphone invalide'
    isValid = false
  }

  return isValid
}

/**
 * Demande la session de paiement au backend.
 * Renvoie `null` quand le paiement n'est pas configuré et que le backend
 * accepte les déclarations non vérifiées (développement) : la redirection
 * de court-circuit a alors déjà eu lieu.
 */
async function requestCheckout(declarationId, ownerToken) {
  try {
    return await createCheckout(declarationId, ownerToken)
  } catch (error) {
    const info = error.response?.data

    if (info?.code === 'payment_not_configured') {
      if (info.devMode) {
        skipPaymentInDev()
        return null
      }
      throw new Error('Le paiement n\'est pas disponible pour le moment')
    }

    throw error
  }
}

/** Court-circuit de développement : aucun prestataire configuré côté serveur. */
function skipPaymentInDev() {
  sessionStorage.setItem('pendingDeclaration', JSON.stringify(declaration.value))
  sessionStorage.setItem('paymentToken', 'dev_no_payment_gateway')
  window.location.href = `${window.location.origin}/create`
}

async function handlePayment() {
  if (!validateForm()) {
    return
  }

  // Persister le numéro utilisé pour le paiement dans la déclaration (Secret Match)
  declaration.value.senderPhone = senderPhone.value

  paymentProcessing.value = true

  try {
    // La déclaration est créée AVANT le paiement (statut `pending`) : son id
    // part dans les métadonnées LeekPay, qui servent à confirmer le paiement.
    // Le lien /d/:id n'est servi qu'une fois le paiement confirmé.
    if (!declaration.value.id) {
      await store.saveDeclaration()
    }

    const declarationId = declaration.value.id
    const ownerToken =
      declaration.value.ownerToken || store.getOwnerToken(declarationId)

    const checkout = await requestCheckout(declarationId, ownerToken)
    if (!checkout) return // Court-circuit dev : redirection déjà faite.

    if (checkout.alreadyPaid) {
      // Paiement déjà confirmé côté serveur : rien à repayer.
      store.clearDraft()
      emit('next')
      return
    }

    if (!checkout.paymentUrl) {
      throw new Error('LeekPay n\'a pas renvoyé d\'URL de paiement')
    }

    // Conserver la déclaration pour l'écran de confirmation au retour.
    sessionStorage.setItem('pendingDeclaration', JSON.stringify(declaration.value))
    sessionStorage.setItem('paymentToken', checkout.checkoutId || 'pending')

    // Redirection pleine page : la page LeekPay interdit l'affichage en iframe.
    window.location.href = checkout.paymentUrl
  } catch (error) {
    console.error('Payment error:', error)

    const data = error.response?.data
    const errorMessage =
      data?.error || data?.message || error.message || 'Erreur lors du paiement'

    toast.value = {
      show: true,
      message: `${errorMessage}. Vérifie ta connexion Internet ou contacte le support.`,
      type: 'error'
    }
  } finally {
    paymentProcessing.value = false
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
