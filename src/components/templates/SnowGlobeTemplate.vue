<template>
  <section
    class="snowglobe relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 py-8 sm:px-10 sm:py-12"
    :aria-label="`Carte de Noël pour ${declaration.recipientName}`"
  >
    <div class="night-sky" aria-hidden="true"></div>

    <header class="relative text-center mb-6 sm:mb-8">
      <p class="eyebrow">Noël {{ christmasYear }} · rien que pour toi</p>
      <h2 class="font-fraunces italic font-normal text-3xl sm:text-5xl break-words">
        {{ declaration.recipientName }}
      </h2>
    </header>

    <div class="globe-stage relative mx-auto">
      <div
        class="globe"
        :class="{ 'is-wobbling': wobbling }"
        :style="{ '--tilt': `${tilt}deg` }"
        @pointerdown="startDrag"
        @pointermove="drag"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @pointerleave="endDrag"
      >
        <canvas ref="canvasEl" class="globe-canvas" aria-hidden="true"></canvas>
        <span class="glass-sheen" aria-hidden="true"></span>
      </div>
      <div class="globe-base" aria-hidden="true">
        <span class="plaque">Joyeux Noël</span>
      </div>
    </div>

    <div class="relative mt-6 sm:mt-8 text-center">
      <button type="button" class="shake-button" @click="shakeFromButton">
        {{ revealed ? 'Secouer encore' : 'Secoue la boule' }}
      </button>
      <p v-if="!revealed" class="hint">
        Fais-la glisser du doigt, secoue ton téléphone ou appuie sur le bouton.
        Quand la neige retombe, ta carte apparaît.
      </p>
    </div>

    <Transition name="card-rise">
      <article v-if="revealed" class="greeting-card relative mx-auto mt-10" aria-live="polite">
        <span class="stamp" aria-hidden="true">Noël<br />{{ christmasYear }}</span>
        <p class="card-to">Pour {{ declaration.recipientName }}</p>
        <p class="card-message font-fraunces">{{ declaration.message }}</p>
        <p v-if="emojis.length" class="card-emojis" aria-hidden="true">
          <span v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</span>
        </p>
        <p class="card-signature font-fraunces italic">{{ signature }}</p>
      </article>
    </Transition>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useCanvasStage } from '@/composables/useCanvasStage'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { createSnowGlobe } from './effects/snowGlobe'

const props = defineProps({
  declaration: {
    type: Object,
    required: true
  },
  previewMode: {
    type: Boolean,
    default: false
  }
})

// Environ deux bonnes secousses avant que la carte se dévoile...
const REVEAL_ENERGY = 1.6
// ...puis le temps de voir la neige tourbillonner.
const REVEAL_DELAY_MS = 2000
const MAX_TILT_DEGREES = 14
const MOTION_THRESHOLD = 14
const MOTION_COOLDOWN_MS = 300

const reducedMotion = useReducedMotion()
const scene = createSnowGlobe()
const canvasEl = ref(null)

// En prévisualisation, l'expéditeur voit directement la carte.
const revealed = ref(props.previewMode)
const wobbling = ref(false)
const tilt = ref(0)

let shakeEnergy = 0
let lastPointer = null
let wobbleTimer = 0
let revealTimer = 0
let lastMotionAt = 0
let listeningToMotion = false

const christmasYear = computed(() => {
  const date = props.declaration.createdAt ? new Date(props.declaration.createdAt) : new Date()
  // Ouverte en janvier, la carte parle du Noël qui vient de passer.
  return date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear()
})

const emojis = computed(() => props.declaration.emojis || [])

const signature = computed(() => {
  const name = !props.declaration.isAnonymous && props.declaration.senderName
  return name ? `Avec toute ma tendresse, ${name}` : 'Quelqu\'un qui pense fort à toi'
})

const { start, stop } = useCanvasStage(canvasEl, {
  onResize: ({ ctx, width, height }) => {
    scene.resize(width, height)
    scene.draw(ctx)
  },
  onFrame: ({ ctx }, dt) => {
    scene.step(dt)
    scene.draw(ctx)
    // Toute la neige est au sol : inutile de redessiner une image figée.
    if (scene.activity() === 0) stop()
  }
})

