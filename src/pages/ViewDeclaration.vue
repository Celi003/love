<template>
  <div class="min-h-screen relative overflow-hidden">
    <!-- Intro Animation -->
    <transition name="intro">
      <div 
        v-if="showIntro" 
        class="fixed inset-0 bg-black z-50 flex items-center justify-center px-4"
      >
        <div class="text-center space-y-4 sm:space-y-6 animate-pulse">
          <div class="text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-4">💌</div>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
            {{ introMessages[introStep] }}
          </h2>
          <div class="text-4xl sm:text-5xl md:text-6xl animate-bounce">💘</div>
        </div>
      </div>
    </transition>

    <!-- Main Content -->
    <div v-if="!showIntro" class="pt-8 sm:pt-12 pb-12 sm:pb-20">
      <div class="container mx-auto px-4">
        <!-- Loading State -->
        <div v-if="loading" class="max-w-2xl mx-auto text-center py-12 sm:py-20">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6 animate-pulse">💌</div>
          <h2 class="text-2xl sm:text-3xl font-bold mb-4">Chargement de la déclaration...</h2>
          <div class="w-12 h-12 sm:w-16 sm:h-16 border-4 border-violet-electric border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>

        <!-- Declaration Content -->
        <template v-else-if="declaration">
          <!-- Music Player -->
          <div v-if="declaration.music && declaration.music !== 'none' || declaration.youtubeUrl" class="max-w-2xl mx-auto mb-6 sm:mb-8">
            <AudioPlayer 
              :musicId="declaration.music" 
              :youtubeUrl="declaration.youtubeUrl"
              :autoplay="true" 
            />
          </div>

          <!-- Declaration Display -->
          <div class="max-w-5xl mx-auto mb-8 sm:mb-12">
            <component 
              :is="templateComponent" 
              :declaration="declaration"
            />
          </div>
        </template>

        <!-- Error State -->
        <div v-else class="max-w-2xl mx-auto text-center py-12 sm:py-20 px-4">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6">😢</div>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Déclaration introuvable</h2>
          <p class="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8">
            Ce lien n'est pas valide ou a expiré.
          </p>
          <Button variant="primary" @click="$router.push('/')">
            Retour à l'accueil
          </Button>
        </div>

        <!-- Response Section -->
        <div v-if="declaration && !responded" class="max-w-3xl mx-auto px-4">
          <div class="text-center mb-6 sm:mb-8">
            <h3 class="text-2xl sm:text-3xl font-bold mb-2">Comment te sens-tu ?</h3>
            <p class="text-sm sm:text-base text-gray-400">Choisis ta réponse (c'est gratuit !)</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <button
              v-for="option in responseOptions"
              :key="option.id"
              @click="selectResponse(option.id)"
              :class="[
                'card text-left p-4 sm:p-6 transition-all hover:scale-105',
                option.color,
                'hover:shadow-2xl'
              ]"
            >
              <div class="flex items-center space-x-3 sm:space-x-4">
                <span class="text-3xl sm:text-4xl md:text-5xl">{{ option.emoji }}</span>
                <div class="flex-1">
                  <h4 class="font-bold text-base sm:text-lg md:text-xl mb-1">{{ option.label }}</h4>
                </div>
              </div>
            </button>
          </div>

          <!-- CTA to create own declaration -->
          <div class="mt-8 sm:mt-12 text-center glassmorphism rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-violet-electric/30">
            <h3 class="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
              À ton tour de shooter ton shot ! 🎯
            </h3>
            <p class="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
              Crée ta propre déclaration en quelques clics
            </p>
            <Button variant="primary" @click="$router.push('/create')">
              Créer ma déclaration ✨
            </Button>
          </div>
        </div>

        <!-- After Response -->
        <div v-if="responded" class="max-w-2xl mx-auto text-center px-4">
          <div class="card">
            <div class="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6">✅</div>
            <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Réponse envoyée !</h2>
            <p class="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8">
              {{ declaration.isAnonymous ? 'L\'expéditeur' : declaration.senderName }} va recevoir ton message 💕
            </p>

            <div class="glassmorphism rounded-xl p-4 sm:p-6 border border-cyan-bright/30 mb-6 sm:mb-8">
              <h3 class="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">
                🎯 À ton tour de shooter ton shot !
              </h3>
              <p class="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
                Rejoins les milliers de personnes qui osent avec Shoot.love
              </p>
              <Button variant="primary" size="lg" @click="$router.push('/create')">
                Créer ma déclaration 🚀
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Response Modal -->
    <Modal
      :show="showResponseModal"
      :title="getModalTitle()"
      size="lg"
      @close="showResponseModal = false"
    >
      <div class="space-y-4 sm:space-y-6">
        <div v-if="selectedResponseType === 'positive'" class="text-center">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-3 sm:mb-4 animate-bounce">💕</div>
          <h3 class="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Super nouvelle ! 🎉</h3>
        </div>

        <div v-if="selectedResponseType === 'thinking'" class="text-center">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-3 sm:mb-4">💭</div>
          <p class="text-sm sm:text-base text-gray-300 mb-3 sm:mb-4">Prends ton temps ! 😊</p>
        </div>

        <Input
          v-model="responseMessage"
          type="textarea"
          label="Ton message (optionnel)"
          placeholder="Écris ce que tu veux dire..."
          :rows="6"
          :maxLength="500"
          :showCounter="true"
        />

        <div v-if="selectedResponseType === 'positive' && declaration.isAnonymous" class="bg-violet-electric/10 rounded-lg sm:rounded-xl p-3 sm:p-4">
          <label class="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              v-model="revealIdentity"
              class="w-4 h-4 sm:w-5 sm:h-5 rounded border-violet-electric/30 bg-white/5 text-violet-electric focus:ring-violet-electric"
            />
            <span class="text-sm sm:text-base">Révéler l'identité de l'expéditeur anonyme 🎭</span>
          </label>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
          <Button variant="secondary" @click="showResponseModal = false" class="w-full sm:w-auto">
            Annuler
          </Button>
          <Button variant="primary" @click="sendResponse" class="w-full sm:w-auto">
            Envoyer ma réponse 💌
          </Button>
        </div>
      </template>
    </Modal>

    <!-- Toast -->
    <Toast
      :show="toast.show"
      :message="toast.message"
      :type="toast.type"
      @close="toast.show = false"
    />

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { sendResponse as sendResponseAPI } from '@/services/api'
import { RESPONSE_OPTIONS } from '@/utils/constants'
import AudioPlayer from '@/components/common/AudioPlayer.vue'
import Button from '@/components/common/Button.vue'
import Input from '@/components/common/Input.vue'
import Modal from '@/components/common/Modal.vue'
import Toast from '@/components/common/Toast.vue'
import Footer from '@/components/layout/Footer.vue'
import GameOverTemplate from '@/components/templates/GameOverTemplate.vue'
import PlaylistTemplate from '@/components/templates/PlaylistTemplate.vue'
import SwipeRightTemplate from '@/components/templates/SwipeRightTemplate.vue'
import ChatTemplate from '@/components/templates/ChatTemplate.vue'
import GraffitiTemplate from '@/components/templates/GraffitiTemplate.vue'
import QuickVibeTemplate from '@/components/templates/QuickVibeTemplate.vue'

