/* Generated from legacy.html by scripts/extract-engine.mjs. Keep export math in one source until parity is verified. */
export function createStudioEngine(events) {
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Phosphor icons ----------
   Regular weight, from @phosphor-icons/core 2.1.1 by Tobias Fried, MIT licensed.
   Copied in rather than loaded from the web, so every icon still draws with no
   network: offline on this Mac, and inside the frame on the Framer page.
   Source: https://github.com/phosphor-icons/core */
const ICONS = {
  'gear': 'M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z',
  'play': 'M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z',
  'pause': 'M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z',
  'caret-down': 'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z',
  'x': 'M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z',
  'palette': 'M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89Zm13,93.71A15.89,15.89,0,0,1,198.21,160H152a32,32,0,0,0-32,32,16,16,0,0,1-21.31,15.07C62.49,194.3,40,164,40,128a88,88,0,0,1,87.09-88h.9a88.35,88.35,0,0,1,88,87.25A88.86,88.86,0,0,1,213.81,147.6ZM140,76a12,12,0,1,1-12-12A12,12,0,0,1,140,76ZM96,100A12,12,0,1,1,84,88,12,12,0,0,1,96,100Zm0,56a12,12,0,1,1-12-12A12,12,0,0,1,96,156Zm88-56a12,12,0,1,1-12-12A12,12,0,0,1,184,100Z',
  'sparkle': 'M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z',
  'check-circle': 'M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z',
  'clock': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z',
  'arrow-counter-clockwise': 'M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z',
  'copy': 'M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z',
  'download-simple': 'M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z',
  'arrow-clockwise': 'M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z',
};
/* currentColor, so the colour comes from whatever the icon sits in, and
   aria-hidden, because each one sits beside a label or a spoken name. */
const MATERIAL_ICONS = {"upload-simple":"upload","sparkle":"auto_awesome","x":"close","plus":"add","caret-down":"expand_more","caret-up":"expand_less","caret-left":"chevron_left","caret-right":"chevron_right","gear":"settings","play":"play_arrow","pause":"pause","trash":"delete","download-simple":"download","check-circle":"check_circle","clock":"schedule","arrow-counter-clockwise":"restart_alt","arrows-clockwise":"sync","arrow-clockwise":"refresh","copy":"content_copy","question":"help","dots-three":"more_horiz"};
const iconSvg = name => '<span class="material-symbols-rounded ph" aria-hidden="true">' + (MATERIAL_ICONS[name] || (Object.hasOwn(ICONS,name) ? name.replaceAll('-', '_') : 'help')) + '</span>';
function icon(n){
  const d = document.createElement('div');
  d.innerHTML = iconSvg(n);
  return d.firstChild;
}
/* Yield through a message channel, not setTimeout: browsers stretch timers to a
   second or more in background tabs (a 60 frame export took 68 s instead of 5),
   but leave message tasks alone. */
const _yc = new MessageChannel(), _yq = [];
_yc.port1.onmessage = () => { const r = _yq.shift(); if (r) r(); };
const yieldUI = () => new Promise(r => { _yq.push(r); _yc.port2.postMessage(0); });
/* A yield per frame cost more than the encoding did. Yield on a time budget
   instead: the progress bar still moves, the work runs at full speed. */
let _yt = 0;
async function breathe(){
  const t = performance.now();
  if (t - _yt > 90){ _yt = t; await yieldUI(); }
}

function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hex2rgb(h){
  h = h.replace('#','');
  if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a){
  const c = hex2rgb(hex);
  return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
}
function fmtBytes(b){
  if (b == null) return '--';
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
  return (b / 1048576).toFixed(2) + ' MB';
}
function download(blob, name){
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 1500);
}
const toast = msg => events.toast(msg);
const _bufs = {};
function buf(key, w, h, readback){
  let b = _bufs[key];
  if (!b) {
    const c = document.createElement('canvas');
    b = _bufs[key] = { c, x: c.getContext('2d', { willReadFrequently: !!readback }) };
  }
  if (b.c.width !== w || b.c.height !== h) { b.c.width = w; b.c.height = h; }
  return b;
}

/* ---------- 2. params ---------- */
const PALETTES = {
  'Sunny Beach':  ['#264653','#2A9D8F','#E9C46A','#F4A261','#E76F51'],
  'Olive Feast':  ['#606C38','#283618','#FEFAE0','#DDA15E','#BC6C25'],
  'Pastel Dream': ['#CDB4DB','#FFC8DD','#FFAFCC','#BDE0FE','#A2D2FF'],
  'Golden Field': ['#CCD5AE','#E9EDC9','#FEFAE0','#FAEDCD','#D4A373'],
  'Ocean Breeze': ['#E63946','#F1FAEE','#A8DADC','#457B9D','#1D3557'],
  'Muted Earth':  ['#FFCDB2','#FFB4A2','#E5989B','#B5838D','#6D6875'],
  'Summer Fun':   ['#8ECAE6','#219EBC','#023047','#FFB703','#FB8500'],
  'Cozy Neutral': ['#CB997E','#DDBEA9','#FFE8D6','#B7B7A4','#A5A58D'],
  'Dusk':         ['#0a0a1f','#3b2fd6','#ff4d9d','#ffb26b','#22d3ee'],
  'Mint':      ['#04131a','#00f5d4','#00bbf9','#9b5de5','#f1f7ff'],
  'Ember':     ['#170707','#d62828','#ef476f','#ffd166','#ff8c42'],
  'Nordic':    ['#0b1622','#1d3557','#457b9d','#a8dadc','#f1faee'],
  'Riso':      ['#fff6e5','#ff5c00','#0038ff','#00d4a0','#1a1a1a'],
  'Orchid':    ['#12071f','#5f0f40','#9a031e','#fb8b24','#e36414'],
  'Vapor':     ['#1b0b2e','#7b2ff7','#f107a3','#00e5ff','#fefefe'],
  'Moss':      ['#0c140d','#2d6a4f','#74c69d','#d8f3dc','#f4a261'],
  'Graphite':  ['#0d0d0f','#2b2d36','#585c6e','#a8adbf','#e8eaf2'],
  'Solar':     ['#1a1200','#ff9e00','#ffd60a','#ff477e','#03071e'],
  'Deep sea':  ['#000814','#001d3d','#003566','#0077b6','#48cae4'],
  'Candy':     ['#fff0f3','#ffb3c6','#ff8fab','#8093f1','#72ddf7'],
  'Sakura':    ['#fff2f7','#ffc2dd','#ff5fa2','#e6006e','#8c0045'],
  'Highlight': ['#f2f200','#fffb8f','#0a0a0a','#5c5c00','#ffffff'],
  'Cobalt':    ['#05061f','#1436ff','#4d8cff','#a8c8ff','#eef4ff'],
  'Mono':      ['#101010','#2e2e2e','#000000','#1c1c1c','#3a3a3a']
};

const P = {
  style: 'mesh',
  seed: 8412,
  colors: PALETTES['Dusk'].slice(),
  colorCount: 5,
  bg: '#070810',
  mix: 'screen',
  blobs: 5,
  blobSize: 0.62,
  spread: 0.70,
  warp: 0.35,
  bands: 6,
  angle: 35,
  softness: 0.55,
  blur: 22,
  saturation: 1.15,
  contrast: 1.04,
  brightness: 1.0,
  posterize: 0,
  grain: 0.08,
  grainSize: 2.0,
  grainAnim: false,
  vignette: 0.22,
  speed: 1,

  /* effect layer, applied to the finished gradient */
  fx: 'none',
  htCell: 16, htAspect: 1, htAngle: 0, htMax: 1.05, htMin: 0, htGamma: 1,
  htShape: 'circle', htInvert: false, htMode: 'ink',
  htInk: '#0a0a0a', htPaper: '#f2f200',
  dgCell: 62, dgOverlap: 0.04, dgDepth: 0.45, dgLight: 140, dgRim: 0.25,
  flCount: 20, flAngle: 0, flRefract: 1.8, flEdge: 0.35, flCover: 1, flDrift: false,
  pnCount: 6, pnShape: 'rrect', pnScale: 0.42, pnOffX: 0.10, pnOffY: 0.07,
  pnRadius: 0.16, pnAlpha: 0.5, pnGlow: 0.55, pnRot: 12, pnSpin: false
};

/* pristine copy of every look param, so a preset resolves the same way every
   time instead of inheriting whatever happened to be on screen before it */
const DEFAULTS = JSON.parse(JSON.stringify(P));

const X = {
  /* Every frame costs about the same, so frame count is the biggest lever on
     weight. 600 square at 12.5 fps for 2.4 s is 30 frames, measured at about
     2.3 MB with gifski on a Mac and 3.9 MB with gifski in the browser. */
  w: 600, h: 600,
  fps: 12.5, dur: 2.4,
  zoomX: 1, zoomY: 1, linkZoom: true, panX: 0.5, panY: 0.5,
  v: 4
};

const STYLES = [
  ['mesh','Mesh'], ['aurora','Aurora'], ['waves','Silk waves']
];

const PRESETS = {
  'Soft mesh':   { seed:8412, style:'mesh',  mix:'screen', blobs:5, blobSize:.62, spread:.7,  warp:.35, softness:.55, blur:22, posterize:0,  grain:.10, vignette:.22, saturation:1.15, contrast:1.04, pal:'Dusk' },
  'Aurora':      { seed:2291, style:'aurora',mix:'screen', blobs:6, blobSize:.8,  spread:.85, warp:.55, softness:.6,  blur:30, posterize:0,  grain:.14, vignette:.35, saturation:1.3,  contrast:1.1,  pal:'Mint' },
  'Silk':        { seed:5510, style:'waves', mix:'screen', blobs:5, blobSize:.6, spread:.9, warp:.75, bands:6, softness:.4, blur:14, posterize:0, grain:.07, vignette:.14, saturation:1.25, contrast:1.12, brightness:1.12, pal:'Nordic' },
  'Riso print':  { seed:7734, style:'mesh',  mix:'multiply', blobs:4, blobSize:.8, spread:.55, warp:.3, softness:.5, blur:12, posterize:5, grain:.26, grainSize:2.6, vignette:.1, saturation:1.2, contrast:1.12, pal:'Riso' },
  'Chrome':      { seed:3106, style:'waves', mix:'source-over', blobs:5, blobSize:.6, spread:.45, warp:.5, bands:5, softness:.62, blur:26, posterize:0, grain:.07, vignette:.22, saturation:1.05, contrast:1.22, brightness:1.15, pal:'Graphite' },
  'Heat':        { seed:4417, style:'mesh',  mix:'lighter', blobs:5, blobSize:.62, spread:.8, warp:.45, softness:.58, blur:26, posterize:0, grain:.12, vignette:.35, saturation:1.3, contrast:1.05, brightness:1.1, pal:'Ember' },
  'Fog':         { seed:6188, style:'mesh',  mix:'screen', blobs:6, blobSize:.8, spread:.55, warp:.25, softness:.72, blur:40, posterize:0, grain:.18, grainSize:2.2, vignette:.38, saturation:.5, contrast:1.18, brightness:1.05, pal:'Graphite' },

  'Halftone':    { seed:4021, style:'mesh', mix:'multiply', blobs:3, blobSize:.62, spread:.45, warp:.35, softness:.52, blur:16, grain:0, vignette:0, contrast:1.12, saturation:1, brightness:1, pal:'Mono', bg:'#ffffff',
                   fx:'halftone', htCell:26, htAspect:.5, htMax:1.02, htMin:.1, htGamma:1.5, htAngle:0, htShape:'circle', htMode:'ink', htInk:'#0a0a0a', htPaper:'#f2f200', htInvert:false },
  'Sakura discs':{ seed:1503, style:'mesh', blobSize:.55, spread:.12, bands:5, softness:.62, blur:26, grain:0, vignette:.1, saturation:1.1, contrast:1.05, pal:'Sakura',
                   fx:'dotglass', dgCell:64, dgOverlap:.03, dgDepth:.5, dgLight:145, dgRim:.3 },
  'Fluted':      { seed:8890, style:'mesh', mix:'screen', blobs:3, blobSize:.55, spread:.55, warp:.3, softness:.5, blur:16, grain:.04, vignette:.18, saturation:1.2, contrast:1.15, pal:'Cobalt',
                   fx:'fluted', flCount:15, flRefract:2.7, flAngle:0, flEdge:.5, flCover:.55, flDrift:false },
  'Panes':       { seed:2647, style:'mesh', mix:'screen', blobs:3, blobSize:.8, spread:.4, warp:.25, softness:.68, blur:30, grain:.04, vignette:.35, saturation:1.2, contrast:1.05, pal:'Cobalt',
                   fx:'panes', pnCount:6, pnShape:'rrect', pnScale:.4, pnOffX:.11, pnOffY:.08, pnRadius:.17, pnAlpha:.55, pnGlow:.6, pnRot:14, pnSpin:false }
};

