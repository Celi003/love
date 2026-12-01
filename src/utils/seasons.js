/**
 * Éditions saisonnières : leurs templates n'apparaissent dans le choix de
 * style que pendant leur fenêtre. Une déclaration déjà envoyée reste lisible
 * toute l'année (voir le registre des templates).
 */
export const SEASONS = {
  fetes: {
    label: 'Édition Fêtes',
    // Du 1er décembre au 10 janvier inclus : la fenêtre enjambe le Nouvel An.
    from: { month: 12, day: 1 },
    to: { month: 1, day: 10 },
    endLabel: 'jusqu\'au 10 janvier'
  }
}

const monthDay = ({ month, day }) => month * 100 + day

export function isSeasonActive(seasonId, date = new Date()) {
  const season = SEASONS[seasonId]
  if (!season) return false

  const today = monthDay({ month: date.getMonth() + 1, day: date.getDate() })
  const from = monthDay(season.from)
  const to = monthDay(season.to)

  return from <= to
    ? today >= from && today <= to
    : today >= from || today <= to
}

/**
 * Année à fêter : en décembre on annonce la suivante, après le 1er janvier
 * c'est celle qui vient de commencer.
 */
export function celebratedYear(date = new Date()) {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear()
}

/** Millisecondes avant minuit du 1er janvier (0 si la date est passée). */
export function msUntilNewYear(date = new Date()) {
  const midnight = new Date(celebratedYear(date), 0, 1, 0, 0, 0, 0)
  return Math.max(0, midnight.getTime() - date.getTime())
}
