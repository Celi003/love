<template>
  <div class="relative bg-gradient-to-br from-pink-600/30 via-purple-600/20 to-dark-secondary rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-12 border-2 border-pink-400/40 shadow-2xl overflow-hidden">
    <!-- Animated confetti particles -->
    <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
      <div v-for="i in 15" :key="i" class="absolute animate-float" :style="confettiStyle(i)">
        {{ confettiEmojis[i % confettiEmojis.length] }}
      </div>
    </div>

    <div class="max-w-3xl mx-auto space-y-6 sm:space-y-8 relative z-10">
      <!-- Festive Header -->
      <div class="text-center space-y-3 sm:space-y-4">
        <!-- Cake & Balloons -->
        <div class="flex justify-center items-center gap-3 sm:gap-6 mb-3 sm:mb-4" aria-hidden="true">
          <span class="text-3xl sm:text-4xl md:text-5xl animate-bounce" style="animation-delay: 0s">🎈</span>
          <span class="text-5xl sm:text-6xl md:text-7xl animate-bounce" style="animation-delay: 0.1s">🎂</span>
          <span class="text-3xl sm:text-4xl md:text-5xl animate-bounce" style="animation-delay: 0.2s">🎈</span>
        </div>

        <h2 class="text-2xl sm:text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 break-words">
          JOYEUX ANNIVERSAIRE
        </h2>

        <p class="text-xl sm:text-2xl md:text-3xl font-bold text-pink-300 break-words">
          {{ declaration.recipientName }} 🎉
        </p>
        <p class="text-sm sm:text-base text-gray-400">Une journée aussi spéciale que tu l'es</p>
      </div>

      <!-- Birthday Message Card -->
      <div class="bg-gradient-to-b from-pink-500/20 to-purple-500/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 border-2 border-pink-400/40 relative">
        <!-- Candles -->
        <div class="absolute -top-5 sm:-top-6 left-1/2 transform -translate-x-1/2 flex gap-1.5 sm:gap-2" aria-hidden="true">
          <span class="text-2xl sm:text-3xl md:text-4xl animate-bounce" style="animation-delay: 0s">🕯️</span>
          <span class="text-2xl sm:text-3xl md:text-4xl animate-bounce" style="animation-delay: 0.15s">🕯️</span>
          <span class="text-2xl sm:text-3xl md:text-4xl animate-bounce" style="animation-delay: 0.3s">🕯️</span>
        </div>

        <p class="text-base sm:text-xl md:text-3xl leading-relaxed whitespace-pre-wrap break-words text-center font-semibold text-pink-100 pt-5 sm:pt-6">
          {{ declaration.message }}
        </p>
      </div>

      <!-- Decorative Elements -->
      <div class="flex justify-center gap-4">
        <div class="px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-pink-600 to-purple-600 rounded-full border-2 border-pink-300 font-bold">
          🎊 C'est ta journée!
        </div>
      </div>

      <!-- Emojis - Party style -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-2 sm:gap-3" aria-hidden="true">
        <span
          v-for="(emoji, index) in declaration.emojis"
          :key="index"
          class="text-3xl sm:text-4xl md:text-5xl animate-pulse"
          :style="{ animationDelay: `${index * 0.1}s` }"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Signature with Party emoji -->
      <div class="text-center pt-4 sm:pt-6 border-t-2 border-pink-400/30 space-y-2">
        <p class="text-sm sm:text-base text-gray-400">Avec tout mon amour,</p>
        <p v-if="!declaration.isAnonymous && declaration.senderName" class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 break-words">
          {{ declaration.senderName }}
        </p>
        <p v-else class="text-xl sm:text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
          Quelqu'un qui t'aime
        </p>
        <div class="text-2xl sm:text-3xl md:text-4xl pt-2" aria-hidden="true">🎉🎂💕</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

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

const confettiEmojis = ['🎉', '🎊', '🎈', '🎁', '✨', '💕', '🌟']

function confettiStyle(i) {
  const size = Math.random() * 3 + 1.5
  const left = Math.random() * 100
  const delay = Math.random() * 0.5
  const duration = Math.random() * 3 + 3
  return {
    left: `${left}%`,
    top: '-20px',
    fontSize: `${size}rem`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    opacity: Math.random() * 0.7 + 0.3
  }
}
</script>

<style scoped>
@keyframes float {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}

.animate-float {
  animation: float linear forwards;
}
</style>
