<template>
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="visible"
        :class="[
          'fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-2xl max-w-sm',
          'glassmorphism border',
          typeClasses
        ]"
        :role="type === 'error' ? 'alert' : 'status'"
        aria-live="polite"
      >
        <div class="flex items-start space-x-3">
          <span class="text-2xl" aria-hidden="true">{{ icon }}</span>
          <div class="flex-1">
            <p class="font-semibold">{{ message }}</p>
          </div>
          <button
            type="button"
            @click="close"
            class="p-1 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Fermer la notification"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'info', // success, error, warning, info
    validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
  },
  duration: {
    type: Number,
    default: 3000
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const visible = ref(props.show)

const icon = computed(() => {
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  }
  return icons[props.type]
})

const typeClasses = computed(() => {
  const classes = {
    success: 'border-green-500/50 bg-green-500/10',
    error: 'border-red-500/50 bg-red-500/10',
    warning: 'border-yellow-500/50 bg-yellow-500/10',
    info: 'border-blue-500/50 bg-blue-500/10'
  }
  return classes[props.type]
})

let timeout = null

watch(() => props.show, (show) => {
  visible.value = show
  if (show && props.duration > 0) {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      close()
    }, props.duration)
  }
})

function close() {
  visible.value = false
  if (timeout) clearTimeout(timeout)
  emit('close')
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>