const route = useRoute()
const router = useRouter()
const store = useDeclarationStore()

const showIntro = ref(true)
const introStep = ref(0)
const loading = ref(true)
const declaration = ref(null)
const responded = ref(false)
const showResponseModal = ref(false)
const selectedResponseType = ref(null)
const responseMessage = ref('')
const revealIdentity = ref(false)

const toast = ref({
  show: false,
  message: '',
  type: 'info'
})

const introMessages = [
  "Quelqu'un a quelque chose à te dire...",
  "Prends une grande inspiration...",
  "💘"
]

const responseOptions = RESPONSE_OPTIONS

const templateComponent = computed(() => {
  if (!declaration.value) return null
  
  const templates = {
    'game': GameOverTemplate,
    'playlist': PlaylistTemplate,
    'swipe': SwipeRightTemplate,
    'chat': ChatTemplate,
    'graffiti': GraffitiTemplate,
    'quick': QuickVibeTemplate
  }
  return templates[declaration.value.template] || QuickVibeTemplate
})

onMounted(async () => {
  // Intro sequence
  await playIntroSequence()
  
  // Load declaration
  const id = route.params.id
  declaration.value = await store.getDeclaration(id)
  
  // Check if already responded
  if (declaration.value && declaration.value.responded) {
    responded.value = true
  }
  
  // Fin du chargement
  loading.value = false
})

async function playIntroSequence() {
  for (let i = 0; i < introMessages.length; i++) {
    introStep.value = i
    await new Promise(resolve => setTimeout(resolve, i === introMessages.length - 1 ? 1500 : 2000))
  }
  
  showIntro.value = false
}

function selectResponse(type) {
  selectedResponseType.value = type
  
  // Pré-remplir le message selon le type
  const defaultMessages = {
    positive: 'Je ressens la même chose ! ❤️',
    thinking: 'J\'ai besoin d\'un peu de temps pour y réfléchir...',
    friends: 'Je suis flatté(e), mais je préfère qu\'on reste amis. J\'espère que tu comprends 😊',
    custom: ''
  }
  
  responseMessage.value = defaultMessages[type] || ''
  showResponseModal.value = true
}

function getModalTitle() {
  const titles = {
    positive: '💕 Je ressens la même chose !',
    thinking: '💭 J\'ai besoin d\'y penser',
    friends: '😊 Restons amis',
    custom: '💌 Réponse personnalisée'
  }
  return titles[selectedResponseType.value] || 'Ta réponse'
}

async function sendResponse() {
  try {
    // Envoyer via l'API Django
    await sendResponseAPI(declaration.value.id, {
      responseType: selectedResponseType.value,
      message: responseMessage.value,
      revealIdentity: revealIdentity.value
    })
    
    // Marquer comme répondu localement
    responded.value = true
    showResponseModal.value = false
    
    toast.value = {
      show: true,
      message: 'Réponse envoyée ! L\'expéditeur va recevoir une notification par email 💌',
      type: 'success'
    }
  } catch (error) {
    console.error('Error sending response:', error)
    toast.value = {
      show: true,
      message: 'Erreur lors de l\'envoi de la réponse. Réessaie plus tard.',
      type: 'error'
    }
  }
}

</script>

<style scoped>
.intro-enter-active,
.intro-leave-active {
  transition: opacity 1s ease;
}

.intro-enter-from,
.intro-leave-to {
  opacity: 0;
}
</style>
