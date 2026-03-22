<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-4xl font-bold mb-4">Prévisualisation 👀</h2>
      <p class="text-gray-400">Voici ce que verra {{ declaration.recipientName }}</p>
    </div>

    <!-- Music Player Preview -->
    <div v-if="declaration.music && declaration.music !== 'none' || declaration.youtubeUrl" class="max-w-2xl mx-auto">
      <AudioPlayer 
        :musicId="declaration.music" 
        :youtubeUrl="declaration.youtubeUrl"
        :autoplay="true"
      />
    </div>

    <!-- Preview Container -->
    <div class="max-w-4xl mx-auto">
      <component 
        :is="templateComponent" 
        :declaration="declaration"
        preview-mode
      />
    </div>

    <!-- Info Box -->
    <div class="max-w-2xl mx-auto">
      <div class="glassmorphism rounded-xl p-6 border border-cyan-bright/30">
        <div class="flex items-start space-x-3">
          <span class="text-3xl">ℹ️</span>
          <div class="space-y-2 text-sm">
            <p>✅ Le destinataire pourra répondre gratuitement</p>
            <p>✅ Tu recevras sa réponse par email</p>
            <p>✅ Le lien reste actif pour toujours</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex justify-center gap-4 pt-8">
      <Button 
        variant="secondary"
        @click="$emit('previous')"
      >
        ← Modifier
      </Button>
      
      <Button 
        variant="primary"
        @click="$emit('next')"
        class="animate-pulse-glow"
      >
        C'est parfait ! Envoyer 🚀
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDeclarationStore } from '@/stores/declaration'
import Button from '@/components/common/Button.vue'
import AudioPlayer from '@/components/common/AudioPlayer.vue'
import GameOverTemplate from '@/components/templates/GameOverTemplate.vue'
import PlaylistTemplate from '@/components/templates/PlaylistTemplate.vue'
import SwipeRightTemplate from '@/components/templates/SwipeRightTemplate.vue'
import ChatTemplate from '@/components/templates/ChatTemplate.vue'
import GraffitiTemplate from '@/components/templates/GraffitiTemplate.vue'
import QuickVibeTemplate from '@/components/templates/QuickVibeTemplate.vue'
import FriendTemplate from '@/components/templates/FriendTemplate.vue'
import ApologyTemplate from '@/components/templates/ApologyTemplate.vue'
import ComplimentProTemplate from '@/components/templates/ComplimentProTemplate.vue'
import TruthDareTemplate from '@/components/templates/TruthDareTemplate.vue'
import BirthdayTemplate from '@/components/templates/BirthdayTemplate.vue'

const emit = defineEmits(['next', 'previous'])

const store = useDeclarationStore()
const declaration = computed(() => store.currentDeclaration)

const templateComponent = computed(() => {
  const templates = {
    'game': GameOverTemplate,
    'playlist': PlaylistTemplate,
    'swipe': SwipeRightTemplate,
    'chat': ChatTemplate,
    'graffiti': GraffitiTemplate,
    'quick': QuickVibeTemplate,
    'friend': FriendTemplate,
    'apology': ApologyTemplate,
    'pro': ComplimentProTemplate,
    'truthdare': TruthDareTemplate,
    'birthday': BirthdayTemplate
  }
  return templates[declaration.value.template] || QuickVibeTemplate
})
</script>
