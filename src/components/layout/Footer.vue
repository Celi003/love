<template>
  <footer class="bg-dark-secondary border-t border-white/10 py-12 mt-20">
    <div class="container mx-auto px-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <!-- Logo et description -->
        <div>
          <div class="flex items-center space-x-2 mb-4">
            <span class="text-3xl">💘</span>
            <span class="text-2xl font-bold text-gradient">Shoot.love</span>
          </div>
          <p class="text-gray-400 text-sm">
            L'amour en mode fun. Déclare ta flamme sans stress.
          </p>
        </div>

        <!-- Liens -->
        <div>
          <h3 class="font-bold mb-4">Liens rapides</h3>
          <ul class="space-y-2 text-sm text-gray-400">
            <li>
              <router-link to="/" class="hover:text-magenta transition-colors">
                Accueil
              </router-link>
            </li>
            <li>
              <router-link to="/create" class="hover:text-magenta transition-colors">
                Créer une déclaration
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h3 class="font-bold mb-4">Contact</h3>
          <ul class="space-y-2 text-sm text-gray-400">
            <li>
              <a
                :href="`mailto:${CONTACT_EMAIL}?subject=Contact%20Shoot.love`"
                class="hover:text-magenta transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-electric"
              >
                {{ CONTACT_EMAIL }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 pt-8 border-t border-white/10 text-center text-sm text-gray-400">
        <p>Fait avec ❤️ par Shoot.love &copy; {{ currentYear }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { CONTACT_EMAIL } from '@/utils/constants'

const currentYear = computed(() => new Date().getFullYear())
</script>
