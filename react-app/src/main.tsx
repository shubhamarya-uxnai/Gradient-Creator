import React, { useEffect, useMemo, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import "@ba-design-system/react/styles.css"
import "../../type.css"
import "./styles.css"
import { createStudioEngine } from "./engine/legacy-engine.js"
import { ActionButton, Choice, Dialog, Header, IconAction, Select, UpdatesDialog, type SelectOption } from "./ui/components"

type Studio = ReturnType<typeof createStudioEngine>
const options = (rows: readonly (readonly string[])[]): SelectOption[] => rows.map(([value, label]) => ({ value, label }))
const FX = options([["none", "None"], ["halftone", "Halftone"], ["dotglass", "Dot glass"], ["fluted", "Fluted glass"], ["panes", "Glass panes"]])

function Group({ title, children, closed = false }: { title: string; children: React.ReactNode; closed?: boolean }) {
  return <details className="grp" open={!closed}><summary>{title}<span className="material-symbols-rounded">expand_more</span></summary><div className="grpbody">{children}</div></details>
}
function Slider({ label, value, min, max, step, onChange, disabled = false }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled?: boolean }) {
  return <label className="row studio-range"><span>{label}<output>{Number.isInteger(value) ? value : value.toFixed(2)}</output></span><input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={e => onChange(Number(e.target.value))} /></label>
}
function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <label className="row studio-color"><span>{label}</span><input type="color" value={value} onChange={e => onChange(e.target.value)} /></label>
}
function Numeric({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  return <label className="row studio-number"><span>{label}</span><input type="number" min="32" max="4000" step="2" value={draft} onChange={e => setDraft(e.target.value)} onBlur={() => onChange(Number(draft) || value)} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur() }} /></label>
}
function Preset({ name, params, selected, onSelect, onDelete, studio }: { name: string; params: Record<string, unknown>; selected: boolean; onSelect: () => void; onDelete?: () => void; studio: Studio }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const ctx = canvas.current?.getContext("2d"); if (ctx) studio.renderThumb(params, ctx, 150, 94) }, [studio, params])
  return <div className={`pcard ${selected ? "on" : ""}`}><button className="preset-pick" type="button" onClick={onSelect} aria-pressed={selected}><canvas ref={canvas} width="150" height="94" /><span>{name}</span></button>{onDelete && <IconAction icon="close" aria-label={`Delete ${name}`} onClick={onDelete} />}</div>
}
function Stat({ label, value }: { label: string; value: string }) { return <div className="statline"><span>{label}</span><b>{value}</b></div> }

