<template>
  <div class="chat-template bg-gradient-to-b from-teal-900/20 to-dark-secondary rounded-3xl p-4 md:p-8 shadow-2xl">
    <div class="max-w-2xl mx-auto">
      <!-- WhatsApp Header -->
      <div class="bg-teal-700 rounded-t-2xl p-4 flex items-center space-x-3 mb-4">
        <div class="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-2xl">
          👤
        </div>
        <div>
          <div class="font-bold text-white">
            {{ declaration.isAnonymous ? 'Quelqu\'un de spécial' : declaration.senderName }}
          </div>
          <div class="text-xs text-teal-200">En ligne</div>
        </div>
      </div>

      <!-- Chat Messages -->
      <div class="bg-[#0a1014] rounded-b-2xl p-6 min-h-[400px] space-y-4 relative overflow-hidden">
        <!-- Background pattern -->
        <div class="absolute inset-0 opacity-5" style="background-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg=='); background-size: 40px 40px;"></div>

        <!-- Messages -->
        <div class="relative z-10 space-y-3">
          <transition-group name="message">
            <div
              v-for="(msg, index) in messages"
              :key="index"
              class="flex"
              :class="msg.sent ? 'justify-end' : 'justify-start'"
            >
              <div
                :class="[
                  'max-w-[80%] rounded-2xl px-4 py-3 shadow-lg',
                  msg.sent 
                    ? 'bg-teal-600 rounded-br-none' 
                    : 'bg-gray-700 rounded-bl-none'
                ]"
              >
                <p class="whitespace-pre-wrap">{{ msg.text }}</p>
                <div class="text-xs text-gray-300 mt-1 text-right">
                  {{ formatTime(index) }}
                </div>
              </div>
            </div>
          </transition-group>

          <!-- Typing indicator (when messages are still appearing) -->
          <div v-if="isTyping" class="flex justify-start">
            <div class="bg-gray-700 rounded-2xl rounded-bl-none px-4 py-3">
              <div class="flex space-x-1">
                <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0s"></span>
                <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
                <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.4s"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Emojis -->
        <div v-if="declaration.emojis && declaration.emojis.length > 0" class="flex justify-center gap-3 pt-4">
          <span v-for="(emoji, i) in declaration.emojis" :key="i" class="text-3xl">
            {{ emoji }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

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

const messages = ref([])
const isTyping = ref(false)

const messagesToShow = computed(() => {
  const msgs = [
    { text: `Salut ${props.declaration.recipientName}...`, sent: false },
    { text: 'Il y a quelque chose que je veux te dire depuis longtemps', sent: false },
    { text: props.declaration.message, sent: false }
  ]

  if (!props.declaration.isAnonymous && props.declaration.senderName) {
    msgs.push({ text: `C'est ${props.declaration.senderName} ❤️`, sent: false })
  }

  return msgs
})

onMounted(() => {
  if (props.previewMode) {
    // En mode prévisualisation, afficher tous les messages immédiatement
    messages.value = messagesToShow.value
  } else {
    // En mode normal, afficher progressivement
    showMessagesSequentially()
  }
})

async function showMessagesSequentially() {
  for (let i = 0; i < messagesToShow.value.length; i++) {
    isTyping.value = true
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    isTyping.value = false
    messages.value.push(messagesToShow.value[i])
    
    await new Promise(resolve => setTimeout(resolve, 500))
  }
}

function formatTime(index) {
  const now = new Date()
  now.setMinutes(now.getMinutes() - (messages.value.length - index))
  return now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.message-enter-active {
  transition: all 0.3s ease-out;
}

.message-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
</style>
