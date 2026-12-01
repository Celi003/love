<template>
  <div class="template-container bg-gradient-to-br from-gray-600/10 via-dark-secondary to-dark-bg rounded-3xl p-6 sm:p-8 border-4 border-gray-medium/60 overflow-hidden relative min-h-[400px] shadow-2xl">
    <!-- Floating tear/rain particles -->
    <div class="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
      <div v-for="(drop, i) in drops" :key="i"
           class="absolute text-3xl"
           :style="drop">
        💧
      </div>
    </div>

    <div class="relative z-10 flex flex-col items-center justify-center text-center h-full space-y-6 sm:space-y-8">
      <!-- White Flag Header with animation -->
      <div class="w-full flex justify-center mb-2">
        <div class="text-7xl" style="animation: wave 3s ease-in-out infinite">🏳️</div>
      </div>
      
      <div class="bg-gradient-to-r from-gray-500/20 to-white/5 backdrop-blur-md rounded-t-3xl rounded-b-lg p-6 sm:p-8 border-t-4 border-gray-medium/50 border-l-2 border-r-2 border-b-2 border-gray-medium/30 w-full shadow-2xl shadow-gray-500/10">
        <h2 class="text-3xl sm:text-4xl font-bold text-white mb-2 uppercase tracking-widest" style="text-shadow: 0 0 20px rgba(200, 200, 200, 0.2)">
          Je m'excuse... 🥺
        </h2>
        <p class="text-lg sm:text-xl text-gray-300">
          Message sincère pour <span class="font-bold text-white">{{ declaration.recipientName }}</span>
        </p>
      </div>

      <!-- The Apology Message with enhanced styling -->
      <div class="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md rounded-2xl p-6 sm:p-8 border-2 border-white/20 w-full relative shadow-lg shadow-white/5 hover:shadow-lg hover:shadow-white/10 transition-all duration-300">
        <div class="absolute -top-6 -left-6 text-5xl transform -rotate-12" style="animation: float 3s ease-in-out infinite;">📝</div>
        <p class="text-lg sm:text-2xl whitespace-pre-wrap font-medium leading-relaxed text-white/90">
          "{{ declaration.message }}"
        </p>
      </div>

      <!-- Footer/Signature with elegant styling -->
      <div class="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4 text-gray-300 bg-black/30 backdrop-blur-sm rounded-full px-6 sm:px-8 py-4 border border-gray-medium/40">
        <span class="text-lg font-semibold italic">Signé humblement,</span>
        <span class="font-bold text-lg sm:text-xl text-white bg-gradient-to-r from-gray-300 to-white bg-clip-text text-transparent">
          {{ declaration.isAnonymous ? 'Quelqu\'un qui regrette' : declaration.senderName }}
        </span>
      </div>

      <!-- User Emojis with subtle animations -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-4 mt-6">
        <span 
          v-for="(emoji, index) in declaration.emojis" 
          :key="index"
          class="text-4xl sm:text-5xl bg-gradient-to-br from-gray-500/20 to-white/10 backdrop-blur-sm rounded-full w-14 h-14 flex items-center justify-center border border-gray-medium/40 transition-all hover:scale-110"
          :style="{ animation: `float ${3 + index * 0.15}s ease-in-out infinite`, animationDelay: `${index * 0.1}s` }"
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
    50% { transform: translateY(-12px); }
  }

  @keyframes wave {
    0%, 100% { transform: translateY(0px) rotateZ(0deg); }
    25% { transform: translateY(-15px) rotateZ(-5deg); }
    75% { transform: translateY(-15px) rotateZ(5deg); }
  }

  @keyframes drift {
    0% {
      opacity: 0;
      transform: translateY(-20px) translateX(0);
    }
    50% {
      opacity: 0.6;
    }
    100% {
      opacity: 0;
      transform: translateY(100vh) translateX(20px);
    }
  }
</style>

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

// Positions tirées une seule fois : dans le rendu, elles sautaient à chaque mise à jour.
const drops = Array.from({ length: 12 }, () => ({
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  animation: `drift ${5 + Math.random() * 3}s linear infinite`,
  animationDelay: `${Math.random() * 2}s`
}))
</script>