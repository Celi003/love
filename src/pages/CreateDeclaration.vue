<template>
  <div class="min-h-screen">
    <Header />
    
    <main class="pt-24 pb-12">
      <div class="container mx-auto px-4 max-w-6xl">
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
                    : 'bg-white/10 text-gray-500'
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
            <p class="text-sm text-gray-500 mt-1">Tu as déjà fait {{ progress }}% du chemin !</p>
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
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { handlePaymentReturn } from '@/services/payment'
import Header from '@/components/layout/Header.vue'
import TemplateSelector from '@/components/creator/TemplateSelector.vue'
import PersonalizationForm from '@/components/creator/PersonalizationForm.vue'
import Preview from '@/components/creator/Preview.vue'
import ContactPayment from '@/components/creator/ContactPayment.vue'
import Confirmation from '@/components/creator/Confirmation.vue'

const store = useDeclarationStore()
const router = useRouter()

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

// Gérer le retour après paiement MoneyFusion
onMounted(async () => {
  const paymentReturn = handlePaymentReturn()
  
  if (paymentReturn && paymentReturn.declaration) {
    // L'utilisateur revient du paiement
    try {
      // Restaurer la déclaration dans le store
      store.currentDeclaration = paymentReturn.declaration
      
      // Sauvegarder la déclaration dans le backend
      await store.saveDeclaration()
      
      // Passer directement à l'étape de confirmation
      store.setStep(5)
      
      console.log('✅ Déclaration créée avec succès après paiement')
    } catch (error) {
      console.error('❌ Erreur lors de la création après paiement:', error)
      // En cas d'erreur, rediriger vers l'accueil
      router.push('/')
    }
  }
})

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
