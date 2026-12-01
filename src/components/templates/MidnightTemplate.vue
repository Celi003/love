<template>
  <section
    class="midnight relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 py-10 sm:px-10 sm:py-14"
    :aria-label="`Vœux de nouvel an pour ${declaration.recipientName}`"
  >
    <canvas ref="canvasEl" class="fireworks" aria-hidden="true"></canvas>
    <div class="grain" aria-hidden="true"></div>

    <div class="relative z-10 text-center">
      <p class="eyebrow">Pour {{ declaration.recipientName }}</p>
      <p class="clock-label">{{ phase === 'done' ? '1er janvier · 00:00' : '31 décembre · 23:59' }}</p>

      <div class="board" role="img" :aria-label="`Année ${yearCells.join('')}`">
        <span v-for="(char, index) in yearCells" :key="index" class="flap">
          <Transition name="flap" mode="out-in">
            <span :key="char" class="flap-face">{{ char }}</span>
          </Transition>
        </span>
      </div>

      <div class="countdown-zone">
        <Transition name="tick" mode="out-in">
          <p
            v-if="phase === 'countdown'"
            :key="secondsLeft"
            class="tick font-fraunces"
            aria-live="assertive"
          >
            {{ secondsLeft }}
          </p>
          <button
            v-else-if="phase === 'idle'"
            type="button"
            class="launch"
            @click="launchCountdown"
          >
            Lancer le décompte
          </button>
        </Transition>
      </div>

      <p v-if="phase === 'idle' && untilMidnightText" class="until">{{ untilMidnightText }}</p>
    </div>

    <Transition name="toast-rise">
      <article v-if="phase === 'done'" class="toast-card relative z-10 mx-auto" aria-live="polite">
        <p class="toast-title font-fraunces italic">Bonne année {{ declaration.recipientName }}</p>
        <p class="toast-message font-fraunces">{{ declaration.message }}</p>
        <p v-if="emojis.length" class="toast-emojis" aria-hidden="true">
          <span v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</span>
        </p>
        <div class="toast-footer">
          <p class="toast-signature">{{ signature }}</p>
          <button type="button" class="replay" @click="replay">Rejouer minuit</button>
        </div>
      </article>
    </Transition>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useCanvasStage } from '@/composables/useCanvasStage'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { celebratedYear, msUntilNewYear } from '@/utils/seasons'
import { splitDuration } from '@/utils/schedule'
import { createFireworks } from './effects/fireworks'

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

const COUNTDOWN_FROM = 5
// Effet « tableau d'aéroport » : chaque case défile avant de se fixer.
const FLAP_STEPS = 8
const FLAP_INTERVAL_MS = 110
const CELL_STAGGER_MS = 160
const ROCKET_COUNT = 12
const ROCKET_SPREAD_MS = 5000
const CLOCK_REFRESH_MS = 30000

const reducedMotion = useReducedMotion()
const fireworks = createFireworks()
const canvasEl = ref(null)

const newYear = computed(() => {
  const date = props.declaration.createdAt ? new Date(props.declaration.createdAt) : new Date()
  return celebratedYear(date)
})

const yearChars = (year) => String(year).split('')

// En prévisualisation, l'expéditeur voit directement le résultat final.
const phase = ref(props.previewMode ? 'done' : 'idle')
const yearCells = ref(yearChars(props.previewMode ? newYear.value : newYear.value - 1))
const secondsLeft = ref(COUNTDOWN_FROM)
const now = ref(new Date())

const timers = new Set()
let countdownId = 0
let clockId = 0
let pendingRockets = 0

const emojis = computed(() => props.declaration.emojis || [])

const signature = computed(() => {
  const name = !props.declaration.isAnonymous && props.declaration.senderName
  return name ? `Signé ${name}` : 'Signé : quelqu\'un qui trinque à toi'
})

