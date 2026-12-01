<template>
  <section
    class="birthday relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 pt-14 pb-8 sm:px-10 sm:pb-12"
    :aria-label="`Carte d'anniversaire pour ${declaration.recipientName}`"
  >
    <div class="bunting" aria-hidden="true">
      <span v-for="index in 14" :key="index" class="flag"></span>
    </div>

    <header class="relative text-center">
      <p class="eyebrow">Joyeux anniversaire</p>
      <h2 class="name font-fraunces">{{ declaration.recipientName }}</h2>
    </header>

    <div class="cake-scene mx-auto">
      <div class="candles">
        <button
          v-for="(lit, index) in candles"
          :key="index"
          type="button"
          class="candle"
          :class="{ 'is-out': !lit }"
          :disabled="!lit"
          :aria-label="lit ? `Souffler la bougie ${index + 1}` : `Bougie ${index + 1} soufflée`"
          @click="blow(index)"
        >
          <span class="smoke" aria-hidden="true"></span>
          <span class="flame" aria-hidden="true"></span>
          <span class="wax" aria-hidden="true"></span>
        </button>
      </div>
      <div class="cake" aria-hidden="true">
        <div class="frosting"></div>
        <div class="sponge"></div>
        <div class="plate"></div>
      </div>
    </div>

    <p class="instruction" aria-live="polite">{{ instruction }}</p>

    <Transition name="wish">
      <article v-if="revealed" class="wish-card mx-auto">
        <p class="wish-kicker">Fais un vœu, puis lis ceci</p>
        <p class="wish-message font-fraunces">{{ declaration.message }}</p>
        <p v-if="emojis.length" class="wish-emojis" aria-hidden="true">
          <span v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</span>
        </p>
        <p class="wish-signature">{{ signature }}</p>
      </article>
    </Transition>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import confetti from 'canvas-confetti'
import { useReducedMotion } from '@/composables/useReducedMotion'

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

const CANDLE_COUNT = 3
const CONFETTI_COLORS = ['#ff5c8a', '#ffd166', '#ffe9d6', '#7bdff2']

const reducedMotion = useReducedMotion()
const candles = ref(Array(CANDLE_COUNT).fill(true))
// En prévisualisation, l'expéditeur voit le message sans souffler.
const revealed = ref(props.previewMode)

const litCount = computed(() => candles.value.filter(Boolean).length)
const emojis = computed(() => props.declaration.emojis || [])

const instruction = computed(() => {
  if (litCount.value === 0) return 'Les vœux sont lancés. Ils vont se réaliser.'
  if (litCount.value === CANDLE_COUNT) {
    return `Souffle les ${CANDLE_COUNT} bougies (touche chaque flamme) pour lire ton message.`
  }
  return litCount.value === 1 ? 'Plus qu\'une bougie !' : `Encore ${litCount.value} bougies.`
})

const signature = computed(() => {
  const name = !props.declaration.isAnonymous && props.declaration.senderName
  return name ? `Avec tout mon amour, ${name}` : 'De la part de quelqu\'un qui t\'aime'
})

function blow(index) {
  candles.value = candles.value.map((lit, i) => (i === index ? false : lit))
  if (litCount.value > 0) return

  revealed.value = true
  if (!reducedMotion.value) {
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.55 }, colors: CONFETTI_COLORS })
  }
}
</script>

<style scoped>
.birthday {
  --plum: #2a0f2e;
  --berry: #ff5c8a;
  --cream: #ffe9d6;
  --frosting: #ffb3c7;
  --sponge: #f6c08a;
  --sun: #ffd166;

  color: var(--cream);
  background:
    radial-gradient(80% 60% at 50% 30%, rgba(255, 92, 138, 0.28), transparent 70%),
    var(--plum);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.bunting {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 0.5rem;
  border-top: 2px solid rgba(255, 233, 214, 0.5);
}

.flag {
  width: 6%;
  height: 26px;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  background: var(--berry);
}

.flag:nth-child(3n + 2) {
  background: var(--sun);
}

.flag:nth-child(3n) {
  background: #7bdff2;
}

.eyebrow {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--sun);
}

