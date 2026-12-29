import { displayName, formatAnswerSeconds, formatSpeed, modeLabel, SHARE_URL } from './game'
import type { MilitaryRankId } from './records'
import type { AnswerRecord, GameConfig } from './types'

export interface ResultCardInput {
  config: GameConfig
  answers: AnswerRecord[]
  bestStreak: number
  score: number
  total: number
  accuracy: number
  detailed?: boolean
  playerRank?: { id: MilitaryRankId; title: string; tier: string }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`تعذّر تحميل ${src}`))
    image.src = src
  })
}

function drawFlag(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const band = height / 3
  ctx.fillStyle = '#007A3D'
  ctx.fillRect(x, y, width, band)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(x, y + band, width, band)
  ctx.fillStyle = '#000000'
  ctx.fillRect(x, y + band * 2, width, band)
  ctx.fillStyle = '#CE1126'
  const starY = y + band * 1.5
  for (const starX of [x + width * 0.3, x + width * 0.5, x + width * 0.7]) {
    drawStar(ctx, starX, starY, band * 0.28)
  }
}

function drawRankBoard(
  ctx: CanvasRenderingContext2D,
  eagle: HTMLImageElement,
  rankId: MilitaryRankId,
  x: number,
  y: number,
) {
  const w = 78
  const h = 104
  ctx.fillStyle = '#260f14'
  ctx.strokeStyle = '#b9a779'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 10)
  ctx.fill()
  ctx.stroke()

  const star = (cx: number, cy: number) => {
    ctx.fillStyle = '#b9a779'
    drawStar(ctx, cx, cy, 7)
  }
  const stars = (count: number, cy: number) => {
    const gap = 16
    const start = x + w / 2 - ((count - 1) * gap) / 2
    for (let i = 0; i < count; i += 1) star(start + i * gap, cy)
  }
  const drawEagle = (top: number) => ctx.drawImage(eagle, x + 12, y + top, 54, 40)
  const sabres = (top: number) => {
    ctx.strokeStyle = '#b9a779'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x + 18, y + top + 22)
    ctx.lineTo(x + 60, y + top)
    ctx.moveTo(x + 60, y + top + 22)
    ctx.lineTo(x + 18, y + top)
    ctx.stroke()
  }
  const bar = () => {
    ctx.fillStyle = '#b9a779'
    ctx.fillRect(x + 16, y + 86, 46, 7)
  }

  if (rankId === 'raqib') {
    ctx.strokeStyle = '#b9a779'
    ctx.lineWidth = 4
    ctx.lineJoin = 'round'
    for (const top of [28, 46, 64]) {
      ctx.beginPath()
      ctx.moveTo(x + 16, y + top + 12)
      ctx.lineTo(x + 39, y + top)
      ctx.lineTo(x + 62, y + top + 12)
      ctx.stroke()
    }
    return
  }
  if (rankId === 'musaid') {
    drawEagle(28)
    bar()
    return
  }
  if (rankId === 'musaid-awwal') {
    drawEagle(10)
    stars(2, y + 64)
    bar()
    return
  }
  if (rankId === 'mulazim') stars(1, y + 52)
  if (rankId === 'mulazim-awwal') stars(2, y + 52)
  if (rankId === 'naqib') stars(3, y + 52)
  if (rankId === 'raid') drawEagle(32)
  if (rankId === 'muqaddam') {
    drawEagle(16)
    stars(1, y + 74)
  }
  if (rankId === 'aqid') {
    drawEagle(16)
    stars(2, y + 74)
  }
  if (rankId === 'amid') {
    drawEagle(12)
    stars(3, y + 74)
  }
  if (rankId === 'liwa') {
    drawEagle(12)
    sabres(62)
  }
  if (rankId === 'imad') {
    drawEagle(6)
    stars(1, y + 52)
    sabres(68)
  }
  if (rankId === 'imad-awwal') {
    drawEagle(6)
    stars(2, y + 52)
    sabres(68)
  }
  if (rankId === 'fariq') {
    drawEagle(4)
    stars(3, y + 50)
    sabres(70)
  }
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const x = cx + Math.cos(angle) * radius
    const y = cy + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
    const inner = angle + Math.PI / 5
    ctx.lineTo(cx + Math.cos(inner) * radius * 0.4, cy + Math.sin(inner) * radius * 0.4)
  }
  ctx.closePath()
  ctx.fill()
}