const SIZE_PRESETS = [
  ['Square 600',      600, 600],
  ['Square 800',      800, 800],
  ['Square 480',      480, 480],
  ['Wide 1200x675',  1200, 675],
  ['LinkedIn 1200x627', 1200, 627],
  ['Story 720x1280',  720, 1280],
  ['Banner 1500x500',1500, 500],
  ['Avatar 400',      400, 400],
  ['Emoji 128',       128, 128]
];

/* ---------- 3. render engine ---------- */
let shapeCache = { key: '', arr: [] };
function shapes(p){
  const key = p.seed + '|' + p.blobs;
  if (shapeCache.key === key) return shapeCache.arr;
  const rnd = mulberry32(p.seed);
  const arr = [];
  for (let i = 0; i < p.blobs; i++){
    arr.push({
      x: 0.15 + rnd() * 0.7, y: 0.15 + rnd() * 0.7,
      rx: 0.10 + rnd() * 0.30, ry: 0.10 + rnd() * 0.30,
      kx: 1 + Math.floor(rnd() * 3), ky: 1 + Math.floor(rnd() * 3),
      kr: 1 + Math.floor(rnd() * 2),
      px: rnd(), py: rnd(), pr: rnd(),
      size: 0.40 + rnd() * 0.55
    });
  }
  shapeCache = { key, arr };
  return arr;
}

/* stacked additive blends blow out to white, so scale peak alpha by mode and count */
function blendPeak(mix, n){
  if (mix === 'lighter') return clamp(2.6 / Math.max(1, n), 0.22, 0.85);
  if (mix === 'screen') return clamp(3.8 / Math.max(1, n), 0.40, 1);
  return 1;
}

function drawMesh(c, W, H, t, p, cols){
  c.fillStyle = p.bg; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = p.mix;
  const sh = shapes(p), D = Math.max(W, H);
  const peak = blendPeak(p.mix, sh.length);
  for (let i = 0; i < sh.length; i++){
    const s = sh[i];
    const x = (s.x + s.rx * p.spread * Math.sin(TAU * (s.kx * t + s.px))) * W;
    const y = (s.y + s.ry * p.spread * Math.cos(TAU * (s.ky * t + s.py))) * H;
    const r = D * p.blobSize * s.size * (1 + p.warp * 0.45 * Math.sin(TAU * (s.kr * t + s.pr)));
    if (r <= 0.5) continue;
    const col = cols[i % cols.length];
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, peak));
    g.addColorStop(0.45, rgba(col, peak * 0.45));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  c.globalCompositeOperation = 'source-over';
}

function _gsRGBA(rgb, a) {
  return 'rgba(' +
    (clamp(rgb[0], 0, 255) | 0) + ',' +
    (clamp(rgb[1], 0, 255) | 0) + ',' +
    (clamp(rgb[2], 0, 255) | 0) + ',' +
    clamp(a, 0, 1).toFixed(3) + ')';
}

function _gsMix(a, b, k) {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

// Fast sine: 8192-entry table with linear interpolation (error ~1e-7).
function _gsLutSin(a) {
  const T = _gsLutSin.T;
  const f = a * 1303.7972938088065; // 8192 / TAU
  const fi = Math.floor(f);
  const i = fi & 8191;
  const s0 = T[i];
  return s0 + (T[i + 1] - s0) * (f - fi);
}

// One vertical aurora ray. Sharp luminous base, colour layering upward,
// feathered transparent tip, and soft horizontal falloff so adjacent rays blend.
function _gsAuroraSprite(key, c0, c1, c2) {
  const SW = 16, SH = 256;
  const b = buf(key, SW, SH, false);
  if (b.c.width !== SW || b.c.height !== SH) { b.c.width = SW; b.c.height = SH; }
  const x = b.x;
  const r0 = hex2rgb(c0), r1 = hex2rgb(c1), r2 = hex2rgb(c2);
  const core = shadeRGB(r0, 0.62), hot = shadeRGB(r0, 0.3);

  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, SW, SH);

  const g = x.createLinearGradient(0, 0, 0, SH); // top = ray tip, bottom = curtain edge
  g.addColorStop(0.000, _gsRGBA(r2, 0));
  g.addColorStop(0.320, _gsRGBA(r2, 0.14));
  g.addColorStop(0.600, _gsRGBA(r1, 0.38));
  g.addColorStop(0.830, _gsRGBA(r0, 0.75));
  g.addColorStop(0.940, _gsRGBA(hot, 0.92));
  g.addColorStop(0.982, _gsRGBA(core, 1));   // the sharp lower edge
  g.addColorStop(1.000, _gsRGBA(core, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, SW, SH);

  x.globalCompositeOperation = 'destination-in';
  const m = x.createLinearGradient(0, 0, SW, 0);
  m.addColorStop(0.00, 'rgba(0,0,0,0)');
  m.addColorStop(0.22, 'rgba(0,0,0,0.45)');
  m.addColorStop(0.50, 'rgba(0,0,0,1)');
  m.addColorStop(0.78, 'rgba(0,0,0,0.45)');
  m.addColorStop(1.00, 'rgba(0,0,0,0)');
  x.fillStyle = m;
  x.fillRect(0, 0, SW, SH);
  x.restore();
  return b.c;
}

/* ============================================================
   AURORA: perspective-foreshortened folding curtains of rays
   ============================================================ */
function drawAurora(c, W, H, t, p, cols) {
  const pal = (cols && cols.length) ? cols : ['#3dffb4', '#27c6ff', '#b05cff'];
  const nCol = pal.length;
  const spread = clamp(+p.spread || 0, 0, 1.6);
  const warp = clamp(+p.warp || 0, 0, 1.2);
  const bsz = clamp(+p.blobSize || 0.6, 0.15, 1.6);
  const nCur = clamp(Math.round(+p.blobs || 4), 2, 12);
  const seed = p.seed | 0;
  const S = Math.sqrt(W * H);
  const mot = Math.min(1, spread);

  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;

  // 1. Deep night sky
  const bgRGB = hex2rgb(p.bg || '#060912');
  const skyTop = shadeRGB(bgRGB, -0.6);
  const skyBot = _gsMix(shadeRGB(bgRGB, -0.25), hex2rgb(pal[0]), 0.06);
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, _gsRGBA(skyTop, 1));
  sky.addColorStop(1, _gsRGBA(skyBot, 1));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);

  const gR = hex2rgb(pal[0]);
  const glow = c.createRadialGradient(W * 0.5, H * 1.1, 0, W * 0.5, H * 1.1, Math.max(W, H) * 0.9);
  glow.addColorStop(0, _gsRGBA(gR, 0.10));
  glow.addColorStop(1, _gsRGBA(gR, 0));
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);

  // 2. Faint twinkling stars (deterministic, periodic)
  const sr = mulberry32((seed * 31 + 7) >>> 0);
  const nStars = Math.min(240, Math.round(W * H / 6500));
  const starR = Math.max(0.6, S / 1100);
  c.fillStyle = '#eaf2ff';
  for (let i = 0; i < nStars; i++) {
    const sx = sr() * W, sy = sr() * H;
    const sz = starR * (0.6 + 0.9 * sr() * sr());
    const kk = 1 + ((sr() * 3) | 0);                       // integer frequency
    const tw = 0.65 + 0.35 * Math.sin(TAU * (kk * t + sr()));
    const br = sr();
    c.globalAlpha = (0.12 + 0.5 * br * br * br) * tw * (1 - 0.55 * sy / H);
    c.fillRect(sx, sy, sz, sz);
  }
  c.globalAlpha = 1;

  // 3. Ray sprites, one per palette rotation
  const sprites = [];
  for (let i = 0; i < nCol; i++) {
    sprites.push(_gsAuroraSprite('gs_aur_spr_' + i, pal[i], pal[(i + 1) % nCol], pal[(i + 2) % nCol]));
  }

  // 4. Curtain definitions (seeded; drawn far to near)
  const R = mulberry32((seed * 9973 + 101) >>> 0);
  const colOff = (R() * nCol) | 0;
  const cur = [];
  for (let i = 0; i < nCur; i++) {
    const depth = clamp((i + 0.15 + 0.7 * R()) / nCur, 0, 1);
    cur.push({
      depth,
      ci: (i + colOff) % nCol,
      dir: R() < 0.5 ? -1 : 1,            // which end recedes into the distance
      pAmt: 0.3 + 0.35 * R(),             // perspective shrink at the far end
      x0: -0.12 + 0.3 * R(),
      span: 0.75 + 0.5 * R(),
      yC: H * (0.8 - 0.34 * depth + (R() - 0.5) * 0.1),
      sweep: 0.12 + 0.18 * R(),
      Ay: H * (0.035 + 0.07 * R()) * (0.6 + 0.6 * warp),
      fq1: 0.5 + 0.9 * R(),
      fq2: 1.2 + 2.2 * R(),
      fq3: 2.5 + 3.0 * R(),
      fold: warp * (0.55 + 0.8 * R()),    // >1 means the ribbon folds back on itself
      fp: 0.8 + 1.6 * R(),
      fp2: 2.0 + 3.0 * R(),
      fr: 3.0 + 5.0 * R(),
      ph1: R(), ph2: R(), ph3: R(), ph4: R(), ph5: R(),
      php: R(), php2: R(), phr: R(), phL: R(), phS: R(),
      lean: (R() - 0.5) * 0.28,
      seedR: (R() * 4294967296) >>> 0
    });
  }
  cur.sort((a, b) => a.depth - b.depth);

  let N = clamp(Math.round(W / 3), 32, 380);
  if (nCur > 6) N = Math.max(32, Math.round(N * 6 / nCur));
  const xs = new Float32Array(N), ys = new Float32Array(N);

  c.globalCompositeOperation = 'lighter';

  for (const cu of cur) {
    const spr = sprites[cu.ci];
    const spanPx = cu.span * W;
    const step = spanPx / (N - 1);
    const Fx0 = cu.fold * spanPx / (TAU * cu.fq2);
    const swayX = spread * W * 0.03 * Math.sin(TAU * (t + cu.phS));
    const foldPh = TAU * cu.ph2 + spread * 1.3 * Math.sin(TAU * (t + cu.ph3));
    const yPh = TAU * cu.ph1 + spread * 1.1 * Math.sin(TAU * (t + cu.ph4));
    const lean = cu.lean + 0.05 * spread * Math.sin(TAU * (t + cu.phL));
    const yRef = cu.yC;
    const hBase = H * (0.2 + 0.42 * bsz) * (0.6 + 0.4 * cu.depth);
    const inten0 = 0.4 * (0.55 + 0.45 * cu.depth);
    const wBase = Math.max(1, step * 2.4);
    const rr = mulberry32(cu.seedR);

    // Rays lean slightly (field-line direction) via a per-curtain skew.
    c.save();
    c.transform(1, 0, lean, 1, -lean * yRef, 0);

    let prevX = 0;
    for (let j = 0; j < N; j++) {
      const u = j / (N - 1);
      const rec = cu.dir > 0 ? u : 1 - u;
      const persp = 1 - cu.pAmt * rec;
      const g = cu.dir > 0 ? 1 - Math.pow(1 - u, 1.5) : Math.pow(u, 1.5); // foreshortened spacing

      const x = cu.x0 * W + g * spanPx + swayX
              + Fx0 * persp * Math.sin(TAU * cu.fq2 * u + foldPh);
      const y = cu.yC
              + cu.Ay * persp * Math.sin(TAU * cu.fq1 * u + yPh)
              + cu.Ay * 0.3 * persp * mot * Math.sin(TAU * (cu.fq3 * u - t + cu.ph5))
              + H * cu.sweep * (rec - 0.5);

      const r1 = rr(), r2 = rr(), r3 = rr();   // fixed per ray: stable striations
      xs[j] = x; ys[j] = y;

      // Where the ribbon folds, samples bunch up and brighten the ridge.
      let dens = 1;
      if (j > 0) dens = step / (Math.abs(x - prevX) + step * 0.3);
      prevX = x;

      const e = Math.min(u, 1 - u) / 0.14;
      const ef = e >= 1 ? 1 : e * e * (3 - 2 * e);
      const pulse = 0.5 + 0.5 * Math.sin(TAU * (cu.fp * u + t + cu.php));
      const pulse2 = 0.5 + 0.5 * Math.sin(TAU * (cu.fp2 * u - 2 * t + cu.php2));
      const flick = 0.82 + 0.18 * Math.sin(TAU * (3 * t + r3));
      const a = inten0 * ef * (0.3 + 0.5 * pulse + 0.2 * pulse2) * flick
              * (0.5 + 0.5 * r2) * (0.45 + 0.55 * persp)
              * (0.8 + 0.2 * Math.min(dens, 3));
      if (a < 0.004) continue;

      const h = hBase * persp * (0.4 + 0.6 * r1)
              * (0.82 + 0.18 * Math.sin(TAU * (cu.fr * u - t + cu.phr)));
      const w = wBase * (0.55 + 0.45 * persp);

      c.globalAlpha = a > 1 ? 1 : a;
      // The sprite's bright row sits at 0.982 of its height, so it lands exactly on y.
      c.drawImage(spr, x - lean * (y - yRef) - w * 0.5, y - 0.982 * h, w, h);
    }
    c.restore();

    // Luminous lower edge: a soft halo plus a thin hot core, faded at both ends.
    const ec = shadeRGB(hex2rgb(pal[cu.ci]), 0.55);
    const xa = xs[0];
    let xb = xs[N - 1];
    if (Math.abs(xb - xa) < 1) xb = xa + 1;
    const eg = c.createLinearGradient(xa, 0, xb, 0);
    eg.addColorStop(0.00, _gsRGBA(ec, 0));
    eg.addColorStop(0.14, _gsRGBA(ec, 1));
    eg.addColorStop(0.86, _gsRGBA(ec, 1));
    eg.addColorStop(1.00, _gsRGBA(ec, 0));
    c.strokeStyle = eg;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(xs[0], ys[0]);
    for (let j = 1; j < N; j++) c.lineTo(xs[j], ys[j]);
    c.globalAlpha = 0.05 * (0.5 + 0.5 * cu.depth);
    c.lineWidth = S * 0.014 * (0.5 + 0.5 * cu.depth);
    c.stroke();
    c.globalAlpha = 0.14 * (0.5 + 0.5 * cu.depth);
    c.lineWidth = Math.max(0.7, S * 0.0018 * (0.6 + 0.4 * cu.depth));
    c.stroke();
    c.globalAlpha = 1;
  }

  // 5. Fade the very top back into deep sky
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  const tf = c.createLinearGradient(0, 0, 0, H * 0.45);
  tf.addColorStop(0, _gsRGBA(skyTop, 0.45));
  tf.addColorStop(1, _gsRGBA(skyTop, 0));
  c.fillStyle = tf;
  c.fillRect(0, 0, W, H * 0.45);

  c.restore();
}

