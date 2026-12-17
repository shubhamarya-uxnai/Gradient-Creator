import React, { useEffect, useRef } from "react"

interface TrueLoopSilkCanvasProps {
  mode?: "silk" | "neuro"
  contrast?: number
  colors: string[]
  lightAngle: number
  glow: number
  scale: number
  speed: number
  panX: number
  panY: number
  playing: boolean
  loopDurationSec: number
  style?: React.CSSProperties
}

const VS = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FS = `#version 300 es
precision highp float;
precision highp int;

const float TAU = 6.283185307179586;

float mod289(float x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3  mod289(vec3  x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4  mod289(vec4  x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float permute(float x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4  permute(vec4  x) { return mod289(((x * 34.0) + 10.0) * x); }
float taylorInvSqrt(float r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec4  taylorInvSqrt(vec4  r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise3(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g  = step(x0.yzx, x0.xyz);
    vec3 l  = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
                 i.z + vec4(0.0, i1.z, i2.z, 1.0))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0))
               + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4  j  = p - 49.0 * floor(p * ns.z * ns.z);
    vec4  x_ = floor(j * ns.z);
    vec4  y_ = floor(j - 7.0 * x_);
    vec4  x  = x_ * ns.x + ns.yyyy;
    vec4  y  = y_ * ns.x + ns.yyyy;
    vec4  h  = 1.0 - abs(x) - abs(y);
    vec4  b0 = vec4(x.xy, y.xy);
    vec4  b1 = vec4(x.zw, y.zw);
    vec4  s0 = floor(b0) * 2.0 + 1.0;
    vec4  s1 = floor(b1) * 2.0 + 1.0;
    vec4  sh = -step(h, vec4(0.0));
    vec4  a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4  a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 nrm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= nrm.x; p1 *= nrm.y; p2 *= nrm.z; p3 *= nrm.w;

    vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 105.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

vec4 grad4(float j, vec4 ip) {
    const vec4 ones = vec4(1.0, 1.0, 1.0, -1.0);
    vec4 p, s;
    p.xyz = floor(fract(vec3(j) * ip.xyz) * 7.0) * ip.z - 1.0;
    p.w   = 1.5 - dot(abs(p.xyz), ones.xyz);
    s     = vec4(lessThan(p, vec4(0.0)));
    p.xyz = p.xyz + (s.xyz * 2.0 - 1.0) * s.www;
    return p;
}

float snoise4(vec4 v) {
    const float F4 = 0.309016994374947451;
    const vec4  C  = vec4( 0.138196601125011,
                           0.276393202250021,
                           0.414589803375032,
                          -0.447213595499958);

    vec4 i  = floor(v + dot(v, vec4(F4)));
    vec4 x0 = v - i + dot(i, C.xxxx);

    vec4 i0;
    vec3 isX  = step(x0.yzw, x0.xxx);
    vec3 isYZ = step(x0.zww, x0.yyz);
    i0.x    = isX.x + isX.y + isX.z;
    i0.yzw  = 1.0 - isX;
    i0.y   += isYZ.x + isYZ.y;
    i0.zw  += 1.0 - isYZ.xy;
    i0.z   += isYZ.z;
    i0.w   += 1.0 - isYZ.z;

    vec4 i3 = clamp(i0,       0.0, 1.0);
    vec4 i2 = clamp(i0 - 1.0, 0.0, 1.0);
    vec4 i1 = clamp(i0 - 2.0, 0.0, 1.0);

    vec4 x1 = x0 - i1 + C.xxxx;
    vec4 x2 = x0 - i2 + C.yyyy;
    vec4 x3 = x0 - i3 + C.zzzz;
    vec4 x4 = x0 + C.wwww;

    i = mod289(i);
    float j0 = permute(permute(permute(permute(i.w) + i.z) + i.y) + i.x);
    vec4  j1 = permute(permute(permute(permute(
                   i.w + vec4(i1.w, i2.w, i3.w, 1.0))
                 + i.z + vec4(i1.z, i2.z, i3.z, 1.0))
                 + i.y + vec4(i1.y, i2.y, i3.y, 1.0))
                 + i.x + vec4(i1.x, i2.x, i3.x, 1.0));

    vec4 ip = vec4(1.0 / 294.0, 1.0 / 49.0, 1.0 / 7.0, 0.0);
    vec4 p0 = grad4(j0,   ip);
    vec4 p1 = grad4(j1.x, ip);
    vec4 p2 = grad4(j1.y, ip);
    vec4 p3 = grad4(j1.z, ip);
    vec4 p4 = grad4(j1.w, ip);

    vec4 nrm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= nrm.x; p1 *= nrm.y; p2 *= nrm.z; p3 *= nrm.w;
    p4 *= taylorInvSqrt(dot(p4, p4));

    vec3 m0 = max(0.6 - vec3(dot(x0,x0), dot(x1,x1), dot(x2,x2)), 0.0);
    vec2 m1 = max(0.6 - vec2(dot(x3,x3), dot(x4,x4)),             0.0);
    m0 = m0 * m0;
    m1 = m1 * m1;
    return 49.0 * (dot(m0 * m0, vec3(dot(p0,x0), dot(p1,x1), dot(p2,x2)))
                 + dot(m1 * m1, vec2(dot(p3,x3), dot(p4,x4))));
}

float loopNoiseEx(vec2 p, float u, float radius, vec2 center) {
    float a = TAU * fract(u);
    return snoise4(vec4(p, center + radius * vec2(cos(a), sin(a))));
}

float loopFbm(vec2 p, float u, float radius) {
    const mat2 ROT = mat2(0.8, -0.6, 0.6, 0.8);
    float sum = 0.0, amp = 0.5, norm = 0.0;
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        sum  += amp * loopNoiseEx(p, u, radius * (1.0 + fi), vec2(31.7, -17.3) * fi);
        norm += amp;
        p     = ROT * p * 2.03 + vec2(1.7, -9.2);
        amp  *= 0.5;
    }
    return sum / norm;
}

float flowNoise(vec2 p, float u, vec2 velocity, float cycleLen) {
    float cycles = max(1.0, floor(1.0 / max(cycleLen, 1e-3) + 0.5));
    float t      = fract(u) * cycles;

    float phase0 = fract(t);
    float phase1 = fract(t + 0.5);
    float id0    = mod(floor(t),       cycles);
    float id1    = mod(floor(t + 0.5), cycles);

    vec2  travel = velocity / cycles;
    float n0 = snoise3(vec3(p - travel * phase0,  3.17 + 7.31 * id0));
    float n1 = snoise3(vec3(p - travel * phase1, 41.93 + 7.31 * id1));

    float w0 = 0.5 - 0.5 * cos(TAU * phase0);
    float w1 = 1.0 - w0;

    return (w0 * n0 + w1 * n1) * inversesqrt(w0 * w0 + w1 * w1);
}

uniform vec2  uResolution;
uniform float uProgress;
uniform vec3  uColors[5];
uniform float uLightAngle;
uniform float uSpeed;
uniform vec2  uPan;
uniform float uScale;
uniform float uGlow;
uniform int   uMode;
uniform float uContrast;

out vec4 fragColor;

vec3 srgbToLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
vec3 linearToSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }

vec3 acesFilm(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 palette5(float t) {
    float s = clamp(t, 0.0, 1.0) * 4.0;
    float i = min(floor(s), 3.0);
    float f = s - i;
    f = f * f * (3.0 - 2.0 * f);
    int k = int(i);
    return mix(uColors[k], uColors[k + 1], f);
}

float silkHeight(vec2 p, float u) {
    vec2 warp = vec2(loopNoiseEx(p * 0.7, u, 0.5, vec2( 5.3, -2.1)),
                     loopNoiseEx(p * 0.7, u, 0.5, vec2(-8.7,  4.6)));
    float h = loopFbm(p + 0.55 * warp, u, 0.8);
    h += 0.15 * flowNoise(p * 1.8, u, vec2(1.6, 0.4), 0.5);
    return h;
}

void main() {
    vec2  uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
    vec2  p  = (uv / max(uScale, 0.2) - uPan) * 2.2;

    float k = max(1.0, floor(uSpeed + 0.5));
    float u = fract(fract(uProgress) * k);

    vec3 col;
    if (uMode == 1) {
        vec2 warp = vec2(loopNoiseEx(p * 0.65, u, 0.55, vec2( 5.3, -2.1)),
                         loopNoiseEx(p * 0.65, u, 0.55, vec2(-8.7,  4.6)));
        float n1 = loopFbm(p + 0.65 * warp, u, 0.75);
        float n2 = loopNoiseEx(p * 1.9 - 0.5 * warp, u, 0.9, vec2(13.4, -7.2))
                 + 0.2 * flowNoise(p * 2.1, u, vec2(1.4, 0.5), 0.5);

        float r1 = 1.0 - abs(n1);
        float r2 = 1.0 - abs(n2);
        float sharp = 2.5 + uContrast * 5.0;
        float ridge = 0.65 * pow(clamp(r1, 0.0, 1.0), sharp)
                    + 0.55 * pow(clamp(r2, 0.0, 1.0), sharp * 1.15);

        // Directional lighting across the luminous folds
        vec2 dir = vec2(cos(uLightAngle), sin(uLightAngle));
        float dirShade = 0.6 + 0.4 * dot(normalize(warp + vec2(1e-4)), dir);
        float glowMask = clamp(ridge * dirShade, 0.0, 1.35);

        vec3 cBack = srgbToLinear(uColors[0]);
        vec3 cMid  = srgbToLinear(uColors[2]);
        vec3 cPeak = srgbToLinear(uColors[4]);
        col = mix(cBack, cMid, smoothstep(0.05, 0.55, glowMask));
        col = mix(col, cPeak * 1.6, smoothstep(0.45, 1.15, glowMask));
        col = acesFilm(col * (0.65 + uGlow * 1.15));
    } else {
        const float e    = 0.004;
        const float BUMP = 0.25;
        float h  = silkHeight(p, u);
        float hx = silkHeight(p + vec2(e, 0.0), u);
        float hy = silkHeight(p + vec2(0.0, e), u);
        vec3  N  = normalize(vec3(-(hx - h) / e * BUMP, -(hy - h) / e * BUMP, 1.0));

        vec3  L    = normalize(vec3(cos(uLightAngle), sin(uLightAngle), 0.75));
        vec3  V    = vec3(0.0, 0.0, 1.0);
        vec3  H    = normalize(L + V);
        float diff = max(dot(N, L), 0.0);
        float spec = pow(max(dot(N, H), 0.0), 40.0);
        float rim  = pow(1.0 - N.z, 2.0);

        vec3 albedo = srgbToLinear(palette5(0.5 + 0.75 * h));
        col = albedo * (0.22 + 1.05 * diff)
            + vec3(1.0, 0.96, 0.9) * (0.35 * spec + 0.25 * rim);
        col = acesFilm(col * (0.55 + uGlow * 0.9));
    }
    col = linearToSrgb(col);
    col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;

    fragColor = vec4(col, 1.0);
}`

