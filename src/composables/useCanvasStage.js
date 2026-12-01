import { onBeforeUnmount, onMounted } from 'vue'

// Au-delà de 2, la netteté gagnée ne vaut pas le coût en pixels sur mobile.
const MAX_PIXEL_RATIO = 2
// Un onglet revenu au premier plan ne doit pas rattraper 10 s de simulation.
const MAX_FRAME_SECONDS = 1 / 20

/**
 * Canvas net sur écrans haute densité, redimensionné avec son conteneur,
 * avec une boucle d'animation mise en pause quand l'onglet est masqué.
 *
 * Le canvas doit avoir une taille CSS qui ne dépend pas de ses pixels
 * internes (par exemple `position: absolute; inset: 0`) : sinon chaque
 * redimensionnement l'agrandit et la page se fige.
 *
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef
 * @param {{ onResize?: Function, onFrame?: Function }} hooks
 *   onResize(stage) après chaque changement de taille ;
 *   onFrame(stage, dt) à chaque image tant que la boucle tourne.
 */
export function useCanvasStage(canvasRef, { onResize, onFrame } = {}) {
  const stage = { ctx: null, width: 0, height: 0 }

  let observer = null
  let frameId = 0
  let lastTime = 0
  let running = false

  function resize() {
    const canvas = canvasRef.value
    if (!canvas || !stage.ctx) return

    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    if (width === stage.width && height === stage.height) return

    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    stage.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    stage.width = width
    stage.height = height

    onResize?.(stage)
  }

  function frame(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS) : 0
    lastTime = time
    onFrame?.(stage, dt)
    // `onFrame` peut avoir appelé stop() : dans ce cas on ne relance pas.
    frameId = running ? requestAnimationFrame(frame) : 0
  }

  function schedule() {
    if (running && !document.hidden && !frameId) {
      lastTime = 0
      frameId = requestAnimationFrame(frame)
    }
  }

  function unschedule() {
    cancelAnimationFrame(frameId)
    frameId = 0
  }

  function start() {
    running = true
    schedule()
  }

  function stop() {
    running = false
    unschedule()
  }

  function handleVisibility() {
    if (document.hidden) unschedule()
    else schedule()
  }

  onMounted(() => {
    stage.ctx = canvasRef.value.getContext('2d')
    observer = new ResizeObserver(resize)
    observer.observe(canvasRef.value)
    resize()
    document.addEventListener('visibilitychange', handleVisibility)
  })

  onBeforeUnmount(() => {
    stop()
    observer?.disconnect()
    document.removeEventListener('visibilitychange', handleVisibility)
  })

  return { stage, start, stop }
}
