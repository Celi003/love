<template>
  <div class="bg-gradient-to-br from-blue-900/20 via-dark-secondary to-slate-900/30 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-12 border-2 border-blue-400/30 shadow-2xl">
    <div class="max-w-3xl mx-auto space-y-6 sm:space-y-8">
      <!-- LinkedIn-style Header -->
      <div class="text-center">
        <div class="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/30 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 mb-3 sm:mb-4">
          <span class="text-lg sm:text-xl" aria-hidden="true">⭐</span>
          <span class="text-xs sm:text-sm text-blue-300">Recommandation</span>
        </div>
        <h2 class="text-2xl sm:text-4xl md:text-5xl font-bold mb-2">
          <span class="text-gradient break-words">{{ declaration.recipientName }}</span>
        </h2>
        <p class="text-sm sm:text-base text-gray-400">Une recommandation sincère &amp; bien méritée</p>
      </div>

      <!-- Endorsement Card (LinkedIn Style) -->
      <div class="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 border border-blue-400/20">
        <div class="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="flex items-center gap-3 sm:gap-4 min-w-0">
            <div class="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 shrink-0 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-lg sm:text-2xl font-bold shadow-lg">
              {{ initials }}
            </div>
            <div class="min-w-0">
              <div class="font-semibold text-base sm:text-lg truncate" v-if="!declaration.isAnonymous && declaration.senderName">
                {{ declaration.senderName }}
              </div>
              <div class="font-semibold text-base sm:text-lg" v-else>Un(e) collègue</div>
              <div class="text-xs sm:text-sm text-gray-400">a recommandé ce talent</div>
            </div>
          </div>
          <!-- Stars -->
          <div class="flex gap-1 shrink-0" aria-hidden="true">
            <span v-for="i in 5" :key="i" class="text-lg sm:text-2xl">⭐</span>
          </div>
        </div>

        <div class="bg-white/5 rounded-lg sm:rounded-xl p-4 sm:p-5 border border-white/10">
          <p class="text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words text-center">
            {{ declaration.message }}
          </p>
        </div>
      </div>

      <!-- Skill Tags -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-2" aria-hidden="true">
        <span
          v-for="(emoji, index) in declaration.emojis"
          :key="index"
          class="bg-blue-500/20 border border-blue-400/30 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-sm flex items-center gap-2"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Signature -->
      <div class="text-center pt-4 border-t border-white/10">
        <p class="text-sm sm:text-base text-gray-400 mb-2">Avec reconnaissance,</p>
        <p v-if="!declaration.isAnonymous && declaration.senderName" class="text-xl sm:text-2xl font-bold text-gradient break-words">
          {{ declaration.senderName }}
        </p>
        <p v-else class="text-xl sm:text-2xl font-bold text-gradient">
          Un(e) collègue admiratif(ve)
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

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

const initials = computed(() => {
  const name = props.declaration?.senderName || ''
  const trimmed = String(name).trim()
  if (!trimmed) return '★'
  const parts = trimmed.split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] || ''
  const second = parts[1]?.[0] || ''
  return (first + second).toUpperCase() || '★'
})
</script>
