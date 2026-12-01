import { onBeforeUnmount, onMounted, ref } from 'vue'

const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Préférence « réduire les animations » du système, suivie en direct.
 * La valeur est lue dès le setup : un template peut décider de lancer
 * (ou non) son animation sans attendre le montage.
 */
export function useReducedMotion() {
  const media = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia(QUERY)
    : null
  const reduced = ref(media?.matches ?? false)

  const update = () => {
    reduced.value = media.matches
  }

  onMounted(() => media?.addEventListener('change', update))
  onBeforeUnmount(() => media?.removeEventListener('change', update))

  return reduced
}
