<template>
  <div class="min-h-screen">
    <Header />
    
    <main class="pt-24 pb-12">
      <!-- Hero Section -->
      <section class="container mx-auto px-4 mb-20">
        <div class="text-center relative">
          <!-- Animation Background -->
          <div class="absolute inset-0 -z-10 overflow-hidden">
            <div class="floating-hearts">
              <span class="heart" v-for="i in 20" :key="i" :style="getHeartStyle(i)">💘</span>
            </div>
          </div>

          <h1 class="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Déclare ta flemme <br />
            <span class="text-gradient">sans stress 💘</span>
          </h1>

          <p class="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Envoie ta déclaration d'amour de manière unique.<br />
            <span class="text-orange-coral font-bold">200F CFA</span> pour shooter ton shot 🎯
          </p>

          <div class="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              variant="primary" 
              size="lg"
              @click="$router.push('/create')"
              class="animate-pulse-glow"
            >
              Créer ma déclaration ✨
            </Button>
          </div>

          <!-- Live Stats -->
          <div class="glassmorphism rounded-2xl p-6 max-w-md mx-auto border border-violet-electric/30">
            <div class="flex items-center justify-center space-x-2 mb-2">
              <span class="text-2xl">🔥</span>
              <span class="text-3xl font-bold font-space text-gradient">{{ stats.todayCount }}</span>
            </div>
            <p class="text-sm text-gray-300">déclarations envoyées aujourd'hui</p>
            
            <div class="mt-4 pt-4 border-t border-white/10">
              <p class="text-lg">
                <span class="text-green-400 font-bold">{{ stats.successRate }}%</span> 
                <span class="text-gray-300">disent oui ! 💚</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- How It Works -->
      <section class="container mx-auto px-4 mb-20">
        <h2 class="text-4xl font-bold text-center mb-12">
          Comment ça marche ?
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            class="card text-center group"
          >
            <div class="text-6xl mb-4 group-hover:scale-110 transition-transform">
              {{ step.icon }}
            </div>
            <div class="text-violet-electric font-bold text-lg mb-2">
              Étape {{ index + 1 }}
            </div>
            <h3 class="font-bold text-xl mb-2">{{ step.title }}</h3>
            <p class="text-gray-400 text-sm">{{ step.description }}</p>
          </div>
        </div>
      </section>

      <!-- Templates Preview -->
      <section class="container mx-auto px-4 mb-20">
        <h2 class="text-4xl font-bold text-center mb-4">
          6 façons uniques de te déclarer
        </h2>
        <p class="text-gray-400 text-center mb-12">
          Choisis le style qui te correspond
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            v-for="template in templates" 
            :key="template.id"
            class="card group cursor-pointer"
            @click="$router.push('/create')"
          >
            <div class="text-5xl mb-4 group-hover:scale-110 transition-transform">
              {{ template.icon }}
            </div>
            <h3 class="font-bold text-xl mb-2">{{ template.name }}</h3>
            <p class="text-gray-400 text-sm">{{ template.description }}</p>
          </div>
        </div>
      </section>

      <!-- Fun Stats -->
      <section class="container mx-auto px-4 mb-20">
        <div class="glassmorphism rounded-3xl p-8 border border-violet-electric/30">
          <h2 class="text-3xl font-bold text-center mb-8">
            📊 Quelques stats fun
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="text-center">
              <div class="text-4xl font-bold text-gradient mb-2">
                {{ stats.totalDeclarations }}
              </div>
              <p class="text-gray-400">déclarations envoyées</p>
            </div>

            <div class="text-center">
              <div class="text-4xl font-bold text-gradient mb-2">
                {{ stats.successRate }}%
              </div>
              <p class="text-gray-400">taux de succès</p>
            </div>

            <div class="text-center">
              <div class="text-4xl font-bold text-gradient mb-2">
                200 F CFA
              </div>
              <p class="text-gray-400">prix unique</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Final -->
      <section class="container mx-auto px-4 text-center">
        <div class="bg-gradient-to-r from-magenta via-violet-electric to-cyan-bright p-1 rounded-3xl max-w-3xl mx-auto">
          <div class="bg-dark-bg rounded-3xl p-12">
            <h2 class="text-4xl font-bold mb-4">
              Prêt(e) à shooter ton shot ? 🎯
            </h2>
            <p class="text-gray-300 mb-8 text-lg">
              Rejoins les {{ stats.todayCount }} personnes qui ont osé aujourd'hui
            </p>
            <Button 
              variant="primary" 
              size="lg"
              @click="$router.push('/create')"
            >
              C'est parti ! 🚀
            </Button>
          </div>
        </div>
      </section>
    </main>

    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import Button from '@/components/common/Button.vue'
import { TEMPLATES } from '@/utils/constants'
import { fetchStats } from '@/services/api'
import { applyStatsBoost } from '@/utils/statsBooster'

const templates = TEMPLATES

const steps = [
  {
    icon: '🎨',
    title: 'Choisis ton style',
    description: 'Sélectionne parmi 6 templates uniques'
  },
  {
    icon: '✍️',
    title: 'Personnalise',
    description: 'Écris ton message, ajoute une photo et de la musique'
  },
  {
    icon: '💳',
    title: 'Paie 200F',
    description: 'Paiement sécurisé par MoneyFusion'
  },
  {
    icon: '📤',
    title: 'Envoie !',
    description: 'Par WhatsApp, email ou lien direct'
  }
]

// Stats en temps réel
const stats = ref({
  todayCount: 0,
  successRate: 0,
  totalDeclarations: 0
})

const loading = ref(true)
let statsInterval = null

// Charger les statistiques au montage
onMounted(async () => {
  await loadStats()
  animateCounter()
  
  // Actualiser les stats toutes les minutes
  statsInterval = setInterval(async () => {
    await loadStats()
  }, 60000) // 60000ms = 1 minute
})

onUnmounted(() => {
  // Nettoyer l'intervalle
  if (statsInterval) {
    clearInterval(statsInterval)
  }
})

async function loadStats() {
  try {
    const realStats = await fetchStats()
    const boostedStats = applyStatsBoost(realStats)
    
    stats.value = {
      todayCount: boostedStats.todayCount,
      successRate: boostedStats.successRate,
      totalDeclarations: boostedStats.totalDeclarations
    }
    loading.value = false
  } catch (error) {
    console.error('Error loading stats:', error)
    loading.value = false
  }
}

function animateCounter() {
  const target = stats.value.todayCount
  if (target === 0) return
  
  const duration = 2000
  const start = Math.max(0, target - 50)
  const increment = (target - start) / (duration / 16)
  let current = start

  const timer = setInterval(() => {
    current += increment
    if (current >= target) {
      stats.value.todayCount = target
      clearInterval(timer)
    } else {
      stats.value.todayCount = Math.floor(current)
    }
  }, 16)
}

function getHeartStyle(index) {
  const randomX = Math.random() * 100
  const randomDelay = Math.random() * 5
  const randomDuration = 3 + Math.random() * 2
  
  return {
    left: `${randomX}%`,
    animationDelay: `${randomDelay}s`,
    animationDuration: `${randomDuration}s`
  }
}
</script>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 1s ease-out;
}

.floating-hearts {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.heart {
  position: absolute;
  font-size: 2rem;
  opacity: 0.3;
  animation: float-up 5s infinite ease-in-out;
}

@keyframes float-up {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.3;
  }
  90% {
    opacity: 0.3;
  }
  100% {
    transform: translateY(-100px) rotate(360deg);
    opacity: 0;
  }
}
</style>
