<template>
  <section
    class="truthdare relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 py-8 sm:px-10 sm:py-12"
    :aria-label="`Action ou vérité pour ${declaration.recipientName}`"
  >
    <header class="text-center mb-6 sm:mb-8">
      <p class="eyebrow">Action ou vérité</p>
      <h2 class="headline">{{ declaration.recipientName }}, à toi de jouer</h2>
    </header>

    <div class="deck mx-auto" :class="{ 'is-flipped': choice }">
      <div class="card-inner">
        <div class="face face-front" :aria-hidden="choice ? 'true' : undefined">
          <p class="front-prompt">Choisis ta carte</p>
          <div class="choices">
            <button type="button" class="choice choice-truth" :tabindex="choice ? -1 : 0" @click="pick('truth')">
              <span class="choice-title">Vérité</span>
              <span class="choice-sub">Je dis tout</span>
            </button>
            <button type="button" class="choice choice-dare" :tabindex="choice ? -1 : 0" @click="pick('dare')">
              <span class="choice-title">Action</span>
              <span class="choice-sub">Je relève le défi</span>
            </button>
          </div>
        </div>

        <div class="face face-back" :aria-hidden="choice ? undefined : 'true'" aria-live="polite">
          <p class="back-label">{{ backLabel }}</p>
          <p class="back-message">{{ declaration.message }}</p>
          <p v-if="emojis.length" class="back-emojis" aria-hidden="true">
            <span v-for="(emoji, index) in emojis" :key="index">{{ emoji }}</span>
          </p>
          <div class="back-footer">
            <p class="back-signature">Défi lancé par {{ sender }}</p>
            <button type="button" class="change" :tabindex="choice ? 0 : -1" @click="changeMind">
              Changer de carte
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'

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

const LABELS = {
  truth: 'Vérité. Alors voilà ce que j\'avais à te dire :',
  dare: 'Action. Ton défi, si tu l\'acceptes :'
}

// En prévisualisation, la carte est déjà retournée.
const choice = ref(props.previewMode ? 'truth' : null)
const picks = ref(props.previewMode ? 1 : 0)

const emojis = computed(() => props.declaration.emojis || [])

const sender = computed(() => {
  const name = !props.declaration.isAnonymous && props.declaration.senderName
  return name || 'quelqu\'un d\'audacieux'
})

const backLabel = computed(() => {
  // Second choix : même message, et on l'assume avec humour.
  if (picks.value > 1) return 'Raté : les deux cartes cachaient le même message.'
  return LABELS[choice.value] || ''
})

function pick(kind) {
  choice.value = kind
  picks.value += 1
}

function changeMind() {
  choice.value = null
}
</script>

<style scoped>
.truthdare {
  --night: #1a1033;
  --coral: #ff5d73;
  --volt: #ffd23f;
  --teal: #3bceac;
  --paper: #fff8ec;

  color: var(--paper);
  background:
    radial-gradient(60% 50% at 15% 10%, rgba(255, 93, 115, 0.25), transparent 70%),
    radial-gradient(60% 50% at 85% 90%, rgba(59, 206, 172, 0.22), transparent 70%),
    var(--night);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.eyebrow {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--volt);
}

.headline {
  margin-top: 0.5rem;
  font-size: clamp(1.6rem, 5vw, 2.6rem);
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.deck {
  max-width: 34rem;
  perspective: 1400px;
}

/* Les deux faces partagent la même cellule : la carte prend la hauteur
   de la plus grande, quelle que soit la longueur du message. */
.card-inner {
  display: grid;
  transform-style: preserve-3d;
  transition: transform 0.8s cubic-bezier(0.3, 1.3, 0.5, 1);
}

.is-flipped .card-inner {
  transform: rotateY(180deg);
}

.face {
  grid-area: 1 / 1;
  backface-visibility: hidden;
  border-radius: 22px;
  padding: 1.5rem;
}

.face-front {
  display: flex;
  flex-direction: column;
  justify-content: center;
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.04) 0 10px, transparent 10px 20px),
    #2a1b4d;
  border: 2px solid rgba(255, 248, 236, 0.15);
}

.front-prompt {
  text-align: center;
  font-size: 0.85rem;
  color: rgba(255, 248, 236, 0.7);
  margin-bottom: 1rem;
}

.choices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.choice {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  min-height: 9rem;
  padding: 1rem;
  border-radius: 16px;
  text-align: left;
  color: var(--night);
  transition: transform 0.2s ease;
}

.choice:hover {
  transform: translateY(-4px) rotate(-1deg);
}

.choice-truth {
  background: var(--volt);
}

.choice-dare {
  background: var(--coral);
}

.choice-title {
  margin-top: auto;
  font-family: 'Space Grotesk', monospace;
  font-size: clamp(1.4rem, 5vw, 1.9rem);
  font-weight: 700;
  text-transform: uppercase;
}

.choice-sub {
  font-size: 0.8rem;
}

.face-back {
  transform: rotateY(180deg);
  color: var(--night);
  background: var(--paper);
  border: 4px solid var(--volt);
}

.back-label {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #c2185b;
}

.back-message {
  margin-top: 0.75rem;
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(1.1rem, 2.8vw, 1.4rem);
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.back-emojis {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 1rem;
  font-size: 1.5rem;
}

.back-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.25rem;
  padding-top: 0.9rem;
  border-top: 2px dashed rgba(26, 16, 51, 0.15);
}

.back-signature {
  font-size: 0.85rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.change {
  font-size: 0.85rem;
  text-decoration: underline;
  text-underline-offset: 4px;
  color: rgba(26, 16, 51, 0.7);
}
</style>
