<template>
  <div class="min-h-screen">
    <Header />
    
    <main id="main-content" class="pt-24 pb-12">
      <div class="container mx-auto px-4 max-w-6xl">
        <!-- Loading après paiement -->
        <div v-if="processingPayment" class="text-center py-20">
          <div class="text-8xl mb-6 animate-pulse">💌</div>
          <h2 class="text-3xl font-bold mb-4">Création de ta déclaration...</h2>
          <p class="text-gray-400 mb-8">Merci pour ton paiement ! On finalise tout ça 🎉</p>
          <div class="w-16 h-16 border-4 border-violet-electric border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>

        <!-- Contenu normal -->
        <template v-else>
          <!-- Progress Bar -->
          <div class="mb-12">
            <div class="flex items-center justify-between mb-4">
              <div 
                v-for="step in 5" 
                :key="step"
                class="flex items-center flex-1"
              >
                <div 
                  :class="[
                    'w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all',
                    currentStep >= step 
                      ? 'bg-gradient-to-r from-magenta to-violet-electric text-white' 
                      : 'bg-white/10 text-gray-400'
                  ]"
                >
                  {{ step }}
                </div>
                <div 
                  v-if="step < 5"
                  :class="[
                    'flex-1 h-1 mx-2 transition-all',
                    currentStep > step ? 'bg-violet-electric' : 'bg-white/10'
                  ]"
                ></div>
              </div>
            </div>
            
            <div class="text-center">
              <p class="text-gray-400">{{ stepTitles[currentStep - 1] }}</p>
              <p class="text-sm text-gray-400 mt-1">Tu as déjà fait {{ progress }}% du chemin !</p>
            </div>
          </div>

          <!-- Step Content -->
          <transition name="slide" mode="out-in">
            <component 
              :is="currentStepComponent" 
              @next="handleNext"
              @previous="handlePrevious"
            />
          </transition>
        </template>
      </div>
    </main>

    <!-- Modal d'erreur après paiement -->
    <Modal
      :show="showPaymentError"
      title="Erreur de création"
      @close="showPaymentError = false"
    >
      <div class="text-center py-6">
        <div class="text-6xl mb-4">😕</div>
        <h3 class="text-xl font-bold mb-4">Oups, une erreur s'est produite</h3>
        <p class="text-gray-300 mb-4">{{ paymentErrorMessage }}</p>
        <p class="text-sm text-gray-400 mb-6">
          Ne t'inquiète pas, ton paiement a bien été effectué ! 
          Nous allons créer ta déclaration maintenant.
        </p>
      </div>

      <template #footer>
        <div class="flex justify-end gap-4">
          <Button variant="secondary" @click="goToHome">
            Retour à l'accueil
          </Button>
          <Button variant="primary" @click="retryCreation">
            Réessayer
          </Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { handlePaymentReturn, verifyPayment } from '@/services/payment'
import { availableTemplates } from '@/utils/constants'
import Header from '@/components/layout/Header.vue'
import TemplateSelector from '@/components/creator/TemplateSelector.vue'
import PersonalizationForm from '@/components/creator/PersonalizationForm.vue'
import Preview from '@/components/creator/Preview.vue'
import ContactPayment from '@/components/creator/ContactPayment.vue'
import Confirmation from '@/components/creator/Confirmation.vue'
import Modal from '@/components/common/Modal.vue'
import Button from '@/components/common/Button.vue'

const store = useDeclarationStore()
const router = useRouter()
const route = useRoute()

const processingPayment = ref(false)
const showPaymentError = ref(false)
const paymentErrorMessage = ref('')
const pendingPaymentData = ref(null)

const stepTitles = [
  'Choisis ton style',
  'Personnalise ta déclaration',
  'Prévisualisation',
  'Informations et paiement',
  'Confirmation'
]

const currentStep = computed(() => store.currentStep)

