<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-4xl font-bold mb-4">Personnalise ta déclaration ✍️</h2>
      <p class="text-gray-400">Fais-la unique et sincère</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Formulaire -->
      <div class="space-y-6">
        <!-- Identité expéditeur -->
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Ton identité</h3>
          
          <Input
            v-model="declaration.senderName"
            label="Ton prénom"
            placeholder="Ex: Kevin"
            :required="!declaration.isAnonymous"
            :disabled="declaration.isAnonymous"
            :error="errors.senderName"
          />

          <div class="flex items-center space-x-3 mt-4">
            <input
              type="checkbox"
              id="anonymous"
              v-model="declaration.isAnonymous"
              class="w-5 h-5 rounded border-violet-electric/30 bg-white/5 text-violet-electric focus:ring-violet-electric"
            />
            <label for="anonymous" class="cursor-pointer">
              Rester anonyme 🎭 <span class="text-sm text-gray-400">(révélé si réponse positive)</span>
            </label>
          </div>
        </div>

        <!-- Viral / Teaser / Challenge -->
        <div class="card border border-cyan-bright/20">
          <h3 class="text-xl font-bold mb-1">Boost viral ⚡</h3>
          <p class="text-sm text-gray-400 mb-4">Ajoute du suspense et de l'urgence (optionnel).</p>

          <div class="space-y-4">
            <div>
              <label class="block text-sm text-gray-300 mb-2">Mode Teaser</label>
              <select
                v-model="declaration.teaserMode"
                class="input-field w-full text-white bg-white/5"
                :disabled="declaration.isAnonymous"
              >
                <option value="none" class="bg-dark-bg text-white">Aucun</option>
                <option value="open" class="bg-dark-bg text-white">Reveal à l'ouverture</option>
                <option value="reaction" class="bg-dark-bg text-white">Reveal après réaction</option>
                <option value="response" class="bg-dark-bg text-white">Reveal après réponse</option>
              </select>
              <p v-if="declaration.isAnonymous" class="text-xs text-gray-400 mt-2">
                🎭 Teaser désactivé car tu es déjà anonyme.
              </p>
              <p v-else class="text-xs text-gray-400 mt-2">
                💡 Teaser masque ton identité jusqu'à l'action choisie.
              </p>
            </div>

            <div class="bg-orange-coral/10 rounded-lg p-4 border border-orange-coral/20">
              <label class="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  v-model="declaration.challengeEnabled"
                  class="w-5 h-5 mt-0.5 rounded border-orange-coral/30 bg-white/5 text-orange-coral focus:ring-orange-coral"
                />
                <div>
                  <div class="font-semibold">Défi 24h ⏱️</div>
                  <div class="text-sm text-gray-300">Le destinataire a 24h pour répondre.</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        <!-- Identité destinataire -->
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Son identité</h3>
          
          <Input
            v-model="declaration.recipientName"
            label="Son prénom"
            placeholder="Ex: Sarah"
            required
            :error="errors.recipientName"
          />
        </div>

        <!-- Message -->
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Ta déclaration 💌</h3>

          <Input
            v-model="declaration.message"
            label="Ton message"
            type="textarea"
            placeholder="Écris ce que tu ressens..."
            :maxLength="500"
            :showCounter="true"
            :rows="6"
            required
            :error="errors.message"
          />

          <!-- Amorces : éviter la page blanche, pas écrire à la place de l'utilisateur -->
          <div v-if="starters.length" class="mt-4">
            <p class="text-sm text-gray-300 mb-2">
              Pas d'inspiration ? Choisis un début, puis adapte-le :
            </p>
            <div class="space-y-2">
              <button
                v-for="(starter, index) in starters"
                :key="index"
                type="button"
                class="w-full text-left text-sm bg-white/5 hover:bg-white/10 border border-white/10 hover:border-violet-electric/50 rounded-lg px-3 py-2.5 transition-colors"
                @click="useStarter(starter)"
              >
                {{ starter }}
              </button>
            </div>
            <p v-if="starterApplied" class="text-xs text-cyan-bright mt-2">
              ✏️ À toi de le personnaliser — c'est ce qui fait la différence.
            </p>
          </div>

          <div class="mt-4 p-4 bg-violet-electric/10 rounded-lg">
            <p class="text-sm text-gray-300">
              💡 <strong>Astuce:</strong> Sois sincère et personnel. Les meilleures déclarations viennent du cœur !
            </p>
          </div>
        </div>

        <!-- Musique -->
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Ambiance musicale 🎵</h3>
          
          <select
            v-model="declaration.music"
            class="input-field w-full text-white bg-white/5 mb-4"
          >
            <option value="" class="bg-dark-bg text-white">Sélectionne une musique</option>
            <option 
              v-for="music in musicOptions" 
              :key="music.id"
              :value="music.id"
              class="bg-dark-bg text-white"
            >
              {{ music.name }}
            </option>
          </select>

          <div class="relative">
            <div class="flex items-center mb-2">
              <div class="flex-1 h-px bg-white/10"></div>
              <span class="px-4 text-sm text-gray-400">ou</span>
              <div class="flex-1 h-px bg-white/10"></div>
            </div>
            
            <Input
              v-model="declaration.youtubeUrl"
              label="Lien YouTube personnalisé"
              placeholder="https://www.youtube.com/watch?v=..."
              @input="onYoutubeUrlChange"
            />
            
            <p class="text-xs text-gray-400 mt-2">
              💡 Colle un lien YouTube pour utiliser ta chanson préférée
            </p>
          </div>
        </div>

        <!-- Emojis -->
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Emojis & décorations ✨</h3>
          
          <div class="flex flex-wrap gap-2 mb-4">
            <button
              v-for="emoji in popularEmojis"
              :key="emoji"
              type="button"
              @click="addEmoji(emoji)"
              class="text-3xl hover:scale-125 transition-transform disabled:opacity-40"
              :disabled="declaration.emojis.length >= 5"
              :aria-label="`Ajouter l'emoji ${emoji}`"
            >
              <span aria-hidden="true">{{ emoji }}</span>
            </button>
          </div>

          <div v-if="declaration.emojis.length > 0" class="flex flex-wrap gap-2">
            <span
              v-for="(emoji, index) in declaration.emojis"
              :key="index"
              class="bg-white/10 px-3 py-1 rounded-full flex items-center space-x-2"
            >
              <span aria-hidden="true">{{ emoji }}</span>
              <button
                type="button"
                @click="removeEmoji(index)"
                class="hover:text-red-500 rounded"
                :aria-label="`Retirer l'emoji ${emoji}`"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          </div>

          <p class="text-xs text-gray-400 mt-2">Maximum 5 emojis</p>
        </div>
      </div>

      <!-- Prévisualisation en temps réel -->
      <div class="sticky top-24">
        <div class="card">
          <h3 class="text-xl font-bold mb-4">Aperçu en direct 👀</h3>
          
          <div class="bg-dark-bg rounded-xl p-6 min-h-[300px]">
            <div class="space-y-4">
              <div v-if="declaration.recipientName" class="text-center">
                <p class="text-2xl font-bold">
                  Pour {{ declaration.recipientName }} 💕
                </p>
              </div>

              <div v-if="declaration.message" class="bg-white/5 rounded-lg p-4">
                <p class="text-lg whitespace-pre-wrap">{{ declaration.message }}</p>
              </div>

              <div v-if="declaration.emojis.length > 0" class="flex justify-center gap-2">
                <span v-for="(emoji, i) in declaration.emojis" :key="i" class="text-2xl">
                  {{ emoji }}
                </span>
              </div>

              <div v-if="declaration.music" class="text-center text-sm text-gray-400">
                🎵 {{ getMusicName(declaration.music) }}
              </div>

              <div v-if="!declaration.isAnonymous && declaration.teaserMode && declaration.teaserMode !== 'none'" class="text-right text-sm text-gray-400">
                De Quelqu'un... 👀
              </div>
              <div v-else-if="!declaration.isAnonymous && declaration.senderName" class="text-right text-sm text-gray-400">
                De {{ declaration.senderName }}
              </div>
              <div v-else-if="declaration.isAnonymous" class="text-right text-sm text-gray-400">
                De Quelqu'un qui pense à toi 🎭
              </div>
            </div>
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
        ← Retour
      </Button>
      
      <Button 
        variant="primary"
        @click="handleNext"
      >
        Prévisualiser 👀
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDeclarationStore } from '@/stores/declaration'
import { EMOJI_SUGGESTIONS, MESSAGE_STARTERS, MUSIC_OPTIONS, getTemplateType } from '@/utils/constants'
import { validateMessage, validateRecipientName } from '@/utils/validation'
import Input from '@/components/common/Input.vue'
import Button from '@/components/common/Button.vue'

