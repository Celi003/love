<template>
  <div class="space-y-8">
    <!-- Success Animation -->
    <div class="text-center">
      <div class="inline-block mb-6">
        <div class="relative">
          <div class="text-9xl animate-bounce">
            ✅
          </div>
          <div class="confetti-container"></div>
        </div>
      </div>

      <h2 class="text-3xl sm:text-5xl font-bold mb-4">
        {{ scheduledLabel ? 'Déclaration programmée !' : 'Déclaration envoyée avec succès !' }}
      </h2>

      <p class="text-xl sm:text-2xl text-gray-300 mb-8">
        💌 <strong>{{ declaration.recipientName }}</strong>
        <span v-if="scheduledLabel">la découvrira le {{ scheduledLabel }}</span>
        <span v-else-if="isPhone">va recevoir ton message par SMS !</span>
        <span v-else-if="declaration.contactType === 'email'">a reçu ton message par email !</span>
        <span v-else>va recevoir ton message</span>
      </p>
    </div>

    <!-- Envoi programmé -->
    <div v-if="scheduledLabel" class="max-w-2xl mx-auto">
      <div class="card border-2 border-orange-coral/60 text-center">
        <div class="text-5xl mb-3" aria-hidden="true">⏰</div>
        <p class="text-xl font-bold mb-2">Rendez-vous le {{ scheduledLabel }}</p>
        <p class="text-sm text-gray-400">
          <template v-if="isPhone">Le SMS partira tout seul à ce moment-là.</template>
          <template v-else-if="declaration.contactType === 'email'">L'email partira tout seul à ce moment-là.</template>
          <template v-else>Tu peux partager le lien dès maintenant : il affichera un compte à rebours jusque-là.</template>
        </p>
      </div>
    </div>

    <!-- Success Messages by Contact Type -->
    <div class="max-w-2xl mx-auto">
      <!-- SMS Success -->
      <div v-if="isPhone && !scheduledLabel" class="card border-2 border-green-500">
        <div class="bg-green-500/20 rounded-xl p-6 text-center">
          <div class="text-6xl mb-4" aria-hidden="true">✅</div>
          <p class="text-2xl font-bold text-green-400 mb-3">
            Le lien part par SMS automatiquement
          </p>
          <p class="text-lg text-gray-300 mb-2">
            📱 {{ declaration.recipientContact }}
          </p>
          <p class="text-sm text-gray-400">
            {{ declaration.recipientName }} le reçoit en général en moins d'une minute 💚
          </p>
        </div>
      </div>

      <!-- Email Success -->
      <div v-if="declaration.contactType === 'email' && !scheduledLabel" class="card border-2 border-blue-500">
        <div class="bg-blue-500/20 rounded-xl p-6 text-center">
          <div class="text-6xl mb-4">✅</div>
          <p class="text-2xl font-bold text-blue-400 mb-3">
            Email envoyé automatiquement !
          </p>
          <p class="text-lg text-gray-300 mb-2">
            📧 {{ declaration.recipientContact }}
          </p>
          <p class="text-sm text-gray-400">
            {{ declaration.recipientName }} va recevoir un email avec le lien 💙
          </p>
        </div>
      </div>

      <!-- Link Copy Mode -->
      <div v-if="declaration.contactType === 'link'" class="card border-2 border-violet-electric">
        <h3 class="text-xl font-bold mb-4">🔗 Ton lien unique :</h3>
        
        <div class="flex items-center space-x-3 bg-dark-bg rounded-xl p-4 mb-4">
          <input
            type="text"
            :value="shareUrl"
            readonly
            class="flex-1 bg-transparent outline-none text-cyan-bright font-mono"
          />
          <button
            @click="copyLink"
            class="btn-secondary px-4 py-2"
          >
            {{ copied ? '✓ Copié' : 'Copier' }}
          </button>
        </div>

        <div class="bg-cyan-bright/20 border-2 border-cyan-bright rounded-xl p-4">
          <p class="text-center font-bold text-cyan-bright">
            🔗 Lien prêt ! Copie-le et partage-le comme tu veux
          </p>
          <p class="text-center text-sm text-gray-400 mt-2">
            Par SMS, Messenger, Instagram DM, Snapchat... à toi de choisir !
          </p>
        </div>
      </div>
    </div>

    <!-- Tips -->
    <div class="max-w-2xl mx-auto">
      <div class="glassmorphism rounded-xl p-6 border border-orange-coral/30">
        <h3 class="text-xl font-bold mb-4 flex items-center">
          <span class="text-3xl mr-2">💡</span>
          Conseils
        </h3>
        <ul class="space-y-2 text-sm text-gray-300">
          <li v-if="scheduledLabel">✓ Avant le {{ scheduledLabel }}, le lien affiche un compte à rebours</li>
          <li v-else-if="isPhone">✓ Le lien est envoyé automatiquement par SMS au {{ declaration.recipientContact }}</li>
          <li v-else-if="declaration.contactType === 'email'">✓ L'email a été envoyé automatiquement à {{ declaration.recipientContact }}</li>
          <li v-else>✓ Partage le lien copié par le canal de ton choix</li>
          <li>✓ {{ declaration.recipientName }} pourra répondre gratuitement</li>
          <li>✓ Tu recevras sa réponse à <strong>{{ declaration.senderEmail }}</strong>, avec un SMS pour te prévenir</li>
          <li>✓ Le lien reste accessible pour toujours</li>
        </ul>
      </div>
    </div>

    <!-- Proof: Opened / Responded -->
    <div class="max-w-2xl mx-auto">
      <div class="card border border-cyan-bright/20">
        <h3 class="text-xl font-bold mb-4 flex items-center">
          <span class="text-3xl mr-2">📌</span>
          Preuves (ouverture & réponse)
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="bg-white/5 border border-white/10 rounded-xl p-4">
            <div class="text-sm text-gray-400">Ouverture</div>
            <div class="mt-1 text-lg font-bold">
              <span v-if="statusLoading">Chargement...</span>
              <span v-else-if="statusData.opened">✅ Ouvert</span>
              <span v-else>⏳ Pas encore</span>
            </div>
            <div v-if="statusData.openedAt" class="text-xs text-gray-400 mt-1">
              {{ formatDate(statusData.openedAt) }}
            </div>
            <div v-if="statusData.openCount > 1" class="text-xs text-cyan-bright mt-1">
              Vu {{ statusData.openCount }} fois
            </div>
          </div>

          <div class="bg-white/5 border border-white/10 rounded-xl p-4">
            <div class="text-sm text-gray-400">Réponse</div>
            <div class="mt-1 text-lg font-bold">
              <span v-if="statusLoading">Chargement...</span>
              <span v-else-if="statusData.responded">💌 Répondu</span>
              <span v-else>⏳ Pas encore</span>
            </div>
            <div v-if="statusData.respondedAt" class="text-xs text-gray-400 mt-1">
              {{ formatDate(statusData.respondedAt) }}
            </div>
          </div>
        </div>

        <div class="mt-4 text-xs text-gray-400">
          Refresh auto toutes les 30s.
        </div>
      </div>
    </div>

    <!-- Social Share -->
    <div class="max-w-2xl mx-auto text-center">
      <h3 class="text-xl font-bold mb-4">Partage ta réussite !</h3>
      
      <div class="flex justify-center gap-4">
        <button
          type="button"
          @click="shareOnSocial('facebook')"
          class="bg-blue-600 hover:bg-blue-700 p-4 rounded-xl transition-all"
          aria-label="Partager sur Facebook"
        >
          <span class="text-2xl" aria-hidden="true">📘</span>
        </button>
        <button
          type="button"
          @click="shareOnSocial('twitter')"
          class="bg-sky-500 hover:bg-sky-600 p-4 rounded-xl transition-all"
          aria-label="Partager sur X (Twitter)"
        >
          <span class="text-2xl" aria-hidden="true">🐦</span>
        </button>
        <button
          type="button"
          @click="shareOnSocial('whatsapp-share')"
          class="bg-green-600 hover:bg-green-700 p-4 rounded-xl transition-all"
          aria-label="Partager sur WhatsApp"
        >
          <span class="text-2xl" aria-hidden="true">📱</span>
        </button>
      </div>
    </div>

    <!-- Chain CTA -->
    <div class="max-w-2xl mx-auto">
      <div class="card border-2 border-violet-electric/40">
        <h3 class="text-xl font-bold mb-2">🔁 Réponse à la chaîne</h3>
        <p class="text-sm text-gray-400 mb-4">
          Fais tourner: envoie ce message à 3 amis et lance une chaîne 🔥
        </p>

        <div class="bg-dark-bg rounded-xl p-4 border border-white/10">
          <p class="text-sm text-gray-200 whitespace-pre-wrap">{{ chainMessage }}</p>
        </div>

        <div class="mt-4 flex flex-col sm:flex-row gap-3">
          <Button variant="secondary" class="w-full sm:w-auto" @click="copyChainMessage">
            {{ chainCopied ? '✓ Copié' : 'Copier le message' }}
          </Button>
          <Button variant="primary" class="w-full sm:w-auto" @click="shareChainWhatsApp">
            Partager sur WhatsApp
          </Button>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-col sm:flex-row justify-center gap-4 pt-8">
      <Button 
        variant="secondary"
        @click="createAnother"
      >
        Créer une nouvelle déclaration
      </Button>
      
      <Button 
        variant="primary"
        @click="$router.push('/')"
      >
        Retour à l'accueil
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
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { fetchDeclarationStatus } from '@/services/api'
import { getShareUrl, copyToClipboard } from '@/utils/formatters'
import { formatScheduleDate } from '@/utils/schedule'
import confetti from 'canvas-confetti'
import Button from '@/components/common/Button.vue'
import Toast from '@/components/common/Toast.vue'