function App() {
  const [, refresh] = useState(0)
  const [overlay, setOverlay] = useState<{ title?: string; progress?: number; label?: string } | null>(null)
  const [confirmation, setConfirmation] = useState<{ title: string; message: string; choices: string[][]; resolve: (value: string) => void } | null>(null)
  const [toast, setToast] = useState("")
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [updatesOpen, setUpdatesOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState("appearance")
  const [playing, setPlaying] = useState(true)
  const [frame, setFrame] = useState(0)
  const [custom, setCustom] = useState<Record<string, Record<string, unknown>>>(() => { try { return JSON.parse(localStorage.getItem("ggs.presets.v1") || "{}") } catch { return {} } })
  const [appearance, setAppearance] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem("ggs.appearance.v2") || "{}") } catch { return {} } })
  const preview = useRef<HTMLCanvasElement>(null), wrap = useRef<HTMLDivElement>(null), resizePreview = useRef<() => void>(() => {}), renderedFrame = useRef(-1)
  const playingRef = useRef(playing); playingRef.current = playing
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const notify = (message: string) => { setToast(message); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 3000) }
  const studio = useMemo(() => createStudioEngine({ change: () => refresh(v => v + 1), toast: notify, overlay: (value: { title?: string; progress?: number; label?: string } | null) => setOverlay(old => value ? { ...old, ...value } : null), confirm: (title: string, message: string, choices: string[][]) => new Promise<string>(resolve => setConfirmation({ title, message, choices, resolve })) }), [])
  const P = studio.P, X = studio.X, count = studio.frameCount()
  const p = (key: string, value: unknown) => studio.update(P, key, value)
  const x = (key: string, value: unknown) => studio.update(X, key, value)
  const sliders = (rows: readonly (readonly [string, string, number, number, number])[], target: Record<string, number>, update: (key: string, value: number) => void) => rows.map(([key, label, min, max, step]) => <Slider key={key} label={label} value={target[key]} min={min} max={max} step={step} onChange={value => update(key, value)} />)

  useEffect(() => {
    let raf = 0, previous = 0, rendered = -1
    const resize = () => {
      if (!preview.current || !wrap.current) return
      const bounds = wrap.current.getBoundingClientRect(), ratio = X.w / X.h
      let width = Math.max(80, bounds.width - 48), height = width / ratio
      if (height > bounds.height - 48) { height = Math.max(80, bounds.height - 48); width = height * ratio }
      preview.current.style.width = `${width}px`; preview.current.style.height = `${height}px`
      preview.current.width = Math.min(1000, Math.max(48, Math.round(width * Math.min(2, devicePixelRatio || 1))))
      preview.current.height = Math.max(24, Math.round(preview.current.width / ratio))
      rendered = -1; renderedFrame.current = -1
    }
    resizePreview.current = resize
    const observer = new ResizeObserver(resize); if (wrap.current) observer.observe(wrap.current); resize()
    const tick = (now: number) => {
      const dt = previous ? now - previous : 16; previous = now
      if (playingRef.current) studio.previewT = (studio.previewT + dt / (X.dur * 1000)) % 1
      const current = Math.min(studio.frameCount() - 1, Math.floor(studio.previewT * studio.frameCount()))
      if (preview.current && current !== rendered) { const ctx = preview.current.getContext("2d", { willReadFrequently: true }); if (ctx) studio.renderPreview(ctx, preview.current.width, preview.current.height, current); rendered = current; setFrame(current) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick); studio.detectHelper()
    return () => { cancelAnimationFrame(raf); observer.disconnect(); studio.dispose() }
  }, [studio])
  useEffect(() => { resizePreview.current() }, [X.w, X.h])
  useEffect(() => { const resolved = { "data-theme": "light", "data-temperature": "cherry", "data-contrast": "", "data-text-scale": "", "data-screen": "", ...appearance }; Object.entries(resolved).forEach(([key, value]) => { if (value) document.documentElement.setAttribute(key, value); else document.documentElement.removeAttribute(key) }); localStorage.setItem("ggs.appearance.v2", JSON.stringify(appearance)) }, [appearance])
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => { const target = event.target as HTMLElement, type = (target as HTMLInputElement).type; if (settingsOpen || confirmation || event.metaKey || event.ctrlKey || event.altKey || target.isContentEditable || target.closest('[role="listbox"], [role="dialog"]') || target.tagName === "SELECT" || target.tagName === "TEXTAREA" || target.tagName === "INPUT" && !["range", "color"].includes(type)) return; if (event.code === "Space" && target.tagName !== "BUTTON") { event.preventDefault(); setPlaying(v => !v) } else if (event.key.toLowerCase() === "r") { event.shiftKey ? studio.randomiseAll() : studio.newShape() } else if (event.key.toLowerCase() === "e") { studio.localEngine ? studio.exportLocal() : studio.exportBrowser() } }
    document.addEventListener("keydown", keydown); return () => document.removeEventListener("keydown", keydown)
  }, [settingsOpen, confirmation, studio])
  const saveCustom = (next: Record<string, Record<string, unknown>>) => { setCustom(next); localStorage.setItem("ggs.presets.v1", JSON.stringify(next)) }
  const zoom = (axis: "zoomX" | "zoomY", value: number) => { x(axis, value); if (X.linkZoom) x(axis === "zoomX" ? "zoomY" : "zoomX", value) }
  const estimate = studio.estimate
  return <div className="app">
    <Header
      title="Gradient Studio"
      links={[
        { label: "BA Design System ↗", href: "https://shubhamarya-uxnai.github.io/BA-Design-Sytem/", external: true },
        { label: "Updates", onClick: () => setUpdatesOpen(true) },
        { label: "GitHub ↗", href: "https://github.com/shubhamarya-uxnai/Gradient-Creator", external: true },
        { label: "Portfolio ↗", href: "https://bunnyarya.framer.website/", external: true },
      ]}
      theme={(appearance["data-theme"] || "light") as "light" | "dark"}
      onThemeToggle={() => setAppearance(current => ({ ...current, "data-theme": (current["data-theme"] || "light") === "dark" ? "light" : "dark" }))}
    />
    <main><aside className="left" data-ba-component="Sidebar">
      <Group title={`Preset · ${studio.activePreset || "custom look"}`} closed><div className="presets">{Object.entries(studio.PRESETS).map(([name, preset]) => <Preset key={name} name={name} params={studio.resolvePreset(preset)} selected={studio.activePreset === name} onSelect={() => studio.setPreset(name, studio.resolvePreset(preset))} studio={studio} />)}</div>{Object.keys(custom).length > 0 && <><h4>Your presets</h4><div className="presets">{Object.entries(custom).map(([name, params]) => <Preset key={name} name={name} params={params} selected={studio.activePreset === name} onSelect={() => studio.setPreset(name, params)} onDelete={() => { if (confirm(`Delete “${name}”?`)) { const next = { ...custom }; delete next[name]; saveCustom(next) } }} studio={studio} />)}</div></>}<div className="btnrow"><ActionButton variant="primary" onClick={() => studio.newShape()}>New shape (R)</ActionButton><ActionButton onClick={() => studio.randomiseAll()}>Surprise me</ActionButton></div><ActionButton variant="default" onClick={() => { const name = prompt("Name this preset", "My look")?.trim(); if (!name) return; if (studio.PRESETS[name]) return notify("A built in preset uses that name"); if (custom[name] && !confirm(`Replace “${name}”?`)) return; saveCustom({ ...custom, [name]: structuredClone(P) }); studio.setPreset(name, P) }}>Save this look</ActionButton></Group>
      <Group title="Shape"><Select label="Style" value={P.style} options={options(studio.STYLES)} onChange={v => p("style", v)} />{P.style !== "rings" && <Select label="Blend" value={P.mix} options={options([["screen", "Screen"], ["source-over", "Normal"], ["lighter", "Add"], ["overlay", "Overlay"], ["multiply", "Multiply"]])} onChange={v => p("mix", v)} />}{["mesh", "aurora"].includes(P.style) && <Slider label="Shapes" value={P.blobs} min={2} max={12} step={1} onChange={v => p("blobs", v)} />}{["waves", "rings"].includes(P.style) && <Slider label="Bands" value={P.bands} min={2} max={14} step={1} onChange={v => p("bands", v)} />}{["conic", "linear"].includes(P.style) && <Slider label="Angle" value={P.angle} min={0} max={359} step={1} onChange={v => p("angle", v)} />}{sliders([["blobSize", "Scale", .15, 1.6, .01], ["spread", "Travel", 0, 1.6, .01]], P, p)}{P.style !== "rings" && <Slider label="Warp" value={P.warp} min={0} max={1.2} step={.01} onChange={v => p("warp", v)} />}</Group>
      <Group title="Colour"><div className="palrow">{Object.entries(studio.PALETTES as Record<string, string[]>).map(([name, colors]) => <button key={name} className="palbtn" style={{ background: `linear-gradient(90deg,${colors.join(",")})` }} title={name} aria-label={`${name} palette`} onClick={() => { p("colors", colors.slice()); p("bg", colors[0]) }} />)}</div><div className="swatches">{P.colors.slice(0, P.colorCount).map((color: string, index: number) => <Color key={index} label={`Colour ${index + 1}`} value={color} onChange={v => { const next = P.colors.slice(); next[index] = v; p("colors", next) }} />)}</div><Slider label="Colours used" value={P.colorCount} min={2} max={5} step={1} onChange={v => p("colorCount", v)} /><Color label="Background" value={P.bg} onChange={v => p("bg", v)} /><ActionButton variant="primary" onClick={() => studio.shuffle()}>Shuffle order</ActionButton></Group>
      <EffectControls studio={studio} update={p} />
      <Group title="Finish" closed>{sliders([["softness", "Softness", 0, 1, .01], ["blur", "Blur", 0, 100, 1], ["saturation", "Saturation", 0, 2.5, .01], ["contrast", "Contrast", .4, 2, .01], ["brightness", "Brightness", .4, 1.8, .01], ["vignette", "Vignette", 0, .9, .01], ["posterize", "Posterise", 0, 16, 1], ["grain", "Grain", 0, .6, .01], ["grainSize", "Grain size", 1, 6, .1]], P, p)}<Choice Type="Toggle" label="Animate grain" Checked={P.grainAnim} onCheckedChange={v => p("grainAnim", v)} /></Group>
    </aside><section className="stage"><div className="canvaswrap" ref={wrap}><canvas id="preview" ref={preview} aria-label="Animated gradient preview" onPointerDown={event => { if (studio.cropZoom().zx <= 1 && studio.cropZoom().zy <= 1) return; const el = event.currentTarget; el.setPointerCapture(event.pointerId); el.dataset.x = String(event.clientX); el.dataset.y = String(event.clientY) }} onPointerMove={event => { const el = event.currentTarget; if (!el.hasPointerCapture(event.pointerId)) return; const z = studio.cropZoom(), rect = el.getBoundingClientRect(), px = Number(el.dataset.x), py = Number(el.dataset.y); studio.setPan(X.panX - (event.clientX - px) / Math.max(1, rect.width * (z.zx - 1)), X.panY - (event.clientY - py) / Math.max(1, rect.height * (z.zy - 1))); el.dataset.x = String(event.clientX); el.dataset.y = String(event.clientY) }} /></div><div className="transport"><IconAction icon={playing ? "pause" : "play_arrow"} aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(v => !v)} /><input className="scrub" type="range" min="0" max="100" value={Math.round(studio.previewT * 100)} aria-label="Timeline" onChange={event => { setPlaying(false); studio.previewT = Number(event.target.value) / 100; setFrame(Math.floor(studio.previewT * count)) }} /><div className="tmeta">frame {frame + 1} / {count}</div></div></section>
    <aside className="right" data-ba-component="Sidebar"><Group title="Canvas size"><Select label="Preset" value={studio.SIZE_PRESETS.findIndex((entry: (string | number)[]) => entry[1] === X.w && entry[2] === X.h)} options={[...studio.SIZE_PRESETS.map((entry: (string | number)[], index: number) => ({ value: String(index), label: String(entry[0]) })), { value: "-1", label: "Custom" }]} onChange={v => { if (v !== "-1") studio.updateSize(Number(studio.SIZE_PRESETS[Number(v)][1]), Number(studio.SIZE_PRESETS[Number(v)][2])) }} /><div className="two"><Numeric label="Width" value={X.w} onChange={v => studio.updateSize(v, X.h)} /><Numeric label="Height" value={X.h} onChange={v => studio.updateSize(X.w, v)} /></div></Group>
      <Group title="Timing"><Select label="Frame rate" value={X.fps} options={options([["25", "25 fps"], ["20", "20 fps"], ["16", "16 fps"], ["12.5", "12.5 fps"], ["10", "10 fps"], ["8", "8 fps"], ["6.25", "6.25 fps"], ["5", "5 fps"]])} onChange={v => x("fps", Number(v))} /><Slider label="Loop length" value={X.dur} min={.6} max={8} step={.1} onChange={v => x("dur", v)} /><Slider label="Motion speed" value={P.speed} min={1} max={8} step={1} onChange={v => p("speed", v)} /><p className="mini">{count} frames, plays at {studio.realFps().toFixed(2)} fps</p></Group>
      <Group title="Crop"><Slider label="Zoom X" value={X.zoomX} min={1} max={4} step={.01} onChange={v => zoom("zoomX", v)} /><Slider label="Zoom Y" value={X.zoomY} min={1} max={4} step={.01} onChange={v => zoom("zoomY", v)} /><Choice Type="Toggle" label="Link X and Y" Checked={X.linkZoom} onCheckedChange={v => { x("linkZoom", v); if (v) x("zoomY", X.zoomX) }} /><Slider label="Position X" value={X.panX} min={0} max={1} step={.005} disabled={studio.cropZoom().zx <= 1} onChange={v => x("panX", v)} /><Slider label="Position Y" value={X.panY} min={0} max={1} step={.005} disabled={studio.cropZoom().zy <= 1} onChange={v => x("panY", v)} /><ActionButton onClick={() => studio.resetCrop()}>Reset crop</ActionButton><p className="mini">{X.zoomX === 1 && X.zoomY === 1 ? "Full frame, no crop" : `Renders ${studio.virtualSize().w} × ${studio.virtualSize().h}; exports ${X.w} × ${X.h}`}</p></Group>
      <Group title="Estimate"><div className="stat"><div className="size">{estimate.browser ? studio.formatBytes(estimate.browser.bytes) : "Calculating…"}</div><Stat label="gifski on your Mac" value={estimate.mac ? studio.formatBytes(estimate.mac.bytes) : "—"} /><Stat label="gifski in browser" value={estimate.browser ? studio.formatBytes(estimate.browser.bytes) : "—"} /><Stat label="Dimensions" value={`${X.w} × ${X.h}`} /><Stat label="Frames" value={String(count)} /></div><ActionButton onClick={() => studio.estimateNow()}>Refresh estimate</ActionButton></Group>
      <Group title="Export">{studio.localEngine && <ActionButton variant="primary" onClick={() => studio.exportLocal()}>Export best GIF ({studio.localEngine} on your Mac)</ActionButton>}<ActionButton variant={studio.localEngine ? "ghost" : "primary"} onClick={() => studio.exportBrowser()}>Export GIF (gifski in browser)</ActionButton>{!studio.localEngine && <ActionButton variant="default" onClick={() => studio.connectHelper()}>Use gifski on this Mac</ActionButton>}<div className="btnrow"><ActionButton onClick={() => studio.exportPNG()}>PNG still</ActionButton><ActionButton onClick={() => studio.exportWebM()}>WebM video</ActionButton></div><ActionButton onClick={() => studio.exportFrames()}>PNG frames (zip)</ActionButton><div className="btnrow"><ActionButton onClick={async () => { try { await navigator.clipboard.writeText(studio.copySettings()); notify("Settings copied") } catch { prompt("Copy settings", studio.copySettings()) } }}>Copy settings</ActionButton><ActionButton onClick={() => { const raw = prompt("Paste settings JSON"); if (raw) try { studio.pasteSettings(raw); notify("Settings applied") } catch { notify("Invalid settings JSON") } }}>Paste settings</ActionButton></div></Group>
      <Group title="About and gifski" closed><p className="mini">Animated gradient loops rendered and exported on your device. No frames are uploaded.</p><p className="mini">For the smallest GIF, run the Mac helper from the source repository.</p><ActionButton onClick={() => setSettingsOpen(true)}>Appearance &amp; Settings</ActionButton><a href="https://github.com/shubhamarya-uxnai/Gradient-Creator" target="_blank" rel="noopener noreferrer">Source and instructions</a></Group>
    </aside></main>
    {toast && <div className="toast show" role="status">{toast}</div>}
    {overlay && <div className="overlay show"><div className="ovbox"><h2>{overlay.title}</h2><div className="bar"><i style={{ width: `${Math.round((overlay.progress || 0) * 100)}%` }} /></div><p>{overlay.label}</p><ActionButton onClick={() => studio.cancel()}>Cancel</ActionButton></div></div>}
    <Dialog isOpen={Boolean(confirmation)} onOpenChange={open => { if (!open && confirmation) { confirmation.resolve(""); setConfirmation(null) } }} title={confirmation?.title} className="ovbox">
      <p>{confirmation?.message}</p>
      <div className="btnrow">{confirmation?.choices.map(([label, value]) => <ActionButton key={value} onClick={() => { confirmation.resolve(value); setConfirmation(null) }}>{label}</ActionButton>)}</div>
    </Dialog>
    <Dialog isOpen={settingsOpen} onOpenChange={setSettingsOpen} aria-label="Settings" className="apprdlg">
      <div className="apprhead"><div className="tabs" role="tablist"><button role="tab" aria-selected={settingsTab === "appearance"} onClick={() => setSettingsTab("appearance")}>Appearance</button><button role="tab" aria-selected={settingsTab === "updates"} onClick={() => setSettingsTab("updates")}>Updates</button></div><IconAction icon="close" aria-label="Close settings" onClick={() => setSettingsOpen(false)} /></div>
      <div className="apprbody">{settingsTab === "appearance" ? <>{([ ["data-theme", "Theme", "light", [["light", "Light"], ["dark", "Dark"]]], ["data-contrast", "Contrast", "", [["", "Default"], ["high", "High"]]], ["data-temperature", "Temperature", "cherry", [["cherry", "Cherry"], ["warm", "Warm"], ["cool", "Cool"]]], ["data-text-scale", "Text size", "1", [["1", "1x"], ["1.2x", "1.2x"], ["1.4x", "1.4x"], ["1.6x", "1.6x"], ["1.8x", "1.8x"], ["2x", "2x"]]], ["data-screen", "Screen size", "", [["", "Automatic"], ["mobile", "Mobile"], ["tablet", "Tablet"], ["desktop", "Desktop"]]] ] as const).map(([attr, label, fallback, choices]) => <Select key={attr} label={label} value={appearance[attr] ?? fallback} options={options(choices)} onChange={value => setAppearance(current => ({ ...current, [attr]: value }))} />)}<ActionButton onClick={() => setAppearance({})}>Back to the default look</ActionButton></> : <div className="updlog"><h2>What’s new</h2><p><b>v1.10.0</b> · Adopt shared BA Header, Cherry + Leaf Green mode, and Updates changelog</p><a href="https://github.com/shubhamarya-uxnai/Gradient-Creator/tags" target="_blank" rel="noopener noreferrer">Release history</a></div>}</div>
    </Dialog>
    <UpdatesDialog
      isOpen={updatesOpen}
      onOpenChange={setUpdatesOpen}
      projectName="Gradient Studio"
      repoUrl="https://github.com/shubhamarya-uxnai/Gradient-Creator"
      releases={[
        { version: "v1.10.0", title: "React Aria, Cherry & Shared Header", notes: "Migrated controls, selects, and dialogs to React Aria BA components; adopted Cherry + Leaf Green default mode and shared Header." },
        { version: "v1.9.0", title: "React Aria Migration", notes: "Migrated controls, dropdowns, and dialogs to React Aria BA components." },
        { version: "v1.8.0", title: "BA Progress & Stepper Inheritance", notes: "Inherited BA Progress Indicator, Loaders, and Stepper components in final output." },
        { version: "v1.7.1", title: "GitHub Pages Asset Paths", notes: "Fixed relative asset paths for GitHub Pages and Framer iframe hosting." },
        { version: "v1.7.0", title: "React Rebuild", notes: "Rebuilt Gradient Studio in React with BA component adapters." },
        { version: "v1.5.0", title: "Shared BA Design System v0.1.0", notes: "Adopted shared BA Design System tokens and typography." },
        { version: "v1.4.0", title: "Design System Button Hierarchy", notes: "Unified all buttons under the BA Design System hierarchy." },
      ]}
    />
  </div>
}

