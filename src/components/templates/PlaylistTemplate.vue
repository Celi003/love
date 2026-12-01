<template>
  <div class="playlist-template bg-gradient-to-br from-green-900/30 to-black rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl">
    <div class="max-w-3xl mx-auto">
      <!-- Spotify-like Header -->
      <div class="flex items-center space-x-3 sm:space-x-4 mb-6 sm:mb-8">
        <div class="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 shrink-0 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center text-2xl sm:text-3xl" aria-hidden="true">
          💕
        </div>
        <div class="min-w-0">
          <h2 class="text-xl sm:text-2xl md:text-3xl font-bold">Playlist : Mes Feelings</h2>
          <p class="text-sm sm:text-base text-gray-400 truncate">
            Par {{ declaration.isAnonymous ? 'Quelqu\'un de spécial' : declaration.senderName }}
          </p>
        </div>
      </div>

      <!-- Cover Art -->
      <div class="bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 rounded-xl sm:rounded-2xl h-44 sm:h-56 md:h-64 mb-6 sm:mb-8 flex items-center justify-center relative overflow-hidden px-4">
        <div class="absolute inset-0 bg-black/20" aria-hidden="true"></div>
        <div class="relative z-10 text-center">
          <h3 class="text-2xl sm:text-4xl md:text-5xl font-bold mb-1 sm:mb-2">Pour</h3>
          <h2 class="text-3xl sm:text-5xl md:text-6xl font-bold break-words">{{ declaration.recipientName }}</h2>
        </div>

        <!-- Equalizer animation -->
        <div class="absolute bottom-3 sm:bottom-4 left-4 right-4 flex justify-center space-x-1" aria-hidden="true">
          <div
            v-for="i in 20"
            :key="i"
            class="w-1 bg-white/60 rounded-full animate-equalizer"
            :class="[i > 12 ? 'hidden sm:block' : '', { 'is-paused': !playing }]"
            :style="{
              height: `${barHeight(i)}px`,
              animationDelay: `${i * 0.1}s`
            }"
          ></div>
        </div>
      </div>

      <!-- Tracks (reasons) -->
      <div class="space-y-1 sm:space-y-2 mb-6 sm:mb-8">
        <div
          v-for="(track, index) in tracks"
          :key="index"
          @click="playTrack(index)"
          :class="[
            'flex items-center space-x-3 sm:space-x-4 p-2.5 sm:p-4 rounded-lg sm:rounded-xl cursor-pointer transition-all',
            currentTrack === index
              ? 'bg-green-600/30 border-2 border-green-500'
              : 'hover:bg-white/5'
          ]"
        >
          <div class="text-gray-400 w-6 sm:w-8 shrink-0 text-center font-mono text-sm sm:text-base">
            {{ String(index + 1).padStart(2, '0') }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-sm sm:text-base truncate">{{ track.title }}</div>
            <div class="text-xs sm:text-sm text-gray-400 truncate">{{ track.artist }}</div>
          </div>
          <div class="hidden sm:block text-gray-400 font-mono text-sm shrink-0">
            {{ track.duration }}
          </div>
          <div v-if="currentTrack === index" class="text-green-500 shrink-0" aria-hidden="true">
            <span class="text-xl sm:text-2xl animate-pulse">▶️</span>
          </div>
        </div>
      </div>

      <!-- Main Message -->
      <div class="glassmorphism rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-green-500/30 mb-5 sm:mb-6">
        <p class="text-base sm:text-lg whitespace-pre-wrap break-words">{{ declaration.message }}</p>
      </div>

      <!-- Emojis -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-2 sm:gap-3 mb-5 sm:mb-6" aria-hidden="true">
        <span v-for="(emoji, i) in declaration.emojis" :key="i" class="text-3xl sm:text-4xl">
          {{ emoji }}
        </span>
      </div>

      <!-- Player Controls -->
      <div class="glassmorphism rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
        <div class="flex items-center justify-between mb-4">
          <div class="flex-1 min-w-0">
            <div class="text-xs sm:text-sm text-gray-400">En écoute</div>
            <div class="font-semibold text-sm sm:text-base truncate">
              {{ tracks[currentTrack]?.title || 'Sélectionne une track' }}
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center space-x-5 sm:space-x-6">
          <button
            @click="previousTrack"
            class="hover:scale-110 transition-transform shrink-0"
            aria-label="Piste précédente"
          >
            <svg class="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
            </svg>
          </button>

          <button
            @click="togglePlay"
            class="w-14 h-14 sm:w-16 sm:h-16 shrink-0 bg-green-500 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
            :aria-label="playing ? 'Pause' : 'Lecture'"
          >
            <svg v-if="!playing" class="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd" />
            </svg>
            <svg v-else class="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
          </button>

          <button
            @click="nextTrack"
            class="hover:scale-110 transition-transform shrink-0"
            aria-label="Piste suivante"
          >
            <svg class="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" />
            </svg>
          </button>
        </div>
      </div>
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

const currentTrack = ref(0)
const playing = ref(true)

// Valeurs déterministes : un Math.random() dans le rendu faisait sauter
// l'égaliseur et les durées à chaque clic sur une piste.
function barHeight(index) {
  return 20 + ((index * 37) % 40)
}

function fakeDuration(index) {
  return `${3 + ((index * 7) % 3)}:${String((index * 23 + 11) % 60).padStart(2, '0')}`
}

// Générer des "tracks" à partir du message
const tracks = computed(() => {
  const reasons = props.declaration.message.split('\n').filter(r => r.trim())
  
  if (reasons.length <= 1) {
    // Si pas assez de lignes, créer des tracks génériques
    return [
      { title: 'Tu es incroyable', artist: 'Mes Pensées', duration: '3:45' },
      { title: 'Ton sourire', artist: 'Mes Souvenirs', duration: '4:12' },
      { title: 'Ton rire', artist: 'Mon Bonheur', duration: '3:58' },
      { title: props.declaration.message.substring(0, 50), artist: 'Mon Cœur', duration: '5:00' }
    ]
  }
  
  return reasons.map((reason, i) => ({
    title: reason.substring(0, 50) + (reason.length > 50 ? '...' : ''),
    artist: 'Raison #' + (i + 1),
    duration: fakeDuration(i)
  }))
})

function playTrack(index) {
  currentTrack.value = index
  playing.value = true
}

function togglePlay() {
  playing.value = !playing.value
}

function nextTrack() {
  if (currentTrack.value < tracks.value.length - 1) {
    currentTrack.value++
    playing.value = true
  }
}

function previousTrack() {
  if (currentTrack.value > 0) {
    currentTrack.value--
    playing.value = true
  }
}
</script>

<style scoped>
@keyframes equalizer {
  0%, 100% {
    transform: scaleY(0.5);
  }
  50% {
    transform: scaleY(1);
  }
}

.animate-equalizer {
  animation: equalizer 1s ease-in-out infinite;
}

.animate-equalizer.is-paused {
  animation-play-state: paused;
}
</style>