.name {
  margin-top: 0.4rem;
  font-size: clamp(2rem, 7vw, 3.4rem);
  font-weight: 600;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.cake-scene {
  width: min(70vw, 260px);
  margin-top: 2rem;
}

.candles {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: -6px;
}

/* Zone de toucher de 44px de large, le visuel reste fin. */
.candle {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  width: 44px;
  height: 84px;
  cursor: pointer;
}

.candle:disabled {
  cursor: default;
}

.wax {
  width: 12px;
  height: 46px;
  border-radius: 3px 3px 0 0;
  background: repeating-linear-gradient(-45deg, #fff 0 5px, var(--berry) 5px 10px);
}

.flame {
  width: 14px;
  height: 24px;
  margin-bottom: 3px;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  background: radial-gradient(circle at 50% 72%, #fff6c7 0 22%, #ffcf4a 45%, #ff7b29 72%, transparent 74%);
  box-shadow: 0 0 22px 8px rgba(255, 190, 80, 0.4);
  transform-origin: 50% 100%;
  animation: flicker 0.2s ease-in-out infinite alternate;
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.is-out .flame {
  opacity: 0;
  transform: scale(0.2);
  animation: none;
}

.smoke {
  position: absolute;
  top: 6px;
  width: 8px;
  height: 22px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
  filter: blur(3px);
  opacity: 0;
}

.is-out .smoke {
  animation: smoke 1.4s ease-out forwards;
}

@keyframes flicker {
  from { transform: rotate(-3deg) scaleY(1); }
  to { transform: rotate(3deg) scaleY(1.08); }
}

@keyframes smoke {
  0% { opacity: 0.7; transform: translateY(0) scale(0.6); }
  100% { opacity: 0; transform: translateY(-36px) scale(1.6); }
}

.frosting {
  position: relative;
  height: 54px;
  border-radius: 16px 16px 6px 6px;
  background: var(--frosting);
}

/* Coulures de glaçage. */
.frosting::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -14px;
  height: 18px;
  background: radial-gradient(circle at 12px 0, var(--frosting) 10px, transparent 10.5px) 0 0 / 30px 18px repeat-x;
}

.sponge {
  height: 66px;
  border-radius: 6px 6px 12px 12px;
  background:
    linear-gradient(transparent 46%, var(--berry) 46% 56%, transparent 56%),
    linear-gradient(var(--sponge), #e0a66c);
}

.plate {
  width: 124%;
  height: 14px;
  margin-left: -12%;
  border-radius: 50%;
  background: var(--cream);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
}

.instruction {
  margin: 1.5rem auto 0;
  max-width: 22rem;
  text-align: center;
  font-size: 0.9rem;
  color: rgba(255, 233, 214, 0.78);
}

.wish-card {
  max-width: 34rem;
  margin-top: 1.75rem;
  padding: 1.75rem 1.5rem;
  border-radius: 18px;
  color: var(--plum);
  background: var(--cream);
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.35);
}

@media (min-width: 640px) {
  .wish-card {
    padding: 2.25rem 2.5rem;
  }
}

.wish-kicker {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #c2185b;
}

.wish-message {
  margin-top: 0.75rem;
  font-size: clamp(1.1rem, 2.6vw, 1.4rem);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.wish-emojis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
  font-size: 1.6rem;
}

.wish-signature {
  margin-top: 1.25rem;
  text-align: right;
  font-family: 'Fraunces', Georgia, serif;
  font-style: italic;
  overflow-wrap: anywhere;
}

.wish-enter-active {
  transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.wish-enter-from {
  opacity: 0;
  transform: translateY(24px) scale(0.96);
}
</style>