export async function renderResultCard(input: ResultCardInput): Promise<Blob> {
  await document.fonts.load('64px "Najwa Arabic"')
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = input.detailed ? 1320 + input.answers.length * 46 + 180 : 1440
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('تعذّر رسم البطاقة')

  ctx.fillStyle = '#260f14'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#b9a779'
  ctx.lineWidth = 10
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72)

  const eagle = await loadImage('/syrian-golden-eagle.svg')
  ctx.drawImage(eagle, 430, 80, 220, 164)
  drawFlag(ctx, 430, 270, 220, 146)

  ctx.fillStyle = '#fbf9f4'
  ctx.textAlign = 'center'
  ctx.direction = 'rtl'
  ctx.font = '72px "Najwa Arabic", sans-serif'
  ctx.fillText('وجوه الدولة', 540, 500)

  ctx.fillStyle = '#b9a779'
  ctx.font = '92px "Najwa Arabic", sans-serif'
  ctx.fillText(`${input.score} من ${input.total}`, 540, 640)
  ctx.fillStyle = '#edebe0'
  ctx.font = '42px "Najwa Arabic", sans-serif'
  ctx.fillText(`الدقة ${input.accuracy}٪`, 540, 710)
  if (input.playerRank) {
    drawRankBoard(ctx, eagle, input.playerRank.id, 501, 728)
    ctx.fillStyle = '#edebe0'
    ctx.font = '36px "Najwa Arabic", sans-serif'
    ctx.fillText(`${input.playerRank.title} · ${input.playerRank.tier}`, 540, 868)
  }
  ctx.fillText(modeLabel(input.config.mode), 540, 910)

  const speeds = input.answers
  const fastest = speeds
    .filter((item) => item.correct && item.responseMs != null)
    .map((item) => item.responseMs as number)
  const fastestMs = fastest.length ? Math.min(...fastest) : null
  const timed = speeds.filter((item) => item.responseMs != null && !item.skipped)
  const averageMs = timed.length
    ? timed.reduce((sum, item) => sum + (item.responseMs ?? 0), 0) / timed.length
    : null

  ctx.fillStyle = '#fbf9f4'
  ctx.font = '40px "Najwa Arabic", sans-serif'
  ctx.fillText(`أسرع إجابة ${formatSpeed(fastestMs)}`, 540, 960)
  ctx.fillText(`متوسط السرعة ${formatSpeed(averageMs)}`, 540, 1010)
  ctx.fillText(`أفضل سلسلة ${input.bestStreak}`, 540, 1060)

  if (input.detailed) {
    ctx.fillStyle = '#fbf9f4'
    ctx.font = '32px "Najwa Arabic", sans-serif'
    ctx.fillText('تفاصيل الإجابات والوقت', 540, 1120)
    input.answers.forEach((item, index) => {
      const mark = item.correct ? '✓' : item.skipped ? '–' : '✕'
      const seconds = item.skipped ? 'تخطّي' : item.timedOut ? 'انتهى الوقت' : formatAnswerSeconds(item.responseMs)
      ctx.fillText(`${index + 1}. ${mark} ${displayName(item.official)} · ${seconds}`, 540, 1170 + index * 42)
    })
  }

  ctx.fillStyle = '#b9a779'
  ctx.font = '36px "Najwa Arabic", sans-serif'
  ctx.fillText(SHARE_URL.replace('https://', ''), 540, canvas.height - 160)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('تعذّر إنشاء الصورة')
  return blob
}

export async function renderStoryCard(input: ResultCardInput): Promise<Blob> {
  await document.fonts.load('64px "Najwa Arabic"')
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('تعذّر رسم بطاقة القصة')

  ctx.fillStyle = '#260f14'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#b9a779'
  ctx.lineWidth = 12
  ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80)

  const eagle = await loadImage('/syrian-golden-eagle.svg')
  ctx.drawImage(eagle, 390, 140, 300, 224)
  drawFlag(ctx, 390, 390, 300, 200)

  ctx.fillStyle = '#fbf9f4'
  ctx.textAlign = 'center'
  ctx.direction = 'rtl'
  ctx.font = '78px "Najwa Arabic", sans-serif'
  ctx.fillText('وجوه الدولة', 540, 700)
  ctx.fillStyle = '#b9a779'
  ctx.font = '108px "Najwa Arabic", sans-serif'
  ctx.fillText(`${input.score} من ${input.total}`, 540, 860)
  ctx.fillStyle = '#edebe0'
  ctx.font = '44px "Najwa Arabic", sans-serif'
  ctx.fillText(`الدقة ${input.accuracy}٪`, 540, 940)
  if (input.playerRank) {
    drawRankBoard(ctx, eagle, input.playerRank.id, 501, 980)
    ctx.fillStyle = '#edebe0'
    ctx.font = '38px "Najwa Arabic", sans-serif'
    ctx.fillText(`${input.playerRank.title} · ${input.playerRank.tier}`, 540, 1140)
  }
  ctx.fillText(modeLabel(input.config.mode), 540, 1210)
  ctx.fillText(`أفضل سلسلة ${input.bestStreak}`, 540, 1280)
  ctx.fillStyle = '#b9a779'
  ctx.font = '36px "Najwa Arabic", sans-serif'
  ctx.fillText(SHARE_URL.replace('https://', ''), 540, 1760)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('تعذّر إنشاء صورة القصة')
  return blob
}

export async function shareResultCard(blob: Blob, filename = 'wujuh-aldawla.png') {

  const file = new File([blob], filename, { type: 'image/png' })
  const shareData = { files: [file], title: 'وجوه الدولة' }
  if (navigator.canShare?.(shareData) && navigator.share) {
    await navigator.share(shareData)
    return
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
