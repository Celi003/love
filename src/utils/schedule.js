/**
 * Envoi programmé : le message reste scellé jusqu'à la date choisie, puis
 * part par SMS ou email (ou le lien s'ouvre, en mode « lien »).
 * Les heures sont celles du téléphone de l'expéditeur.
 */
import { celebratedYear } from './seasons'

// Doit rester aligné sur SCHEDULE_MAX_DAYS côté serveur.
export const SCHEDULE_MAX_DAYS = 60

const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * MINUTE_MS
// Le temps de finir le formulaire et de payer avant l'heure choisie.
const MIN_LEAD_MS = 10 * MINUTE_MS

export function scheduleBounds(now = new Date()) {
  return {
    min: new Date(now.getTime() + MIN_LEAD_MS),
    max: new Date(now.getTime() + SCHEDULE_MAX_DAYS * DAY_MS)
  }
}

export function isSchedulable(date, now = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false
  const { min, max } = scheduleBounds(now)
  return date >= min && date <= max
}

/** Moments forts proposés en un clic, à minuit pile. */
export function schedulePresets(now = new Date()) {
  const candidates = [
    {
      id: 'christmas',
      icon: '🎄',
      label: 'À Noël, minuit pile',
      date: new Date(now.getFullYear(), 11, 25),
      suits: ['snowglobe']
    },
    {
      id: 'newyear',
      icon: '🥂',
      label: 'Au Nouvel An, minuit pile',
      date: new Date(celebratedYear(now), 0, 1),
      suits: ['midnight']
    }
  ]

  return candidates.filter((preset) => isSchedulable(preset.date, now))
}

/** Valeur attendue par un champ `datetime-local` (heure locale, à la minute). */
export function toDateTimeLocalValue(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  ].join('T')
}

const LONG_DATE = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})
const TIME = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })

/** « jeudi 25 décembre à 00:00 », « vendredi 1er janvier à 00:00 » */
export function formatScheduleDate(date) {
  // Intl écrit « 1 janvier » ; l'usage français est « 1er ».
  const day = LONG_DATE.format(date).replace(/\b1 /, '1er ')
  return `${day} à ${TIME.format(date)}`
}

/** Découpe une durée en jours, heures, minutes et secondes. */
export function splitDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60
  }
}
