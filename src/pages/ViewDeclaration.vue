<template>
  <div class="min-h-screen relative overflow-hidden">
    <!-- Intro Animation -->
    <transition name="intro">
      <div
        v-if="showIntro"
        class="fixed inset-0 bg-black z-50 flex items-center justify-center px-4"
      >
        <div class="text-center space-y-4 sm:space-y-6">
          <div class="text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-4" aria-hidden="true">💌</div>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold px-4" aria-live="polite">
            {{ introMessages[introStep] }}
          </h2>
          <div class="text-4xl sm:text-5xl md:text-6xl animate-bounce" aria-hidden="true">💘</div>
        </div>

        <!-- Laisser la main à l'utilisateur : l'intro ne doit jamais bloquer -->
        <button
          class="absolute bottom-6 right-6 text-sm text-gray-400 hover:text-white border border-white/20 hover:border-white/40 rounded-full px-4 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-electric"
          @click="skipIntro"
        >
          Passer →
        </button>
      </div>
    </transition>

    <!-- Main Content -->
    <main v-if="!showIntro" id="main-content" class="pt-8 sm:pt-12 pb-12 sm:pb-20">
      <div class="container mx-auto px-4">
        <!-- Loading State -->
        <div v-if="loading" class="max-w-2xl mx-auto text-center py-12 sm:py-20">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6 animate-pulse">💌</div>
          <h2 class="text-2xl sm:text-3xl font-bold mb-4">Chargement de la déclaration...</h2>
          <div class="w-12 h-12 sm:w-16 sm:h-16 border-4 border-violet-electric border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>

        <!-- Paiement en attente -->
        <div v-else-if="paymentPending" class="max-w-2xl mx-auto text-center py-12 sm:py-20 px-4">
          <div class="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6" aria-hidden="true">⏳</div>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
            Déclaration bientôt disponible
          </h2>
          <p class="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8">
            Le paiement de cette déclaration n'est pas encore confirmé.
            Réessaie dans quelques instants.
          </p>
          <Button variant="primary" @click="reloadPage">
            Réessayer
          </Button>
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
              :declaration="templateDeclaration"
            />
          </div>

          <!-- Teaser Banner -->
          <div v-if="teaserEnabled && !teaserRevealed" class="max-w-3xl mx-auto mb-8 px-4">
            <div class="card border border-violet-electric/20">
              <div class="flex items-start gap-4">
                <div class="text-4xl">👀</div>
                <div class="flex-1">
                  <h3 class="text-xl sm:text-2xl font-bold mb-1">Mode Teaser</h3>
                  <p class="text-sm sm:text-base text-gray-400">
                    {{ teaserHintText }}
                  </p>

                  <div v-if="teaserMode === 'reaction'" class="mt-3 inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2">
                    <span class="text-sm text-gray-300">Réactions:</span>
                    <span class="font-bold text-cyan-bright">{{ quickReactionsTotal }}</span>
                    <span class="text-sm text-gray-400">/ 1</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 24h Challenge -->
          <div v-if="challengeEnabled" class="max-w-3xl mx-auto mb-8 px-4">
            <div class="card border border-orange-coral/20">
              <div class="flex items-start gap-4">
                <div class="text-4xl">⏱️</div>
                <div class="flex-1">
                  <h3 class="text-xl sm:text-2xl font-bold mb-1">Défi 24h</h3>
                  <p class="text-sm sm:text-base text-gray-400">
                    Temps restant pour répondre.
                  </p>

                  <div class="mt-4 bg-white/5 border border-white/10 rounded-xl p-4">
                    <div class="text-2xl sm:text-3xl font-bold">
                      {{ challengeCountdownText }}
                    </div>
                    <div v-if="challengeExpired" class="text-sm text-orange-coral mt-1">
                      Défi expiré.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Reactions -->
          <div class="max-w-3xl mx-auto mb-8 px-4">
            <div class="card border border-white/10">
              <div class="flex items-start gap-4">
                <div class="text-4xl">⚡</div>
                <div class="flex-1">
                  <h3 class="text-xl sm:text-2xl font-bold mb-1">Réactions rapides</h3>
                  <p class="text-sm sm:text-base text-gray-400 mb-4">
                    Réagis en 1 clic (ça envoie un petit signal à l'expéditeur).
                  </p>

                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="emoji in quickReactionEmojis"
                      :key="emoji"
                      type="button"
                      class="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition"
                      :disabled="quickReactionLoading"
                      :aria-label="`Réagir avec ${emoji}`"
                      @click="sendQuickReactionClick(emoji)"
                    >
                      <span class="text-xl" aria-hidden="true">{{ emoji }}</span>
                      <span v-if="quickReactionCounts[emoji]" class="ml-2 text-xs text-gray-400">
                        x{{ quickReactionCounts[emoji] }}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Secret Match (only if anonymous) -->
          <div v-if="declaration.isAnonymous" class="max-w-3xl mx-auto mb-8 px-4">
            <div class="card border border-white/10">
              <div class="flex items-start gap-4">
                <div class="text-4xl">🔐</div>
                <div class="flex-1">
                  <h3 class="text-xl sm:text-2xl font-bold mb-1">Secret Match</h3>
                  <p class="text-sm sm:text-base text-gray-400 mb-4">
                    Tu penses savoir qui t'a envoyé ça ? Entre son numéro. Si c'est le bon, on te révèle.
                  </p>

                  <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
                    <Input
                      v-model="secretMatchGuess"
                      label="Numéro du crush"
                      placeholder="ex: 66123456"
                      :error="secretMatchError"
                    />
                    <Button
                      variant="primary"
                      class="w-full sm:w-auto"
                      :disabled="secretMatchLoading || secretMatchLocked"
                      @click="submitSecretMatch"
                    >
                      {{ secretMatchLoading ? 'Vérification...' : 'Vérifier' }}
                    </Button>
                  </div>

                  <div v-if="secretMatchLocked" class="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <p class="font-bold text-red-400">⏳ Trop de tentatives</p>
                    <p class="text-sm sm:text-base text-gray-300 mt-1">
                      Réessaie dans {{ secretMatchRetryAfterText }}.
                    </p>
                  </div>

                  <div v-if="secretMatchResult === true" class="mt-4 bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                    <p class="font-bold text-green-400">🎉 C'est un match !</p>
                    <p class="text-sm sm:text-base text-gray-300 mt-1">
                      {{ secretMatchRevealText }}
                    </p>
                  </div>

                  <div v-else-if="secretMatchResult === false" class="mt-4 bg-orange-coral/10 border border-orange-coral/30 rounded-xl p-4">
                    <p class="font-bold text-orange-coral">😅 Pas encore...</p>
                    <p class="text-sm sm:text-base text-gray-300 mt-1">
                      Ce n'est pas le bon numéro.
                    </p>
                  </div>
                </div>
              </div>
            </div>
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
            <p v-if="teaserEnabled && teaserMode === 'response' && !teaserRevealed" class="text-sm sm:text-base text-violet-electric mt-2">
              👀 En envoyant ta réponse, tu débloques l'identité.
            </p>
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
              {{ senderDisplayName }} va recevoir ton message 💕
            </p>

            <div v-if="teaserEnabled && teaserMode === 'response' && wasTeaserHidden" class="glassmorphism rounded-xl p-4 sm:p-5 border border-violet-electric/30 mb-6 sm:mb-8">
              <div class="text-lg sm:text-xl font-bold">🔓 Identité révélée</div>
              <div class="text-sm sm:text-base text-gray-300 mt-1">
                C'était <strong>{{ declaration.senderName || "l'expéditeur" }}</strong>.
              </div>
            </div>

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

            <!-- Extra message / thread -->
            <div class="mt-6 sm:mt-8 text-left glassmorphism rounded-xl p-4 sm:p-6 border border-white/10">
              <h3 class="text-lg sm:text-xl font-bold mb-2">💬 Un dernier mot ?</h3>
              <p class="text-sm sm:text-base text-gray-400 mb-4">
                Tu peux envoyer un message supplémentaire (sans refaire tout le formulaire).
              </p>

              <Input
                v-model="threadMessageText"
                type="textarea"
                label="Message"
                placeholder="Écris ton message..."
                :rows="4"
                :maxLength="500"
                :showCounter="true"
              />

              <div class="mt-3 flex justify-end">
                <Button
                  variant="primary"
                  class="w-full sm:w-auto"
                  :disabled="threadMessageLoading"
                  @click="sendThreadMessageClick"
                >
                  {{ threadMessageLoading ? 'Envoi...' : 'Envoyer' }}
                </Button>
              </div>

              <div v-if="threadMessages.length" class="mt-5 border-t border-white/10 pt-4 space-y-3">
                <div
                  v-for="item in threadMessages"
                  :key="item.id"
                  class="bg-white/5 border border-white/10 rounded-xl p-3"
                >
                  <div class="text-xs text-gray-400 mb-1">
                    {{ item.actor === 'recipient' ? 'Toi' : 'Expéditeur' }}
                  </div>
                  <div class="text-sm sm:text-base text-gray-200 whitespace-pre-wrap">{{ item.message }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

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

        <div v-if="teaserEnabled && teaserMode === 'response' && !teaserRevealed" class="bg-violet-electric/10 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-violet-electric/20">
          <p class="text-sm sm:text-base text-gray-300">
            👀 Teaser actif: en envoyant ta réponse, tu révèles l'identité.
          </p>
        </div>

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
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { sendResponse as sendResponseAPI, checkSecretMatch, sendQuickReaction, sendThreadMessage } from '@/services/api'
import { RESPONSE_OPTIONS } from '@/utils/constants'
import { validatePhone } from '@/utils/validation'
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
import FriendTemplate from '@/components/templates/FriendTemplate.vue'
import ApologyTemplate from '@/components/templates/ApologyTemplate.vue'
import ComplimentProTemplate from '@/components/templates/ComplimentProTemplate.vue'
import TruthDareTemplate from '@/components/templates/TruthDareTemplate.vue'
import BirthdayTemplate from '@/components/templates/BirthdayTemplate.vue'

const route = useRoute()
const router = useRouter()
const store = useDeclarationStore()

const showIntro = ref(true)
const introStep = ref(0)
const introSkipped = ref(false)
let introTimeoutId = null
const loading = ref(true)
const paymentPending = ref(false)
const declaration = ref(null)
const responded = ref(false)
const showResponseModal = ref(false)
const selectedResponseType = ref(null)
const responseMessage = ref('')
const revealIdentity = ref(false)

// Secret Match state
const secretMatchGuess = ref('')
const secretMatchLoading = ref(false)
const secretMatchResult = ref(null) // null | true | false
const secretMatchError = ref('')
const secretMatchRevealText = ref('')
const secretMatchLocked = ref(false)
const secretMatchRetryAfter = ref(0)

// Quick reactions
const quickReactionLoading = ref(false)
const quickReactionEmojis = ['😍', '🔥', '😂', '🥺', '😳']

// Thread messages
const threadMessageText = ref('')
const threadMessageLoading = ref(false)

const toast = ref({
  show: false,
  message: '',
  type: 'info'
})

const nowTs = ref(Date.now())
let nowIntervalId = null

const wasTeaserHidden = ref(false)

const introMessages = [
  "Quelqu'un a quelque chose à te dire...",
  "Prends une grande inspiration...",
  "💘"
]

const responseOptions = RESPONSE_OPTIONS

const teaserMode = computed(() => declaration.value?.teaserMode || 'none')
const teaserEnabled = computed(() => {
  return !!declaration.value && !declaration.value.isAnonymous && teaserMode.value !== 'none'
})
const teaserRevealed = computed(() => {
  if (!teaserEnabled.value) return true

  if (teaserMode.value === 'open') return true
  if (teaserMode.value === 'reaction') {
    return (declaration.value?.quickReactions || []).length > 0
  }
  if (teaserMode.value === 'response') {
    return !!responded.value || !!declaration.value?.responded
  }
  return true
})

const teaserHintText = computed(() => {
  if (teaserMode.value === 'reaction') {
    if (quickReactionsTotal.value > 0) return "Réaction reçue ⚡ Identité déverrouillée"
    return "Envoie une réaction ⚡ pour révéler l'identité"
  }
  if (teaserMode.value === 'response') return "L'identité sera révélée après ta réponse 💌"
  if (teaserMode.value === 'open') return "L'identité sera révélée à l'ouverture"
  return "Teaser actif"
})

const senderIsHidden = computed(() => {
  if (!declaration.value) return true
  if (declaration.value.isAnonymous) return true
  return teaserEnabled.value && !teaserRevealed.value
})

const senderDisplayName = computed(() => {
  if (senderIsHidden.value) return "L'expéditeur"
  return declaration.value?.senderName || "L'expéditeur"
})

const templateDeclaration = computed(() => {
  if (!declaration.value) return null
  if (declaration.value.isAnonymous) return declaration.value
  if (teaserEnabled.value && !teaserRevealed.value) {
    return {
      ...declaration.value,
      isAnonymous: true,
      senderName: ''
    }
  }
  return declaration.value
})

const challengeEnabled = computed(() => {
  return !!declaration.value?.challengeEnabled && !!declaration.value?.challengeExpiresAt && !declaration.value?.responded
})

const challengeExpiresAtTs = computed(() => {
  const raw = declaration.value?.challengeExpiresAt
  if (!raw) return 0
  const ts = new Date(raw).getTime()
  return Number.isFinite(ts) ? ts : 0
})

const challengeRemainingSeconds = computed(() => {
  if (!challengeExpiresAtTs.value) return 0
  return Math.max(0, Math.floor((challengeExpiresAtTs.value - nowTs.value) / 1000))
})

const challengeExpired = computed(() => {
  return challengeEnabled.value && challengeRemainingSeconds.value <= 0
})

const challengeCountdownText = computed(() => {
  const total = challengeRemainingSeconds.value
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
})

const quickReactionCounts = computed(() => {
  const counts = {}
  const items = declaration.value?.quickReactions || []
  for (const item of items) {
    if (!item?.emoji) continue
    counts[item.emoji] = (counts[item.emoji] || 0) + 1
  }
  return counts
})

const quickReactionsTotal = computed(() => {
  return (declaration.value?.quickReactions || []).length
})

const threadMessages = computed(() => declaration.value?.threadMessages || [])

const secretMatchRetryAfterText = computed(() => {
  const seconds = Number(secretMatchRetryAfter.value || 0)
  if (!seconds || seconds <= 0) return 'un moment'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.ceil(seconds / 60)
  if (minutes < 60) return `${minutes}min`
  const hours = Math.ceil(minutes / 60)
  return `${hours}h`
})

const templateComponent = computed(() => {
  if (!declaration.value) return null
  
  const templates = {
    'game': GameOverTemplate,
    'playlist': PlaylistTemplate,
    'swipe': SwipeRightTemplate,
    'chat': ChatTemplate,
    'graffiti': GraffitiTemplate,
    'quick': QuickVibeTemplate,
    'friend': FriendTemplate,
    'apology': ApologyTemplate,
    'pro': ComplimentProTemplate,
    'truthdare': TruthDareTemplate,
    'birthday': BirthdayTemplate
  }
  return templates[declaration.value.template] || QuickVibeTemplate
})

onMounted(async () => {
  const id = route.params.id

  // Le chargement démarre EN PARALLÈLE de l'intro : quand l'animation se
  // termine, la déclaration est déjà là (avant, on attendait 5,5s puis on
  // lançait seulement le fetch).
  const declarationPromise = store.getDeclaration(id)

  await playIntroSequence()

  declaration.value = await declarationPromise

  // Déclaration créée mais paiement non confirmé : état distinct du 404.
  if (declaration.value?.unavailable === 'payment') {
    paymentPending.value = true
    declaration.value = null
    loading.value = false
    return
  }

  // Mémoriser si le Teaser cachait l'identité au départ
  wasTeaserHidden.value = !!declaration.value && !declaration.value.isAnonymous && (declaration.value.teaserMode || 'none') === 'response'

  // Check if already responded
  if (declaration.value && declaration.value.responded) {
    responded.value = true
  }

  // Fin du chargement
  loading.value = false

  nowIntervalId = window.setInterval(() => {
    nowTs.value = Date.now()
  }, 1000)
})

onBeforeUnmount(() => {
  if (nowIntervalId) window.clearInterval(nowIntervalId)
  if (introTimeoutId) window.clearTimeout(introTimeoutId)
})

function skipIntro() {
  introSkipped.value = true
  showIntro.value = false
}

function reloadPage() {
  window.location.reload()
}

async function playIntroSequence() {
  // ~2,6s au total (contre 5,5s avant) : assez pour le suspense,
  // assez court pour ne pas faire fuir.
  const durations = [1100, 900, 600]

  for (let i = 0; i < introMessages.length; i++) {
    if (introSkipped.value) break
    introStep.value = i
    await new Promise((resolve) => {
      introTimeoutId = window.setTimeout(resolve, durations[i] ?? 800)
    })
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

async function submitSecretMatch() {
  secretMatchError.value = ''
  secretMatchResult.value = null
  secretMatchRevealText.value = ''
  secretMatchLocked.value = false
  secretMatchRetryAfter.value = 0

  if (!validatePhone(secretMatchGuess.value)) {
    secretMatchError.value = 'Numéro invalide (ex: 66123456)'
    return
  }

  try {
    secretMatchLoading.value = true
    const result = await checkSecretMatch(declaration.value.id, secretMatchGuess.value)
    secretMatchResult.value = !!result.matched

    if (result.matched) {
      const senderName = result.senderName || 'Quelqu\'un'
      const senderPhone = result.senderPhone || ''
      secretMatchRevealText.value = senderPhone
        ? `C'était ${senderName} (${senderPhone}).`
        : `C'était ${senderName}.`
      toast.value = { show: true, message: '🎉 Secret Match réussi !', type: 'success' }
    } else {
      toast.value = { show: true, message: 'Pas encore... réessaie si tu veux 😅', type: 'info' }
    }
  } catch (error) {
    console.error('Error checking secret match:', error)

    const status = error?.response?.status
    const data = error?.response?.data
    if (status === 429 && data?.locked) {
      secretMatchLocked.value = true
      secretMatchRetryAfter.value = data.retryAfter || 0
      secretMatchError.value = `Trop de tentatives. Réessaie dans ${secretMatchRetryAfterText.value}.`
      toast.value = { show: true, message: secretMatchError.value, type: 'error' }
    } else {
      toast.value = { show: true, message: 'Erreur lors de la vérification. Réessaie plus tard.', type: 'error' }
    }
  } finally {
    secretMatchLoading.value = false
  }
}

async function sendQuickReactionClick(emoji) {
  if (!declaration.value?.id) return
  try {
    const wasHidden = senderIsHidden.value
    quickReactionLoading.value = true
    const created = await sendQuickReaction(declaration.value.id, emoji)
    if (!declaration.value.quickReactions) declaration.value.quickReactions = []
    declaration.value.quickReactions.unshift(created)

    if (teaserEnabled.value && teaserMode.value === 'reaction' && wasHidden) {
      toast.value = { show: true, message: '🔓 Identité révélée !', type: 'success' }
    } else {
      toast.value = { show: true, message: 'Réaction envoyée ⚡', type: 'success' }
    }
  } catch (error) {
    console.error('Error sending reaction:', error)
    toast.value = { show: true, message: 'Erreur lors de l’envoi de la réaction.', type: 'error' }
  } finally {
    quickReactionLoading.value = false
  }
}

async function sendThreadMessageClick() {
  if (!declaration.value?.id) return
  if (!threadMessageText.value.trim()) {
    toast.value = { show: true, message: 'Écris un message avant d’envoyer.', type: 'info' }
    return
  }

  try {
    threadMessageLoading.value = true
    const created = await sendThreadMessage(declaration.value.id, threadMessageText.value)
    if (!declaration.value.threadMessages) declaration.value.threadMessages = []
    declaration.value.threadMessages.push(created)
    threadMessageText.value = ''
    toast.value = { show: true, message: 'Message envoyé 💬', type: 'success' }
  } catch (error) {
    console.error('Error sending thread message:', error)
    toast.value = { show: true, message: 'Erreur lors de l’envoi du message.', type: 'error' }
  } finally {
    threadMessageLoading.value = false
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