const untilMidnightText = computed(() => {
  // Le compte à rebours réel n'a de sens qu'en décembre.
  if (now.value.getMonth() !== 11) return ''

  const remaining = msUntilNewYear(now.value)
  if (remaining < 60000) return ''

  const { days, hours, minutes } = splitDuration(remaining)
  const parts = days > 0 ? `${days} j ${hours} h` : `${hours} h ${minutes} min`
  return `Encore ${parts} avant ${newYear.value}. Ce message, lui, est déjà arrivé.`
})

const { start, stop } = useCanvasStage(canvasEl, {
  onResize: ({ width, height }) => fireworks.resize(width, height),
  onFrame: ({ ctx }, dt) => {
    fireworks.step(dt)
    fireworks.draw(ctx)
    if (pendingRockets === 0 && fireworks.isIdle()) stop()
  }
})

function later(callback, delay) {
  const id = window.setTimeout(() => {
    timers.delete(id)
    callback()
  }, delay)
  timers.add(id)
}

function clearScheduled() {
  timers.forEach((id) => window.clearTimeout(id))
  timers.clear()
  window.clearInterval(countdownId)
  pendingRockets = 0
}

function setCell(index, char) {
  yearCells.value = yearCells.value.map((current, i) => (i === index ? char : current))
}

function rollYearTo(target) {
  yearChars(target).forEach((finalChar, index) => {
    for (let step = 1; step <= FLAP_STEPS; step++) {
      const char = step === FLAP_STEPS ? finalChar : String(Math.floor(Math.random() * 10))
      later(() => setCell(index, char), index * CELL_STAGGER_MS + step * FLAP_INTERVAL_MS)
    }
  })
}

function fireShow() {
  pendingRockets = ROCKET_COUNT
  start()

  for (let i = 0; i < ROCKET_COUNT; i++) {
    // Une salve d'ouverture serrée, puis des tirs plus espacés.
    const delay = i < 3 ? i * 180 : Math.random() * ROCKET_SPREAD_MS
    later(() => {
      fireworks.launch()
      pendingRockets -= 1
    }, delay)
  }
}

function finish() {
  window.clearInterval(countdownId)
  phase.value = 'done'

  if (reducedMotion.value) {
    yearCells.value = yearChars(newYear.value)
    return
  }

  rollYearTo(newYear.value)
  fireShow()
}

function launchCountdown() {
  if (reducedMotion.value) {
    finish()
    return
  }

  phase.value = 'countdown'
  secondsLeft.value = COUNTDOWN_FROM

  countdownId = window.setInterval(() => {
    secondsLeft.value -= 1
    if (secondsLeft.value <= 0) finish()
  }, 1000)
}

function replay() {
  clearScheduled()
  yearCells.value = yearChars(newYear.value - 1)
  launchCountdown()
}

onMounted(() => {
  clockId = window.setInterval(() => {
    now.value = new Date()
  }, CLOCK_REFRESH_MS)
})

onBeforeUnmount(() => {
  clearScheduled()
  window.clearInterval(clockId)
})
</script>

<style scoped>
.midnight {
  --ink: #0a0f24;
  --navy: #141c3d;
  --champagne: #f2d49b;
  --brass: #c89b3c;
  --smoke: #ede7da;

  color: var(--smoke);
  background:
    radial-gradient(90% 55% at 50% 115%, rgba(200, 155, 60, 0.38), transparent 65%),
    linear-gradient(180deg, var(--ink) 0%, var(--navy) 55%, var(--ink) 100%);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
}

.fireworks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.grain {
  position: absolute;
  inset: 0;
  opacity: 0.08;
  pointer-events: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}

.eyebrow {
  font-family: 'Fraunces', Georgia, serif;
  font-style: italic;
  font-size: clamp(1.4rem, 4.5vw, 2.2rem);
  color: var(--champagne);
  overflow-wrap: anywhere;
}

.clock-label {
  margin: 0.4rem 0 1.5rem;
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: rgba(237, 231, 218, 0.6);
}