function agitate(strength) {
  shakeEnergy += strength

  if (reducedMotion.value) {
    // Sans animation, la secousse ne sert qu'à ouvrir la carte.
    revealed.value = true
    return
  }

  scene.shake(strength)
  start()

  if (!revealed.value && !revealTimer && shakeEnergy >= REVEAL_ENERGY) {
    revealTimer = window.setTimeout(() => {
      revealed.value = true
    }, REVEAL_DELAY_MS)
  }
}

function startDrag(event) {
  lastPointer = { x: event.clientX, y: event.clientY }
}

function drag(event) {
  if (!lastPointer) return

  const dx = event.clientX - lastPointer.x
  const dy = event.clientY - lastPointer.y
  lastPointer = { x: event.clientX, y: event.clientY }

  tilt.value = Math.max(-MAX_TILT_DEGREES, Math.min(MAX_TILT_DEGREES, tilt.value * 0.7 + dx * 0.5))

  const strength = Math.min(Math.hypot(dx, dy) / 70, 0.5)
  if (strength > 0.05) agitate(strength)
}

function endDrag() {
  lastPointer = null
  tilt.value = 0
}

function handleMotion(event) {
  const acceleration = event.acceleration
  if (!acceleration) return

  const force = Math.hypot(acceleration.x || 0, acceleration.y || 0, acceleration.z || 0)
  const now = Date.now()
  if (force > MOTION_THRESHOLD && now - lastMotionAt > MOTION_COOLDOWN_MS) {
    lastMotionAt = now
    agitate(0.6)
  }
}

function listenToMotion() {
  if (listeningToMotion) return
  window.addEventListener('devicemotion', handleMotion)
  listeningToMotion = true
}

/** iOS n'autorise les capteurs qu'après un geste de l'utilisateur. */
async function requestMotionAccess() {
  const permission = window.DeviceMotionEvent?.requestPermission
  if (typeof permission !== 'function') return

  try {
    if ((await permission()) === 'granted') listenToMotion()
  } catch {
    // Refus ou contexte non sécurisé : le doigt et le bouton suffisent.
  }
}

function shakeFromButton() {
  requestMotionAccess()

  wobbling.value = true
  window.clearTimeout(wobbleTimer)
  wobbleTimer = window.setTimeout(() => {
    wobbling.value = false
  }, 650)

  agitate(1)
}

onMounted(() => {
  const needsPermission = typeof window.DeviceMotionEvent?.requestPermission === 'function'
  if (window.DeviceMotionEvent && !needsPermission) listenToMotion()

  // Un peu de neige qui tombe à l'arrivée, sans compter comme une secousse.
  if (!reducedMotion.value) {
    scene.shake(0.45)
    start()
  }
})

onBeforeUnmount(() => {
  window.clearTimeout(wobbleTimer)
  window.clearTimeout(revealTimer)
  window.removeEventListener('devicemotion', handleMotion)
})
</script>

