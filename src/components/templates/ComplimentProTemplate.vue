<template>
  <div class="bg-gradient-to-br from-blue-900/20 via-dark-secondary to-slate-900/30 rounded-3xl p-8 md:p-12 border-2 border-blue-400/30 shadow-2xl">
    <div class="max-w-3xl mx-auto space-y-8">
      <!-- LinkedIn-style Header -->
      <div class="text-center">
        <div class="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/30 rounded-full px-4 py-2 mb-4">
          <span class="text-xl">⭐</span>
          <span class="text-sm text-blue-300">Recommandation</span>
        </div>
        <h2 class="text-4xl md:text-5xl font-bold mb-2">
          <span class="text-gradient from-blue-400 to-cyan-400">{{ declaration.recipientName }}</span>
        </h2>
        <p class="text-gray-400">Une recommandation sincère & bien méritée</p>
      </div>

      <!-- Endorsement Card (LinkedIn Style) -->
      <div class="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl p-8 border border-blue-400/20">
        <div class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-2xl font-bold shadow-lg">
              {{ initials }}
            </div>
            <div>
              <div class="font-semibold text-lg" v-if="!declaration.isAnonymous && declaration.senderName">{{ declaration.senderName }}</div>
              <div class="font-semibold text-lg" v-else>Un(e) collègue</div>
              <div class="text-sm text-gray-400">a recommandé ce talent</div>
            </div>
          </div>
          <!-- Stars -->
          <div class="flex gap-1">
            <span v-for="i in 5" :key="i" class="text-2xl">⭐</span>
          </div>
        </div>

        <div class="bg-white/5 rounded-xl p-5 border border-white/10">
          <p class="text-lg leading-relaxed whitespace-pre-wrap text-center">
            {{ declaration.message }}
          </p>
        </div>
      </div>

      <!-- Skill Tags -->
      <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex flex-wrap justify-center gap-2">
        <span
          v-for="(emoji, index) in declaration.emojis"
          :key="index"
          class="bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-2 text-sm flex items-center gap-2"
        >
          {{ emoji }}
        </span>
      </div>

      <!-- Signature -->
      <div class="text-center pt-4 border-t border-white/10">
        <p class="text-gray-400 mb-2">Avec reconnaissance,</p>
        <p v-if="!declaration.isAnonymous && declaration.senderName" class="text-2xl font-bold text-gradient">
          {{ declaration.senderName }}
        </p>
        <p v-else class="text-2xl font-bold text-gradient">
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
