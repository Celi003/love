import { describe, expect, it } from 'vitest'
import {
  formatScheduleDate,
  isSchedulable,
  schedulePresets,
  splitDuration,
  toDateTimeLocalValue
} from '../schedule'

const at = (year, month, day, hours = 12, minutes = 0) =>
  new Date(year, month - 1, day, hours, minutes)

describe('schedulePresets', () => {
  it('propose Noël et le Nouvel An à minuit pile début décembre', () => {
    const presets = schedulePresets(at(2026, 12, 1))

    expect(presets.map((p) => p.id)).toEqual(['christmas', 'newyear'])
    expect(presets[0].date).toEqual(at(2026, 12, 25, 0))
    expect(presets[1].date).toEqual(at(2027, 1, 1, 0))
  })

  it('retire Noël une fois passé', () => {
    const ids = schedulePresets(at(2026, 12, 26)).map((p) => p.id)
    expect(ids).toEqual(['newyear'])
  })

  it('ne propose rien de trop lointain', () => {
    expect(schedulePresets(at(2026, 6, 15))).toEqual([])
  })
})

describe('isSchedulable', () => {
  const now = at(2026, 12, 1, 12)

  it('refuse une date trop proche, passée ou invalide', () => {
    expect(isSchedulable(at(2026, 12, 1, 12, 5), now)).toBe(false)
    expect(isSchedulable(at(2026, 11, 30), now)).toBe(false)
    expect(isSchedulable(new Date('invalide'), now)).toBe(false)
  })

  it('refuse au-delà de 60 jours', () => {
    expect(isSchedulable(at(2027, 2, 15), now)).toBe(false)
  })

  it('accepte une date raisonnable', () => {
    expect(isSchedulable(at(2026, 12, 24, 20), now)).toBe(true)
  })
})

describe('formatScheduleDate', () => {
  it('écrit les dates à la française', () => {
    expect(formatScheduleDate(at(2026, 12, 25, 0))).toBe('vendredi 25 décembre à 00:00')
    expect(formatScheduleDate(at(2027, 1, 1, 0))).toBe('vendredi 1er janvier à 00:00')
    expect(formatScheduleDate(at(2027, 1, 11, 9))).toBe('lundi 11 janvier à 09:00')
  })
})

describe('helpers', () => {
  it('formate une date pour un champ datetime-local', () => {
    expect(toDateTimeLocalValue(at(2026, 12, 5, 9, 7))).toBe('2026-12-05T09:07')
  })

  it('découpe une durée', () => {
    expect(splitDuration(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5
    })
    expect(splitDuration(-1000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  })
})
