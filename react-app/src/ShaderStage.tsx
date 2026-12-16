import React, { useRef } from "react"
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
  containerRef?: React.RefObject<HTMLDivElement | null>
  fxCanvasRef?: React.RefObject<HTMLCanvasElement | null>
}

export function ShaderStage({ config, colors, bg, playing, width, height, fxParams, containerRef, fxCanvasRef }: ShaderStageProps) {
  const webglRef = useRef<HTMLDivElement>(null)
  const palette = colors.length >= 2 ? colors : ["#070810", "#161264", "#0626a6", "#5566d7", "#ab87e0"]
  const activeSpeed = playing ? config.speed : 0
  const rad = (config.lightAngle * Math.PI) / 180
  const offsetX = Number((Math.cos(rad) * 0.45).toFixed(2))
  const offsetY = Number((Math.sin(rad) * 0.45).toFixed(2))
  const ratio = width / Math.max(1, height)

  const boxStyle: React.CSSProperties = {
    width: ratio >= 1 ? "min(100%, 560px)" : `min(100%, ${Math.round(560 * ratio)}px)`,
    aspectRatio: `${width} / ${height}`,
    maxHeight: "calc(100% - 24px)",
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0,0,0,0.28)",
    position: "relative",
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", padding: 12 }}>
      <div ref={containerRef} style={boxStyle}>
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
              offsetX={offsetX}
              offsetY={offsetY}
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
  )
}
