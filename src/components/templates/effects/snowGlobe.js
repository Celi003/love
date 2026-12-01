/**
 * Simulation de la boule à neige : un décor nocturne peint une fois, et des
 * flocons qui retombent sur la colline après chaque secousse. La physique
 * (`shake`, `step`, `activity`) ne touche pas au DOM : elle se teste seule.
 */

const FLAKE_COUNT = 220
// Gravité et frottement de l'eau : vitesse limite ≈ GRAVITY / DRAG ≈ 28 px/s.
const GRAVITY = 42
const DRAG = 1.5
const SWAY = 7
const WALL_BOUNCE = 0.45

const COLORS = {
  skyTop: '#1d4b5c',
  skyBottom: '#0a1d26',
  moon: '#f4ecdd',
  hillBack: '#cfe0e6',
  hillFront: '#f2f7f8',
  shade: '#b9ccd4',
  pine: '#0f3b30',
  pineSnow: '#e8f1f3',
  wall: '#7a2a2a',
  roof: '#2b1b12',
  window: '#f6c35b',
  flake: 'rgba(255, 255, 255, 0.92)'
}

export function createSnowGlobe(random = Math.random) {
  let width = 0
  let height = 0
  let radius = 0
  let centerX = 0
  let centerY = 0
  let time = 0
  let flakes = []
  let scenery = null

  function groundY(x) {
    const t = x / width
    return height * (0.74 + 0.035 * Math.sin(t * Math.PI * 2 + 0.6) + 0.012 * Math.sin(t * Math.PI * 5))
  }

  function restingFlake() {
    const x = random() * width
    return {
      x,
      y: groundY(x) - random() * 3,
      vx: 0,
      vy: 0,
      size: 0.8 + random() * 1.9,
      phase: random() * Math.PI * 2,
      settled: true
    }
  }

  function resize(nextWidth, nextHeight) {
    width = nextWidth
    height = nextHeight
    radius = Math.min(width, height) / 2
    centerX = width / 2
    centerY = height / 2
    flakes = Array.from({ length: FLAKE_COUNT }, restingFlake)
    scenery = null
  }

  /** Secouer : chaque flocon repart avec une impulsion aléatoire. */
  function shake(strength = 1) {
    for (const flake of flakes) {
      flake.settled = false
      // Impulsion surtout latérale : la neige tourbillonne au lieu de
      // se plaquer contre le haut du verre.
      flake.vx += (random() - 0.5) * 320 * strength
      flake.vy -= (60 + random() * 160) * strength
    }
  }

  function keepInsideGlass(flake) {
    const dx = flake.x - centerX
    const dy = flake.y - centerY
    const distance = Math.hypot(dx, dy)
    const limit = radius - flake.size - 2
    if (distance <= limit || distance === 0) return

    const nx = dx / distance
    const ny = dy / distance
    flake.x = centerX + nx * limit
    flake.y = centerY + ny * limit

    const along = flake.vx * nx + flake.vy * ny
    if (along > 0) {
      flake.vx -= (1 + WALL_BOUNCE) * along * nx
      flake.vy -= (1 + WALL_BOUNCE) * along * ny
    }
  }

  function step(dt) {
    time += dt
    const damping = Math.exp(-DRAG * dt)

    for (const flake of flakes) {
      if (flake.settled) continue

      flake.vy += GRAVITY * dt
      flake.vx *= damping
      flake.vy *= damping
      flake.x += (flake.vx + Math.sin(time * 1.4 + flake.phase) * SWAY) * dt
      flake.y += flake.vy * dt

      keepInsideGlass(flake)

      const ground = groundY(flake.x)
      if (flake.vy > 0 && flake.y >= ground) {
        flake.y = ground - random() * 3
        flake.vx = 0
        flake.vy = 0
        flake.settled = true
      }
    }
  }

  /** Part des flocons encore en suspension (0 = tout est retombé). */
  function activity() {
    if (!flakes.length) return 0
    return flakes.filter((flake) => !flake.settled).length / flakes.length
  }

  function drawPine(ctx, x, baseY, size) {
    for (let tier = 0; tier < 3; tier++) {
      const tierWidth = size * (0.62 - tier * 0.14)
      const top = baseY - size * (0.42 + tier * 0.27)
      const bottom = baseY - size * tier * 0.24

      ctx.fillStyle = COLORS.pine
      ctx.beginPath()
      ctx.moveTo(x, top)
      ctx.lineTo(x - tierWidth, bottom)
      ctx.lineTo(x + tierWidth, bottom)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = COLORS.pineSnow
      ctx.beginPath()
      ctx.moveTo(x, top)
      ctx.lineTo(x - tierWidth * 0.32, top + size * 0.1)
      ctx.lineTo(x + tierWidth * 0.32, top + size * 0.1)
      ctx.closePath()
      ctx.fill()
    }
  }

  function drawCabin(ctx, x, baseY, size) {
    const wallTop = baseY - size * 0.55

    ctx.fillStyle = COLORS.wall
    ctx.fillRect(x - size * 0.5, wallTop, size, size * 0.55)

    ctx.fillStyle = COLORS.roof
    ctx.beginPath()
    ctx.moveTo(x - size * 0.66, wallTop + 2)
    ctx.lineTo(x, wallTop - size * 0.42)
    ctx.lineTo(x + size * 0.66, wallTop + 2)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = COLORS.pineSnow
    ctx.beginPath()
    ctx.moveTo(x - size * 0.7, wallTop + 2)
    ctx.lineTo(x, wallTop - size * 0.46)
    ctx.lineTo(x + size * 0.7, wallTop + 2)
    ctx.lineTo(x, wallTop - size * 0.3)
    ctx.closePath()
    ctx.fill()

    // Fenêtre éclairée : le halo donne la chaleur de la scène.
    const glow = ctx.createRadialGradient(x, wallTop + size * 0.25, 0, x, wallTop + size * 0.25, size * 0.9)
    glow.addColorStop(0, 'rgba(246, 195, 91, 0.45)')
    glow.addColorStop(1, 'rgba(246, 195, 91, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - size, wallTop - size * 0.5, size * 2, size * 1.6)

    ctx.fillStyle = COLORS.window
    ctx.fillRect(x - size * 0.14, wallTop + size * 0.14, size * 0.28, size * 0.22)
  }

  function paintScenery(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, COLORS.skyTop)
    sky.addColorStop(1, COLORS.skyBottom)
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)

    const moonX = width * 0.7
    const moonY = height * 0.26
    const halo = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, radius * 0.45)
    halo.addColorStop(0, 'rgba(244, 236, 221, 0.35)')
    halo.addColorStop(1, 'rgba(244, 236, 221, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = COLORS.moon
    ctx.beginPath()
    ctx.arc(moonX, moonY, radius * 0.07, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = COLORS.hillBack
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let x = 0; x <= width; x += 6) {
      ctx.lineTo(x, groundY(x) - height * 0.07 + Math.sin(x / width * 7) * height * 0.015)
    }
    ctx.lineTo(width, height)
    ctx.fill()

    const pineSize = radius * 0.42
    drawPine(ctx, width * 0.24, groundY(width * 0.24) + 4, pineSize)
    drawPine(ctx, width * 0.36, groundY(width * 0.36) + 6, pineSize * 0.72)
    drawPine(ctx, width * 0.8, groundY(width * 0.8) + 4, pineSize * 0.86)
    drawCabin(ctx, width * 0.57, groundY(width * 0.57) + 4, radius * 0.3)

    const snow = ctx.createLinearGradient(0, height * 0.7, 0, height)
    snow.addColorStop(0, COLORS.hillFront)
    snow.addColorStop(1, COLORS.shade)
    ctx.fillStyle = snow
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let x = 0; x <= width; x += 4) ctx.lineTo(x, groundY(x))
    ctx.lineTo(width, height)
    ctx.fill()
  }

  function draw(ctx) {
    if (!width || !height) return

    if (!scenery) {
      // Le décor ne bouge pas : on le peint une fois hors écran.
      scenery = createLayer(ctx, width, height)
      paintScenery(scenery.ctx)
    }

    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(scenery.canvas, 0, 0, width, height)

    ctx.fillStyle = COLORS.flake
    for (const flake of flakes) {
      ctx.beginPath()
      ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  return { resize, shake, step, draw, activity }
}

/** Calque hors écran à la même densité de pixels que le canvas visible. */
function createLayer(targetCtx, width, height) {
  const ratio = targetCtx.getTransform().a || 1
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return { canvas, ctx }
}
