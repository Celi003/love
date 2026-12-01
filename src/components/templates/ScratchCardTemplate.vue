<template>
  <section
    class="scratch-wrap rounded-2xl sm:rounded-3xl px-3 py-8 sm:px-8 sm:py-12"
    :aria-label="`Ticket à gratter pour ${declaration.recipientName}`"
  >
    <div class="ticket mx-auto">
      <header class="ticket-head">
        <span class="brand">SHOOT·LOVE</span>
        <span class="serial">N° {{ serial }}</span>
      </header>

      <div class="ticket-body">
        <p class="kicker">Ticket gagnant garanti</p>
        <h2 class="title font-fraunces">{{ title }}</h2>
        <p class="rule" aria-live="polite">
          {{ revealed ? 'Bravo, tu as gratté le gros lot.' : 'Gratte la zone argentée avec ton doigt.' }}
        </p>

        <div class="scratch-zone">
          <div class="prize">
            <p class="prize-label">Tu gagnes</p>
            <p class="prize-message font-fraunces">{{ declaration.message }}</p>
            <p v-if="emojis.length" class="prize-emojis" aria-hidden="true">
              <span v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</span>
            </p>
          </div>

          <canvas
            v-show="!foilGone"
            ref="canvasEl"
            class="foil"
            :class="{ 'is-fading': revealed }"
            aria-hidden="true"
            @pointerdown="beginScratch"
            @pointermove="scratch"
            @pointerup="endScratch"
            @pointercancel="endScratch"
          ></canvas>
        </div>

        <button v-if="!revealed" type="button" class="scratch-all" @click="revealAll">
          Tout gratter d'un coup
        </button>
      </div>

      <footer class="ticket-foot">
        <div class="min-w-0">
          <p class="foot-label">Offert par</p>
          <p class="foot-sender">{{ sender }}</p>
        </div>
        <span class="barcode" aria-hidden="true"></span>
      </footer>
      <p class="fine-print">Valable pour toujours. Aucun achat nécessaire pour répondre.</p>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import confetti from 'canvas-confetti'
import { useCanvasStage } from '@/composables/useCanvasStage'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { paintFoil, scratchSegment, scratchedRatio } from './effects/scratchFoil'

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

const BRUSH_RADIUS = 22
// Au-delà de la moitié grattée, on dévoile tout : personne ne gratte 100 %.
const REVEAL_RATIO = 0.5
const CHECK_EVERY_MOVES = 8
const FADE_MS = 500
const CONFETTI_COLORS = ['#e63946', '#2a9d8f', '#f4a261', '#fbf6ec']

const reducedMotion = useReducedMotion()
const canvasEl = ref(null)
const revealed = ref(false)
const foilGone = ref(false)

let lastPoint = null
let moves = 0
let fadeTimer = 0

const { stage } = useCanvasStage(canvasEl, {
  onResize: ({ ctx, width, height }) => {
    if (!revealed.value) paintFoil(ctx, width, height)
  }
})

const emojis = computed(() => props.declaration.emojis || [])

// « Le ticket d'Ornella », « Le ticket de Sarah » : élision devant une voyelle.
const title = computed(() => {
  const name = String(props.declaration.recipientName || '').trim()
  return /^[aeiouyàâäéèêëîïôöùûüœ]/i.test(name) ? `Le ticket d'${name}` : `Le ticket de ${name}`
})

const serial = computed(() => {
  const id = props.declaration.id
  return id ? String(id).slice(0, 6).toUpperCase() : 'APERÇU'
})

const sender = computed(() => {
  const name = !props.declaration.isAnonymous && props.declaration.senderName
  return name || 'Quelqu\'un qui a misé sur toi'
})

function pointFrom(event) {
  const rect = canvasEl.value.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

function beginScratch(event) {
  if (revealed.value) return
  canvasEl.value.setPointerCapture?.(event.pointerId)
  lastPoint = pointFrom(event)
  scratchSegment(stage.ctx, lastPoint, lastPoint, BRUSH_RADIUS)
}

function scratch(event) {
  if (!lastPoint || revealed.value) return

  const point = pointFrom(event)
  scratchSegment(stage.ctx, lastPoint, point, BRUSH_RADIUS)
  lastPoint = point

  moves += 1
  if (moves % CHECK_EVERY_MOVES === 0) checkProgress()
}

function endScratch() {
  if (lastPoint) checkProgress()
  lastPoint = null
}

function checkProgress() {
  if (!revealed.value && scratchedRatio(stage.ctx) >= REVEAL_RATIO) revealAll()
}

function revealAll() {
  if (revealed.value) return
  revealed.value = true

  fadeTimer = window.setTimeout(() => {
    foilGone.value = true
  }, FADE_MS)

  if (!reducedMotion.value) {
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 }, colors: CONFETTI_COLORS })
  }
}

