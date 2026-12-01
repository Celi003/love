/**
 * Feu d'artifice en canvas 2D : des fusées montent, éclatent en gerbes
 * d'étincelles qui retombent et s'éteignent. Le canvas reste transparent pour
 * laisser voir le fond du template.
 */

const GRAVITY = 260
const SPARK_GRAVITY = 70
const SPARK_DRAG = 1.9
const SPARKS_PER_BURST = 64

// Champagne, laiton, corail, blanc chaud : la palette du template Minuit pile.
const PALETTE = ['#f2d49b', '#c89b3c', '#ff6b4a', '#fff4e0', '#ffd27a']

export function createFireworks(random = Math.random) {
  let width = 0
  let height = 0
  const rockets = []
  const sparks = []

  function resize(nextWidth, nextHeight) {
    width = nextWidth
    height = nextHeight
  }

  function pickColor() {
    return PALETTE[Math.floor(random() * PALETTE.length)]
  }

  /** Lancer une fusée ; elle éclate à son apogée. */
  function launch(x = width * (0.15 + random() * 0.7)) {
    const apex = height * (0.14 + random() * 0.28)
    rockets.push({
      x,
      y: height,
      vx: (random() - 0.5) * 40,
      // Vitesse initiale juste suffisante pour atteindre l'apogée voulue.
      vy: -Math.sqrt(2 * GRAVITY * (height - apex)),
      color: pickColor()
    })
  }

  function burst(x, y, color) {
    for (let i = 0; i < SPARKS_PER_BURST; i++) {
      const angle = (i / SPARKS_PER_BURST) * Math.PI * 2 + random() * 0.2
      const speed = 70 + random() * 150
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        fade: 0.45 + random() * 0.45,
        color: random() < 0.2 ? pickColor() : color
      })
    }
  }

  function step(dt) {
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i]
      rocket.vy += GRAVITY * dt
      rocket.x += rocket.vx * dt
      rocket.y += rocket.vy * dt
      if (rocket.vy >= 0) {
        burst(rocket.x, rocket.y, rocket.color)
        rockets.splice(i, 1)
      }
    }

    const damping = Math.exp(-SPARK_DRAG * dt)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i]
      spark.px = spark.x
      spark.py = spark.y
      spark.vx *= damping
      spark.vy = spark.vy * damping + SPARK_GRAVITY * dt
      spark.x += spark.vx * dt
      spark.y += spark.vy * dt
      spark.life -= spark.fade * dt
      if (spark.life <= 0) sparks.splice(i, 1)
    }
  }

  function draw(ctx) {
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'

    for (const rocket of rockets) {
      ctx.strokeStyle = rocket.color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(rocket.x, rocket.y)
      ctx.lineTo(rocket.x - rocket.vx * 0.04, rocket.y - rocket.vy * 0.04)
      ctx.stroke()
    }

    for (const spark of sparks) {
      ctx.globalAlpha = Math.max(spark.life, 0)
      ctx.strokeStyle = spark.color
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(spark.px, spark.py)
      // Traînée proportionnelle à la vitesse : effet de pose longue.
      ctx.lineTo(spark.x + spark.vx * 0.02, spark.y + spark.vy * 0.02)
      ctx.stroke()
    }

    ctx.restore()
  }

  function isIdle() {
    return rockets.length === 0 && sparks.length === 0
  }

  return { resize, launch, step, draw, isIdle }
}
