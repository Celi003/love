<template>
  <div class="card p-6">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-2xl font-bold">📊 Statistiques détaillées</h3>
    </div>

    <div v-if="loading" class="text-center py-8">
      <div class="animate-spin text-4xl mb-4" aria-hidden="true">⏳</div>
      <p class="text-gray-400">Chargement des statistiques...</p>
    </div>

    <div v-else-if="stats.isEmpty" class="text-center py-8">
      <div class="text-4xl mb-4" aria-hidden="true">🌱</div>
      <p class="text-gray-400">Pas encore de données. Les stats arrivent avec les premières déclarations.</p>
    </div>

    <div v-else class="space-y-6">
      <!-- Métriques principales -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-violet-electric/10 rounded-xl p-4 text-center">
          <div class="text-3xl font-bold text-gradient">{{ stats.totalDeclarations }}</div>
          <div class="text-sm text-gray-400 mt-1">Déclarations</div>
        </div>

        <div class="bg-green-500/10 rounded-xl p-4 text-center">
          <div class="text-3xl font-bold text-green-400">{{ stats.openRate }}%</div>
          <div class="text-sm text-gray-400 mt-1">Taux d'ouverture</div>
        </div>

        <div class="bg-blue-500/10 rounded-xl p-4 text-center">
          <div class="text-3xl font-bold text-blue-400">{{ stats.responseRate }}%</div>
          <div class="text-sm text-gray-400 mt-1">Taux de réponse</div>
        </div>

        <div class="bg-pink-500/10 rounded-xl p-4 text-center">
          <div class="text-3xl font-bold text-pink-400">
            <span v-if="stats.hasMeaningfulSuccessRate">{{ stats.successRate }}%</span>
            <span v-else class="text-xl text-gray-400">—</span>
          </div>
          <div class="text-sm text-gray-400 mt-1">Réponses positives</div>
        </div>
      </div>

      <!-- Templates populaires -->
      <div v-if="topTemplates.length > 0">
        <h4 class="text-xl font-bold mb-4">🏆 Templates les plus utilisés</h4>
        <div class="space-y-3">
          <div 
            v-for="(template, index) in topTemplates" 
            :key="template.template"
            class="flex items-center justify-between bg-white/5 rounded-xl p-4"
          >
            <div class="flex items-center space-x-3">
              <div class="text-2xl">{{ getTemplateIcon(template.template) }}</div>
              <div>
                <div class="font-semibold">{{ getTemplateName(template.template) }}</div>
                <div class="text-sm text-gray-400">{{ template.count }} utilisations</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-lg font-bold text-green-400">{{ template.successRate }}%</div>
              <div class="text-xs text-gray-400">succès</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Répartition des réponses -->
      <div>
        <h4 class="text-xl font-bold mb-4">💬 Types de réponses</h4>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="bg-pink-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2" aria-hidden="true">❤️</div>
            <div class="text-2xl font-bold">{{ responseCounts.positive }}</div>
            <div class="text-xs text-gray-400">Positives</div>
          </div>

          <div class="bg-purple-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2" aria-hidden="true">💭</div>
            <div class="text-2xl font-bold">{{ responseCounts.thinking }}</div>
            <div class="text-xs text-gray-400">Réflexion</div>
          </div>

          <div class="bg-blue-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2" aria-hidden="true">😊</div>
            <div class="text-2xl font-bold">{{ responseCounts.friends }}</div>
            <div class="text-xs text-gray-400">Amitié</div>
          </div>

          <div class="bg-orange-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2" aria-hidden="true">💌</div>
            <div class="text-2xl font-bold">{{ responseCounts.custom }}</div>
            <div class="text-xs text-gray-400">Personnalisées</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { fetchStats, fetchTopTemplates } from '@/services/api'
import { TEMPLATES } from '@/utils/constants'
import { normalizeStats } from '@/utils/stats'

const loading = ref(true)
const stats = ref(normalizeStats({}))
const responseCounts = ref({
  positive: 0,
  thinking: 0,
  friends: 0,
  custom: 0
})

const topTemplates = ref([])
let statsInterval = null

onMounted(() => {
  loadStats()

  // Actualiser toutes les 5 minutes
  statsInterval = setInterval(loadStats, 5 * 60 * 1000)
})

onUnmounted(() => {
  if (statsInterval) {
    clearInterval(statsInterval)
  }
})

async function loadStats() {
  try {
    const [statsData, templatesData] = await Promise.all([
      fetchStats(),
      fetchTopTemplates()
    ])

    stats.value = normalizeStats(statsData)
    topTemplates.value = templatesData

    // Le backend renvoie une liste [{responseType, count}] : on l'aplatit.
    const counts = { positive: 0, thinking: 0, friends: 0, custom: 0 }
    for (const item of statsData.responseStats || []) {
      if (item.responseType in counts) {
        counts[item.responseType] = item.count || 0
      }
    }
    responseCounts.value = counts
  } catch (error) {
    console.error('Error loading stats:', error)
  } finally {
    loading.value = false
  }
}

function getTemplateIcon(templateId) {
  const template = TEMPLATES.find(t => t.id === templateId)
  return template?.icon || '🎨'
}

function getTemplateName(templateId) {
  const template = TEMPLATES.find(t => t.id === templateId)
  return template?.name || templateId
}
</script>