const router = useRouter()
const store = useDeclarationStore()
const declaration = computed(() => store.currentDeclaration)
// `whatsapp` : déclarations créées avant le passage au SMS automatique.
const isPhone = computed(() => ['sms', 'whatsapp'].includes(declaration.value.contactType))

// Envoi programmé encore à venir : libellé lisible, sinon chaîne vide.
const scheduledLabel = computed(() => {
  const deliverAt = declaration.value.deliverAt && new Date(declaration.value.deliverAt)
  return deliverAt && deliverAt > new Date() ? formatScheduleDate(deliverAt) : ''
})

const copied = ref(false)
const toast = ref({
  show: false,
  message: '',
  type: 'info'
})

const shareUrl = computed(() => {
  return getShareUrl(declaration.value.id)
})

const chainCopied = ref(false)

const chainMessage = computed(() => {
  const recipient = declaration.value?.recipientName || 'quelqu\'un'
  return (
    `💌 ${recipient} a reçu un message sur Shoot.love\n` +
    `👉 Ouvre ici: ${shareUrl.value}\n\n` +
    `🔥 Challenge: envoie ça à 3 amis et lance une chaîne !`
  )
})

const statusLoading = ref(false)
const statusData = ref({
  opened: false,
  openedAt: null,
  openCount: 0,
  responded: false,
  respondedAt: null
})

