<template>
  <div class="game-template bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden">
    <!-- Pixel art background -->
    <div class="absolute inset-0 opacity-10 pixelated"></div>

    <div class="max-w-3xl mx-auto relative z-10">
      <!-- Game Header -->
      <div class="text-center mb-4 sm:mb-6 md:mb-8 pixel-font">
        <div class="inline-block bg-black/70 border-2 sm:border-4 border-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-lg mb-3 sm:mb-4">
          <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-yellow-400">
            ❤️ LOVE QUEST ❤️
          </h2>
        </div>
        <p class="text-base sm:text-lg md:text-xl text-cyan-300">
          Joueur : {{ declaration.recipientName }}
        </p>
      </div>

      <!-- Game Screen -->
      <div class="bg-black/80 border-4 sm:border-6 md:border-8 border-gray-700 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6 md:mb-8 pixel-border">
        <!-- Level indicator -->
        <div class="flex justify-between items-center mb-4 sm:mb-6">
          <div class="flex items-center space-x-2">
            <span class="text-xl sm:text-2xl">❤️</span>
            <div class="flex space-x-1">
              <div v-for="i in 3" :key="i" class="w-6 h-6 sm:w-8 sm:h-8 bg-red-500 pixel-heart"></div>
            </div>
          </div>
          <div class="text-yellow-400 pixel-font text-sm sm:text-base md:text-xl">
            LEVEL: {{ currentLevel }}/{{ totalLevels }}
          </div>
        </div>

        <!-- Challenge/Message based on level -->
        <div class="bg-purple-900/50 border-2 sm:border-4 border-purple-500 rounded-lg sm:rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 min-h-[150px] sm:min-h-[200px] flex items-center justify-center">
          <div class="text-center">
            <transition name="fade" mode="out-in">
              <div :key="currentLevel">
                <h3 class="text-lg sm:text-xl md:text-2xl font-bold text-yellow-300 mb-3 sm:mb-4 pixel-font">
                  {{ challenges[currentLevel - 1].title }}
                </h3>
                <p class="text-sm sm:text-base md:text-lg text-white whitespace-pre-wrap">
                  {{ challenges[currentLevel - 1].message }}
                </p>
              </div>
            </transition>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="mb-4 sm:mb-6">
          <div class="bg-gray-800 h-6 sm:h-8 rounded-full overflow-hidden border-2 sm:border-4 border-gray-600">
            <div 
              class="bg-gradient-to-r from-green-500 to-cyan-500 h-full transition-all duration-500 flex items-center justify-end pr-2"
              :style="{ width: `${progress}%` }"
            >
              <span v-if="progress > 20" class="text-white font-bold pixel-font text-xs sm:text-sm">
                {{ progress }}%
              </span>
            </div>
          </div>
        </div>

        <!-- Action Button -->
        <div class="text-center">
          <button
            v-if="currentLevel < totalLevels"
            @click="nextLevel"
            class="bg-yellow-500 hover:bg-yellow-400 text-black font-black px-6 sm:px-8 md:px-12 py-3 sm:py-3.5 md:py-4 rounded-lg text-base sm:text-lg md:text-xl pixel-font border-2 sm:border-4 border-yellow-600 transform hover:scale-105 transition-all active:scale-95"
          >
            ▶ CONTINUER
          </button>
          <button
            v-else-if="currentLevel === totalLevels && !gameCompleted"
            @click="completeGame"
            class="bg-green-500 hover:bg-green-400 text-white font-black px-6 sm:px-8 md:px-12 py-3 sm:py-3.5 md:py-4 rounded-lg text-base sm:text-lg md:text-xl pixel-font border-2 sm:border-4 border-green-600 transform hover:scale-105 transition-all active:scale-95 animate-pulse"
          >
            ⭐ DÉBLOQUER LE MESSAGE
          </button>
        </div>

        <!-- Emojis -->
        <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex justify-center gap-2 sm:gap-4 mt-4 sm:mt-6">
          <span v-for="(emoji, i) in declaration.emojis" :key="i" class="text-2xl sm:text-3xl md:text-4xl bounce-emoji" :style="{ animationDelay: `${i * 0.2}s` }">
            {{ emoji }}
          </span>
        </div>
      </div>

      <!-- Final Message (Game Completed) -->
      <transition name="victory">
        <div v-if="gameCompleted" class="text-center">
          <div class="bg-gradient-to-r from-yellow-500 via-pink-500 to-purple-500 p-1 rounded-xl sm:rounded-2xl mb-4 animate-pulse">
            <div class="bg-black/90 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8">
              <h3 class="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-300 mb-3 sm:mb-4 pixel-font">
                🎉 NIVEAU COMPLÉTÉ ! 🎉
              </h3>
              <p class="text-base sm:text-lg md:text-xl text-white mb-3 sm:mb-4">
                Message débloqué par {{ declaration.recipientName }}
              </p>
              <p v-if="!declaration.isAnonymous && declaration.senderName" class="text-lg sm:text-xl md:text-2xl text-gradient font-bold">
                De : {{ declaration.senderName }} ❤️
              </p>
              <p v-else class="text-lg sm:text-xl md:text-2xl text-gradient font-bold">
                De : Quelqu'un de spécial 🎭
              </p>
            </div>
          </div>
          
          <!-- 8-bit music indicator -->
          <div v-if="declaration.music && declaration.music !== 'none'" class="inline-flex items-center space-x-2 bg-black/70 px-4 sm:px-6 py-2 sm:py-3 rounded-full border-2 border-cyan-400">
            <span class="text-lg sm:text-xl animate-pulse">🎵</span>
            <span class="text-cyan-400 pixel-font text-sm sm:text-base">8-BIT MUSIC ON</span>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  declaration: {
    type: Object,
    required: true
  },
  previewMode: {
    type: Boolean,
    default: false
  }
})

