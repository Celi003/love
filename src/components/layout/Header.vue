<template>
  <header class="fixed top-0 left-0 right-0 z-50 glassmorphism">
    <div class="container mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <router-link to="/" class="flex items-center space-x-2 group rounded">
          <span class="text-3xl" aria-hidden="true">💘</span>
          <span class="text-2xl font-bold text-gradient">Shoot.love</span>
        </router-link>

        <nav class="hidden md:flex items-center space-x-6" aria-label="Navigation principale">
          <router-link to="/" class="hover:text-magenta transition-colors rounded">
            Accueil
          </router-link>
          <router-link to="/create" class="btn-primary">
            Créer ma déclaration ✨
          </router-link>
        </nav>

        <!-- Mobile menu button -->
        <button
          type="button"
          @click="toggleMobileMenu"
          class="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
          :aria-expanded="mobileMenuOpen"
          aria-controls="mobile-menu"
          :aria-label="mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile menu -->
      <transition name="slide-fade">
        <nav
          v-if="mobileMenuOpen"
          id="mobile-menu"
          class="md:hidden mt-4 pb-4 space-y-3"
          aria-label="Navigation mobile"
        >
          <router-link
            to="/"
            class="block py-2 hover:text-magenta transition-colors rounded"
            @click="closeMobileMenu"
          >
            Accueil
          </router-link>
          <router-link
            to="/create"
            class="block btn-primary text-center"
            @click="closeMobileMenu"
          >
            Créer ma déclaration ✨
          </router-link>
        </nav>
      </transition>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'

const mobileMenuOpen = ref(false)

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
</style>