/* ============================================================
   WAVES: chiaroscuro silk. Height-field folds with lighting,
   shaded per pixel at an adaptive resolution and upscaled smoothly.
   ============================================================ */
function drawWaves(c, W, H, t, p, cols) {
  if (!_gsLutSin.T) {
    const T = new Float32Array(8193);
    for (let i = 0; i <= 8192; i++) T[i] = Math.sin(i * TAU / 8192);
    _gsLutSin.T = T;
  }
  const SN = _gsLutSin;

  const pal = (cols && cols.length) ? cols : ['#c9a2ff', '#5b6cff', '#ff7ab6'];
  const nCol = pal.length;
  const bands = clamp(Math.round(+p.bands || 6), 2, 14);
  const warp = clamp(+p.warp || 0, 0, 1.2);
  const spread = clamp(+p.spread || 0, 0, 1.6);
  const bsz = clamp(+p.blobSize || 0.6, 0.15, 1.6);
  const seed = p.seed | 0;

  // Adaptive shading resolution: fast for interactive, richer for exports.
  const area = W * H;
  const cap = area > 1100000 ? 720000 : 240000;
  const rs = Math.min(1, Math.sqrt(cap / area));
  const cw = Math.max(4, Math.round(W * rs));
  const ch = Math.max(4, Math.round(H * rs));
  const n = cw * ch;

  const st = drawWaves._st || (drawWaves._st = { n: 0 });
  if (st.n !== n) {
    st.h = new Float32Array(n);   // raw fold profile, -1..1
    st.z = new Float32Array(n);   // profile * amplitude modulation
    st.m = new Uint8Array(n);     // palette index
    st.n = n;
  }
  if (!st.lb) { st.lb = new Float32Array(768); st.lh = new Float32Array(768); st.ld = new Float32Array(768); }

  const b = buf('gs_waves_silk', cw, ch, false);
  if (b.c.width !== cw || b.c.height !== ch) { b.c.width = cw; b.c.height = ch; }
  if (!st.img || st.img.width !== cw || st.img.height !== ch) st.img = b.x.createImageData(cw, ch);

  // Seeded parameters
  const R = mulberry32((seed * 7331 + 17) >>> 0);
  const ang = (R() - 0.5) * 1.1;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const fs = 1 / (0.32 + 0.62 * bsz);                    // S-curve scale from blobSize
  const sg1 = R() < 0.5 ? -1 : 1, sg2 = R() < 0.5 ? -1 : 1;
  const fx1 = fs * (0.7 + 0.35 * R()), fy1 = sg1 * fs * (0.15 + 0.25 * R());
  const fx2 = fs * (1.45 + 0.6 * R()), fy2 = sg2 * fs * (0.35 + 0.4 * R());
  const ph1 = R() * TAU, ph2 = R() * TAU, ph3 = R(), ph4 = R();
  const ph5 = R() * TAU, ph6 = R() * TAU, ph7 = R(), ph8 = R(), ph9 = R();
  const beta = (R() - 0.5) * 1.0;

  const A1 = 0.035 + 0.2 * warp;                         // primary S-bend
  const A2 = 0.012 + 0.085 * warp;                       // secondary twist
  const twistK = 4 + 6 * warp;
  const sFreq = bands * 0.95;
  const kSk = -(0.28 + 0.5 * (warp / 1.2));              // gentle rise, steep tucked fall

  // Strictly periodic motion (integer frequencies only)
  const m1 = spread * 1.1 * Math.sin(TAU * (t + ph3));
  const m2 = spread * 0.85 * Math.sin(TAU * (2 * t + ph4));
  const m3 = spread * 0.7 * Math.sin(TAU * (t + ph9));
  const sM = spread * (0.5 * Math.sin(TAU * (t + ph7)) + 0.15 * Math.sin(TAU * (3 * t + ph8)));

  // Precompute linear phase coefficients in normalised pixel space
  const a1x = TAU * (fx1 * ca + fy1 * sa), a1y = TAU * (fy1 * ca - fx1 * sa);
  const a2x = TAU * (fx2 * ca + fy2 * sa), a2y = TAU * (fy2 * ca - fx2 * sa);
  const a5x = TAU * fs * 0.55 * ca, a5y = -TAU * fs * 0.55 * sa;
  const a6x = TAU * 0.3 * fs * ca, a6y = -TAU * 0.3 * fs * sa;
  const sTau = TAU * 0.16;

  const hA = st.h, zArr = st.z, mA = st.m;
  const inv = 1 / Math.sqrt(n);
  const hx = cw * 0.5, hy = ch * 0.5;

  // Pass 1: fold height field
  let i = 0;
  for (let y = 0; y < ch; y++) {
    const ny = (y + 0.5 - hy) * inv;
    for (let x = 0; x < cw; x++, i++) {
      const nx = (x + 0.5 - hx) * inv;
      const Y = nx * sa + ny * ca;
      const d1 = A1 * SN(a1x * nx + a1y * ny + ph1 + m1);
      const d2 = A2 * SN(a2x * nx + a2y * ny + ph2 + m2 + d1 * twistK);
      const s = (Y + d1 + d2) * sFreq + sM;
      const th = TAU * s;
      const hh = SN(th + kSk * SN(th));                  // skewed fold profile
      hA[i] = hh;
      zArr[i] = hh * (0.7 + 0.3 * SN(a5x * nx + a5y * ny + ph5 + m3));
      mA[i] = (127.5 + 127.49 * SN(sTau * s + a6x * nx + a6y * ny + ph6)) | 0;
    }
  }

  // Palette LUTs: satin mid-tone, specular tint, velvet/obsidian shadow
  const lb = st.lb, lh = st.lh, ld = st.ld;
  const cR = pal.map(hex2rgb);
  const hR = pal.map(hc => liftHex(hc, 0.8));
  const obs = shadeRGB(hex2rgb(p.bg || '#07060b'), -0.65);
  for (let j = 0; j < 256; j++) {
    const f = (j / 255) * (nCol - 1);
    const j0 = Math.floor(f), j1 = Math.min(nCol - 1, j0 + 1), u = f - j0;
    for (let k = 0; k < 3; k++) {
      const bv = cR[j0][k] + (cR[j1][k] - cR[j0][k]) * u;
      lb[j * 3 + k] = bv;
      lh[j * 3 + k] = hR[j0][k] + (hR[j1][k] - hR[j0][k]) * u;
      ld[j * 3 + k] = obs[k] * 0.88 + bv * 0.1;
    }
  }

  // Lighting: key light comes from "above" the folds so steep faces fall into shadow
  const Pf = Math.sqrt(n) / sFreq;                        // fold period in shading pixels
  const zAmp = Pf * (0.11 + 0.05 * warp);
  const dx0 = -sa, dy0 = -ca;
  const cb = Math.cos(beta), sb = Math.sin(beta);
  let Lx = (dx0 * cb - dy0 * sb) * 0.8, Ly = (dx0 * sb + dy0 * cb) * 0.8, Lz = 0.6;
  let ll = 1 / Math.sqrt(Lx * Lx + Ly * Ly + Lz * Lz);
  Lx *= ll; Ly *= ll; Lz *= ll;
  let Hx = Lx, Hy = Ly, Hz = Lz + 1;
  ll = 1 / Math.sqrt(Hx * Hx + Hy * Hy + Hz * Hz);
  Hx *= ll; Hy *= ll; Hz *= ll;
  const lpx = Lx * 0.35, lpy = Ly * 0.35;                // key-light pool centre

  // Pass 2: normals, chiaroscuro shading, speculars
  const d = st.img.data;
  i = 0;
  let o = 0;
  for (let y = 0; y < ch; y++) {
    const up = y > 0 ? cw : 0, dn = y < ch - 1 ? cw : 0;
    const fyz = zAmp / ((up ? 1 : 0) + (dn ? 1 : 0));
    const qy = (y + 0.5 - hy) * inv - lpy;
    const qy2 = qy * qy;
    for (let x = 0; x < cw; x++, i++, o += 4) {
      const lf = x > 0 ? 1 : 0, rt = x < cw - 1 ? 1 : 0;
      const dzdx = (zArr[i + rt] - zArr[i - lf]) * zAmp / (lf + rt);
      const dzdy = (zArr[i + dn] - zArr[i - up]) * fyz;
      const nX = -dzdx, nY = -dzdy;
      const il = 1 / Math.sqrt(nX * nX + nY * nY + 1);

      const ndl = (nX * Lx + nY * Ly + Lz) * il;
      const diff = ndl > 0 ? ndl : 0;
      const ndh = (nX * Hx + nY * Hy + Hz) * il;
      let spec = 0, sheen = 0;
      if (ndh > 0) {
        const q2 = ndh * ndh, q4 = q2 * q2, q8 = q4 * q4, q16 = q8 * q8, q32 = q16 * q16;
        spec = q32 * q16;          // tight specular (^48)
        sheen = q4 * q2;           // broad satin sheen (^6)
      }

      const hn = (hA[i] + 1) * 0.5;
      const aoq = 1 - (1 - hn) * (1 - hn);
      const ao = 0.1 + 0.9 * aoq;                        // deep troughs
      let rg = hn * hn; rg *= rg; rg *= rg; rg *= rg;    // crest ridge (^16)

      const qx = (x + 0.5 - hx) * inv - lpx;
      let pool = 1.1 - 0.85 * (qx * qx + qy2);
      pool = pool < 0.28 ? 0.28 : (pool > 1.05 ? 1.05 : pool);

      let lum = (0.05 + 0.95 * diff) * ao * pool;
      lum = lum * (0.5 + 0.6 * lum);                     // contrast curve
      let hi = (spec + rg * 0.5 + sheen * 0.14) * (0.35 + 0.65 * pool);
      if (hi > 1) hi = 1;

      const mi = mA[i] * 3;
      let r = ld[mi] + (lb[mi] - ld[mi]) * lum;
      let g = ld[mi + 1] + (lb[mi + 1] - ld[mi + 1]) * lum;
      let bl = ld[mi + 2] + (lb[mi + 2] - ld[mi + 2]) * lum;
      r += (lh[mi] - r) * hi;
      g += (lh[mi + 1] - g) * hi;
      bl += (lh[mi + 2] - bl) * hi;

      d[o] = r; d[o + 1] = g; d[o + 2] = bl; d[o + 3] = 255;
    }
  }

  b.x.putImageData(st.img, 0, 0);

  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(b.c, 0, 0, cw, ch, 0, 0, W, H);
  c.restore();
}