function hexToRgb01(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h
  const n = parseInt(full, 16)
  if (!Number.isFinite(n)) return [0.1, 0.1, 0.2]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function TrueLoopSilkCanvas({
  mode = "silk",
  contrast = 0.45,
  colors,
  lightAngle,
  glow,
  scale,
  speed,
  panX,
  panY,
  playing,
  loopDurationSec,
  style,
}: TrueLoopSilkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const propsRef = useRef({ mode, contrast, colors, lightAngle, glow, scale, speed, panX, panY, playing, loopDurationSec })
  propsRef.current = { mode, contrast, colors, lightAngle, glow, scale, speed, panX, panY, playing, loopDurationSec }

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) throw new Error("Shader alloc failed")
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh)
        gl.deleteShader(sh)
        throw new Error(log || "Shader compile error")
      }
      return sh
    }

    const vs = compile(gl.VERTEX_SHADER, VS)
    const fs = compile(gl.FRAGMENT_SHADER, FS)
    const pg = gl.createProgram()
    if (!pg) return
    gl.attachShader(pg, vs)
    gl.attachShader(pg, fs)
    gl.linkProgram(pg)
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(pg))
      return
    }
    gl.useProgram(pg)

    const uRes = gl.getUniformLocation(pg, "uResolution")
    const uProg = gl.getUniformLocation(pg, "uProgress")
    const uCols = gl.getUniformLocation(pg, "uColors")
    const uLight = gl.getUniformLocation(pg, "uLightAngle")
    const uSpd = gl.getUniformLocation(pg, "uSpeed")
    const uPan = gl.getUniformLocation(pg, "uPan")
    const uSc = gl.getUniformLocation(pg, "uScale")
    const uGlw = gl.getUniformLocation(pg, "uGlow")
    const uMd = gl.getUniformLocation(pg, "uMode")
    const uCnt = gl.getUniformLocation(pg, "uContrast")

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.min(1200, Math.max(64, Math.round(cv.clientWidth * dpr)))
      const h = Math.min(1200, Math.max(64, Math.round(cv.clientHeight * dpr)))
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
      }
    }
    const ro = new ResizeObserver(syncSize)
    ro.observe(cv)
    syncSize()

    let raf = 0
    let accSec = 0
    let lastMs = performance.now()

    const tick = (nowMs: number) => {
      const dt = Math.min(0.1, Math.max(0, (nowMs - lastMs) / 1000))
      lastMs = nowMs
      const p = propsRef.current
      const dur = Math.max(1, p.loopDurationSec || 8)
      if (p.playing && p.speed > 0) accSec += dt

      syncSize()
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2f(uRes, cv.width, cv.height)
      gl.uniform1f(uProg, (accSec % dur) / dur)

      const pal = p.colors.slice(0, 5)
      while (pal.length < 5) pal.push(pal[pal.length - 1] || "#161264")
      gl.uniform3fv(uCols, new Float32Array(pal.flatMap(hexToRgb01)))
      gl.uniform1f(uLight, (p.lightAngle * Math.PI) / 180)
      gl.uniform1f(uSpd, Math.max(1, Math.round(Math.max(0.5, p.speed * 1.5))))
      gl.uniform2f(uPan, p.panX, -p.panY)
      gl.uniform1f(uSc, p.scale)
      gl.uniform1f(uGlw, p.glow)
      gl.uniform1i(uMd, p.mode === "neuro" ? 1 : 0)
      gl.uniform1f(uCnt, p.contrast)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      gl.deleteProgram(pg)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", ...style }} />
}
