<template>
  <div class="quick-vibe-template bg-dark-secondary rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 border-2 border-violet-electric/30 shadow-2xl">
    <div class="max-w-3xl mx-auto space-y-6 sm:space-y-8">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-2xl sm:text-4xl md:text-5xl font-bold text-gradient mb-3 sm:mb-4 break-words">
          Pour {{ declaration.recipientName }} 💕
        </h2>
      </div>

      <!-- Message -->
      <div class="glassmorphism rounded-xl sm:rounded-2xl p-5 sm:p-6 md:p-8 border border-white/20">
        <p class="text-base sm:text-xl md:text-2xl leading-relaxed whitespace-pre-wrap break-words text-center">
          {{ declaration.message }}
        </p>
      </div>

      <!-- Emojis -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-3 sm:gap-4" aria-hidden="true">
        <span
          v-for="(emoji, index) in declaration.emojis"
          :key="index"
          class="text-3xl sm:text-4xl md:text-5xl animate-float"
          :style="{ animationDelay: `${index * 0.2}s` }"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Music indicator -->
      <div v-if="declaration.music && declaration.music !== 'none'" class="text-center">
        <div class="inline-flex items-center space-x-2 glassmorphism px-4 sm:px-6 py-2.5 sm:py-3 rounded-full">
          <span class="text-xl sm:text-2xl animate-pulse" aria-hidden="true">🎵</span>
          <span class="text-sm sm:text-base text-gray-300">Musique d'ambiance activée</span>
        </div>
      </div>

      <!-- Signature -->
      <div class="text-center text-base sm:text-lg md:text-xl text-gray-300">
        <p v-if="!declaration.isAnonymous && declaration.senderName">
          Avec tout mon cœur,<br />
          <strong class="text-xl sm:text-2xl text-gradient break-words">{{ declaration.senderName }}</strong> ❤️
        </p>
        <p v-else>
          Avec tout mon cœur,<br />
          <strong class="text-xl sm:text-2xl text-gradient">Quelqu'un qui pense à toi</strong> 🎭
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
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
</script>

<style scoped>
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}
</style>