const DRAW = { mesh: drawMesh, aurora: drawAurora, waves: drawWaves };

/* ---------- 3b. effect layer ----------
   Effects run on the finished gradient, before posterise and grain. Each one
   samples the gradient rather than inventing colour, so the palette still
   drives everything, and each is periodic in t so the loop stays closed. */

function shadeRGB(c, amt){
  if (amt >= 0) return [c[0] + (255 - c[0]) * amt, c[1] + (255 - c[1]) * amt, c[2] + (255 - c[2]) * amt];
  const k = 1 + amt;
  return [c[0] * k, c[1] * k, c[2] * k];
}
const rgbStr = c => 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
const rgbaStr = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
const liftHex = (hex, amt) => shadeRGB(hex2rgb(hex), amt);

/* One sample per grid cell. Drawing the source down to grid resolution lets the
   browser average each cell for us, which is exactly what a halftone wants. */
function fxSample(src, W, H, nx, ny, cell, cellY, ang){
  const b = buf('fxs', nx, ny, true), x = b.x;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#000'; x.fillRect(0, 0, nx, ny);
  x.save();
  x.translate(nx / 2, ny / 2);
  x.scale(1 / cell, 1 / cellY);
  x.rotate(-ang);
  x.translate(-W / 2, -H / 2);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(src, 0, 0);
  x.restore();
  return x.getImageData(0, 0, nx, ny).data;
}

function roundRectPath(c, x, y, w, h, r){
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  if (c.roundRect){ c.roundRect(x, y, w, h, r); return; }
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function dotShape(c, x, y, r, shape){
  if (shape === 'square'){ c.rect(x - r, y - r, r * 2, r * 2); }
  else if (shape === 'diamond'){
    c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
  } else { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
}

/* Halftone: one dot per cell, sized by how dark the gradient is there. */
function fxHalftone(ctx, W, H, t, p, src, cols){
  const sc = W / 1000;
  const cell = Math.max(2, p.htCell * sc);
  const cellY = Math.max(1.2, cell * p.htAspect);
  const ang = p.htAngle * Math.PI / 180;
  const ac = Math.abs(Math.cos(ang)), as = Math.abs(Math.sin(ang));
  const nx = Math.ceil((W * ac + H * as) / cell) + 2;
  const ny = Math.ceil((W * as + H * ac) / cellY) + 2;
  const d = fxSample(src, W, H, nx, ny, cell, cellY, ang);
  ctx.fillStyle = p.htPaper; ctx.fillRect(0, 0, W, H);
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const maxR = cell * 0.5 * p.htMax;
  const bySource = p.htMode === 'source';
  const floor = p.htMin || 0;
  const lim = -maxR;
  /* solid ink batches into a single path and one fill, which is far faster
     than filling several thousand dots one at a time */
  if (!bySource){ ctx.fillStyle = p.htInk; ctx.beginPath(); }
  for (let j = 0; j < ny; j++){
    const gy = (j - ny / 2 + 0.5) * cellY;
    for (let i = 0; i < nx; i++){
      const gx = (i - nx / 2 + 0.5) * cell;
      const wx = W / 2 + gx * ca - gy * sa;
      if (wx < lim || wx > W - lim) continue;
      const wy = H / 2 + gx * sa + gy * ca;
      if (wy < lim || wy > H - lim) continue;
      const o = (j * nx + i) * 4;
      let v = (d[o] * 0.299 + d[o + 1] * 0.587 + d[o + 2] * 0.114) / 255;
      if (!p.htInvert) v = 1 - v;
      v = Math.pow(clamp(v, 0, 1), p.htGamma);
      const r = maxR * (floor + (1 - floor) * v);
      if (r < 0.25) continue;
      if (bySource){
        ctx.fillStyle = 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')';
        ctx.beginPath(); dotShape(ctx, wx, wy, r, p.htShape); ctx.fill();
      } else {
        dotShape(ctx, wx, wy, r, p.htShape);
      }
    }
  }
  if (!bySource) ctx.fill();
}

/* Dot glass: a grid of shaded discs that take their colour from the gradient. */
function fxDotGlass(ctx, W, H, t, p, src, cols){
  const sc = W / 1000;
  const cell = Math.max(6, p.dgCell * sc);
  const nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1;
  const d = fxSample(src, W, H, nx, ny, cell, cell, 0);
  ctx.drawImage(src, 0, 0);
  const R = cell * 0.5 * (1 + p.dgOverlap);
  const a = p.dgLight * Math.PI / 180, lx = Math.cos(a), ly = Math.sin(a);
  const dep = p.dgDepth;
  for (let j = 0; j < ny; j++){
    const cy = H / 2 + (j - ny / 2 + 0.5) * cell;
    for (let i = 0; i < nx; i++){
      const cx = W / 2 + (i - nx / 2 + 0.5) * cell;
      const o = (j * nx + i) * 4;
      const c = [d[o], d[o + 1], d[o + 2]];
      const g = ctx.createLinearGradient(cx - lx * R, cy - ly * R, cx + lx * R, cy + ly * R);
      g.addColorStop(0, rgbStr(shadeRGB(c, dep)));
      g.addColorStop(0.46, rgbStr(c));
      g.addColorStop(1, rgbStr(shadeRGB(c, -dep)));
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
      ctx.fillStyle = g; ctx.fill();
      if (p.dgRim > 0.01){
        ctx.strokeStyle = rgbaStr(shadeRGB(c, 0.85), p.dgRim);
        ctx.lineWidth = Math.max(0.5, R * 0.07);
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.93, a + Math.PI - 0.95, a + Math.PI + 0.95);
        ctx.stroke();
      }
    }
  }
}

/* Fluted glass: each slat is a cylindrical lens showing a stretched slice. */
function fxFluted(ctx, W, H, t, p, src, cols){
  const n = Math.max(2, Math.round(p.flCount));
  const ang = p.flAngle * Math.PI / 180;
  const D = Math.hypot(W, H) * 1.06;
  const sw = D / n;
  const k = Math.max(1, p.flRefract);
  const drift = p.flDrift ? (t % 1) * sw : 0;
  ctx.drawImage(src, 0, 0);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.rotate(ang);
  const cover = clamp(p.flCover == null ? 1 : p.flCover, 0, 1);
  if (cover < 0.999){
    /* extent of the canvas along the slat-perpendicular axis, so the cut
       lands in the same place whatever the slat angle */
    const E = W * Math.abs(Math.cos(ang)) + H * Math.abs(Math.sin(ang));
    ctx.beginPath(); ctx.rect(-E / 2, -D / 2, E * cover, D); ctx.clip();
  }
  for (let i = -1; i <= n; i++){
    const x0 = -D / 2 + i * sw + drift;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, -D / 2, sw, D); ctx.clip();
    const mid = x0 + sw / 2;
    ctx.translate(mid, 0); ctx.scale(k, 1); ctx.translate(-mid, 0);
    ctx.rotate(-ang); ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(src, 0, 0);
    ctx.restore();
    if (p.flEdge > 0.005){
      const eg = ctx.createLinearGradient(x0, 0, x0 + sw, 0);
      eg.addColorStop(0, 'rgba(255,255,255,' + (p.flEdge * 0.6) + ')');
      eg.addColorStop(0.2, 'rgba(255,255,255,0)');
      eg.addColorStop(0.8, 'rgba(0,0,0,0)');
      eg.addColorStop(1, 'rgba(0,0,0,' + (p.flEdge * 0.7) + ')');
      ctx.fillStyle = eg; ctx.fillRect(x0, -D / 2, sw, D);
    }
  }
  ctx.restore();
}

/* Stacked panes: translucent sheets layered over the gradient with lit edges. */
function fxPanes(ctx, W, H, t, p, src, cols){
  ctx.drawImage(src, 0, 0);
  const n = Math.max(2, Math.round(p.pnCount));
  const spin = p.pnSpin ? TAU * t : 0;
  const breathe = 1 + 0.05 * Math.sin(TAU * t);
  const isArc = p.pnShape === 'arc';
  for (let i = 0; i < n; i++){
    const u = n === 1 ? 0 : i / (n - 1);
    const s = (1 - u * (1 - p.pnScale)) * breathe;
    const col = cols[i % cols.length];
    const nxt = cols[(i + 1) % cols.length];
    const w = W * s, h = H * s;
    ctx.save();
    ctx.translate(W / 2 + p.pnOffX * W * u, H / 2 + p.pnOffY * H * u);
    ctx.rotate(p.pnRot * Math.PI / 180 + spin);
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, rgba(col, p.pnAlpha));
    g.addColorStop(1, rgba(nxt, p.pnAlpha * 0.3));
    if (isArc){
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.5, 0, TAU);
      ctx.lineWidth = Math.min(W, H) * 0.06 * (0.5 + p.pnRadius * 2);
      ctx.strokeStyle = g;
      ctx.stroke();
    } else {
      ctx.beginPath();
      if (p.pnShape === 'circle') { ctx.arc(0, 0, Math.min(w, h) / 2, 0, TAU); }
      else roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * p.pnRadius);
      ctx.fillStyle = g; ctx.fill();
    }
    if (p.pnGlow > 0.01 && !isArc){
      const lit = liftHex(col, 0.6);
      ctx.strokeStyle = rgbaStr(lit, Math.min(1, p.pnGlow));
      ctx.lineWidth = Math.max(1, W * 0.0022);
      ctx.shadowColor = rgbaStr(lit, p.pnGlow * 0.9);
      ctx.shadowBlur = W * 0.016 * p.pnGlow;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}

