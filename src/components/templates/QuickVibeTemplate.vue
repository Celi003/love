<template>
  <div class="quick-vibe-template bg-dark-secondary rounded-3xl p-8 md:p-12 border-2 border-violet-electric/30 shadow-2xl">
    <div class="max-w-3xl mx-auto space-y-8">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-4xl md:text-5xl font-bold text-gradient mb-4">
          Pour {{ declaration.recipientName }} 💕
        </h2>
      </div>

      <!-- Message -->
      <div class="glassmorphism rounded-2xl p-8 border border-white/20">
        <p class="text-xl md:text-2xl leading-relaxed whitespace-pre-wrap text-center">
          {{ declaration.message }}
        </p>
      </div>

      <!-- Emojis -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex justify-center gap-4">
        <span 
          v-for="(emoji, index) in declaration.emojis" 
          :key="index"
          class="text-5xl animate-float"
          :style="{ animationDelay: `${index * 0.2}s` }"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Music indicator -->
      <div v-if="declaration.music && declaration.music !== 'none'" class="text-center">
        <div class="inline-flex items-center space-x-2 glassmorphism px-6 py-3 rounded-full">
          <span class="text-2xl animate-pulse">🎵</span>
          <span class="text-gray-300">Musique d'ambiance activée</span>
        </div>
      </div>

      <!-- Signature -->
      <div class="text-center text-xl text-gray-300">
        <p v-if="!declaration.isAnonymous && declaration.senderName">
          Avec tout mon cœur,<br />
          <strong class="text-2xl text-gradient">{{ declaration.senderName }}</strong> ❤️
        </p>
        <p v-else>
          Avec tout mon cœur,<br />
          <strong class="text-2xl text-gradient">Quelqu'un qui pense à toi</strong> 🎭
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