const emit = defineEmits(['next', 'previous'])

const store = useDeclarationStore()
const declaration = computed(() => store.currentDeclaration)

const musicOptions = MUSIC_OPTIONS

const popularEmojis = computed(() => {
  const type = getTemplateType(declaration.value.template)
  return EMOJI_SUGGESTIONS[type] || EMOJI_SUGGESTIONS.default
})

const errors = ref({
  senderName: '',
  recipientName: '',
  message: ''
})

const starterApplied = ref(false)

// Amorces adaptées au template choisi, avec le prénom du destinataire injecté.
const starters = computed(() => {
  const type = getTemplateType(declaration.value.template)
  const pool = MESSAGE_STARTERS[type] || MESSAGE_STARTERS.love
  const name = declaration.value.recipientName?.trim() || 'toi'

  return pool.map((text) => text.replaceAll('{name}', name))
})

function useStarter(text) {
  declaration.value.message = text
  starterApplied.value = true
}

function addEmoji(emoji) {
  if (declaration.value.emojis.length < 5) {
    declaration.value.emojis.push(emoji)
  }
}

function removeEmoji(index) {
  declaration.value.emojis.splice(index, 1)
}

function getMusicName(musicId) {
  const music = musicOptions.find(m => m.id === musicId)
  return music ? music.name : ''
}

function validateForm() {
  errors.value = {
    senderName: '',
    recipientName: '',
    message: ''
  }

  let isValid = true

  // Le champ était marqué `required` sans jamais être validé.
  if (!declaration.value.isAnonymous && !declaration.value.senderName?.trim()) {
    errors.value.senderName = 'Indique ton prénom (ou coche « Rester anonyme »)'
    isValid = false
  }

  if (!validateRecipientName(declaration.value.recipientName)) {
    errors.value.recipientName = 'Le prénom doit contenir au moins 2 caractères'
    isValid = false
  }

  if (!validateMessage(declaration.value.message, 20)) {
    errors.value.message = 'Le message doit contenir au moins 20 caractères'
    isValid = false
  }

  return isValid
}

function handleNext() {
  if (validateForm()) {
    emit('next')
  }
}
</script>