const progress = computed(() => {
  return Math.round((currentStep.value / 5) * 100)
})

const currentStepComponent = computed(() => {
  const components = {
    1: TemplateSelector,
    2: PersonalizationForm,
    3: Preview,
    4: ContactPayment,
    5: Confirmation
  }
  return components[currentStep.value]
})

/**
 * Demande au serveur de relire le paiement auprès de LeekPay.
 * Le Mobile Money peut rester en `processing` quelques secondes après le
 * retour : on réessaie brièvement plutôt que d'afficher un état incomplet.
 * Best-effort — le webhook (ou une visite ultérieure) finira le travail.
 */
async function refreshPaymentStatus(attempts = 3) {
  const id = store.currentDeclaration.id
  const ownerToken = store.currentDeclaration.ownerToken || store.getOwnerToken(id)

  if (!id || !ownerToken) return

  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }

    try {
      const result = await verifyPayment(id, ownerToken)

      if (result?.paymentStatus) {
        store.currentDeclaration.paymentStatus = result.paymentStatus
      }

      if (result?.paymentStatus !== 'pending' || result?.code === 'payment_not_verifiable') {
        return
      }
    } catch (error) {
      console.warn('Vérification du paiement impossible pour le moment:', error)
      return
    }
  }
}

// Gérer le retour après paiement LeekPay
// (LeekPay renvoie sur /create?payment=success|cancelled&declaration=<id>)
/** Lien `/create?template=snowglobe` (accueil, bandeau saisonnier) : style présélectionné. */
function applyRequestedTemplate() {
  const requested = route.query.template
  if (!availableTemplates().some((template) => template.id === requested)) return

  store.currentDeclaration.template = requested
  store.setStep(1)
  router.replace({ path: '/create' })
}

onMounted(async () => {
  if (!route.query.payment) applyRequestedTemplate()

  const paymentReturn = handlePaymentReturn()

  if (route.query.payment === 'cancelled') {
    if (paymentReturn?.declaration) {
      store.currentDeclaration = paymentReturn.declaration
    }
    store.setStep(4)
    router.replace({ path: '/create' })
    return
  }

  if (paymentReturn && paymentReturn.declaration) {
    processingPayment.value = true
    pendingPaymentData.value = paymentReturn

    try {
      // La déclaration a été créée AVANT la redirection vers LeekPay. Ici on la
      // restaure, puis on demande au serveur de confirmer le paiement : le
      // webhook a peut-être déjà fait le travail, peut-être pas encore.
      store.currentDeclaration = paymentReturn.declaration

      if (!store.currentDeclaration.id) {
        // Cas limite : création interrompue avant la redirection.
        await store.saveDeclaration()
      }

      await refreshPaymentStatus()

      store.clearDraft()
      store.setStep(5)
      processingPayment.value = false

      if (route.query.payment) {
        router.replace({ path: '/create' })
      }
    } catch (error) {
      console.error('Erreur lors de la finalisation après paiement:', error)

      processingPayment.value = false
      paymentErrorMessage.value =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Erreur de connexion au serveur'
      showPaymentError.value = true
    }
  }
})

async function retryCreation() {
  if (!pendingPaymentData.value) return

  showPaymentError.value = false
  processingPayment.value = true

  try {
    store.currentDeclaration = pendingPaymentData.value.declaration
    await store.saveDeclaration()

    store.clearDraft()
    store.setStep(5)
    processingPayment.value = false
    pendingPaymentData.value = null
  } catch (error) {
    console.error('Échec de la nouvelle tentative:', error)

    processingPayment.value = false
    paymentErrorMessage.value =
      error.response?.data?.message || error.message || 'Erreur de connexion au serveur'
    showPaymentError.value = true
  }
}

function goToHome() {
  showPaymentError.value = false
  pendingPaymentData.value = null
  router.push('/')
}

function handleNext() {
  store.nextStep()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handlePrevious() {
  store.previousStep()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>
