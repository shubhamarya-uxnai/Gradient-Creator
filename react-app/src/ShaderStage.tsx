import React, { useEffect, useRef, useState } from "react"
import { GodRays, MeshGradient, NeuroNoise, Warp } from "@paper-design/shaders-react"
import { ShaderFxOverlay } from "./ShaderFxOverlay"
import { TrueLoopSilkCanvas } from "./TrueLoopSilkCanvas"

export type ShaderKind = "neuro" | "godrays" | "warp" | "mesh"

export interface ShaderConfig {
  kind: ShaderKind
  loopMode: "true" | "simple"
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
  kind: "neuro",
  loopMode: "true",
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
  ["neuro", "Luminous Folds"],
  ["godrays", "Light Rays"],
  ["warp", "Silk Warp"],
  ["mesh", "WebGL Mesh"],
]

interface ShaderStageProps {
  config: ShaderConfig
  colors: string[]
  bg: string
  playing: boolean
  width: number
  height: number
  loopDurationSec?: number
  fxParams: Record<string, unknown>
  onPan?: (panX: number, panY: number) => void
  containerRef?: React.RefObject<HTMLDivElement | null>
  fxCanvasRef?: React.RefObject<HTMLCanvasElement | null>
}

const clampPan = (v: number) => Math.round(Math.min(1.5, Math.max(-1.5, v)) * 1000) / 1000

export function ShaderStage({ config, colors, bg, playing, width, height, loopDurationSec = 8, fxParams, onPan, containerRef, fxCanvasRef }: ShaderStageProps) {
  const localBoxRef = useRef<HTMLDivElement>(null)
  const boxRef = containerRef || localBoxRef
  const webglRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(document.fullscreenElement === boxRef.current)
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
  }, [boxRef])

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation()
    const el = boxRef.current
    if (!el) return
    if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {})
    else el.requestFullscreen?.().catch(() => {})
  }

  const palette = colors.length >= 2 ? colors : ["#070810", "#161264", "#0626a6", "#5566d7", "#ab87e0"]
  const activeSpeed = playing ? config.speed : 0
  const rad = (config.lightAngle * Math.PI) / 180
  const lightOffsetX = Number((Math.cos(rad) * 0.45).toFixed(2))
  const lightOffsetY = Number((Math.sin(rad) * 0.45).toFixed(2))
  const effectiveScale = config.scale * config.zoom
  const ratio = width / Math.max(1, height)

  const boxStyle: React.CSSProperties = isFullscreen
    ? {
        width: "100vw",
        height: "100vh",
        maxHeight: "100vh",
        borderRadius: 0,
        overflow: "hidden",
        background: bg || palette[0],
        position: "relative",
        cursor: dragging ? "grabbing" : "grab",
        touchAction: "none",
        userSelect: "none",
      }
    : {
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
    onPan(clampPan(dragRef.current.panX + dx * 1.3), clampPan(dragRef.current.panY + dy * 1.3))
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
        ref={boxRef}
        style={boxStyle}
        title="Drag to pan shader"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div ref={webglRef} style={{ width: "100%", height: "100%", pointerEvents: "none" }}>
          {config.kind === "neuro" && config.loopMode === "true" && (
            <TrueLoopSilkCanvas
              mode="neuro"
              contrast={config.contrast}
              colors={[
                bg || palette[0],
                palette[1],
                palette[Math.floor(palette.length / 2)],
                palette[Math.max(0, palette.length - 2)],
                palette[palette.length - 1],
              ]}
              lightAngle={config.lightAngle}
              glow={config.intensity}
              scale={effectiveScale}
              speed={config.speed}
              panX={config.panX}
              panY={config.panY}
              playing={playing}
              loopDurationSec={loopDurationSec}
            />
          )}
          {config.kind === "neuro" && config.loopMode === "simple" && (
            <NeuroNoise
              style={{ width: "100%", height: "100%" }}
              colorBack={bg || palette[0]}
              colorMid={palette[Math.floor(palette.length / 2)]}
              colorFront={palette[palette.length - 1]}
              brightness={Math.min(1, config.intensity * 0.65)}
              contrast={config.contrast}
              offsetX={config.panX}
              offsetY={config.panY}
              rotation={config.lightAngle}
              scale={effectiveScale}
              speed={activeSpeed}
              webGlContextAttributes={{ preserveDrawingBuffer: true }}
            />
          )}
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
              offsetX={lightOffsetX + config.panX}
              offsetY={lightOffsetY + config.panY}
              rotation={config.lightAngle}
              scale={effectiveScale}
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
              offsetX={config.panX}
              offsetY={config.panY}
              rotation={config.lightAngle}
              scale={effectiveScale}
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
              offsetX={config.panX}
              offsetY={config.panY}
              rotation={config.lightAngle}
              scale={effectiveScale}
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
        <button
          type="button"
          onPointerDown={e => e.stopPropagation()}
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          title={isFullscreen ? "Exit fullscreen (Esc)" : "Fullscreen preview"}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 10,
            width: 34,
            height: 34,
            display: "grid",
            placeItems: "center",
            borderRadius: 8,
            border: "1px solid rgba(255,255,255,0.22)",
            background: "rgba(15, 17, 23, 0.55)",
            backdropFilter: "blur(8px)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          <span className="material-symbols-rounded" style={{ fontSize: 19 }}>
            {isFullscreen ? "fullscreen_exit" : "fullscreen"}
          </span>
        </button>
      </div>
    </div>
  )
}
