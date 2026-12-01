import { defineAsyncComponent } from 'vue'

/**
 * Source unique : identifiant de template → composant.
 *
 * Chaque template est chargé à la demande : le destinataire ne télécharge que
 * celui de sa déclaration. Les templates saisonniers restent ici toute
 * l'année, pour que les déclarations déjà envoyées s'affichent toujours.
 */
const LOADERS = {
  game: () => import('./GameOverTemplate.vue'),
  playlist: () => import('./PlaylistTemplate.vue'),
  swipe: () => import('./SwipeRightTemplate.vue'),
  chat: () => import('./ChatTemplate.vue'),
  graffiti: () => import('./GraffitiTemplate.vue'),
  quick: () => import('./QuickVibeTemplate.vue'),
  friend: () => import('./FriendTemplate.vue'),
  apology: () => import('./ApologyTemplate.vue'),
  pro: () => import('./ComplimentProTemplate.vue'),
  truthdare: () => import('./TruthDareTemplate.vue'),
  birthday: () => import('./BirthdayTemplate.vue'),
  scratch: () => import('./ScratchCardTemplate.vue'),
  snowglobe: () => import('./SnowGlobeTemplate.vue'),
  midnight: () => import('./MidnightTemplate.vue')
}

const FALLBACK_ID = 'quick'

const components = new Map()

export const TEMPLATE_IDS = Object.keys(LOADERS)

export function resolveTemplate(id) {
  const key = Object.hasOwn(LOADERS, id) ? id : FALLBACK_ID

  if (!components.has(key)) {
    components.set(key, defineAsyncComponent(LOADERS[key]))
  }

  return components.get(key)
}