.board {
  display: inline-flex;
  gap: clamp(0.3rem, 1.5vw, 0.6rem);
  padding: clamp(0.5rem, 2vw, 0.9rem);
  border-radius: 14px;
  background: #05081a;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(242, 212, 155, 0.15);
}

.flap {
  position: relative;
  display: grid;
  place-items: center;
  width: clamp(3rem, 15vw, 5rem);
  height: clamp(4.2rem, 21vw, 7rem);
  border-radius: 8px;
  overflow: hidden;
  perspective: 400px;
  font-family: 'Space Grotesk', monospace;
  font-weight: 700;
  font-size: clamp(2.4rem, 11vw, 4.2rem);
  color: var(--champagne);
  background: linear-gradient(180deg, #1d2650 0 49.5%, #111836 50.5% 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 18px rgba(0, 0, 0, 0.45);
}

/* La charnière centrale des volets. */
.flap::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: calc(50% - 1px);
  height: 2px;
  background: #05081a;
}

.flap-face {
  display: block;
  font-variant-numeric: tabular-nums;
}

.flap-enter-active,
.flap-leave-active {
  transition: transform 50ms ease-in, opacity 50ms ease-in;
}

.flap-enter-from {
  transform: rotateX(-90deg);
  opacity: 0.4;
}

.flap-leave-to {
  transform: rotateX(90deg);
  opacity: 0.4;
}

.countdown-zone {
  display: grid;
  place-items: center;
  height: clamp(7rem, 26vw, 10rem);
  margin-top: 1.25rem;
}

.tick {
  font-size: clamp(5rem, 22vw, 9rem);
  line-height: 1;
  color: var(--champagne);
  text-shadow: 0 0 40px rgba(242, 212, 155, 0.45);
}

.tick-enter-active,
.tick-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.tick-enter-from {
  opacity: 0;
  transform: scale(1.6);
}

.tick-leave-to {
  opacity: 0;
  transform: scale(0.6);
}

.launch {
  padding: 1rem 2rem;
  border-radius: 999px;
  border: 1px solid var(--champagne);
  color: var(--champagne);
  font-family: 'Space Grotesk', monospace;
  font-size: 0.85rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  animation: glow 2.4s ease-in-out infinite;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.launch:hover {
  background: var(--champagne);
  color: var(--ink);
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 0 rgba(242, 212, 155, 0); }
  50% { box-shadow: 0 0 28px rgba(242, 212, 155, 0.35); }
}

.until {
  max-width: 24rem;
  margin: 0 auto;
  font-size: 0.85rem;
  color: rgba(237, 231, 218, 0.65);
}

.toast-card {
  max-width: 34rem;
  margin-top: 1.5rem;
  padding: 1.75rem 1.5rem;
  border-radius: 20px;
  border: 1px solid rgba(242, 212, 155, 0.35);
  background: linear-gradient(180deg, rgba(242, 212, 155, 0.12), rgba(242, 212, 155, 0.03));
  backdrop-filter: blur(6px);
}

@media (min-width: 640px) {
  .toast-card {
    padding: 2.25rem 2.5rem;
  }
}

.toast-title {
  font-size: clamp(1.5rem, 4vw, 2rem);
  color: var(--champagne);
  margin-bottom: 1rem;
  overflow-wrap: anywhere;
}

.toast-message {
  font-size: clamp(1.05rem, 2.4vw, 1.3rem);
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.toast-emojis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.25rem;
  font-size: 1.6rem;
}

.toast-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1.75rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(242, 212, 155, 0.2);
}

.toast-signature {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.8rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--brass);
  overflow-wrap: anywhere;
}

.replay {
  font-size: 0.85rem;
  color: rgba(237, 231, 218, 0.75);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.replay:hover {
  color: var(--champagne);
}

.toast-rise-enter-active {
  transition: opacity 0.8s ease 0.6s, transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.6s;
}

.toast-rise-enter-from {
  opacity: 0;
  transform: translateY(30px);
}
</style>
