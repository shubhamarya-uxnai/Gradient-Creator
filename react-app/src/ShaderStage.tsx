import React, { useRef, useState } from "react"
import { GodRays, MeshGradient, NeuroNoise, Warp } from "@paper-design/shaders-react"
import { ShaderFxOverlay } from "./ShaderFxOverlay"

export type ShaderKind = "godrays" | "warp" | "neuro" | "mesh"

export interface ShaderConfig {
  kind: ShaderKind
  lightAngle: number
  intensity: number
  bloom: number
  density: number
  swirl: number
  softness: number
  contrast: number
  scale: number
  speed: number
  panX: number
  panY: number
  zoom: number
}

export const DEFAULT_SHADER_CONFIG: ShaderConfig = {
  kind: "godrays",
  lightAngle: 35,
  intensity: 0.85,
  bloom: 0.75,
  density: 0.45,
  swirl: 0.65,
  softness: 0.9,
  contrast: 0.45,
  scale: 1.0,
  speed: 0.6,
  panX: 0,
  panY: 0,
  zoom: 1.0,
}

export const SHADER_OPTIONS: readonly (readonly [ShaderKind, string])[] = [
  ["godrays", "Light Rays"],
  ["warp", "Silk Warp"],
  ["neuro", "Luminous Folds"],
  ["mesh", "WebGL Mesh"],
]

interface ShaderStageProps {
  config: ShaderConfig
  colors: string[]
  bg: string
  playing: boolean
  width: number
  height: number
  fxParams: Record<string, unknown>
  onPan?: (panX: number, panY: number) => void
  containerRef?: React.RefObject<HTMLDivElement | null>
  fxCanvasRef?: React.RefObject<HTMLCanvasElement | null>
}

const clampPan = (v: number) => Math.round(Math.min(1.0, Math.max(-1.0, v)) * 1000) / 1000

export function ShaderStage({ config, colors, bg, playing, width, height, fxParams, onPan, containerRef, fxCanvasRef }: ShaderStageProps) {
  const webglRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const palette = colors.length >= 2 ? colors : ["#070810", "#161264", "#0626a6", "#5566d7", "#ab87e0"]
  const activeSpeed = playing ? config.speed : 0
  const rad = (config.lightAngle * Math.PI) / 180
  const lightOffsetX = Number((Math.cos(rad) * 0.45).toFixed(2))
  const lightOffsetY = Number((Math.sin(rad) * 0.45).toFixed(2))
  const ratio = width / Math.max(1, height)

  const boxStyle: React.CSSProperties = {
    width: ratio >= 1 ? "min(100%, 560px)" : `min(100%, ${Math.round(560 * ratio)}px)`,
    aspectRatio: `${width} / ${height}`,
    maxHeight: "calc(100% - 24px)",
    borderRadius: 12,
    overflow: "hidden",
    background: bg || palette[0],
    boxShadow: "0 20px 60px rgba(0,0,0,0.28)",
    position: "relative",
    cursor: dragging ? "grabbing" : "grab",
    touchAction: "none",
    userSelect: "none",
  }

  const innerStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    transform: `translate(${(config.panX * 100).toFixed(2)}%, ${(config.panY * 100).toFixed(2)}%) scale(${config.zoom})`,
    transformOrigin: "center center",
    willChange: "transform",
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onPan || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY, panX: config.panX, panY: config.panY }
    setDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !onPan) return
    const rect = e.currentTarget.getBoundingClientRect()
    const dx = (e.clientX - dragRef.current.x) / Math.max(1, rect.width)
    const dy = (e.clientY - dragRef.current.y) / Math.max(1, rect.height)
    onPan(clampPan(dragRef.current.panX + dx), clampPan(dragRef.current.panY + dy))
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    dragRef.current = null
    setDragging(false)
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: 12 }}>
      <div
        ref={containerRef}
        style={boxStyle}
        title="Drag to pan canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div style={innerStyle}>
          <div ref={webglRef} style={{ width: "100%", height: "100%" }}>
            {config.kind === "godrays" && (
              <GodRays
                style={{ width: "100%", height: "100%" }}
                colorBack={bg || palette[0]}
                colorBloom={palette[palette.length - 1]}
                colors={palette.slice(1)}
                intensity={Math.min(1, config.intensity * 0.9)}
                bloom={config.bloom}
                density={config.density}
                spotty={0.35}
                midSize={0.5}
                midIntensity={0.6}
                offsetX={lightOffsetX}
                offsetY={lightOffsetY}
                rotation={config.lightAngle}
                scale={config.scale}
                speed={activeSpeed}
                webGlContextAttributes={{ preserveDrawingBuffer: true }}
              />
            )}
            {config.kind === "warp" && (
              <Warp
                style={{ width: "100%", height: "100%" }}
                colors={palette}
                proportion={0.45}
                softness={config.softness}
                shape="stripes"
                shapeScale={0.25}
                distortion={Math.min(1, config.intensity * 0.55)}
                swirl={config.swirl}
                swirlIterations={8}
                rotation={config.lightAngle}
                scale={config.scale}
                speed={activeSpeed}
                webGlContextAttributes={{ preserveDrawingBuffer: true }}
              />
            )}
            {config.kind === "neuro" && (
              <NeuroNoise
                style={{ width: "100%", height: "100%" }}
                colorBack={bg || palette[0]}
                colorMid={palette[Math.floor(palette.length / 2)]}
                colorFront={palette[palette.length - 1]}
                brightness={Math.min(1, config.intensity * 0.65)}
                contrast={config.contrast}
                rotation={config.lightAngle}
                scale={config.scale}
                speed={activeSpeed}
                webGlContextAttributes={{ preserveDrawingBuffer: true }}
              />
            )}
            {config.kind === "mesh" && (
              <MeshGradient
                style={{ width: "100%", height: "100%" }}
                colors={palette}
                distortion={Math.min(1, config.intensity * 0.7)}
                swirl={config.swirl}
                grainMixer={0}
                grainOverlay={0}
                rotation={config.lightAngle}
                scale={config.scale}
                speed={activeSpeed}
                webGlContextAttributes={{ preserveDrawingBuffer: true }}
              />
            )}
          </div>
          <ShaderFxOverlay
            webglContainerRef={webglRef}
            fxParams={fxParams}
            playing={playing}
            width={width}
            height={height}
            canvasRef={fxCanvasRef}
          />
        </div>
      </div>
    </div>
  )
}
