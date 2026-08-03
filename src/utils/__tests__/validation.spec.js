import { describe, expect, it } from 'vitest'
import { validateEmail, validateMessage, validatePhone, validateRecipientName } from '../validation'
import { formatPrice, truncateText } from '../formatters'
import { MESSAGE_STARTERS, PRICE, TEMPLATES, getTemplateType } from '../constants'

describe('validateEmail', () => {
  it('accepte les emails valides', () => {
    expect(validateEmail('kevin@example.com')).toBe(true)
    expect(validateEmail('a.b+c@sub.domain.fr')).toBe(true)
  })

  it('rejette les emails invalides', () => {
    expect(validateEmail('')).toBe(false)
    expect(validateEmail('kevin')).toBe(false)
    expect(validateEmail('kevin@')).toBe(false)
    expect(validateEmail('kevin@example')).toBe(false)
    expect(validateEmail('a b@example.com')).toBe(false)
  })
})

describe('validatePhone', () => {
  it('accepte les numéros locaux et internationaux', () => {
    expect(validatePhone('66123456')).toBe(true)
    expect(validatePhone('+229 66 12 34 56')).toBe(true)
  })

  it('rejette les numéros trop courts ou non numériques', () => {
    expect(validatePhone('123')).toBe(false)
    expect(validatePhone('abcdefgh')).toBe(false)
    expect(validatePhone('')).toBe(false)
  })
})

describe('validateMessage', () => {
  it('exige la longueur minimale sur le texte détrimé', () => {
    expect(validateMessage('trop court')).toBe(false)
    expect(validateMessage('   '.repeat(20))).toBeFalsy()
    expect(validateMessage('Un message suffisamment long pour passer.')).toBe(true)
  })
})

describe('validateRecipientName', () => {
  it('exige au moins 2 caractères', () => {
    expect(validateRecipientName('')).toBeFalsy()
    expect(validateRecipientName('A')).toBe(false)
    expect(validateRecipientName('Jo')).toBe(true)
  })
})

describe('formatPrice', () => {
  it('dérive les libellés depuis PRICE (source unique)', () => {
    expect(formatPrice('XOF')).toBe(`${PRICE.XOF} F CFA`)
    expect(formatPrice('EUR')).toContain('€')
    expect(formatPrice('USD')).toContain('$')
  })

  it('retombe sur le XOF pour une devise inconnue', () => {
    expect(formatPrice('JPY')).toBe(`${PRICE.XOF} F CFA`)
  })
})

describe('truncateText', () => {
  it('ne tronque pas les textes courts', () => {
    expect(truncateText('court', 10)).toBe('court')
  })

  it('tronque et ajoute une ellipse', () => {
    expect(truncateText('abcdefghij', 5)).toBe('abcde...')
  })
})

describe('getTemplateType', () => {
  it('renvoie le type déclaré du template', () => {
    expect(getTemplateType('friend')).toBe('friendship')
    expect(getTemplateType('apology')).toBe('apology')
    expect(getTemplateType('birthday')).toBe('birthday')
  })

  it('considère les templates sans type comme des déclarations d\'amour', () => {
    expect(getTemplateType('quick')).toBe('love')
    expect(getTemplateType('game')).toBe('love')
  })

  it('reste robuste sur un id inconnu', () => {
    expect(getTemplateType('inexistant')).toBe('love')
  })
})

describe('MESSAGE_STARTERS', () => {
  it('couvre chaque type de template existant', () => {
    const types = new Set(TEMPLATES.map((t) => t.type || 'love'))

    for (const type of types) {
      expect(MESSAGE_STARTERS[type], `amorces manquantes pour "${type}"`).toBeDefined()
      expect(MESSAGE_STARTERS[type].length).toBeGreaterThan(0)
    }
  })

  it('produit des amorces au-dessus du minimum de 20 caractères', () => {
    for (const [type, starters] of Object.entries(MESSAGE_STARTERS)) {
      for (const starter of starters) {
        const rendered = starter.replaceAll('{name}', 'Sarah')
        expect(
          validateMessage(rendered),
          `amorce trop courte pour "${type}": ${rendered}`
        ).toBe(true)
      }
    }
  })
})

describe('TEMPLATES', () => {
  it('a des identifiants uniques', () => {
    const ids = TEMPLATES.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
