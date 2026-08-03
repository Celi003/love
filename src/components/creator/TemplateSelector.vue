<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-4xl font-bold mb-4">Choisis ton style 🎨</h2>
      <p class="text-gray-400">Sélectionne le template qui te correspond</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="template in templates"
        :key="template.id"
        @click="selectTemplate(template.id)"
        :class="[
          'card card-interactive cursor-pointer relative overflow-hidden group',
          selectedTemplate === template.id ? 'ring-4 ring-violet-electric' : ''
        ]"
      >
        <!-- Gradient Background -->
        <div 
          :class="[
            'absolute inset-0 bg-gradient-to-br opacity-20 group-hover:opacity-30 transition-opacity',
            template.color
          ]"
        ></div>

        <!-- Content -->
        <div class="relative z-10">
          <div class="text-6xl mb-4 group-hover:scale-110 transition-transform">
            {{ template.icon }}
          </div>
          
          <h3 class="font-bold text-2xl mb-2">{{ template.name }}</h3>
          <p class="text-gray-400 text-sm mb-4">{{ template.description }}</p>

          <!-- Selection Indicator -->
          <div 
            v-if="selectedTemplate === template.id"
            class="absolute top-4 right-4 bg-violet-electric rounded-full p-2"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex justify-center gap-4 pt-8">
      <Button 
        variant="secondary"
        @click="$router.push('/')"
      >
        ← Retour
      </Button>
      
      <Button 
        variant="primary"
        :disabled="!selectedTemplate"
        @click="handleNext"
      >
        Suivant →
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDeclarationStore } from '@/stores/declaration'
import { TEMPLATES } from '@/utils/constants'
import Button from '@/components/common/Button.vue'

const emit = defineEmits(['next'])

const store = useDeclarationStore()
const templates = TEMPLATES

const selectedTemplate = computed({
  get: () => store.currentDeclaration.template,
  set: (value) => store.currentDeclaration.template = value
})

function selectTemplate(templateId) {
  selectedTemplate.value = templateId
}

function handleNext() {
  if (selectedTemplate.value) {
    emit('next')
  }
}
</script>
