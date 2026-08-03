<template>
  <div v-if="musicUrl || youtubeId" class="audio-player bg-white/5 rounded-xl p-4 backdrop-blur-sm">
    <div class="flex items-center space-x-4">
      <!-- Play/Pause Button -->
      <button
        type="button"
        @click="togglePlay"
        class="w-12 h-12 shrink-0 rounded-full bg-gradient-to-r from-violet-electric to-magenta flex items-center justify-center hover:scale-110 transition-transform group"
        :aria-label="isPlaying ? 'Mettre en pause' : 'Lancer la musique'"
      >
        <svg v-if="!isPlaying" class="w-6 h-6 ml-0.5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
        </svg>
        <svg v-else class="w-6 h-6 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 4a2 2 0 012-2h1a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V4zm7 0a2 2 0 012-2h1a2 2 0 012 2v12a2 2 0 01-2 2h-1a2 2 0 01-2-2V4z" />
        </svg>
      </button>

      <!-- Progress Bar -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between text-xs text-gray-400 mb-1 gap-2">
          <span class="truncate">🎵 {{ musicName }}</span>
          <span class="shrink-0">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
        </div>
        <div
          class="relative h-2 bg-white/10 rounded-full overflow-hidden cursor-pointer"
          role="slider"
          tabindex="0"
          aria-label="Progression de la lecture"
          :aria-valuemin="0"
          :aria-valuemax="Math.round(duration) || 0"
          :aria-valuenow="Math.round(currentTime) || 0"
          @click="seek"
          @keydown="onProgressKeydown"
          ref="progressBar"
        >
          <div
            class="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-electric to-magenta rounded-full transition-all"
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
      </div>

      <!-- Volume Control -->
      <div class="flex items-center space-x-2 shrink-0">
        <button
          type="button"
          @click="toggleMute"
          class="text-gray-400 hover:text-white transition-colors rounded"
          :aria-label="isMuted ? 'Réactiver le son' : 'Couper le son'"
        >
          <svg v-if="!isMuted && volume > 0.5" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 3.75a.75.75 0 00-1.264-.546L4.703 7H3.167a.75.75 0 00-.75.75v4.5c0 .415.336.75.75.75h1.536l4.033 3.796A.75.75 0 0010 16.25V3.75zM12.196 7.47a.75.75 0 011.06.026 6 6 0 010 8.49.75.75 0 11-1.086-1.034 4.5 4.5 0 000-6.448.75.75 0 01.026-1.06z" />
          </svg>
          <svg v-else-if="!isMuted && volume > 0" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 3.75a.75.75 0 00-1.264-.546L4.703 7H3.167a.75.75 0 00-.75.75v4.5c0 .415.336.75.75.75h1.536l4.033 3.796A.75.75 0 0010 16.25V3.75z" />
          </svg>
          <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 3.75a.75.75 0 00-1.264-.546L4.703 7H3.167a.75.75 0 00-.75.75v4.5c0 .415.336.75.75.75h1.536l4.033 3.796A.75.75 0 0010 16.25V3.75zM12.22 8.22a.75.75 0 10-1.06 1.06L12.94 11l-1.78 1.72a.75.75 0 101.06 1.06L14 12.06l1.78 1.72a.75.75 0 101.06-1.06L15.06 11l1.72-1.78a.75.75 0 00-1.06-1.06L14 9.94l-1.78-1.72z" />
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max="100"
          v-model="volumePercent"
          @input="updateVolume"
          class="w-16 sm:w-20 h-1 bg-white/10 rounded-full appearance-none cursor-pointer volume-slider"
          aria-label="Volume"
        />
      </div>
    </div>

    <!-- Hidden Audio Element (for default music) -->
    <audio
      v-if="!youtubeId"
      ref="audioElement"
      :src="musicUrl"
      @timeupdate="updateProgress"
      @loadedmetadata="onLoaded"
      @ended="onEnded"
      @play="isPlaying = true"
      @pause="isPlaying = false"
    ></audio>

    <!-- YouTube Player (for custom music) -->
    <div v-if="youtubeId" class="hidden">
      <div ref="youtubePlayer"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { MUSIC_OPTIONS } from '@/utils/constants'

// Extraire l'ID YouTube depuis une URL
function extractYoutubeId(url) {
  if (!url) return null
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }
  
  return null
}

const props = defineProps({
  musicId: {
    type: String,
    default: null
  },
  youtubeUrl: {
    type: String,
    default: null
  },
  autoplay: {
    type: Boolean,
    default: false
  }
})

const audioElement = ref(null)
const youtubePlayer = ref(null)
const progressBar = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(0.7)
const isMuted = ref(false)
const volumePercent = ref(70)
let ytPlayer = null
let ytInterval = null

const youtubeId = computed(() => {
  return extractYoutubeId(props.youtubeUrl)
})

const musicData = computed(() => {
  return MUSIC_OPTIONS.find(m => m.id === props.musicId)
})

const musicUrl = computed(() => {
  return musicData.value?.url
})

