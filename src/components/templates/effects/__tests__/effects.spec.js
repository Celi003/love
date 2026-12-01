import { describe, expect, it } from 'vitest'
import { createSnowGlobe } from '../snowGlobe'
import { createFireworks } from '../fireworks'

// Générateur pseudo-aléatoire déterministe : des tests reproductibles.
function seeded(seed = 42) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function simulate(engine, seconds, step = 1 / 60) {
  for (let t = 0; t < seconds; t += step) engine.step(step)
}

describe('boule à neige', () => {
  it('démarre avec toute la neige posée', () => {
    const globe = createSnowGlobe(seeded())
    globe.resize(300, 300)
    expect(globe.activity()).toBe(0)
  })

  it('une secousse soulève la neige, qui finit par retomber', () => {
    const globe = createSnowGlobe(seeded())
    globe.resize(300, 300)

    globe.shake(1)
    expect(globe.activity()).toBe(1)

    simulate(globe, 2)
    const midway = globe.activity()
    expect(midway).toBeGreaterThan(0)

    simulate(globe, 30)
    expect(globe.activity()).toBeLessThan(midway)
    expect(globe.activity()).toBeLessThan(0.05)
  })
})

describe('feu d\'artifice', () => {
  it('une fusée éclate puis s\'éteint complètement', () => {
    const show = createFireworks(seeded())
    show.resize(400, 600)

    show.launch(200)
    expect(show.isIdle()).toBe(false)

    simulate(show, 8)
    expect(show.isIdle()).toBe(true)
  })
})
