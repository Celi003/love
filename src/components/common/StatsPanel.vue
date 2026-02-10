<template>
  <div class="card p-6">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-2xl font-bold">📊 Statistiques détaillées</h3>
      <select 
        v-model="selectedPeriod" 
        @change="loadStats"
        class="input-field px-4 py-2"
      >
        <option value="day">Aujourd'hui</option>
        <option value="week">Cette semaine</option>
        <option value="month">Ce mois</option>
        <option value="year">Cette année</option>
      </select>
    </div>

    <div v-if="loading" class="text-center py-8">
      <div class="animate-spin text-4xl mb-4">⏳</div>
      <p class="text-gray-400">Chargement des statistiques...</p>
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
          <div class="text-3xl font-bold text-pink-400">{{ stats.successRate }}%</div>
          <div class="text-sm text-gray-400 mt-1">Taux de succès</div>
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
      <div v-if="stats.responseStats">
        <h4 class="text-xl font-bold mb-4">💬 Types de réponses</h4>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="bg-pink-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2">❤️</div>
            <div class="text-2xl font-bold">{{ stats.responseStats.positive }}</div>
            <div class="text-xs text-gray-400">Positives</div>
          </div>

          <div class="bg-purple-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2">💭</div>
            <div class="text-2xl font-bold">{{ stats.responseStats.thinking }}</div>
            <div class="text-xs text-gray-400">Réflexion</div>
          </div>

          <div class="bg-blue-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2">😊</div>
            <div class="text-2xl font-bold">{{ stats.responseStats.friends }}</div>
            <div class="text-xs text-gray-400">Amitié</div>
          </div>

          <div class="bg-orange-500/10 rounded-xl p-4 text-center">
            <div class="text-3xl mb-2">💌</div>
            <div class="text-2xl font-bold">{{ stats.responseStats.custom }}</div>
            <div class="text-xs text-gray-400">Personnalisées</div>
          </div>
        </div>
      </div>

      <!-- Temps de réponse -->
      <div v-if="stats.averageResponseTime > 0" class="bg-white/5 rounded-xl p-4 text-center">
        <div class="text-gray-400 text-sm mb-1">⚡ Temps de réponse moyen</div>
        <div class="text-2xl font-bold text-cyan-bright">{{ stats.averageResponseTime }}h</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { fetchStats, fetchTopTemplates } from '@/services/api'
import { TEMPLATES } from '@/utils/constants'
import { applyStatsBoost } from '@/utils/statsBooster'

const selectedPeriod = ref('week')
const loading = ref(true)
const stats = ref({
  totalDeclarations: 0,
  openRate: 0,
  responseRate: 0,
  successRate: 0,
  averageResponseTime: 0,
  responseStats: {
    positive: 0,
    thinking: 0,
    friends: 0,
    custom: 0
  }
})

const topTemplates = ref([])
let statsInterval = null

onMounted(() => {
  loadStats()
  
  // Actualiser les stats toutes les minutes
  statsInterval = setInterval(() => {
    loadStats()
  }, 60000) // 60000ms = 1 minute
})

onUnmounted(() => {
  // Nettoyer l'intervalle
  if (statsInterval) {
    clearInterval(statsInterval)
  }
})

async function loadStats() {
  loading.value = true
  try {
    const [statsData, templatesData] = await Promise.all([
      fetchStats(),
      fetchTopTemplates()
    ])
    
    const boostedStats = applyStatsBoost(statsData)
    stats.value = boostedStats
    topTemplates.value = templatesData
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
