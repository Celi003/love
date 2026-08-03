import { describe, expect, it } from 'vitest'
import { formatCount, normalizeStats } from '../stats'

describe('normalizeStats', () => {
  it('renvoie un état vide sûr quand le backend ne répond pas', () => {
    const stats = normalizeStats({})

    expect(stats.totalDeclarations).toBe(0)
    expect(stats.successRate).toBe(0)
    expect(stats.isEmpty).toBe(true)
    expect(stats.hasMeaningfulVolume).toBe(false)
  })

  it('ne considère pas un petit volume comme affichable', () => {
    const stats = normalizeStats({ totalDeclarations: 5, todayCount: 2 })

    expect(stats.hasMeaningfulVolume).toBe(false)
  })

  it('affiche les chiffres à partir d\'un volume significatif', () => {
    const stats = normalizeStats({ totalDeclarations: 25, todayCount: 4 })

    expect(stats.hasMeaningfulVolume).toBe(true)
    expect(stats.todayCount).toBe(4)
  })

  it('masque le taux de succès tant que l\'échantillon est trop faible', () => {
    // 1 réponse positive sur 1 = « 100 % » statistiquement trompeur.
    const stats = normalizeStats({ respondedCount: 1, successRate: 100 })

    expect(stats.hasMeaningfulSuccessRate).toBe(false)
  })

  it('autorise le taux de succès dès 10 réponses', () => {
    const stats = normalizeStats({ respondedCount: 10, successRate: 60 })

    expect(stats.hasMeaningfulSuccessRate).toBe(true)
    expect(stats.successRate).toBe(60)
  })

  it('n\'invente aucun chiffre (pas de boost artificiel)', () => {
    const stats = normalizeStats({ totalDeclarations: 3, todayCount: 1 })

    // L'ancien statsBooster ajoutait +5 puis +1/30min : plus rien ici.
    expect(stats.totalDeclarations).toBe(3)
    expect(stats.todayCount).toBe(1)
  })
})

describe('formatCount', () => {
  it('laisse les petits nombres tels quels', () => {
    expect(formatCount(0)).toBe('0')
    expect(formatCount(999)).toBe('999')
  })

  it('abrège les milliers', () => {
    expect(formatCount(1500)).toBe('1,5k')
    expect(formatCount(12000)).toBe('12k')
  })

  it('tolère les valeurs invalides', () => {
    expect(formatCount(undefined)).toBe('0')
    expect(formatCount(null)).toBe('0')
  })
})
