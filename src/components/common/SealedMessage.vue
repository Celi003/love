<template>
  <section class="sealed mx-auto" aria-labelledby="sealed-title">
    <div class="seal" aria-hidden="true">
      <span class="font-fraunces italic">S·L</span>
    </div>

    <p class="kicker">Message scellé</p>
    <h2 id="sealed-title" class="title font-fraunces">
      Quelqu'un t'a préparé un message.
    </h2>
    <p class="lead">
      Il s'ouvrira le <strong>{{ unlockLabel }}</strong>.
    </p>

    <div class="countdown" role="timer" :aria-label="`Ouverture dans ${remainingLabel}`">
      <div v-for="unit in units" :key="unit.label" class="unit">
        <span class="value">{{ unit.value }}</span>
        <span class="label">{{ unit.label }}</span>
      </div>
    </div>

    <p class="hint">Garde cette page ouverte : elle s'ouvrira toute seule.</p>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { formatScheduleDate, splitDuration } from '@/utils/schedule'

const props = defineProps({
  deliverAt: {
    type: String,
    required: true
  },
  // Avance de l'horloge du serveur sur celle de l'appareil, en millisecondes.
  clockOffset: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['unlocked'])

const serverNow = () => Date.now() + props.clockOffset

const unlockDate = computed(() => new Date(props.deliverAt))
const now = ref(serverNow())
let tickId = 0

const remaining = computed(() => unlockDate.value.getTime() - now.value)
const unlockLabel = computed(() => formatScheduleDate(unlockDate.value))

const units = computed(() => {
  const { days, hours, minutes, seconds } = splitDuration(remaining.value)
  const pad = (value) => String(value).padStart(2, '0')
  return [
    { label: 'jours', value: days },
    { label: 'heures', value: pad(hours) },
    { label: 'min', value: pad(minutes) },
    { label: 'sec', value: pad(seconds) }
  ]
})

const remainingLabel = computed(() => {
  const { days, hours, minutes } = splitDuration(remaining.value)
  return `${days} jours, ${hours} heures et ${minutes} minutes`
})

onMounted(() => {
  tickId = window.setInterval(() => {
    now.value = serverNow()
    if (remaining.value <= 0) {
      window.clearInterval(tickId)
      emit('unlocked')
    }
  }, 1000)
})

onBeforeUnmount(() => window.clearInterval(tickId))
</script>

<style scoped>
.sealed {
  max-width: 34rem;
  padding: 2.5rem 1.5rem 2rem;
  text-align: center;
  border-radius: 1.5rem;
  color: #f4ecdd;
  background:
    radial-gradient(80% 60% at 50% 0%, rgba(163, 38, 63, 0.35), transparent 70%),
    #16111f;
  border: 1px solid rgba(244, 236, 221, 0.12);
}

.seal {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  margin: 0 auto 1.25rem;
  border-radius: 50%;
  font-size: 1.4rem;
  color: #f4ecdd;
  background: radial-gradient(circle at 35% 30%, #c43a55, #8e1b32 70%);
  box-shadow:
    inset 0 -6px 10px rgba(0, 0, 0, 0.3),
    0 0 0 6px rgba(163, 38, 63, 0.25);
  transform: rotate(-8deg);
}

.kicker {
  font-family: 'Space Grotesk', monospace;
  font-size: 0.72rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #e3b65b;
}

.title {
  margin-top: 0.6rem;
  font-size: clamp(1.6rem, 5vw, 2.2rem);
  font-weight: 400;
  line-height: 1.2;
}

.lead {
  margin-top: 0.75rem;
  color: rgba(244, 236, 221, 0.8);
}

.countdown {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.6rem;
  margin: 1.75rem auto 0;
  max-width: 22rem;
}

.unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem 0.25rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.value {
  font-family: 'Space Grotesk', monospace;
  font-size: clamp(1.5rem, 6vw, 2rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.label {
  margin-top: 0.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(244, 236, 221, 0.6);
}

.hint {
  margin-top: 1.5rem;
  font-size: 0.85rem;
  color: rgba(244, 236, 221, 0.6);
}
</style>
