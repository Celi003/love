<template>
  <div class="relative bg-gradient-to-br from-orange-900/40 via-purple-900/40 to-dark-secondary rounded-3xl p-8 md:p-12 border-2 border-purple-400/40 shadow-2xl overflow-hidden">
    <!-- Neon glow background -->
    <div class="absolute inset-0 opacity-10 blur-3xl bg-gradient-to-r from-orange-500 via-purple-500 to-pink-500"></div>
    
    <div class="max-w-3xl mx-auto space-y-8 relative z-10">
      <!-- Arcade Header -->
      <div class="text-center space-y-4">
        <!-- Animated Dice -->
        <div class="flex justify-center gap-4 mb-4">
          <div class="text-6xl animate-bounce" style="animation-delay: 0s">🎲</div>
          <div class="text-6xl animate-bounce" style="animation-delay: 0.2s">🎲</div>
          <div class="text-6xl animate-bounce" style="animation-delay: 0.4s">🎲</div>
        </div>

        <h2 class="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-purple-400 to-pink-400 animate-pulse">
          TRUTH or DARE
        </h2>
        
        <p class="text-lg text-gray-300 font-semibold">Pour <span class="text-purple-300 font-bold">{{ declaration.recipientName }}</span></p>
      </div>

      <!-- Arcade buttons -->
      <div class="flex justify-center gap-4 mb-8">
        <div class="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 border-2 border-purple-300 shadow-lg transform hover:scale-105 transition cursor-pointer font-bold">
          🗣️ VÉRITÉ
        </div>
        <div class="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-orange-700 border-2 border-orange-300 shadow-lg transform hover:scale-105 transition cursor-pointer font-bold">
          🏃 ACTION
        </div>
      </div>

      <!-- Challenge display (Arcade Style) -->
      <div class="bg-gradient-to-b from-purple-500/20 to-orange-500/20 rounded-2xl p-8 border-4 border-purple-400/50 relative">
        <div class="absolute top-2 left-2 w-4 h-4 bg-purple-400 animate-pulse"></div>
        <div class="absolute bottom-2 right-2 w-4 h-4 bg-orange-400 animate-pulse"></div>
        
        <div class="text-center">
          <div class="text-sm text-gray-400 mb-3 font-mono tracking-widest">▶️ TON DÉFI ◀️</div>
          <p class="text-2xl md:text-3xl font-bold leading-relaxed whitespace-pre-wrap text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-purple-300">
            {{ declaration.message }}
          </p>
        </div>
      </div>

      <!-- Emojis - Arcade style -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex justify-center gap-3">
        <span
          v-for="(emoji, index) in declaration.emojis"
          :key="index"
          class="text-5xl transform hover:scale-125 transition animate-bounce"
          :style="{ animationDelay: `${index * 0.1}s` }"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Signature -->
      <div class="text-center pt-4 border-t-2 border-purple-400/30">
        <p class="text-gray-400 mb-2">— Challenge lancé par —</p>
        <p v-if="!declaration.isAnonymous && declaration.senderName" class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400">
          {{ declaration.senderName }} 🎯
        </p>
        <p v-else class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400">
          Quelqu'un de fou 🎯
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
