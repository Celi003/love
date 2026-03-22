<template>
  <div class="template-container bg-gradient-to-br from-cyan-500/10 via-dark-secondary to-dark-bg rounded-3xl p-6 sm:p-8 border-4 border-cyan-bright/40 overflow-hidden relative min-h-[400px] shadow-2xl">
    <!-- Animated background particles -->
    <div class="absolute inset-0 opacity-30 pointer-events-none overflow-hidden">
      <div class="absolute top-10 left-10 text-5xl animate-bounce" style="animation-duration: 3s; animation-delay: 0s">🫂</div>
      <div class="absolute bottom-20 right-10 text-5xl animate-bounce" style="animation-duration: 2.5s; animation-delay: 0.5s">✨</div>
      <div class="absolute top-1/2 left-20 text-4xl" style="animation: float 4s ease-in-out infinite;">🫶</div>
      <div class="absolute top-1/4 right-20 text-6xl" style="animation: pulse 3s ease-in-out infinite; animation-delay: 1s">💯</div>
    </div>

    <div class="relative z-10 flex flex-col items-center justify-center text-center h-full space-y-6 sm:space-y-8">
      <!-- Header with gradient text -->
      <div class="bg-gradient-to-r from-cyan-500/20 to-violet-electric/20 backdrop-blur-md rounded-2xl p-4 sm:p-6 border-2 border-cyan-bright/50 w-full transform -rotate-1 hover:rotate-0 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-bright/30">
        <h2 class="text-3xl sm:text-4xl font-bold font-mono bg-gradient-to-r from-cyan-bright to-violet-electric bg-clip-text text-transparent mb-2" style="text-shadow: 0 0 20px rgba(0, 200, 255, 0.3)">
          BESTIE ALERT 🚨
        </h2>
        <p class="text-lg sm:text-xl text-cyan-200">
          Pour : <span class="font-bold text-violet-electric">{{ declaration.recipientName }}</span>
        </p>
      </div>

      <!-- Message body with enhanced styling -->
      <div class="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md rounded-2xl p-6 sm:p-8 border-2 border-dashed border-violet-electric/60 w-full transform rotate-1 hover:rotate-0 transition-all duration-300 hover:shadow-lg hover:shadow-violet-electric/20 shadow-xl">
        <div class="text-5xl mb-4 inline-block" style="animation: float 3s ease-in-out infinite;">💬</div>
        <p class="text-lg sm:text-2xl whitespace-pre-wrap font-medium leading-relaxed text-white/90">
          {{ declaration.message }}
        </p>
      </div>

      <!-- Footer/Signature with enhanced styling -->
      <div class="flex items-center space-x-4 bg-gradient-to-r from-cyan-500/20 to-violet-electric/20 backdrop-blur-md rounded-full px-6 sm:px-8 py-4 border-2 border-cyan-bright/50 shadow-lg shadow-cyan-bright/10">
        <span class="text-lg font-semibold text-cyan-300">De :</span>
        <span class="font-bold text-lg sm:text-xl bg-gradient-to-r from-cyan-bright to-violet-electric bg-clip-text text-transparent">
          {{ declaration.isAnonymous ? 'Ton/Ta pote mystère 👀' : declaration.senderName }}
        </span>
      </div>

      <!-- User Emojis with animations -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-3 mt-6">
        <span 
          v-for="(emoji, index) in declaration.emojis" 
          :key="index"
          class="text-4xl sm:text-5xl bg-gradient-to-br from-cyan-500/30 to-violet-electric/30 backdrop-blur-sm rounded-full w-14 h-14 flex items-center justify-center border border-cyan-bright/40 transition-transform hover:scale-110"
          :style="{ animation: `bounce ${2 + index * 0.1}s ease-in-out infinite`, animationDelay: `${index * 0.15}s` }"
        >
          {{ emoji }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
</style>

<script setup>
defineProps({
  declaration: {
    type: Object,
    required: true
  }
})
</script>