onBeforeUnmount(() => window.clearTimeout(fadeTimer))
</script>

<style scoped>
.scratch-wrap {
  --wrap: #0f3d3e;
  --paper: #fbf6ec;
  --ink: #1b1b1b;
  --cherry: #e63946;
  --mint: #2a9d8f;

  background:
    repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0 14px, transparent 14px 28px),
    var(--wrap);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.ticket {
  position: relative;
  max-width: 30rem;
  color: var(--ink);
  background: var(--paper);
  border-radius: 12px;
  filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.35));
  transform: rotate(-1.2deg);
}

/* Bords perforés : des demi-cercles de la couleur du fond. */
.ticket::before,
.ticket::after {
  content: '';
  position: absolute;
  top: 3.25rem;
  bottom: 0;
  width: 10px;
  background-size: 10px 22px;
  background-repeat: repeat-y;
}

.ticket::before {
  left: -1px;
  background-image: radial-gradient(circle at 0 50%, var(--wrap) 5px, transparent 5.5px);
}

.ticket::after {
  right: -1px;
  background-image: radial-gradient(circle at 100% 50%, var(--wrap) 5px, transparent 5.5px);
}

.ticket-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 1.25rem;
  border-radius: 12px 12px 0 0;
  color: var(--paper);
  background: var(--cherry);
  font-family: 'Space Grotesk', monospace;
  font-size: 0.75rem;
  letter-spacing: 0.22em;
}

.brand {
  font-weight: 700;
}

.ticket-body {
  padding: 1.25rem 1.5rem 1rem;
}

.kicker {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.68rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--mint);
}

.title {
  margin-top: 0.35rem;
  font-size: clamp(1.5rem, 5vw, 2rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.rule {
  margin-top: 0.4rem;
  font-size: 0.85rem;
  color: rgba(27, 27, 27, 0.65);
}

.scratch-zone {
  position: relative;
  margin-top: 1rem;
  min-height: 9rem;
  border-radius: 12px;
  overflow: hidden;
  border: 2px dashed rgba(27, 27, 27, 0.22);
}

.prize {
  padding: 1.25rem;
  background:
    radial-gradient(circle at 1px 1px, rgba(230, 57, 70, 0.12) 1px, transparent 1.5px) 0 0 / 14px 14px,
    #fff3d6;
}

.prize-label {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--cherry);
}

.prize-message {
  margin-top: 0.5rem;
  font-size: clamp(1.05rem, 2.6vw, 1.25rem);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.prize-emojis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.9rem;
  font-size: 1.5rem;
}

.foil {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
  /* Le doigt gratte au lieu de faire défiler la page. */
  touch-action: none;
  transition: opacity 0.5s ease;
}

.foil.is-fading {
  opacity: 0;
}

.scratch-all {
  margin-top: 0.85rem;
  font-size: 0.85rem;
  color: rgba(27, 27, 27, 0.7);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.ticket-foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  margin: 0 1.5rem;
  padding: 1rem 0 0.75rem;
  border-top: 2px dashed rgba(27, 27, 27, 0.18);
}

.foot-label {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(27, 27, 27, 0.55);
}

.foot-sender {
  font-family: 'Fraunces', Georgia, serif;
  font-style: italic;
  font-size: 1.1rem;
  overflow-wrap: anywhere;
}

.barcode {
  flex-shrink: 0;
  width: 104px;
  height: 34px;
  background: repeating-linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 4px,
    var(--ink) 4px 5px,
    transparent 5px 8px,
    var(--ink) 8px 11px,
    transparent 11px 12px
  );
}

.fine-print {
  padding: 0 1.5rem 1rem;
  font-size: 0.68rem;
  color: rgba(27, 27, 27, 0.5);
}
</style>
