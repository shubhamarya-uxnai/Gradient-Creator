import React, { useEffect, useRef } from "react"

interface ShaderFxOverlayProps {
  webglContainerRef: React.RefObject<HTMLDivElement | null>
  fxParams: Record<string, unknown>
  playing: boolean
  width: number
  height: number
  canvasRef?: React.RefObject<HTMLCanvasElement | null>
}

const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback)
const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback)
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback)

function drawFluted(ctx: CanvasRenderingContext2D, src: HTMLCanvasElement, W: number, H: number, p: Record<string, unknown>, timeSec: number) {
  const count = Math.max(3, Math.round(num(p.flCount, 20)))
  const refract = Math.max(1, num(p.flRefract, 1.8))
  const angleRad = (num(p.flAngle, 0) * Math.PI) / 180
  const edge = Math.max(0, num(p.flEdge, 0.35))
  const cover = Math.min(1, Math.max(0.1, num(p.flCover, 1)))
  const drift = bool(p.flDrift, false) ? (timeSec * 0.4) % 1 : 0

  ctx.clearRect(0, 0, W, H)
  ctx.drawImage(src, 0, 0, W, H)

  const diag = Math.hypot(W, H)
  const slatW = diag / count
  const offscreen = document.createElement("canvas")
  offscreen.width = W
  offscreen.height = H
  const octx = offscreen.getContext("2d")
  if (!octx) return
  octx.save()
  octx.translate(W / 2, H / 2)
  octx.rotate(-angleRad)
  octx.translate(-W / 2, -H / 2)
  octx.drawImage(src, 0, 0, W, H)
  octx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, W * cover, H)
  ctx.clip()
  ctx.translate(W / 2, H / 2)
  ctx.rotate(angleRad)

  const half = diag / 2
  const shift = drift * slatW
  for (let i = -1; i <= count + 1; i++) {
    const x = -half + i * slatW + shift
    const sx = (x + W / 2) * (src.width / W)
    const sw = Math.max(1, (slatW / refract) * (src.width / W))
    const sampleX = Math.min(Math.max(0, sx + (slatW * (1 - 1 / refract)) * 0.5), Math.max(0, src.width - sw))

    ctx.drawImage(offscreen, sampleX, 0, sw, offscreen.height, x, -half, slatW + 0.5, diag)

    if (edge > 0.01) {
      const grad = ctx.createLinearGradient(x, 0, x + slatW, 0)
      grad.addColorStop(0, `rgba(0,0,0,${(edge * 0.45).toFixed(3)})`)
      grad.addColorStop(0.22, `rgba(255,255,255,${(edge * 0.55).toFixed(3)})`)
      grad.addColorStop(0.45, "rgba(255,255,255,0)")
      grad.addColorStop(1, `rgba(0,0,0,${(edge * 0.35).toFixed(3)})`)
      ctx.fillStyle = grad
      ctx.fillRect(x, -half, slatW + 0.5, diag)
    }
  }
  ctx.restore()
}

