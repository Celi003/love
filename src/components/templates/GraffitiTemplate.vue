<template>
  <div class="graffiti-template bg-gradient-to-br from-yellow-900/30 to-red-900/30 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden">
    <!-- Brick wall background -->
    <div class="absolute inset-0 opacity-20" aria-hidden="true" style="background-image: repeating-linear-gradient(0deg, #555 0px, #555 2px, transparent 2px, transparent 40px), repeating-linear-gradient(90deg, #555 0px, #555 2px, transparent 2px, transparent 80px);"></div>

    <div class="max-w-4xl mx-auto relative z-10">
      <!-- Street art title -->
      <div class="text-center mb-8 sm:mb-10 md:mb-12">
        <h2 class="text-3xl sm:text-5xl md:text-8xl font-black mb-3 sm:mb-4 graffiti-text break-words"
            style="text-shadow: 4px 4px 0 rgba(0,0,0,0.3), 8px 8px 0 rgba(255,0,110,0.5);">
          {{ declaration.recipientName }}
        </h2>
        <div class="flex justify-center space-x-2 text-2xl sm:text-3xl md:text-4xl" aria-hidden="true">
          <span class="animate-pulse">💕</span>
          <span class="animate-pulse" style="animation-delay: 0.2s">💖</span>
          <span class="animate-pulse" style="animation-delay: 0.4s">💗</span>
        </div>
      </div>

      <!-- Main graffiti message -->
      <div class="relative mb-6 sm:mb-8">
        <!-- Spray paint effect container -->
        <div class="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 rounded-2xl sm:rounded-3xl p-1 spray-border">
          <div class="bg-dark-bg rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8">
            <p class="text-lg sm:text-2xl md:text-3xl font-bold leading-relaxed whitespace-pre-wrap break-words text-center"
               style="text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">
              {{ declaration.message }}
            </p>
          </div>
        </div>

        <!-- Drip effects -->
        <div class="absolute -bottom-4 left-1/4 w-2 h-6 sm:h-8 bg-gradient-to-b from-pink-500 to-transparent rounded-full" aria-hidden="true"></div>
        <div class="absolute -bottom-6 left-1/3 w-2 h-9 sm:h-12 bg-gradient-to-b from-purple-500 to-transparent rounded-full" aria-hidden="true"></div>
        <div class="absolute -bottom-5 right-1/3 w-2 h-8 sm:h-10 bg-gradient-to-b from-cyan-500 to-transparent rounded-full" aria-hidden="true"></div>
      </div>

      <!-- Emojis as spray paint -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-3 sm:gap-6 mb-6 sm:mb-8" aria-hidden="true">
        <span
          v-for="(emoji, i) in declaration.emojis"
          :key="i"
          class="text-4xl sm:text-5xl md:text-6xl spray-emoji"
          :style="{
            animationDelay: `${i * 0.3}s`,
            filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.5))'
          }"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Signature tag -->
      <div class="flex justify-center sm:justify-end items-center mt-8 sm:mt-12">
        <div class="bg-black/50 backdrop-blur-sm rounded-xl sm:rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 border-2 border-orange-500 transform -rotate-2 max-w-full">
          <p class="text-sm sm:text-lg">
            <span v-if="!declaration.isAnonymous && declaration.senderName"
                  class="font-black text-orange-500 break-words"
                  style="text-shadow: 2px 2px 0 rgba(0,0,0,0.5);">
              {{ declaration.senderName }}
            </span>
            <span v-else
                  class="font-black text-orange-500"
                  style="text-shadow: 2px 2px 0 rgba(0,0,0,0.5);">
              ???
            </span>
            <span class="ml-2">was here 💕</span>
          </p>
        </div>
      </div>

      <!-- Spray can animation -->
      <div
        class="absolute top-4 right-4 sm:top-10 sm:right-10 text-3xl sm:text-5xl md:text-6xl animate-bounce"
        v-if="!previewMode"
        aria-hidden="true"
      >
        🎨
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
.graffiti-text {
  background: linear-gradient(45deg, #FF006E, #8338EC, #06FFF0, #FF8500);
  background-size: 300% 300%;
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: gradient-shift 3s ease infinite;
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.spray-border {
  animation: spray-glow 2s ease-in-out infinite;
}

@keyframes spray-glow {
  0%, 100% {
    filter: drop-shadow(0 0 10px rgba(255, 0, 110, 0.5));
  }
  50% {
    filter: drop-shadow(0 0 20px rgba(131, 56, 236, 0.8));
  }
}

.spray-emoji {
  animation: spray-appear 0.5s ease-out backwards;
}

@keyframes spray-appear {
  0% {
    opacity: 0;
    transform: scale(0.5) rotate(-45deg);
    filter: blur(10px);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
    filter: blur(0);
  }
}
</style>