const FX = { halftone: fxHalftone, dotglass: fxDotGlass, fluted: fxFluted, panes: fxPanes };
const FX_LIST = [['none','None'],['halftone','Halftone dots'],['dotglass','Dot glass'],['fluted','Fluted glass'],['panes','Stacked panes']];

function applyFX(ctx, W, H, t, p, cols){
  const fn = FX[p.fx];
  if (!fn) return;
  const sb = buf('fxsrc', W, H);
  sb.x.setTransform(1, 0, 0, 1, 0, 0);
  sb.x.globalAlpha = 1; sb.x.globalCompositeOperation = 'source-over';
  sb.x.clearRect(0, 0, W, H);
  sb.x.drawImage(ctx.canvas, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  fn(ctx, W, H, t, p, sb.c, cols);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

/* grain tiles, cycled per frame so the film grain never freezes */
const GRAIN_TILES = [];
function grainTile(i, cell){
  const key = i + ':' + cell;
  let g = GRAIN_TILES[i];
  if (g && g.key === key) return g.c;
  const size = 256, n = Math.max(2, Math.round(size / Math.max(1, cell)));
  const src = document.createElement('canvas'); src.width = src.height = n;
  const sx = src.getContext('2d');
  const id = sx.createImageData(n, n), d = id.data;
  const rnd = mulberry32(9137 + i * 7717);
  for (let k = 0; k < n * n; k++){
    const v = 128 + (rnd() * 2 - 1) * 127;
    d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = v; d[k * 4 + 3] = 255;
  }
  sx.putImageData(id, 0, 0);
  const c = document.createElement('canvas'); c.width = c.height = size;
  const cx = c.getContext('2d');
  cx.imageSmoothingEnabled = cell > 1.6;
  cx.drawImage(src, 0, 0, size, size);
  GRAIN_TILES[i] = { key, c };
  return c;
}

/* ---------- 3c. smooth base ----------
   The gradient is drawn on a small layer and enlarged. Enlarging, blurring and
   the colour filters used to run through the canvas, which rounds to 256 levels
   at every step and never dithers. On slow dark gradients that printed contour
   bands (one measured shade ran flat for 384 px) and, where the gradient is
   nearly flat, the enlarged squares of the small layer. Now: the small layer is
   drawn at twice the size and averaged (extra precision), then blur, colour,
   enlarging and vignette run in floating point, and the one final rounding is
   blue-noise dithered, so tone flows with no steps and no visible grain. */
const SB = { R: null, G: null, B: null, T: null, img: new Map(), map: { key: '' } };

function boxSizes(sigma, n){
  const wIdeal = Math.sqrt(12 * sigma * sigma / n + 1);
  let wl = Math.floor(wIdeal); if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const mm = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
  const out = []; for (let i = 0; i < n; i++) out.push(i < mm ? wl : wu);
  return out;
}
function boxPass(src, dst, w, h, r, horizontal){
  const inv = 1 / (r + r + 1);
  const lines = horizontal ? h : w, len = horizontal ? w : h;
  const step = horizontal ? 1 : w;
  for (let L = 0; L < lines; L++){
    const base = horizontal ? L * w : L;
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += src[base + (k < 0 ? 0 : k > len - 1 ? len - 1 : k) * step];
    for (let i = 0; i < len; i++){
      dst[base + i * step] = acc * inv;
      const a = i + r + 1, b = i - r;
      acc += src[base + (a > len - 1 ? len - 1 : a) * step] - src[base + (b < 0 ? 0 : b) * step];
    }
  }
}
/* gaussian by three box passes; edges extend rather than fade to black */
function gaussBlur(ch, tmp, w, h, sigma){
  for (const size of boxSizes(sigma, 3)){
    const r = (size - 1) >> 1;
    if (r < 1) continue;
    boxPass(ch, tmp, w, h, r, true);
    boxPass(tmp, ch, w, h, r, false);
  }
}
function baseImage(ctx, W, H){
  const key = W + 'x' + H;
  let img = SB.img.get(key);
  if (!img){
    if (SB.img.size > 10) SB.img.clear();
    img = ctx.createImageData(W, H);
    SB.img.set(key, img);
  }
  return img;
}
function smoothBase(ctx, W, H, p, src, LW, LH, SS, blurPx, m){
  const n = LW * LH;
  if (!SB.R || SB.R.length !== n){
    SB.R = new Float32Array(n); SB.G = new Float32Array(n); SB.B = new Float32Array(n); SB.T = new Float32Array(n);
  }
  const R = SB.R, G = SB.G, B = SB.B;
  /* 1. average each supersampled block: sub-level precision from the 8 bit render */
  const SW = LW * SS, inv = 1 / (SS * SS);
  for (let y = 0; y < LH; y++){
    for (let x = 0; x < LW; x++){
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < SS; j++){
        let o = ((y * SS + j) * SW + x * SS) * 4;
        for (let i = 0; i < SS; i++, o += 4){ r += src[o]; g += src[o + 1]; b += src[o + 2]; }
      }
      const k = y * LW + x;
      R[k] = r * inv; G[k] = g * inv; B[k] = b * inv;
    }
  }
  /* 2. blur at the small size, same strength as blur(blurPx) on the enlarged image */
  const sigma = blurPx * LW / (W + 2 * m);
  if (sigma > 0.3){ gaussBlur(R, SB.T, LW, LH, sigma); gaussBlur(G, SB.T, LW, LH, sigma); gaussBlur(B, SB.T, LW, LH, sigma); }
  /* 3. saturate, contrast, brightness: the CSS filter maths, clamped after each */
  const s = p.saturation, c = p.contrast, br = p.brightness;
  const a00 = 0.213 + 0.787 * s, a01 = 0.715 - 0.715 * s, a02 = 0.072 - 0.072 * s;
  const a10 = 0.213 - 0.213 * s, a11 = 0.715 + 0.285 * s, a12 = 0.072 - 0.072 * s;
  const a20 = 0.213 - 0.213 * s, a21 = 0.715 - 0.715 * s, a22 = 0.072 + 0.928 * s;
  for (let k = 0; k < n; k++){
    const r = R[k], g = G[k], b = B[k];
    let r2 = a00 * r + a01 * g + a02 * b, g2 = a10 * r + a11 * g + a12 * b, b2 = a20 * r + a21 * g + a22 * b;
    r2 = r2 < 0 ? 0 : r2 > 255 ? 255 : r2; g2 = g2 < 0 ? 0 : g2 > 255 ? 255 : g2; b2 = b2 < 0 ? 0 : b2 > 255 ? 255 : b2;
    r2 = (r2 - 127.5) * c + 127.5; g2 = (g2 - 127.5) * c + 127.5; b2 = (b2 - 127.5) * c + 127.5;
    r2 = r2 < 0 ? 0 : r2 > 255 ? 255 : r2; g2 = g2 < 0 ? 0 : g2 > 255 ? 255 : g2; b2 = b2 < 0 ? 0 : b2 > 255 ? 255 : b2;
    r2 *= br; g2 *= br; b2 *= br;
    R[k] = r2 > 255 ? 255 : r2; G[k] = g2 > 255 ? 255 : g2; B[k] = b2 > 255 ? 255 : b2;
  }
  /* 4. sampling tables for the enlarge: the same framing as drawing the small
     layer into (-m, -m, W + 2m, H + 2m), which keeps every composition in place */
  const mk = W + 'x' + H + '|' + LW + 'x' + LH + '|' + m;
  const M = SB.map;
  if (M.key !== mk){
    M.key = mk;
    M.x0 = new Int32Array(W); M.x1 = new Int32Array(W); M.fx = new Float32Array(W);
    M.y0 = new Int32Array(H); M.y1 = new Int32Array(H); M.fy = new Float32Array(H);
    const sx = LW / (W + 2 * m), sy = LH / (H + 2 * m);
    for (let x = 0; x < W; x++){
      const u = (x + 0.5 + m) * sx - 0.5, f = Math.floor(u);
      M.x0[x] = f < 0 ? 0 : f > LW - 1 ? LW - 1 : f;
      M.x1[x] = f + 1 < 0 ? 0 : f + 1 > LW - 1 ? LW - 1 : f + 1;
      M.fx[x] = u - f;
    }
    for (let y = 0; y < H; y++){
      const v = (y + 0.5 + m) * sy - 0.5, f = Math.floor(v);
      M.y0[y] = (f < 0 ? 0 : f > LH - 1 ? LH - 1 : f) * LW;
      M.y1[y] = (f + 1 < 0 ? 0 : f + 1 > LH - 1 ? LH - 1 : f + 1) * LW;
      M.fy[y] = v - f;
    }
  }
  /* 5. enlarge, vignette and dithered rounding in one pass */
  const img = baseImage(ctx, W, H), d = img.data, BN = blueNoise();
  const vig = p.vignette > 0.005 ? p.vignette : 0;
  const r0 = Math.min(W, H) * 0.22, r1 = Math.max(W, H) * 0.74, span = 1 / (r1 - r0);
  const hx = W / 2, hy = H / 2;
  for (let y = 0; y < H; y++){
    const y0 = M.y0[y], y1 = M.y1[y], fy = M.fy[y], gy = 1 - fy, dy = y + 0.5 - hy, dy2 = dy * dy;
    const nrow = (y & 63) * 64;
    let o = y * W * 4;
    for (let x = 0; x < W; x++, o += 4){
      const x0 = M.x0[x], x1 = M.x1[x], fx = M.fx[x], gx = 1 - fx;
      const i00 = y0 + x0, i01 = y0 + x1, i10 = y1 + x0, i11 = y1 + x1;
      let r = gy * (gx * R[i00] + fx * R[i01]) + fy * (gx * R[i10] + fx * R[i11]);
      let g = gy * (gx * G[i00] + fx * G[i01]) + fy * (gx * G[i10] + fx * G[i11]);
      let b = gy * (gx * B[i00] + fx * B[i01]) + fy * (gx * B[i10] + fx * B[i11]);
      if (vig){
        const dx = x + 0.5 - hx;
        let a = (Math.sqrt(dx * dx + dy2) - r0) * span;
        a = a < 0 ? 0 : a > 1 ? 1 : a;
        const f = 1 - vig * a;
        r *= f; g *= f; b *= f;
      }
      /* stochastic rounding: the clamped array rounds, the offset spreads it */
      const t = BN[nrow + (x & 63)] - 0.5;
      d[o] = r + t; d[o + 1] = g + t; d[o + 2] = b + t; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

let FILTER_OK = true;
try { const tc = document.createElement('canvas').getContext('2d'); FILTER_OK = ('filter' in tc); } catch(e){ FILTER_OK = false; }

/* main frame renderer. t in [0,1), fi = frame index for grain cycling */
function drawFrame(ctx, W, H, t, p, fi){
  /* Speed is whole cycles per loop. A fractional value would leave the motion
     part way through a cycle at the wrap and put a visible jump in the GIF. */
  const cyc = Math.max(1, Math.round(p.speed || 1));
  if (cyc !== 1) t = (t * cyc) % 1;
  const cols = p.colors.slice(0, Math.max(1, p.colorCount));
  const LW = Math.max(40, Math.round(lerp(380, 56, p.softness)));
  const LH = Math.max(24, Math.round(LW * H / W));
  const SS = 2;
  const lb = buf('low', LW * SS, LH * SS, true);
  const l = lb.x;
  l.setTransform(1, 0, 0, 1, 0, 0);
  l.globalAlpha = 1; l.globalCompositeOperation = 'source-over';
  l.clearRect(0, 0, LW * SS, LH * SS);
  (DRAW[p.style] || drawMesh)(l, LW * SS, LH * SS, t, p, cols);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const blurPx = p.blur / 100 * 0.075 * W;
  const m = Math.ceil(blurPx * 2) + 1;
  smoothBase(ctx, W, H, p, l.getImageData(0, 0, LW * SS, LH * SS).data, LW, LH, SS, blurPx, m);

  applyFX(ctx, W, H, t, p, cols);

  if (p.posterize >= 2){
    const id = ctx.getImageData(0, 0, W, H), d = id.data;
    const L = p.posterize - 1, q = 255 / L;
    for (let i = 0; i < d.length; i += 4){
      d[i] = Math.round(d[i] / q) * q;
      d[i + 1] = Math.round(d[i + 1] / q) * q;
      d[i + 2] = Math.round(d[i + 2] / q) * q;
      d[i + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
  }

  if (p.grain > 0.005){
    const tile = grainTile(p.grainAnim ? ((fi | 0) % 8) : 0, p.grainSize * Math.max(1, W / 1000));
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = p.grain;
    const pat = ctx.createPattern(tile, 'repeat');
    ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

/* ---------- 4. blue noise, for the renderer's final rounding ---------- */
/* 64x64 blue noise by void-and-cluster (Ulichney 1993), toroidal, built once on
   first use in about 30 ms. Its energy sits at high frequencies, so the eye
   averages it into smooth tone instead of seeing the grid a Bayer matrix prints. */
let BLUE64 = null;
function blueNoise(){
  if (BLUE64) return BLUE64;
  const N = 64, S = N * N, sigma = 1.5, R = Math.ceil(sigma * 3), K = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) K.push(dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)));
  const E = new Float64Array(S), B = new Uint8Array(S);
  const splat = (p, sgn) => {
    const x = p % N, y = (p / N) | 0;
    for (let k = 0; k < K.length; k += 3) E[((y + K[k + 1] + N) % N) * N + ((x + K[k] + N) % N)] += sgn * K[k + 2];
  };
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const ones = Math.floor(S * 0.1);
  for (let n = 0; n < ones;){ const p = Math.floor(rnd() * S); if (!B[p]){ B[p] = 1; splat(p, 1); n++; } }
  const cluster = () => { let b = -1, v = -1e18; for (let p = 0; p < S; p++) if (B[p] && E[p] > v){ v = E[p]; b = p; } return b; };
  const voidAt  = () => { let b = -1, v =  1e18; for (let p = 0; p < S; p++) if (!B[p] && E[p] < v){ v = E[p]; b = p; } return b; };
  for (let it = 0; it < S; it++){
    const c = cluster(); B[c] = 0; splat(c, -1);
    const v = voidAt();
    if (v === c){ B[c] = 1; splat(c, 1); break; }
    B[v] = 1; splat(v, 1);
  }
  const rank = new Float32Array(S), B0 = B.slice(), E0 = E.slice();
  for (let r = ones - 1; r >= 0; r--){ const c = cluster(); B[c] = 0; splat(c, -1); rank[c] = r; }
  B.set(B0); E.set(E0);
  for (let r = ones; r < S; r++){ const v = voidAt(); B[v] = 1; splat(v, 1); rank[v] = r; }
  for (let p = 0; p < S; p++) rank[p] = (rank[p] + 0.5) / S;
  return (BLUE64 = rank);
}

/* ---------- 6. export pipeline ---------- */
/* Crop works by rendering the composition larger and cutting the window out of
   it at full resolution, so cropping magnifies everything, dots and grain
   included, exactly as cropping a photograph would. */
/* Each axis zooms on its own. Zooming one axis further than the other stretches
   the composition on that axis, but the window cut out of it is still a plain
   rectangle at output size, so nothing in the exported frame is distorted. */
function cropZoom(x){
  const capX = Math.max(1, 4096 / x.w), capY = Math.max(1, 4096 / x.h);
  return {
    zx: Math.min(Math.max(1, x.zoomX || 1), capX),
    zy: Math.min(Math.max(1, x.zoomY || 1), capY)
  };
}
function virtualSize(x){
  const z = cropZoom(x);
  return { w: Math.round(x.w * z.zx), h: Math.round(x.h * z.zy), zx: z.zx, zy: z.zy };
}
/* Resolved once from the export config, so the preview frames exactly what the
   export will, including any cap the export size forces. */
function cropOf(x){
  const z = cropZoom(x);
  return { zx: z.zx, zy: z.zy, panX: clamp(x.panX == null ? 0.5 : x.panX, 0, 1), panY: clamp(x.panY == null ? 0.5 : x.panY, 0, 1) };
}
function renderOut(ctx, W, H, t, p, fi, crop){
  const zx = crop ? crop.zx : 1, zy = crop ? crop.zy : 1;
  if (zx <= 1.001 && zy <= 1.001){ drawFrame(ctx, W, H, t, p, fi); return; }
  const VW = Math.round(W * zx), VH = Math.round(H * zy);
  const b = buf('crop', VW, VH);
  drawFrame(b.x, VW, VH, t, p, fi);
  const ox = Math.round(crop.panX * (VW - W));
  const oy = Math.round(crop.panY * (VH - H));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(b.c, ox, oy, W, H, 0, 0, W, H);
}

function frameCount(x){ return Math.max(2, Math.round(x.fps * x.dur)); }
function delayCs(x){ return Math.max(2, Math.round(100 / x.fps)); }
function realFps(x){ return 100 / delayCs(x); }

function snapshotParams(){ return JSON.parse(JSON.stringify(P)); }

/* ---------- other exports ---------- */
/* Stored zip (no compression: PNG is already compressed). Enough of the format
   for Finder, ezgif and every unzip tool: local headers, central directory, end. */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(u8){ let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files){
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  for (const f of files){
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
    lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
    ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + size;
  }
  let cd = 0; central.forEach(c => cd += c.length);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cd, true); end.setUint32(16, offset, true);
  return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
}

/* Every frame of the loop as a lossless PNG, for a dedicated GIF encoder. gifski
   in particular builds a palette per frame and dithers across time, which a
   single global palette cannot match. */
async function exportFrames(onProg, token){
  const zip = await renderFramesZip(onProg, token);
  if (!zip) return null;
  download(zip, fileName('zip').replace(/\.zip$/, '-frames.zip'));
  toast(frameCount(X) + ' PNG frames saved, ' + fmtBytes(zip.size));
  return zip;
}
async function renderFramesZip(onProg, token){
  const n = frameCount(X), fps = realFps(X), cs = delayCs(X);
  const pad = Math.max(3, String(n - 1).length);
  const b = buf('frames', X.w, X.h, false);
  const files = [];
  for (let f = 0; f < n; f++){
    if (token && token.cancel) return null;
    renderOut(b.x, X.w, X.h, f / n, P, f, cropOf(X));
    const blob = await new Promise(r => b.c.toBlob(r, 'image/png'));
    files.push({ name: 'frame_' + String(f).padStart(pad, '0') + '.png', data: new Uint8Array(await blob.arrayBuffer()) });
    onProg((f + 1) / n, 'Frame ' + (f + 1) + ' of ' + n);
    await breathe();
  }
  const fpsTxt = String(+fps.toFixed(3));
  const readme = [
    'Gradient GIF Studio frames',
    n + ' frames, ' + X.w + ' x ' + X.h + ', one seamless loop at ' + fpsTxt + ' fps (' + (cs * 10) + ' ms per frame).',
    'The loop is already closed: do not repeat frame 0 at the end.',
    '',
    'Best quality: gifski (free, runs on this Mac, nothing is uploaded)',
    '  Gradient Creator sets it up in bin/gifski on first run (python3 start.py): Export best GIF uses it in one click.',
    '  To run it yourself (get it with: brew install gifski):',
    '  gifski --fps ' + fpsTxt + ' --quality 100 --motion-quality 100 --lossy-quality 80 --width ' + X.w + ' --height ' + X.h + ' -o loop.gif frame_*.png',
    '  Keep --width and --height: without them gifski halves anything much bigger than 800 x 600.',
    '  Keep --motion-quality at 100: lower values leave blotches and colour smudges on moving gradients.',
    '  For a smaller file lower --lossy-quality (60 still looks clean, below 40 specks appear).',
    '  To scale it down, drop --height and give a smaller --width.',
    '',
    'In a browser: ezgif.com (uploads the frames to their server)',
    '  Open https://ezgif.com/maker, upload this zip, set Delay to ' + cs + ', make the GIF, then use Optimize.',
    '',
    'ffmpeg',
    '  ffmpeg -framerate ' + fpsTxt + ' -i frame_%0' + pad + 'd.png -vf "split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a" -loop 0 loop.gif',
    '',
    'Photoshop',
    '  File > Scripts > Load Files into Stack, then Timeline > Make Frames From Layers,',
    '  set every frame to ' + (cs / 100).toFixed(2) + ' s, then File > Export > Save for Web (Legacy) as GIF.',
    ''
  ].join('\n');
  files.push({ name: 'README.txt', data: new TextEncoder().encode(readme) });
  return makeZip(files);
}

/* ---------- one click: encode on this Mac with the best installed encoder ---------- */
/* start.py runs a helper on this Mac. Opened from it, the studio talks to it directly.
   The hosted copy (GitHub Pages) reaches the same helper at HELPER, but only once the
   viewer asks: the first request makes the browser ask permission to reach apps on
   this device, and visitors without the helper should never see that prompt. */
const HELPER = 'http://localhost:5600';
const ON_HELPER = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API = ON_HELPER ? '' : HELPER;
let LOCAL = null;   /* engines reported by the helper, null when it is not reachable */
/* gifski's lossy setting on the Mac (motion stays at 100). 80 looked the same as
   85 in side by side crops and weighs about 7% less; it stays clean down to 60,
   and specks appear from 40. */
const MAC_QUALITY = 80;
let HELPER_ASKED = false;
function helperWanted(){
  if (HELPER_ASKED) return true;
  try { return localStorage.getItem('ggs.helper') === '1'; } catch(e){ return false; }
}
async function detectLocal(){
  if (location.protocol === 'file:') return null;
  if (!ON_HELPER && !helperWanted()) return null;
  try {
    const r = await fetch(API + '/api/health', { cache: 'no-store' });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.ok ? j.engines : null;
  } catch(e){ return null; }
}
/* Chromium asks before a website may reach apps on this device (Local Network Access) */
async function deviceAccess(){
  for (const name of ['loopback-network', 'local-network-access', 'local-network']){
    try { return (await navigator.permissions.query({ name })).state; } catch(e){}
  }
  return null;
}
async function connectHelper(){
  HELPER_ASKED = true;
  try { localStorage.setItem('ggs.helper', '1'); } catch(e){}
  LOCAL = await detectLocal();
  EST.key = ''; refresh(); paintSize();
  const e = localEngineName();
  if (e) return toast('Connected: Export best GIF now uses ' + e + ' on this Mac.');
  toast(await deviceAccess() === 'denied'
    ? 'Your browser blocked this site from reaching apps on this Mac. Allow it in this site\'s settings in your browser, then try again.'
    : 'No helper found on this Mac. Run python3 start.py there, keep it open, then try again.');
}
function localEngineName(){
  if (!LOCAL) return null;
  if (LOCAL.gifski && LOCAL.gifski.available) return 'gifski';
  if (LOCAL.pillow && LOCAL.pillow.available) return 'Pillow';
  return null;
}
function postRaw(frames, count){
  const qs = 'format=rgba&w=' + X.w + '&h=' + X.h + '&n=' + count + '&fps=' + encodeURIComponent(realFps(X)) +
             '&quality=' + MAC_QUALITY + '&target=0&engine=auto';
  return fetch(API + '/api/gif?' + qs, { method: 'POST', body: frames, headers: { 'Content-Type': 'application/octet-stream' } });
}
async function doExportLocal(skipGuard){
  return guarded(async () => {
    const engine = localEngineName();
    if (!engine){ toast('No local encoder found. Start the studio with: python3 start.py'); return; }
    if (!skipGuard && measureMotion() < STILL){
      const pick = await askOverlay('This loop barely moves',
        'Only a tiny part of the picture changes over the loop, so the GIF will look like a still image.',
        [['Cancel', 'cancel'], ['Export anyway', 'go']]);
      if (pick !== 'go') return;
    }
    showOverlay('Drawing frames for ' + engine);
    const t0 = performance.now();
    const n = frameCount(X);
    /* raw frames, not PNGs: the page took 200 ms a frame to make PNGs of grainy
       looks, the helper writes them in a few ms */
    const frames = await renderFramesRGBA(0, n, n, (p, l) => prog(p * 0.5, l));
    if (!frames){ hideOverlay(); return; }
    events.overlay({ title: 'Encoding with ' + engine + ' on this Mac' });
    prog(0.55, 'Encoding ' + n + ' frames');
    let r;
    const sent = frames.length, tPost = performance.now();
    try { r = await postRaw(frames, n); }
    catch(e){ LOCAL = null; refresh(); throw new Error('the helper on this Mac is not running. Start it with python3 start.py and try again.'); }
    if (!r.ok){
      let msg = r.statusText;
      try { msg = (await r.json()).error || msg; } catch(e){}
      throw new Error(msg);
    }
    const gif = await r.blob();
    /* learn this device's upload rate for big exports, for the next estimate */
    const upS = (performance.now() - tPost - (+r.headers.get('X-Encode-Ms') || 0)) / 1000;
    if (sent > 16 * 1048576 && upS > 0.05){
      MAC_RATE.large = sent / 1048576 / upS;
      try { localStorage.setItem('ggs.macRate', MAC_RATE.large.toFixed(1)); } catch(e){}
      EST.key = '';
    }
    prog(1, 'Done');
    hideOverlay();
    const used = r.headers.get('X-Engine') || engine;
    download(gif, fileName('gif'));
    LAST_EXPORT.mac = { key: estKey(), bytes: gif.size };
    paintSize();
    toast('GIF saved: ' + fmtBytes(gif.size) + ' with ' + used + ' on this Mac, ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s');
  });
}
/* ---------- gifski in the browser ---------- */
/* gifski compiled to WebAssembly: gifski-wasm 2.2.0 by jamsinclair (AGPL-3.0),
   kept in vendor/. It has gifski's per-frame palettes and temporal dithering but
   not its lossy step, so files run about 1.5x the Mac helper's at the same clean
   look (3.86 MB against 2.49 MB on a 30 frame 600px loop). Its one dial also
   lowers motion quality, which brings back blotches, so it always runs at 100.
   It runs in a worker, so the page keeps drawing and Cancel can stop it. */
const BROWSER_OK = location.protocol !== 'file:';
/* baseURI, not location: inside the Framer component the page runs in a frame whose
   <base> points at this release on jsDelivr, and its own address is about:srcdoc */
const VENDOR = new URL('vendor/', document.baseURI).href;
const GW_SRC = `
let mod = null;
self.onmessage = async e => {
  const { id, vendor, frames, count, width, height, durations } = e.data;
  try {
    if (!mod){
      const m = await import(vendor + 'gifski_wasm.js');
      await m.default(vendor + 'gifski_wasm_bg.wasm');
      mod = m;
    }
    const t0 = performance.now();
    /* repeat left out on purpose: gifski-wasm treats 0 as play once, and no value as forever */
    const out = mod.encode(new Uint8Array(frames), count, width, height, undefined, new Uint32Array(durations), 100);
    self.postMessage({ id, ok: true, bytes: out, ms: performance.now() - t0 }, [out.buffer]);
  } catch(err){
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};`;
let GW = null, GW_SEQ = 0, BUSY = false;
const GW_WAIT = new Map();
function gwWorker(){
  if (GW) return GW;
  GW = new Worker(URL.createObjectURL(new Blob([GW_SRC], { type: 'text/javascript' })), { type: 'module' });
  GW.onmessage = e => { const w = GW_WAIT.get(e.data.id); if (w){ GW_WAIT.delete(e.data.id); w(e.data); } };
  GW.onerror = e => {
    const err = { ok: false, error: (e && e.message) || 'the encoder could not start' };
    GW_WAIT.forEach(w => w(err)); GW_WAIT.clear();
  };
  return GW;
}
/* stops an encode outright and frees its memory; the next call starts a fresh worker */
function gwStop(){
  if (GW){ GW.terminate(); GW = null; }
  GW_WAIT.forEach(w => w({ ok: false, error: 'cancelled', cancelled: true })); GW_WAIT.clear();
}
/* frames: one Uint8Array of count x width x height RGBA, handed to the worker, not copied */
function gwEncode(frames, count, width, height, delayMs){
  return new Promise(res => {
    const id = ++GW_SEQ;
    GW_WAIT.set(id, res);
    gwWorker().postMessage({ id, vendor: VENDOR, frames: frames.buffer, count, width, height,
      durations: new Array(count).fill(delayMs) }, [frames.buffer]);
  });
}
async function renderFramesRGBA(from, count, total, onProg){
  const W = X.w, H = X.h, sz = W * H * 4, crop = cropOf(X);
  const all = new Uint8Array(sz * count);
  const b = buf('gw', W, H, true);
  for (let i = 0; i < count; i++){
    if (onProg && token.cancel) return null;
    const f = (from + i) % total;
    renderOut(b.x, W, H, f / total, P, f, crop);
    all.set(b.x.getImageData(0, 0, W, H).data, i * sz);
    if (onProg){ onProg((i + 1) / count, 'Drawing frame ' + (i + 1) + ' of ' + count); await breathe(); }
  }
  return all;
}

/* ---- estimate: gifski on an eight frame sample ---- */
/* A GIF is roughly one full frame plus a change record for every frame after
   it, so encoding the first 4 and the first 8 frames separates the two costs:
   size = F + (n - 1) x D. Shorter samples read grainy looks 20% high, because
   gifski smooths grain by looking a few frames ahead. Measured on four looks
   against full exports: Mac within 7% either way; the browser read 5 to 8%
   high every time, hence BROWSER_BIAS. The same encodes time this device; the
   target is within 30% of the real wait, plus a small allowance for start-up. */
const BROWSER_BIAS = 0.94;
const padSecs = ms => ms / 1000 + 0.3;
const EST = { key: '', browser: null, mac: null, running: false, timer: 0 };
const LAST_EXPORT = { browser: null, mac: null };
function estKey(){ return JSON.stringify([P, X.w, X.h, X.fps, X.dur, X.zoomX, X.zoomY, X.panX, X.panY, !!localEngineName()]); }
function scheduleEstimate(){ clearTimeout(EST.timer); EST.timer = setTimeout(runEstimate, 700); }
function fitModel(ka, a, kb, b, n){
  const D = Math.max(1, (b - a) / (kb - ka));
  return Math.max(D, a - (ka - 1) * D) + (n - 1) * D;
}
async function runEstimate(){
  if (!BROWSER_OK || BUSY) return;
  if (EST.running){ scheduleEstimate(); return; }
  const key = estKey();
  if (EST.key === key) return;
  EST.running = true;
  try {
    const n = frameCount(X), W = X.w, H = X.h, delay = delayCs(X) * 10;
    const t0 = performance.now();
    const eight = await renderFramesRGBA(0, 8, n, null);
    const drawMs = (performance.now() - t0) / 8;
    EST.mac = localEngineName() ? await estimateMac(key, n, eight, drawMs) : null;
    const four = eight.slice(0, W * H * 4 * 4);
    const a = await gwEncode(four, 4, W, H, delay);
    const b = await gwEncode(eight, 8, W, H, delay);
    if (!a.ok || !b.ok){ if (a.cancelled || b.cancelled) return; throw new Error(a.error || b.error); }
    if (estKey() !== key) return;
    const perFrame = Math.max(1, (b.ms - a.ms) / 4), setup = Math.max(0, a.ms - 4 * perFrame);
    EST.browser = { bytes: BROWSER_BIAS * fitModel(4, a.bytes.length, 8, b.bytes.length, n), secs: padSecs(setup + n * (perFrame + drawMs)) };
    if (estKey() !== key) return;
    EST.key = key;
  } catch(e){ console.warn('Estimate failed:', e); }
  finally {
    EST.running = false;
    paintSize();
  }
}
/* the same eight frames through the helper, at the export's quality */
/* Sizes come from the sample. Time does not: the helper's start-up swings by
   300 ms between requests, and Chromium uploads raw frames at about 40 MB/s up
   to 16 MB but about 16 MB/s beyond (measured), so a small sample reads fast.
   Time = drawing + upload at the rate for the export's size + gifski's own
   per-frame time from the sample. A real export teaches this device's rate. */
const MAC_RATE = { small: 40, large: 16 };   /* MB/s to the helper, including its PNG writing */
try { const v = +localStorage.getItem('ggs.macRate'); if (v > 1 && v < 1000) MAC_RATE.large = v; } catch(e){}
function macUploadSecs(bytes){ const mb = bytes / 1048576; return mb / (mb > 16 ? MAC_RATE.large : MAC_RATE.small); }
async function estimateMac(key, n, eight, drawMs){
  try {
    const one = eight.length / 8;
    const post = async k => {
      const r = await postRaw(eight.subarray(0, one * k), k);
      if (!r.ok) throw new Error('helper answered ' + r.status);
      return { bytes: (await r.blob()).size, enc: +(r.headers.get('X-Encode-Ms') || 0) };
    };
    const a = await post(4), c = await post(8);
    if (estKey() !== key) return null;
    const gifskiMs = Math.max(1, c.enc / 8) * n;
    return { bytes: fitModel(4, a.bytes, 8, c.bytes, n), secs: padSecs(n * drawMs + gifskiMs) + macUploadSecs(one * n) };
  } catch(e){ return null; }
}
function fmtSecs(s){
  if (s < 1.5) return 'a second';
  if (s < 60) return Math.round(s) + ' s';
  const m = Math.floor(s / 60), r = Math.round(s % 60);
  return m + ' min' + (r ? ' ' + r + ' s' : '');
}

async function doExportBrowser(skipGuard){
  return guarded(async () => {
    if (!BROWSER_OK){ toast('Open the studio through python3 start.py or the online link to export GIFs.'); return; }
    if (!skipGuard && measureMotion() < STILL){
      const pick = await askOverlay('This loop barely moves',
        'Only a tiny part of the picture changes over the loop, so the GIF will look like a still image.',
        [['Cancel', 'cancel'], ['Export anyway', 'go']]);
      if (pick !== 'go') return;
    }
    const n = frameCount(X), W = X.w, H = X.h, mem = n * W * H * 4;
    if (!skipGuard && mem > 600 * 1024 * 1024){
      const pick = await askOverlay('Very large for the browser',
        'This loop needs about ' + fmtBytes(mem * 2) + ' of memory to encode here and may run out. gifski on your Mac handles it easily, or shorten the loop or the canvas.',
        [['Cancel', 'cancel'], ['Try anyway', 'go']]);
      if (pick !== 'go') return;
    }
    const est = EST.key === estKey() ? EST.browser : null;
    BUSY = true;
    showOverlay('Encoding with gifski in your browser');
    if (est && est.secs > 8) prog(0, 'Takes about ' + fmtSecs(est.secs) + ' at this size. Keep this tab open.');
    const t0 = performance.now();
    let timer = 0;
    try {
      const frames = await renderFramesRGBA(0, n, n, (p, l) => prog(p * 0.2, l));
      if (!frames){ hideOverlay(); return; }
      const encStart = performance.now();
      const encEst = est ? Math.max(1, est.secs * 1000 - (encStart - t0)) : 0;
      const tickP = () => {
        const el = performance.now() - encStart;
        if (!encEst){ prog(0.5, 'Encoding ' + n + ' frames'); return; }
        const left = (encEst - el) / 1000;
        prog(0.2 + 0.78 * Math.min(1, el / encEst), left > 1.5 ? 'About ' + fmtSecs(left) + ' left' : 'Almost done');
      };
      tickP(); timer = setInterval(tickP, 250);
      const r = await gwEncode(frames, n, W, H, delayCs(X) * 10);
      clearInterval(timer);
      gwStop();   /* a full export leaves the worker holding a lot of memory */
      if (!r.ok){ if (r.cancelled) return; throw new Error(r.error); }
      prog(1, 'Done'); hideOverlay();
      download(new Blob([r.bytes], { type: 'image/gif' }), fileName('gif'));
      LAST_EXPORT.browser = { key: estKey(), bytes: r.bytes.length };
      toast('GIF saved: ' + fmtBytes(r.bytes.length) + ' with gifski in your browser, ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s');
    } finally {
      clearInterval(timer); BUSY = false; paintSize();
    }
  });
}

async function doExportFrames(){
  return guarded(async () => {
    showOverlay('Rendering PNG frames');
    await exportFrames(prog, token);
    hideOverlay();
  });
}
async function exportPNG(){
  const b = buf('out', X.w, X.h, true);
  const fi = Math.round(previewT * frameCount(X)) % frameCount(X);
  renderOut(b.x, X.w, X.h, fi / frameCount(X), P, fi, cropOf(X));
  const blob = await new Promise(r => b.c.toBlob(r, 'image/png'));
  download(blob, fileName('png'));
  toast('PNG saved, ' + fmtBytes(blob.size));
}

async function exportWEBM(onProg, token){
  const n = frameCount(X), fps = X.fps;
  const b = buf('out', X.w, X.h, false);
  const stream = b.c.captureStream(0);
  const track = stream.getVideoTracks()[0];
  let mime = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mime)) mime = 'video/webm;codecs=vp8';
  if (!MediaRecorder.isTypeSupported(mime)) mime = 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.round(X.w * X.h * fps * 0.09) });
  const parts = [];
  rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  const done = new Promise(r => { rec.onstop = r; });
  rec.start();
  for (let f = 0; f < n * 2; f++){
    if (token && token.cancel){ rec.stop(); return null; }
    renderOut(b.x, X.w, X.h, (f % n) / n, P, f % n, cropOf(X));
    if (track.requestFrame) track.requestFrame();
    onProg((f + 1) / (n * 2), 'Frame ' + (f + 1) + ' of ' + n * 2);
    await new Promise(r => setTimeout(r, Math.max(8, 1000 / fps)));
  }
  rec.stop();
  await done;
  const blob = new Blob(parts, { type: mime });
  download(blob, fileName('webm'));
  toast('WebM saved, ' + fmtBytes(blob.size) + ' (loops twice)');
  return blob;
}