function EffectControls({ studio, update }: { studio: Studio; update: (key: string, value: unknown) => void }) {
  const P = studio.P
  const ranges: Record<string, [string, string, number, number, number][]> = { halftone: [["htCell", "Dot spacing", 4, 70, 1], ["htAspect", "Row spacing", .2, 2.2, .02], ["htMax", "Dot size", .3, 2, .01], ["htMin", "Min dot", 0, .45, .01], ["htGamma", "Falloff", .3, 3, .05], ["htAngle", "Grid angle", 0, 90, 1]], dotglass: [["dgCell", "Disc size", 14, 180, 1], ["dgOverlap", "Overlap", -.25, .3, .01], ["dgDepth", "Depth", 0, .9, .01], ["dgLight", "Light angle", 0, 359, 1], ["dgRim", "Rim light", 0, .8, .01]], fluted: [["flCount", "Slats", 3, 70, 1], ["flRefract", "Refraction", 1, 4, .05], ["flAngle", "Slat angle", 0, 180, 1], ["flEdge", "Edge light", 0, .8, .01], ["flCover", "Coverage", .1, 1, .01]], panes: [["pnCount", "Panes", 2, 14, 1], ["pnScale", "Inner size", .1, .95, .01], ["pnOffX", "Offset across", -.3, .3, .01], ["pnOffY", "Offset down", -.3, .3, .01], ["pnRadius", "Corner", 0, .5, .01], ["pnAlpha", "Opacity", .05, 1, .01], ["pnGlow", "Edge glow", 0, 1, .01], ["pnRot", "Rotation", -45, 45, 1]] }
  return <Group title="Effect"><Select label="Effect" value={P.fx} options={FX} onChange={v => update("fx", v)} />{(ranges[P.fx] || []).map(([key, label, min, max, step]) => <Slider key={key} label={label} value={P[key]} min={min} max={max} step={step} onChange={v => update(key, v)} />)}{P.fx === "halftone" && <><Select label="Dot shape" value={P.htShape} options={options([["circle", "Circle"], ["square", "Square"], ["diamond", "Diamond"]])} onChange={v => update("htShape", v)} /><Select label="Colour" value={P.htMode} options={options([["ink", "Ink on paper"], ["source", "From gradient"]])} onChange={v => update("htMode", v)} />{P.htMode === "ink" && <Color label="Ink" value={P.htInk} onChange={v => update("htInk", v)} />}<Color label="Paper" value={P.htPaper} onChange={v => update("htPaper", v)} /><Choice Type="Toggle" label="Invert" Checked={P.htInvert} onCheckedChange={v => update("htInvert", v)} /></>}{P.fx === "panes" && <><Select label="Pane shape" value={P.pnShape} options={options([["rrect", "Rounded rect"], ["circle", "Circle"], ["arc", "Ring band"]])} onChange={v => update("pnShape", v)} /><Choice Type="Toggle" label="Spin over loop" Checked={P.pnSpin} onCheckedChange={v => update("pnSpin", v)} /></>}{P.fx === "fluted" && <Choice Type="Toggle" label="Slide slats" Checked={P.flDrift} onCheckedChange={v => update("flDrift", v)} />}</Group>
}

createRoot(document.getElementById("root")!).render(<App />)