const musicName = computed(() => {
  if (youtubeId.value) return 'Musique YouTube'
  return musicData.value?.name || 'Musique'
})

const progressPercent = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

function togglePlay() {
  if (youtubeId.value && ytPlayer) {
    if (isPlaying.value) {
      ytPlayer.pauseVideo()
    } else {
      ytPlayer.playVideo()
    }
  } else if (audioElement.value) {
    if (isPlaying.value) {
      audioElement.value.pause()
    } else {
      // Les navigateurs rejettent play() sans interaction utilisateur :
      // on avale l'erreur au lieu de laisser une promesse non gérée.
      audioElement.value.play().catch(() => {})
    }
  }
}

function toggleMute() {
  isMuted.value = !isMuted.value
  
  if (youtubeId.value && ytPlayer) {
    if (isMuted.value) {
      ytPlayer.mute()
    } else {
      ytPlayer.unMute()
    }
  } else if (audioElement.value) {
    audioElement.value.muted = isMuted.value
  }
}

function updateVolume() {
  volume.value = volumePercent.value / 100
  
  if (youtubeId.value && ytPlayer) {
    ytPlayer.setVolume(volume.value * 100)
  } else if (audioElement.value) {
    audioElement.value.volume = volume.value
  }
}

function updateProgress() {
  if (!audioElement.value) return
  
  currentTime.value = audioElement.value.currentTime
}

function onLoaded() {
  if (!audioElement.value) return

  duration.value = audioElement.value.duration
  audioElement.value.volume = volume.value

  if (props.autoplay) {
    // L'autoplay est souvent bloqué : l'utilisateur pourra lancer
    // manuellement, inutile de remonter une erreur.
    audioElement.value.play().catch(() => {})
  }
}

function onEnded() {
  isPlaying.value = false
  currentTime.value = 0
}

function seek(event) {
  if (!progressBar.value) return

  const rect = progressBar.value.getBoundingClientRect()
  const x = event.clientX - rect.left
  const percent = Math.min(1, Math.max(0, x / rect.width))

  seekToSeconds(percent * duration.value)
}

function seekToSeconds(seconds) {
  const target = Math.min(duration.value || 0, Math.max(0, seconds))

  if (youtubeId.value && ytPlayer) {
    ytPlayer.seekTo(target, true)
  } else if (audioElement.value) {
    audioElement.value.currentTime = target
  }
}

/** Navigation clavier sur la barre de progression (flèches, Début/Fin). */
function onProgressKeydown(event) {
  const step = 5
  const actions = {
    ArrowRight: () => seekToSeconds(currentTime.value + step),
    ArrowUp: () => seekToSeconds(currentTime.value + step),
    ArrowLeft: () => seekToSeconds(currentTime.value - step),
    ArrowDown: () => seekToSeconds(currentTime.value - step),
    Home: () => seekToSeconds(0),
    End: () => seekToSeconds(duration.value),
    ' ': () => togglePlay()
  }

  const action = actions[event.key]
  if (action) {
    event.preventDefault()
    action()
  }
}

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Initialize YouTube Player
function initYoutubePlayer() {
  if (!youtubeId.value || !youtubePlayer.value) return
  
  // Load YouTube IFrame API
  if (!window.YT) {
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    const firstScriptTag = document.getElementsByTagName('script')[0]
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag)
    
    window.onYouTubeIframeAPIReady = () => {
      createYoutubePlayer()
    }
  } else {
    createYoutubePlayer()
  }
}

function createYoutubePlayer() {
  if (!youtubePlayer.value) return
  
  ytPlayer = new window.YT.Player(youtubePlayer.value, {
    height: '0',
    width: '0',
    videoId: youtubeId.value,
    playerVars: {
      autoplay: props.autoplay ? 1 : 0,
      controls: 0,
    },
    events: {
      onReady: (event) => {
        duration.value = event.target.getDuration()
        event.target.setVolume(volume.value * 100)
        
        // Update progress
        ytInterval = setInterval(() => {
          if (ytPlayer && ytPlayer.getCurrentTime) {
            currentTime.value = ytPlayer.getCurrentTime()
            duration.value = ytPlayer.getDuration()
          }
        }, 100)
      },
      onStateChange: (event) => {
        isPlaying.value = (event.data === window.YT.PlayerState.PLAYING)
        if (event.data === window.YT.PlayerState.ENDED) {
          isPlaying.value = false
          currentTime.value = 0
        }
      }
    }
  })
}

// Mount hook
onMounted(() => {
  if (youtubeId.value) {
    initYoutubePlayer()
  }
})

// Cleanup on unmount
onUnmounted(() => {
  if (ytInterval) {
    clearInterval(ytInterval)
  }
  
  if (ytPlayer && ytPlayer.destroy) {
    ytPlayer.destroy()
  }
  
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.src = ''
  }
})
</script>

<style scoped>
.volume-slider::-webkit-slider-thumb {
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: linear-gradient(to right, #8338EC, #FF006E);
  cursor: pointer;
}

.volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: linear-gradient(to right, #8338EC, #FF006E);
  cursor: pointer;
  border: none;
}
</style>