function fileName(ext){
  const d = new Date();
  const pad = v => String(v).padStart(2, '0');
  return 'gradient-' + P.style + '-' + X.w + 'x' + X.h + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.' + ext;
}


let token = { cancel: false };
let previewT = 0;
let activePreset = null;
let saveTimer = 0;
const refresh = () => events.change();
const paintSize = () => events.change();
const markStale = () => { EST.key = ''; events.change(); scheduleEstimate(); };
function save(){ clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem('ggs.v2', JSON.stringify({ P, X })); } catch(e){} }, 400); }
function invalidate(){ shapeCache.key = ''; activePreset = null; markStale(); save(); }
function load(){
  try { const data = JSON.parse(localStorage.getItem('ggs.v2') || '{}'); if (data.P) Object.assign(P, data.P); if (data.X) Object.assign(X, data.X); } catch(e){}
  if (!DRAW[P.style]) P.style = 'mesh';
  if (typeof X.zoomX !== 'number') X.zoomX = typeof X.zoom === 'number' ? X.zoom : 1;
  if (typeof X.zoomY !== 'number') X.zoomY = typeof X.zoom === 'number' ? X.zoom : 1;
  if (typeof X.linkZoom !== 'boolean') X.linkZoom = Math.abs(X.zoomX - X.zoomY) < .001;
  delete X.zoom;
}
const showOverlay = title => { token = { cancel: false }; events.overlay({ title, progress: 0, label: 'Starting' }); };
const prog = (progress, label) => events.overlay({ progress, label });
const hideOverlay = () => events.overlay(null);
const askOverlay = (title, message, choices) => events.confirm(title, message, choices);
async function guarded(fn){ try { return await fn(); } catch(e){ hideOverlay(); console.error(e); toast('Export failed: ' + (e && e.message || e)); return null; } }
function measureMotion(){
  const W = 120, H = Math.max(24, Math.round(120 * X.h / X.w));
  const b = buf('motion', W, H, true), c = cropOf(X), n = frameCount(X);
  const p = Object.assign({}, P, { grain: 0 });
  renderOut(b.x, W, H, 0, p, 0, c);
  const a = new Uint8ClampedArray(b.x.getImageData(0, 0, W, H).data);
  let most = 0;
  for (const t of [.25, .5, .75]){
    renderOut(b.x, W, H, t, p, Math.round(t * n), c);
    const d = b.x.getImageData(0, 0, W, H).data;
    let k = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - a[i]) + Math.abs(d[i + 1] - a[i + 1]) + Math.abs(d[i + 2] - a[i + 2]) > 24) k++;
    most = Math.max(most, k / (W * H));
  }
  return most;
}
const STILL = .015;
function randomiseAll(){
  const names = Object.keys(PALETTES);
  const pn = names[Math.floor(Math.random() * names.length)];
  P.colors = PALETTES[pn].slice();
  P.bg = P.colors[Math.random() < 0.7 ? 0 : 4];
  P.style = STYLES[Math.floor(Math.random() * STYLES.length)][0];
  P.mix = 'screen';
  P.seed = 1 + Math.floor(Math.random() * 99999);
  P.blobs = 3 + Math.floor(Math.random() * 6);
  P.bands = 3 + Math.floor(Math.random() * 7);
  P.angle = Math.floor(Math.random() * 360);
  P.blobSize = 0.35 + Math.random() * 0.7;
  P.spread = 0.3 + Math.random() * 0.8;
  P.warp = Math.random() * 0.7;
  P.softness = 0.4 + Math.random() * 0.4;
  P.blur = 8 + Math.random() * 34;
  P.saturation = 0.8 + Math.random() * 0.7;
  P.vignette = Math.random() * 0.45;
  P.posterize = Math.random() < 0.22 ? 3 + Math.floor(Math.random() * 6) : 0;
  P.grain = Math.random() * 0.22;
  const roll = Math.random();
  P.fx = roll < 0.55 ? 'none' : roll < 0.7 ? 'halftone' : roll < 0.82 ? 'dotglass' : roll < 0.92 ? 'fluted' : 'panes';
  if (P.fx === 'halftone'){
    P.htCell = 8 + Math.random() * 26; P.htAspect = 0.35 + Math.random() * 1.2;
    P.htMax = 0.9 + Math.random() * 0.5; P.htMin = Math.random() < 0.5 ? 0 : Math.random() * 0.2; P.htAngle = Math.random() < 0.6 ? 0 : Math.floor(Math.random() * 90);
    P.htMode = Math.random() < 0.5 ? 'ink' : 'source';
    P.htInk = P.colors[4]; P.htPaper = P.colors[0]; P.htInvert = P.htMode === 'source';
  } else if (P.fx === 'dotglass'){
    P.dgCell = 30 + Math.random() * 90; P.dgDepth = 0.25 + Math.random() * 0.5;
    P.dgLight = Math.floor(Math.random() * 360); P.dgOverlap = -0.05 + Math.random() * 0.2;
  } else if (P.fx === 'fluted'){
    P.flCount = 8 + Math.floor(Math.random() * 40); P.flRefract = 1.3 + Math.random() * 2;
    P.flAngle = Math.random() < 0.7 ? 0 : Math.floor(Math.random() * 180); P.flEdge = Math.random() * 0.6;
    P.flCover = Math.random() < 0.5 ? 1 : 0.35 + Math.random() * 0.5;
  } else if (P.fx === 'panes'){
    P.pnCount = 3 + Math.floor(Math.random() * 8);
    P.pnShape = ['rrect','circle','arc'][Math.floor(Math.random() * 3)];
    P.pnScale = 0.2 + Math.random() * 0.6; P.pnOffX = -0.2 + Math.random() * 0.4;
    P.pnOffY = -0.2 + Math.random() * 0.4; P.pnAlpha = 0.25 + Math.random() * 0.5;
    P.pnGlow = Math.random(); P.pnRot = -30 + Math.random() * 60;
  }
  invalidate();
}


