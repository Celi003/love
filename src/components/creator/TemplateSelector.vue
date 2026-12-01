<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-3xl sm:text-4xl font-bold mb-4">Choisis ton style 🎨</h2>
      <p class="text-gray-400">Sélectionne le template qui te correspond</p>
    </div>

    <section v-if="season" aria-labelledby="season-title" class="space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="season-title" class="font-fraunces italic font-normal text-2xl sm:text-3xl">
          {{ season.label }}
        </h3>
        <p class="text-sm text-gray-400">Disponible {{ season.endLabel }}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <button
          v-for="template in seasonalTemplates"
          :key="template.id"
          type="button"
          class="seasonal-card"
          :class="[`cover-${template.id}`, { 'is-selected': selectedTemplate === template.id }]"
          :aria-pressed="selectedTemplate === template.id"
          @click="selectedTemplate = template.id"
        >
          <span class="seasonal-badge">Nouveau</span>
          <span class="text-4xl sm:text-5xl" aria-hidden="true">{{ template.icon }}</span>
          <span class="font-fraunces text-2xl sm:text-3xl">{{ template.name }}</span>
          <span class="text-sm opacity-80">{{ template.description }}</span>
        </button>
      </div>
    </section>

    <section :aria-label="season ? 'Tous les styles' : undefined" class="space-y-4">
      <h3 v-if="season" class="text-xl font-bold">Tous les styles</h3>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          v-for="template in regularTemplates"
          :key="template.id"
          type="button"
          :aria-pressed="selectedTemplate === template.id"
          :class="[
            'card card-interactive text-left relative overflow-hidden group',
            selectedTemplate === template.id ? 'ring-4 ring-violet-electric' : ''
          ]"
          @click="selectedTemplate = template.id"
        >
          <div
            :class="[
              'absolute inset-0 bg-gradient-to-br opacity-20 group-hover:opacity-30 transition-opacity',
              template.color
            ]"
            aria-hidden="true"
          ></div>

          <div class="relative z-10">
            <div class="text-6xl mb-4 group-hover:scale-110 transition-transform" aria-hidden="true">
              {{ template.icon }}
            </div>
            <h4 class="font-bold text-2xl mb-2">{{ template.name }}</h4>
            <p class="text-gray-400 text-sm mb-4">{{ template.description }}</p>

            <div
              v-if="selectedTemplate === template.id"
              class="absolute top-0 right-0 bg-violet-electric rounded-full p-2"
              aria-hidden="true"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </button>
      </div>
    </section>

    <div class="flex justify-center gap-4 pt-8">
      <Button variant="secondary" @click="$router.push('/')">
        ← Retour
      </Button>

      <Button variant="primary" :disabled="!selectedTemplate" @click="handleNext">
        Suivant →
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDeclarationStore } from '@/stores/declaration'
import { availableTemplates } from '@/utils/constants'
import { SEASONS } from '@/utils/seasons'
import Button from '@/components/common/Button.vue'

const emit = defineEmits(['next'])

const store = useDeclarationStore()

const templates = availableTemplates()
const seasonalTemplates = templates.filter((template) => template.season)
const regularTemplates = templates.filter((template) => !template.season)
const season = seasonalTemplates.length ? SEASONS[seasonalTemplates[0].season] : null

const selectedTemplate = computed({
  get: () => store.currentDeclaration.template,
  set: (value) => {
    store.currentDeclaration.template = value
  }
})

function handleNext() {
  if (selectedTemplate.value) emit('next')
}
</script>

<style scoped>
.seasonal-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  min-height: 12rem;
  padding: 1.5rem;
  border-radius: 1.25rem;
  text-align: left;
  color: #f4ecdd;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.seasonal-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
}

.seasonal-card.is-selected {
  outline: 3px solid #e3b65b;
  outline-offset: 3px;
}

.seasonal-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-family: 'Space Grotesk', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #1b1208;
  background: #e3b65b;
}

.cover-snowglobe {
  border: 1px solid rgba(227, 182, 91, 0.4);
  background:
    radial-gradient(1.5px 1.5px at 18% 30%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 42% 14%, #fff, transparent),
    radial-gradient(2px 2px at 70% 44%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 86% 22%, #fff, transparent),
    radial-gradient(2px 2px at 30% 70%, #fff, transparent),
    radial-gradient(120% 90% at 50% 0%, #17463a, #0b1f1a 65%);
}

.cover-midnight {
  border: 1px solid rgba(242, 212, 155, 0.35);
  background:
    radial-gradient(70% 60% at 50% 120%, rgba(200, 155, 60, 0.5), transparent 70%),
    linear-gradient(180deg, #0a0f24, #141c3d);
}
</style>
