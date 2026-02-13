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

      <h2 class="text-5xl font-bold mb-4">
        Déclaration envoyée avec succès !
      </h2>

      <p class="text-2xl text-gray-300 mb-8">
        💌 <strong>{{ declaration.recipientName }}</strong> 
        <span v-if="declaration.contactType === 'whatsapp'">a reçu ton message sur WhatsApp !</span>
        <span v-else-if="declaration.contactType === 'email'">a reçu ton message par email !</span>
        <span v-else>va recevoir ton message</span>
      </p>
    </div>

    <!-- Success Messages by Contact Type -->
    <div class="max-w-2xl mx-auto">
      <!-- WhatsApp Success -->
      <div v-if="declaration.contactType === 'whatsapp'" class="card border-2 border-green-500">
        <div class="bg-green-500/20 rounded-xl p-6 text-center">
          <div class="text-6xl mb-4">✅</div>
          <p class="text-2xl font-bold text-green-400 mb-3">
            Message envoyé automatiquement sur WhatsApp !
          </p>
          <p class="text-lg text-gray-300 mb-2">
            📱 {{ declaration.recipientContact }}
          </p>
          <p class="text-sm text-gray-400">
            {{ declaration.recipientName }} va recevoir ton message dans quelques secondes 💚
          </p>
        </div>
      </div>

      <!-- Email Success -->
      <div v-if="declaration.contactType === 'email'" class="card border-2 border-blue-500">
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
          <li v-if="declaration.contactType === 'whatsapp'">✓ Le message a été envoyé automatiquement sur WhatsApp à {{ declaration.recipientContact }}</li>
          <li v-else-if="declaration.contactType === 'email'">✓ L'email a été envoyé automatiquement à {{ declaration.recipientContact }}</li>
          <li v-else>✓ Partage le lien copié par le canal de ton choix</li>
          <li>✓ {{ declaration.recipientName }} pourra répondre gratuitement</li>
          <li>✓ Tu recevras sa réponse à <strong>{{ declaration.senderEmail }}</strong></li>
          <li>✓ Le lien reste accessible pour toujours</li>
        </ul>
      </div>
    </div>

    <!-- Social Share -->
    <div class="max-w-2xl mx-auto text-center">
      <h3 class="text-xl font-bold mb-4">Partage ta réussite !</h3>
      
      <div class="flex justify-center gap-4">
        <button
          @click="shareOnSocial('facebook')"
          class="bg-blue-600 hover:bg-blue-700 p-4 rounded-xl transition-all"
        >
          <span class="text-2xl">📘</span>
        </button>
        <button
          @click="shareOnSocial('twitter')"
          class="bg-sky-500 hover:bg-sky-600 p-4 rounded-xl transition-all"
        >
          <span class="text-2xl">🐦</span>
        </button>
        <button
          @click="shareOnSocial('whatsapp-share')"
          class="bg-green-600 hover:bg-green-700 p-4 rounded-xl transition-all"
        >
          <span class="text-2xl">📱</span>
        </button>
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDeclarationStore } from '@/stores/declaration'
import { getShareUrl, copyToClipboard } from '@/utils/formatters'
import confetti from 'canvas-confetti'
import Button from '@/components/common/Button.vue'
import Toast from '@/components/common/Toast.vue'

const router = useRouter()
const store = useDeclarationStore()
const declaration = computed(() => store.currentDeclaration)

const copied = ref(false)
const toast = ref({
  show: false,
  message: '',
  type: 'info'
})

const shareUrl = computed(() => {
  return getShareUrl(declaration.value.id)
})

onMounted(() => {
  // Lancer les confettis
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 }
  })

  // Répéter après 1 seconde
  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    })
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 }
    })
  }, 1000)

  // Si WhatsApp et qu'on a le lien, afficher une alerte
  if (declaration.value.contactType === 'whatsapp') {
    setTimeout(() => {
      toast.value = {
        show: true,
        message: '📱 N\'oublie pas d\'envoyer le lien via WhatsApp !',
        type: 'info'
      }
    }, 2000)
  }
})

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

function sendViaWhatsApp() {
  // Utiliser le lien généré par le backend si disponible, sinon générer localement
  if (declaration.value.whatsappUrl) {
    window.open(declaration.value.whatsappUrl, '_blank')
  } else {
    const message = encodeURIComponent(
      `💘 ${declaration.value.senderName || 'Quelqu\'un'} a quelque chose à te dire...\n\n` +
      `Clique ici : ${shareUrl.value}`
    )
    const cleanNumber = declaration.value.recipientContact.replace(/\D/g, '')
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank')
  }
  
  // Afficher confirmation
  toast.value = {
    show: true,
    message: '✅ WhatsApp ouvert ! Envoie le message maintenant',
    type: 'success'
  }
}

function sendViaEmail() {
  const subject = encodeURIComponent('💘 Un message spécial pour toi')
  const body = encodeURIComponent(
    `Bonjour,\n\n` +
    `${declaration.value.senderName || 'Quelqu\'un'} a quelque chose à te dire...\n\n` +
    `Découvre le message ici : ${shareUrl.value}\n\n` +
    `---\n` +
    `Shoot.love - L'amour en mode fun 💘`
  )
  
  window.open(`mailto:${declaration.value.recipientContact}?subject=${subject}&body=${body}`, '_blank')
}

function shareOnSocial(platform) {
  const text = encodeURIComponent('J\'ai osé sur Shoot.love et ça a marché ! 🔥 73% de taux de succès. À ton tour de shooter ton shot ! 💘')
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
