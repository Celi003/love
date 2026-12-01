<template>
  <div class="min-h-screen">
    <Header />
    
    <main id="main-content" class="pt-24 pb-12">
      <!-- Hero Section -->
      <section class="container mx-auto px-4 mb-20">
        <div class="text-center relative">
          <!-- Animation Background -->
          <div class="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div class="floating-hearts">
              <span v-for="(style, i) in heartStyles" :key="i" class="heart" :style="style">💘</span>
            </div>
          </div>

          <h1 class="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Déclare ta flamme <br />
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
            <!-- Volume suffisant : on montre les vrais chiffres -->
            <template v-if="stats.hasMeaningfulVolume">
              <div class="flex items-center justify-center space-x-2 mb-2">
                <span class="text-2xl" aria-hidden="true">🔥</span>
                <span class="text-3xl font-bold font-space text-gradient">
                  {{ formatCount(stats.todayCount) }}
                </span>
              </div>
              <p class="text-sm text-gray-300">déclarations envoyées aujourd'hui</p>

              <div v-if="stats.hasMeaningfulSuccessRate" class="mt-4 pt-4 border-t border-white/10">
                <p class="text-lg">
                  <span class="text-green-400 font-bold">{{ stats.successRate }}%</span>
                  <span class="text-gray-300"> de réponses positives 💚</span>
                </p>
              </div>
              <div v-else-if="stats.openRate > 0" class="mt-4 pt-4 border-t border-white/10">
                <p class="text-lg">
                  <span class="text-cyan-bright font-bold">{{ stats.openRate }}%</span>
                  <span class="text-gray-300"> des déclarations sont ouvertes 👀</span>
                </p>
              </div>
            </template>

            <!-- Peu ou pas de volume : signal honnête plutôt que chiffre gonflé -->
            <template v-else>
              <div class="flex items-center justify-center space-x-2 mb-2">
                <span class="text-2xl" aria-hidden="true">🚀</span>
                <span class="text-xl font-bold font-space text-gradient">
                  Les tout débuts
                </span>
              </div>
              <p class="text-sm text-gray-300">
                Sois parmi les premiers à oser. Ça commence maintenant.
              </p>
            </template>
          </div>
        </div>
      </section>

      <!-- Édition saisonnière (n'apparaît que pendant sa fenêtre) -->
      <section v-if="seasonalTemplates.length" class="container mx-auto px-4 mb-20" aria-labelledby="season-title">
        <div class="festive-band">
          <div>
            <p class="festive-eyebrow">{{ season.label }} · {{ season.endLabel }}</p>
            <h2 id="season-title" class="font-fraunces font-normal text-3xl md:text-5xl leading-tight mb-4">
              Noël et le Nouvel An ont <em>leur</em> carte
            </h2>
            <p class="text-base md:text-lg opacity-80 max-w-xl">
              Une boule à neige à secouer, un compte à rebours jusqu'à minuit.
              Tu choisis, tu écris, et la magie fait le reste.
            </p>
          </div>

          <div class="flex flex-col gap-3 self-center">
            <router-link
              v-for="template in seasonalTemplates"
              :key="template.id"
              :to="{ path: '/create', query: { template: template.id } }"
              class="festive-chip"
            >
              <span class="text-2xl" aria-hidden="true">{{ template.icon }}</span>
              <span class="flex-1 font-semibold">{{ template.name }}</span>
              <span aria-hidden="true">→</span>
            </router-link>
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
            <div class="text-6xl mb-4 group-hover:scale-110 transition-transform" aria-hidden="true">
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
          {{ templates.length }} façons uniques de te déclarer
        </h2>
        <p class="text-gray-400 text-center mb-12">
          Choisis le style qui te correspond
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            v-for="template in templates"
            :key="template.id"
            type="button"
            class="card card-interactive group text-left"
            @click="$router.push({ path: '/create', query: { template: template.id } })"
          >
            <div class="text-5xl mb-4 group-hover:scale-110 transition-transform" aria-hidden="true">
              {{ template.icon }}
            </div>
            <h3 class="font-bold text-xl mb-2">{{ template.name }}</h3>
            <p class="text-gray-400 text-sm">{{ template.description }}</p>
          </button>
        </div>
      </section>

      <!-- Fun Stats -->
      <section v-if="stats.hasMeaningfulVolume" class="container mx-auto px-4 mb-20">
        <div class="glassmorphism rounded-3xl p-8 border border-violet-electric/30">
          <h2 class="text-3xl font-bold text-center mb-8">
            📊 Quelques stats
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="text-center">
              <div class="text-4xl font-bold text-gradient mb-2">
                {{ formatCount(stats.totalDeclarations) }}
              </div>
              <p class="text-gray-400">déclarations envoyées</p>
            </div>

            <div class="text-center">
              <div class="text-4xl font-bold mb-2">
                {{ stats.openRate }}%
              </div>
              <p class="text-gray-400">taux d'ouverture</p>
            </div>

            <div class="text-center">
              <div class="text-4xl font-bold mb-2">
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
              {{ ctaSubtitle }}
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import Button from '@/components/common/Button.vue'
import { availableTemplates } from '@/utils/constants'
import { SEASONS } from '@/utils/seasons'
import { fetchStats } from '@/services/api'
import { normalizeStats, formatCount } from '@/utils/stats'

const templates = availableTemplates()
const seasonalTemplates = templates.filter((template) => template.season)
const season = seasonalTemplates.length ? SEASONS[seasonalTemplates[0].season] : null

const steps = [
  {
    icon: '🎨',
    title: 'Choisis ton style',
    description: `Sélectionne parmi ${templates.length} templates uniques`
  },
  {
    icon: '✍️',
    title: 'Personnalise',
    description: 'Écris ton message et ajoute de la musique'
  },
  {
    icon: '💳',
    title: 'Paie 200F',
    description: 'Paiement sécurisé par LeekPay'
  },
  {
    icon: '📤',
    title: 'Envoie !',
    description: 'Par SMS, email ou lien direct'
  }
]

// Statistiques réelles (voir utils/stats.js : plus aucun gonflage artificiel)
const stats = ref(normalizeStats({}))
const loading = ref(true)
let statsInterval = null

const ctaSubtitle = computed(() => {
  if (stats.value.hasMeaningfulVolume && stats.value.todayCount > 0) {
    return `Rejoins les ${formatCount(stats.value.todayCount)} personnes qui ont osé aujourd'hui`
  }
  return 'Une minute pour oser. Une réponse qui peut tout changer.'
})

onMounted(async () => {
  await loadStats()

  // Actualiser les stats toutes les 5 minutes (1 min était inutilement bavard)
  statsInterval = setInterval(loadStats, 5 * 60 * 1000)
})

onUnmounted(() => {
  if (statsInterval) {
    clearInterval(statsInterval)
  }
})

async function loadStats() {
  try {
    stats.value = normalizeStats(await fetchStats())
  } catch (error) {
    console.error('Error loading stats:', error)
    // On garde l'état « pas de volume » : jamais de chiffre inventé.
  } finally {
    loading.value = false
  }
}

// Tirées une seule fois : dans le rendu, les cœurs sautaient à chaque
// actualisation des statistiques.
const heartStyles = Array.from({ length: 20 }, () => ({
  left: `${Math.random() * 100}%`,
  animationDelay: `${Math.random() * 5}s`,
  animationDuration: `${3 + Math.random() * 2}s`
}))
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

.festive-band {
  display: grid;
  gap: 2rem;
  padding: 2rem;
  border-radius: 1.75rem;
  color: #f4ecdd;
  border: 1px solid rgba(227, 182, 91, 0.35);
  background:
    radial-gradient(1.5px 1.5px at 8% 20%, #fff, transparent),
    radial-gradient(2px 2px at 22% 70%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 35% 35%, #fff, transparent),
    radial-gradient(60% 80% at 100% 100%, rgba(200, 155, 60, 0.35), transparent 70%),
    linear-gradient(110deg, #0b1f1a 0%, #17463a 42%, #141c3d 62%, #0a0f24 100%);
}

@media (min-width: 768px) {
  .festive-band {
    grid-template-columns: 1.5fr 1fr;
    padding: 3rem;
  }
}

.festive-eyebrow {
  margin-bottom: 0.75rem;
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #e3b65b;
}

.festive-chip {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1.25rem;
  border-radius: 999px;
  border: 1px solid rgba(242, 212, 155, 0.4);
  background: rgba(255, 255, 255, 0.06);
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.festive-chip:hover {
  color: #0a0f24;
  background: #f2d49b;
  transform: translateX(4px);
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