<style scoped>
.snowglobe {
  --pine-night: #07130f;
  --pine: #17463a;
  --gold: #e3b65b;
  --gold-deep: #9c7631;
  --cranberry: #a3263f;
  --cream: #f4ecdd;
  --ink: #2b1b12;

  color: var(--cream);
  background: radial-gradient(120% 80% at 50% 0%, var(--pine) 0%, #0b1f1a 55%, var(--pine-night) 100%);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.night-sky {
  position: absolute;
  inset: 0;
  opacity: 0.55;
  pointer-events: none;
  background-image:
    radial-gradient(1px 1px at 12% 18%, #fff, transparent),
    radial-gradient(1px 1px at 28% 62%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 44% 12%, #fff, transparent),
    radial-gradient(1px 1px at 63% 34%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 78% 8%, #fff, transparent),
    radial-gradient(1px 1px at 88% 52%, #fff, transparent),
    radial-gradient(1px 1px at 8% 82%, #fff, transparent),
    radial-gradient(1px 1px at 94% 88%, #fff, transparent);
}

.eyebrow {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: 0.75rem;
}

.globe-stage {
  width: min(76vw, 320px);
}

.globe {
  position: relative;
  z-index: 1;
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow:
    inset 0 0 40px rgba(255, 255, 255, 0.14),
    0 30px 60px rgba(0, 0, 0, 0.45);
  transform: rotate(var(--tilt, 0deg));
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
  /* Glisser à l'horizontale secoue ; à la verticale, la page défile. */
  touch-action: pan-y;
  cursor: grab;
}

.globe:active {
  cursor: grabbing;
}

/* Positionné en absolu : sa taille ne dépend jamais de ses pixels internes,
   sinon chaque redimensionnement agrandirait le canvas à l'infini. */
.globe-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.glass-sheen {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  background:
    radial-gradient(55% 42% at 30% 22%, rgba(255, 255, 255, 0.36), rgba(255, 255, 255, 0) 60%),
    radial-gradient(closest-side, transparent 88%, rgba(255, 255, 255, 0.16) 96%, transparent);
}

.is-wobbling {
  animation: wobble 0.65s cubic-bezier(0.36, 0.07, 0.19, 0.97);
}

@keyframes wobble {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-9deg) translateX(-4px); }
  40% { transform: rotate(8deg) translateX(4px); }
  60% { transform: rotate(-5deg); }
  80% { transform: rotate(3deg); }
}

.globe-base {
  position: relative;
  width: 86%;
  height: 64px;
  margin: -9% auto 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 12px;
  background: linear-gradient(180deg, #6b3423 0%, #3a190f 70%, #24100a 100%);
  clip-path: polygon(7% 0, 93% 0, 100% 100%, 0 100%);
  border-top: 3px solid var(--gold);
}

.plaque {
  font-family: 'Fraunces', Georgia, serif;
  font-style: italic;
  font-size: 0.85rem;
  color: var(--gold);
  padding: 1px 14px;
  border: 1px solid rgba(227, 182, 91, 0.55);
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.25);
}

.shake-button {
  font-weight: 600;
  color: var(--ink);
  background: var(--gold);
  padding: 0.8rem 1.6rem;
  border-radius: 999px;
  box-shadow: 0 5px 0 var(--gold-deep);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.shake-button:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 var(--gold-deep);
}

.hint {
  margin: 0.9rem auto 0;
  max-width: 22rem;
  font-size: 0.85rem;
  line-height: 1.5;
  color: rgba(244, 236, 221, 0.72);
}

.greeting-card {
  max-width: 34rem;
  padding: 2.25rem 1.5rem 1.75rem;
  color: var(--ink);
  background-color: var(--cream);
  background-image:
    repeating-linear-gradient(0deg, rgba(43, 27, 18, 0.03) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(43, 27, 18, 0.025) 0 1px, transparent 1px 4px);
  border-top: 6px solid var(--cranberry);
  border-radius: 4px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
}

@media (min-width: 640px) {
  .greeting-card {
    padding: 2.75rem 2.5rem 2rem;
  }
}

.stamp {
  position: absolute;
  top: -22px;
  right: 18px;
  width: 66px;
  height: 66px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 0.68rem;
  line-height: 1.15;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--cream);
  background: var(--cranberry);
  border-radius: 50%;
  border: 2px dashed rgba(244, 236, 221, 0.6);
  outline: 4px solid var(--cranberry);
  transform: rotate(12deg);
}

.card-to {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--cranberry);
  margin-bottom: 0.9rem;
}

.card-message {
  font-size: clamp(1.1rem, 2.6vw, 1.45rem);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.card-emojis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.25rem;
  font-size: 1.6rem;
}

.card-signature {
  margin-top: 1.5rem;
  text-align: right;
  color: #6b3a2a;
  overflow-wrap: anywhere;
}

.card-rise-enter-active {
  transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.card-rise-enter-from {
  opacity: 0;
  transform: translateY(40px) rotate(-2deg);
}
</style>
