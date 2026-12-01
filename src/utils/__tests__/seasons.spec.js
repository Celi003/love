import { describe, expect, it } from 'vitest'
import { celebratedYear, isSeasonActive, msUntilNewYear } from '../seasons'
import { TEMPLATES, availableTemplates } from '../constants'
import { TEMPLATE_IDS } from '@/components/templates/registry'

const day = (year, month, date, hours = 12) => new Date(year, month - 1, date, hours)

describe('isSeasonActive', () => {
  it('ouvre l\'édition Fêtes du 1er décembre au 10 janvier', () => {
    expect(isSeasonActive('fetes', day(2026, 11, 30))).toBe(false)
    expect(isSeasonActive('fetes', day(2026, 12, 1))).toBe(true)
    expect(isSeasonActive('fetes', day(2026, 12, 31))).toBe(true)
    expect(isSeasonActive('fetes', day(2027, 1, 10))).toBe(true)
    expect(isSeasonActive('fetes', day(2027, 1, 11))).toBe(false)
  })

  it('refuse une saison inconnue', () => {
    expect(isSeasonActive('paques', day(2026, 12, 1))).toBe(false)
  })
})

describe('celebratedYear / msUntilNewYear', () => {
  it('annonce l\'année suivante en décembre', () => {
    expect(celebratedYear(day(2026, 12, 1))).toBe(2027)
  })

  it('garde l\'année en cours après le 1er janvier', () => {
    expect(celebratedYear(day(2027, 1, 3))).toBe(2027)
  })

  it('compte le temps restant jusqu\'à minuit pile', () => {
    expect(msUntilNewYear(new Date(2026, 11, 31, 23, 59, 0))).toBe(60_000)
    expect(msUntilNewYear(day(2027, 1, 3))).toBe(0)
  })
})

describe('availableTemplates', () => {
  it('propose les templates de fêtes en décembre', () => {
    const ids = availableTemplates(day(2026, 12, 1)).map((t) => t.id)
    expect(ids).toContain('snowglobe')
    expect(ids).toContain('midnight')
  })

  it('les masque hors saison sans toucher aux autres', () => {
    const ids = availableTemplates(day(2026, 6, 15)).map((t) => t.id)
    expect(ids).not.toContain('snowglobe')
    expect(ids).not.toContain('midnight')
    expect(ids).toContain('scratch')
  })
})

describe('registre des templates', () => {
  it('a un composant pour chaque template déclaré', () => {
    for (const template of TEMPLATES) {
      expect(TEMPLATE_IDS, `composant manquant pour "${template.id}"`).toContain(template.id)
    }
  })
})
