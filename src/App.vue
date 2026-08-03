<template>
  <div id="app" class="min-h-screen">
    <!-- Lien d'évitement : première tabulation, invisible sinon. -->
    <a
      href="#main-content"
      class="sr-only-focusable fixed top-4 left-4 z-[100] bg-violet-electric text-white px-4 py-2 rounded-lg font-semibold"
    >
      Aller au contenu
    </a>

    <RouterView />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
</script>