function drawHalftone(ctx: CanvasRenderingContext2D, src: HTMLCanvasElement, W: number, H: number, p: Record<string, unknown>) {
  const cell = Math.max(4, num(p.htCell, 16))
  const aspect = Math.max(0.2, num(p.htAspect, 1))
  const maxR = Math.max(0.2, num(p.htMax, 1.05)) * cell * 0.5
  const minR = Math.max(0, num(p.htMin, 0)) * cell * 0.5
  const gamma = Math.max(0.2, num(p.htGamma, 1))
  const angleRad = (num(p.htAngle, 0) * Math.PI) / 180
  const shape = str(p.htShape, "circle")
  const mode = str(p.htMode, "ink")
  const ink = str(p.htInk, "#0a0a0a")
  const paper = str(p.htPaper, "#f2f200")
  const invert = bool(p.htInvert, false)

  const gw = Math.max(8, Math.round(W / Math.max(2, cell * 0.5)))
  const gh = Math.max(8, Math.round(H / Math.max(2, cell * aspect * 0.5)))
  const tmp = document.createElement("canvas")
  tmp.width = gw
  tmp.height = gh
  const tctx = tmp.getContext("2d", { willReadFrequently: true })
  if (!tctx) return
  tctx.drawImage(src, 0, 0, gw, gh)
  const data = tctx.getImageData(0, 0, gw, gh).data

  ctx.fillStyle = paper
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.rotate(angleRad)
  const diag = Math.hypot(W, H) / 2
  const stepY = cell * aspect

  for (let y = -diag; y <= diag; y += stepY) {
    for (let x = -diag; x <= diag; x += cell) {
      const px = x * Math.cos(angleRad) - y * Math.sin(angleRad) + W / 2
      const py = x * Math.sin(angleRad) + y * Math.cos(angleRad) + H / 2
      if (px < -cell || px > W + cell || py < -cell || py > H + cell) continue

      const ix = Math.min(gw - 1, Math.max(0, Math.floor((px / W) * gw)))
      const iy = Math.min(gh - 1, Math.max(0, Math.floor((py / H) * gh)))
      const idx = (iy * gw + ix) * 4
      const r = data[idx], g = data[idx + 1], b = data[idx + 2]
      let lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      if (!invert) lum = 1 - lum
      const radius = minR + (maxR - minR) * Math.pow(Math.min(1, Math.max(0, lum)), gamma)
      if (radius <= 0.4) continue

      ctx.fillStyle = mode === "source" ? `rgb(${r},${g},${b})` : ink
      ctx.beginPath()
      if (shape === "square") {
        ctx.rect(x - radius, y - radius, radius * 2, radius * 2)
      } else if (shape === "diamond") {
        ctx.moveTo(x, y - radius * 1.15)
        ctx.lineTo(x + radius * 1.15, y)
        ctx.lineTo(x, y + radius * 1.15)
        ctx.lineTo(x - radius * 1.15, y)
        ctx.closePath()
      } else {
        ctx.arc(x, y, radius, 0, Math.PI * 2)
      }
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawDotGlass(ctx: CanvasRenderingContext2D, src: HTMLCanvasElement, W: number, H: number, p: Record<string, unknown>) {
  const cell = Math.max(14, num(p.dgCell, 62))
  const overlap = num(p.dgOverlap, 0.04)
  const depth = Math.max(0, num(p.dgDepth, 0.45))
  const lightRad = (num(p.dgLight, 140) * Math.PI) / 180
  const rim = Math.max(0, num(p.dgRim, 0.25))

  ctx.clearRect(0, 0, W, H)
  ctx.drawImage(src, 0, 0, W, H)

  const radius = cell * (0.5 + overlap)
  const lx = Math.cos(lightRad) * radius * 0.45
  const ly = Math.sin(lightRad) * radius * 0.45
  const sx = src.width / W
  const sy = src.height / H

  for (let cy = cell / 2; cy < H + cell; cy += cell) {
    for (let cx = cell / 2; cx < W + cell; cx += cell) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.clip()

      const zoom = 1 + depth * 1.2
      const sw = (radius * 2 * sx) / zoom
      const sh = (radius * 2 * sy) / zoom
      const srcX = Math.min(Math.max(0, cx * sx - sw / 2), Math.max(0, src.width - sw))
      const srcY = Math.min(Math.max(0, cy * sy - sh / 2), Math.max(0, src.height - sh))
      ctx.drawImage(src, srcX, srcY, sw, sh, cx - radius, cy - radius, radius * 2, radius * 2)

      const grad = ctx.createRadialGradient(cx + lx, cy + ly, radius * 0.08, cx, cy, radius)
      grad.addColorStop(0, `rgba(255,255,255,${(rim * 0.85).toFixed(3)})`)
      grad.addColorStop(0.55, "rgba(255,255,255,0)")
      grad.addColorStop(1, `rgba(0,0,0,${(depth * 0.42).toFixed(3)})`)
      ctx.fillStyle = grad
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)
      ctx.restore()
    }
  }
}

function drawPanes(ctx: CanvasRenderingContext2D, src: HTMLCanvasElement, W: number, H: number, p: Record<string, unknown>, timeSec: number) {
  const count = Math.max(2, Math.round(num(p.pnCount, 6)))
  const shape = str(p.pnShape, "rrect")
  const innerScale = Math.min(0.95, Math.max(0.1, num(p.pnScale, 0.42)))
  const offX = num(p.pnOffX, 0.1) * W
  const offY = num(p.pnOffY, 0.07) * H
  const corner = Math.max(0, num(p.pnRadius, 0.16))
  const alpha = Math.min(1, Math.max(0.05, num(p.pnAlpha, 0.5)))
  const glow = Math.max(0, num(p.pnGlow, 0.55))
  const rotDeg = num(p.pnRot, 12) + (bool(p.pnSpin, false) ? timeSec * 15 : 0)

  ctx.clearRect(0, 0, W, H)
  ctx.drawImage(src, 0, 0, W, H)

  for (let i = 0; i < count; i++) {
    const t = (i + 1) / count
    const scale = 1 - (1 - innerScale) * t
    const pw = W * scale
    const ph = H * scale
    const cx = W / 2 + offX * (t - 0.5)
    const cy = H / 2 + offY * (t - 0.5)
    const angle = ((rotDeg * (t - 0.3)) * Math.PI) / 180

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.beginPath()
    if (shape === "circle") {
      ctx.arc(0, 0, Math.min(pw, ph) * 0.48, 0, Math.PI * 2)
    } else if (shape === "arc") {
      ctx.arc(0, 0, Math.min(pw, ph) * 0.48, -Math.PI * 0.85, Math.PI * 0.65)
      ctx.arc(0, 0, Math.min(pw, ph) * 0.3, Math.PI * 0.65, -Math.PI * 0.85, true)
      ctx.closePath()
    } else {
      const r = Math.min(pw, ph) * corner
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, r)
    }

    ctx.save()
    ctx.clip()
    ctx.globalAlpha = alpha
    ctx.drawImage(src, 0, 0, src.width, src.height, -pw / 2, -ph / 2, pw, ph)
    ctx.restore()

    if (glow > 0.01) {
      ctx.strokeStyle = `rgba(255,255,255,${(glow * 0.55).toFixed(3)})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.restore()
  }
}

export function ShaderFxOverlay({ webglContainerRef, fxParams, playing, width, height, canvasRef }: ShaderFxOverlayProps) {
  const internalRef = useRef<HTMLCanvasElement>(null)
  const targetRef = canvasRef || internalRef
  const fx = str(fxParams.fx, "none")

  useEffect(() => {
    if (fx === "none") return
    let raf = 0
    const start = performance.now()

    const render = (now: number) => {
      const dst = targetRef.current
      const src = webglContainerRef.current?.querySelector("canvas") as HTMLCanvasElement | null
      if (dst && src && src.width > 0 && src.height > 0) {
        const w = Math.min(800, Math.max(64, width))
        const h = Math.max(64, Math.round((w * height) / Math.max(1, width)))
        if (dst.width !== w || dst.height !== h) {
          dst.width = w
          dst.height = h
        }
        const ctx = dst.getContext("2d")
        if (ctx) {
          const timeSec = playing ? (now - start) / 1000 : 0
          if (fx === "fluted") drawFluted(ctx, src, w, h, fxParams, timeSec)
          else if (fx === "halftone") drawHalftone(ctx, src, w, h, fxParams)
          else if (fx === "dotglass") drawDotGlass(ctx, src, w, h, fxParams)
          else if (fx === "panes") drawPanes(ctx, src, w, h, fxParams, timeSec)
        }
      }
      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => cancelAnimationFrame(raf)
  }, [fx, fxParams, playing, width, height, webglContainerRef, targetRef])

  if (fx === "none") return null

  return (
    <canvas
      ref={targetRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  )
}