load();
scheduleEstimate();
return {
  P, X, PALETTES, PRESETS, STYLES, SIZE_PRESETS, DEFAULTS,
  get activePreset(){ return activePreset; }, get localEngine(){ return localEngineName(); },
  get browserOK(){ return BROWSER_OK; }, get estimate(){ return EST; },
  get previewT(){ return previewT; }, set previewT(t){ previewT = t; },
  frameCount: () => frameCount(X), realFps: () => realFps(X), cropZoom: () => cropZoom(X), virtualSize: () => virtualSize(X),
  renderPreview(ctx,w,h,frame){ renderOut(ctx,w,h,frame / frameCount(X),P,frame,cropOf(X)); },
  renderThumb(params,ctx,w,h){ drawFrame(ctx,w,h,.3,params,3); },
  resolvePreset(pr){ const p = JSON.parse(JSON.stringify(DEFAULTS)); Object.keys(pr).forEach(k => { if (k !== 'pal') p[k] = pr[k]; }); if (pr.pal){ p.colors = PALETTES[pr.pal].slice(); p.colorCount = 5; } p.bg = pr.bg || p.colors[0]; return p; },
  setPreset(name,params){ Object.assign(P,JSON.parse(JSON.stringify(params))); invalidate(); activePreset = name; events.change(); },
  update(group,key,value){ group[key] = value; invalidate(); },
  updateSize(w,h){ X.w = clamp(Math.round(w),32,4000); X.h = clamp(Math.round(h),32,4000); markStale(); save(); },
  resetCrop(){ Object.assign(X,{ zoomX:1, zoomY:1, panX:.5, panY:.5 }); markStale(); save(); },
  randomiseAll,
  newShape(){ P.seed = 1 + Math.floor(Math.random()*99999); invalidate(); },
  shuffle(){ const a=P.colors.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } P.colors=a; invalidate(); },
  setPan(x,y){ X.panX=clamp(x,0,1); X.panY=clamp(y,0,1); markStale(); save(); },
  copySettings: () => JSON.stringify({ P, X }),
  pasteSettings(raw){ const o=JSON.parse(raw); if(o.P) Object.assign(P,o.P); if(o.X) Object.assign(X,o.X); invalidate(); },
  exportBrowser: () => doExportBrowser(), exportLocal: () => doExportLocal(),
  exportPNG, exportFrames: doExportFrames,
  exportWebM: () => guarded(async () => { showOverlay('Recording WebM'); await exportWEBM(prog,token); hideOverlay(); }),
  cancel(){ token.cancel=true; if(BUSY) gwStop(); hideOverlay(); toast('Cancelled'); },
  connectHelper,
  async detectHelper(){ LOCAL=await detectLocal(); EST.key=''; events.change(); },
  estimateNow(){ scheduleEstimate(); },
  formatBytes: fmtBytes, formatSeconds: fmtSecs,
  dispose(){ gwStop(); clearTimeout(EST.timer); clearTimeout(saveTimer); }
};
}
