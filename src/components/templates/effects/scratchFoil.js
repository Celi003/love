/**
 * Pellicule argentée d'un ticket à gratter : peinture, grattage et mesure de
 * la surface déjà grattée.
 */

const LABEL = 'GRATTE ICI ✦ '
// Un pixel sur N suffit pour estimer la surface grattée, sans coût notable.
const SAMPLE_STRIDE = 12

export function paintFoil(ctx, width, height) {
  ctx.save()
  ctx.globalCompositeOperation = 'source-over'

  const metal = ctx.createLinearGradient(0, 0, width, height)
  metal.addColorStop(0, '#9ea3a8')
  metal.addColorStop(0.35, '#e4e7ea')
  metal.addColorStop(0.5, '#b9bdc2')
  metal.addColorStop(0.75, '#eef0f2')
  metal.addColorStop(1, '#a4a9ae')
  ctx.fillStyle = metal
  ctx.fillRect(0, 0, width, height)

  // Mention répétée en diagonale, comme sur les vrais tickets.
  ctx.translate(width / 2, height / 2)
  ctx.rotate(-Math.PI / 12)
  ctx.font = '600 13px "Space Grotesk", monospace'
  ctx.fillStyle = 'rgba(70, 74, 80, 0.38)'
  const lineWidth = ctx.measureText(LABEL).width
  const reach = Math.hypot(width, height)
  for (let row = 0, y = -reach / 2; y < reach / 2; row += 1, y += 26) {
    // Une ligne sur deux décalée d'un demi-mot : motif en quinconce.
    const offset = row % 2 === 0 ? 0 : lineWidth / 2
    for (let x = -reach / 2 - offset; x < reach / 2; x += lineWidth) {
      ctx.fillText(LABEL, x, y)
    }
  }

  ctx.restore()
}

export function scratchSegment(ctx, from, to, radius) {
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = radius * 2
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
  ctx.restore()
}

/** Part de la pellicule déjà grattée, entre 0 et 1. */
export function scratchedRatio(ctx) {
  const { width, height } = ctx.canvas
  if (!width || !height) return 0

  const alpha = ctx.getImageData(0, 0, width, height).data
  let sampled = 0
  let cleared = 0
  for (let i = 3; i < alpha.length; i += 4 * SAMPLE_STRIDE) {
    sampled += 1
    if (alpha[i] === 0) cleared += 1
  }

  return cleared / sampled
}