let statusIntervalId = null
let confettiTimeoutId = null

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

onMounted(async () => {
  // Confettis (sauf si l'utilisateur préfère limiter les animations)
  if (!prefersReducedMotion()) {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })

    confettiTimeoutId = setTimeout(() => {
      confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 } })
      confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 } })
    }, 1000)
  }

  await refreshStatus()
  statusIntervalId = window.setInterval(refreshStatus, 30000)
})

onBeforeUnmount(() => {
  if (statusIntervalId) window.clearInterval(statusIntervalId)
  if (confettiTimeoutId) clearTimeout(confettiTimeoutId)
})

async function refreshStatus() {
  const id = declaration.value?.id
  if (!id) return

  const ownerToken = declaration.value.ownerToken || store.getOwnerToken(id)
  if (!ownerToken) return

  try {
    statusLoading.value = true
    const data = await fetchDeclarationStatus(id, ownerToken)
    statusData.value = {
      opened: !!data.opened,
      openedAt: data.openedAt || null,
      openCount: data.openCount || 0,
      responded: !!data.responded,
      respondedAt: data.respondedAt || null
    }
  } catch (error) {
    console.error('Error refreshing status:', error)
  } finally {
    statusLoading.value = false
  }
}

function formatDate(value) {
  try {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleString()
  } catch {
    return ''
  }
}

async function copyLink() {
  try {
    await copyToClipboard(shareUrl.value)
    copied.value = true
    toast.value = {
      show: true,
      message: 'Lien copié !',
      type: 'success'
    }
    setTimeout(() => {
      copied.value = false
    }, 3000)
  } catch (error) {
    toast.value = {
      show: true,
      message: 'Erreur lors de la copie',
      type: 'error'
    }
  }
}

async function copyChainMessage() {
  try {
    await copyToClipboard(chainMessage.value)
    chainCopied.value = true
    toast.value = { show: true, message: 'Message copié !', type: 'success' }
    setTimeout(() => {
      chainCopied.value = false
    }, 3000)
  } catch (error) {
    toast.value = { show: true, message: 'Erreur lors de la copie', type: 'error' }
  }
}

function shareChainWhatsApp() {
  const text = encodeURIComponent(chainMessage.value)
  window.open(`https://wa.me/?text=${text}`, '_blank')
}

function shareOnSocial(platform) {
  const text = encodeURIComponent('J\'ai osé sur Shoot.love 🔥 À ton tour de shooter ton shot ! 💘')
  const url = encodeURIComponent(window.location.origin)
  
  const urls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    'whatsapp-share': `https://wa.me/?text=${text}%20${url}`
  }
  
  if (urls[platform]) {
    window.open(urls[platform], '_blank', 'width=600,height=400')
  }
}

function createAnother() {
  store.resetDeclaration()
  router.push('/create')
}
</script>

<style scoped>
.confetti-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
