// changed by Cursor: compose kartu story 9:16 dari canvas dunia + share/download
const STORY_W = 1080
const STORY_H = 1920

function roundRect(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function coverDraw(
  ctx: CanvasRenderingContext2D, source: HTMLCanvasElement,
  x: number, y: number, w: number, h: number,
) {
  const scale = Math.max(w / source.width, h / source.height)
  const sw = w / scale
  const sh = h / scale
  const sx = (source.width - sw) / 2
  const sy = (source.height - sh) / 2
  ctx.drawImage(source, sx, sy, sw, sh, x, y, w, h)
}

export async function buildStoryCard(source: HTMLCanvasElement, label = 'Dunia Bila') {
  const card = document.createElement('canvas')
  card.width = STORY_W
  card.height = STORY_H
  const ctx = card.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D tidak tersedia')

  const sky = ctx.createLinearGradient(0, 0, 0, STORY_H)
  sky.addColorStop(0, '#0b1424')
  sky.addColorStop(.45, '#13243a')
  sky.addColorStop(1, '#1a1520')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, STORY_W, STORY_H)

  const frameX = 56
  const frameY = 210
  const frameW = STORY_W - frameX * 2
  const frameH = 1180
  ctx.save()
  roundRect(ctx, frameX, frameY, frameW, frameH, 36)
  ctx.clip()
  coverDraw(ctx, source, frameX, frameY, frameW, frameH)
  ctx.restore()

  ctx.strokeStyle = '#ffffff28'
  ctx.lineWidth = 2
  roundRect(ctx, frameX, frameY, frameW, frameH, 36)
  ctx.stroke()

  ctx.fillStyle = '#f5d463'
  ctx.font = '600 28px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText('ZENLEAP · PERSONAL ATLAS', 64, 110)

  ctx.fillStyle = '#f7f3ea'
  ctx.font = '700 72px Georgia, "Times New Roman", serif'
  ctx.fillText(label, 64, 178)

  ctx.fillStyle = '#c9c4b8'
  ctx.font = '500 30px system-ui, -apple-system, sans-serif'
  ctx.fillText('@billa · Nurul Salsabila', 64, frameY + frameH + 64)
  ctx.fillText('Tiap skill ngebentuk dunia ini.', 64, frameY + frameH + 110)

  ctx.fillStyle = '#ffd75f'
  roundRect(ctx, 64, STORY_H - 160, 260, 64, 18)
  ctx.fill()
  ctx.fillStyle = '#121318'
  ctx.font = '700 28px system-ui, -apple-system, sans-serif'
  ctx.fillText('Lihat dunia', 96, STORY_H - 118)

  return await new Promise<Blob>((resolve, reject) => {
    card.toBlob(blob => blob ? resolve(blob) : reject(new Error('Gagal buat gambar story')), 'image/png')
  })
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function shareWorldStory(source: HTMLCanvasElement) {
  const blob = await buildStoryCard(source)
  const file = new File([blob], 'dunia-bila-story.png', { type: 'image/png' })
  const canShareFile = typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  if (canShareFile && navigator.share) {
    try {
      await navigator.share({
        files: [file],
        title: 'Dunia Bila',
        text: 'Lihat dunia belajar aku di ZenLeap',
      })
      return 'shared' as const
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled' as const
    }
  }
  downloadBlob(blob, file.name)
  return 'downloaded' as const
}

export function findWorldCanvas(root: ParentNode = document) {
  return root.querySelector('.profile-scene canvas, .world-viewport canvas') as HTMLCanvasElement | null
}
