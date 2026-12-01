<template>
  <div class="swipe-template bg-gradient-to-br from-pink-900/30 to-orange-900/30 rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden">
    <!-- Tinder-like card -->
    <div class="max-w-md mx-auto">
      <div class="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl">
        <!-- Profile Image Area -->
        <div class="h-64 sm:h-80 md:h-96 bg-gradient-to-br from-pink-500 to-orange-500 relative flex items-center justify-center">
          <div class="text-6xl sm:text-7xl md:text-9xl" aria-hidden="true">
            {{ profileEmoji }}
          </div>

          <!-- Info badge -->
          <div class="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 bg-gradient-to-t from-black/80 to-transparent p-3 sm:p-4 md:p-6 rounded-xl sm:rounded-2xl text-white">
            <h2 class="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 break-words">{{ declaration.recipientName }}</h2>
            <div class="flex items-center space-x-2">
              <span class="text-base sm:text-lg" aria-hidden="true">💕</span>
              <span class="text-sm sm:text-base">Quelqu'un a craqué sur toi</span>
            </div>
          </div>
        </div>

        <!-- Card Content -->
        <div class="bg-white p-4 sm:p-5 md:p-6 text-gray-800">
          <div class="mb-4 sm:mb-6">
            <h3 class="text-lg sm:text-xl font-bold mb-2 sm:mb-3 text-gray-800">À propos :</h3>
            <p class="text-sm sm:text-base text-gray-700 whitespace-pre-wrap break-words">{{ declaration.message }}</p>
          </div>

          <!-- Emojis -->
          <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-2 mb-4 sm:mb-6">
            <span v-for="(emoji, i) in declaration.emojis" :key="i" class="text-2xl sm:text-3xl" aria-hidden="true">
              {{ emoji }}
            </span>
          </div>

          <!-- Music -->
          <div v-if="declaration.music && declaration.music !== 'none'" class="flex items-center justify-center space-x-2 text-gray-600 mb-4 sm:mb-6">
            <span class="text-lg sm:text-xl" aria-hidden="true">🎵</span>
            <span class="text-xs sm:text-sm">Musique d'ambiance activée</span>
          </div>

          <!-- Who -->
          <div class="text-center text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            <p v-if="!declaration.isAnonymous && declaration.senderName">
              Signé : <strong class="text-pink-600">{{ declaration.senderName }}</strong> ❤️
            </p>
            <p v-else>
              De la part de <strong class="text-pink-600">quelqu'un de spécial</strong> 🎭
            </p>
          </div>

          <!-- Action Buttons : « Nope » esquive, seul le oui est possible -->
          <p v-if="dodges > 0" class="text-center text-xs sm:text-sm text-gray-500 mb-3" aria-live="polite">
            {{ dodgeMessage }}
          </p>
          <div class="flex justify-center items-center space-x-4 sm:space-x-6 md:space-x-8">
            <!-- Nope button -->
            <button
              type="button"
              class="nope w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 shrink-0 rounded-full bg-white border-2 sm:border-4 border-red-500 text-red-500 flex items-center justify-center shadow-lg"
              :style="{ transform: `translate(${nopeOffset.x}px, ${nopeOffset.y}px)` }"
              aria-label="Non"
              @pointerenter="dodge"
              @click="dodge"
            >
              <svg class="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <!-- Super Like button -->
            <button
              type="button"
              aria-label="Super like"
              @click="match"
              class="w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform animate-pulse-slow"
            >
              <span class="text-3xl sm:text-4xl" aria-hidden="true">💕</span>
            </button>

            <!-- Like button -->
            <button
              type="button"
              aria-label="J'aime"
              class="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 shrink-0 rounded-full bg-white border-2 sm:border-4 border-green-500 text-green-500 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              @click="match"
            >
              <svg class="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- It's a Match overlay (after super like) -->
      <transition name="match">
        <div v-if="matched" class="absolute inset-0 bg-gradient-to-br from-pink-600 to-orange-600 flex items-center justify-center z-50 rounded-2xl sm:rounded-3xl px-4">
          <div class="text-center">
            <h2 class="text-3xl sm:text-4xl md:text-6xl font-bold text-white mb-3 sm:mb-4 animate-bounce">
              IT'S A MATCH! 💕
            </h2>
            <p class="text-lg sm:text-xl md:text-2xl text-white break-words">
              Le match est fait. Il ne reste plus qu'à répondre juste en dessous.
            </p>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'

defineProps({
  declaration: {
    type: Object,
    required: true
  },
  previewMode: {
    type: Boolean,
    default: false
  }
})

const PROFILE_EMOJIS = ['😍', '🥰', '😘', '💕', '❤️', '💖', '💗', '💘']
const DODGE_MESSAGES = [
  'Raté, il a bougé.',
  'Le bouton « non » est timide.',
  'Il semblerait que « non » ne soit pas une option.'
]
const MATCH_DURATION_MS = 3000

// Tiré une seule fois : un tirage dans le rendu changeait l'emoji à chaque clic.
const profileEmoji = PROFILE_EMOJIS[Math.floor(Math.random() * PROFILE_EMOJIS.length)]

const matched = ref(false)
const dodges = ref(0)
const dodgeMessage = ref('')
const nopeOffset = ref({ x: 0, y: 0 })
let matchTimer = 0

function dodge() {
  const side = dodges.value % 2 === 0 ? -1 : 1
  nopeOffset.value = { x: side * (30 + Math.random() * 40), y: (Math.random() - 0.5) * 50 }
  dodgeMessage.value = DODGE_MESSAGES[Math.min(dodges.value, DODGE_MESSAGES.length - 1)]
  dodges.value += 1
}

function match() {
  matched.value = true
  window.clearTimeout(matchTimer)
  matchTimer = window.setTimeout(() => {
    matched.value = false
  }, MATCH_DURATION_MS)
}

onBeforeUnmount(() => window.clearTimeout(matchTimer))
</script>

<style scoped>
.nope {
  transition: transform 0.25s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.match-enter-active,
.match-leave-active {
  transition: all 0.5s ease;
}

.match-enter-from,
.match-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