const currentLevel = ref(1)
const gameCompleted = ref(false)

// Diviser le message en plusieurs challenges
const challenges = computed(() => {
  const fullMessage = props.declaration.message
  const words = fullMessage.split(' ')
  const chunkSize = Math.ceil(words.length / 3)
  
  const chunks = []
  for (let i = 0; i < 3; i++) {
    const start = i * chunkSize
    const end = Math.min((i + 1) * chunkSize, words.length)
    chunks.push(words.slice(start, end).join(' '))
  }
  
  return [
    { title: '⭐ NIVEAU 1: MESSAGE TROUVÉ', message: chunks[0] || fullMessage },
    { title: '⭐ NIVEAU 2: SUITE DU MESSAGE', message: chunks[1] || '' },
    { title: '⭐ NIVEAU 3: FINAL', message: chunks[2] || '' }
  ].filter(c => c.message)
})

const totalLevels = computed(() => challenges.value.length)

const progress = computed(() => {
  return Math.round((currentLevel.value / totalLevels.value) * 100)
})

function nextLevel() {
  if (currentLevel.value < totalLevels.value) {
    currentLevel.value++
  }
}

function completeGame() {
  gameCompleted.value = true
}
</script>

<style scoped>
.pixel-font {
  font-family: 'Courier New', monospace;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.pixelated {
  background-image: 
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixel-heart {
  clip-path: polygon(
    0% 35%, 15% 15%, 35% 0%, 65% 0%, 85% 15%, 100% 35%,
    100% 60%, 50% 100%, 0% 60%
  );
}

.pixel-border {
  box-shadow: 
    inset 0 0 0 4px rgba(255,255,255,0.1),
    0 0 20px rgba(131, 56, 236, 0.5);
}

@keyframes bounce-emoji {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-15px);
  }
}

.bounce-emoji {
  animation: bounce-emoji 1s ease-in-out infinite;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.victory-enter-active {
  animation: victory-appear 0.8s ease-out;
}

@keyframes victory-appear {
  0% {
    opacity: 0;
    transform: scale(0.5) rotate(-10deg);
  }
  60% {
    transform: scale(1.1) rotate(5deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}
</style>
