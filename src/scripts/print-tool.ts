// /print-size-calculator: put a design on a to-scale shirt, move and size
// it, see its real size and how sharp it prints, download a 300 dpi file.
// Everything runs here, in the browser: no image is ever uploaded.
import { GARMENTS, draw, type GarmentId, type Side, type ShirtSize } from './garments';
import { SIZES, type PlacementId } from '../printSizes';

const NS = 'http://www.w3.org/2000/svg';
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const fmt = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
const cm = (n: number) => fmt(n * 2.54);

const FABRICS = [
  { id: 'white', name: 'White', fill: '#F7F5F0', dark: false },
  { id: 'heather', name: 'Heather grey', fill: '#BDB9B2', dark: false },
  { id: 'sand', name: 'Sand', fill: '#D9CAB0', dark: false },
  { id: 'black', name: 'Black', fill: '#1E1C1A', dark: true },
  { id: 'navy', name: 'Navy', fill: '#202B45', dark: true },
  { id: 'forest', name: 'Forest', fill: '#2E4A3A', dark: true },
  { id: 'red', name: 'Red', fill: '#9C2B2C', dark: true },
];

// Where each standard placement sits, measured from the collar (the
// bottom of the neckline at the centre). Sizes come from printSizes.ts.
const SPOTS: Record<Side, { id: PlacementId; name: string; top: number; x?: number }[]> = {
  front: [
    { id: 'front', name: 'Full front', top: 3 },
    { id: 'chest', name: 'Center chest', top: 4.5 },
    { id: 'left', name: 'Left chest', top: 3, x: 1 },
  ],
  back: [
    { id: 'back', name: 'Full back', top: 3.5 },
    { id: 'upper', name: 'Upper back', top: 3.5 },
    { id: 'neck', name: 'Back neck', top: 1 },
  ],
};

interface Art {
  name: string;
  px: { w: number; h: number };
  source: CanvasImageSource;     // what the download is drawn from
  href: string;                  // what the shirt shows
  sample?: { light: string; dark: string; lightC: HTMLCanvasElement; darkC: HTMLCanvasElement };
}

const state = {
  garment: 'tee' as GarmentId,
  size: 'M',
  side: 'front' as Side,
  fabric: FABRICS[0],
  art: null as Art | null,
  // Design centre and width, in inches; height follows the image's shape.
  x: 0, y: 9, w: 10,
};

const svg = $<SVGSVGElement>('#pt-svg');
const layers = {
  behind: $<SVGGElement>('#pt-behind'), body: $<SVGPathElement>('#pt-body'),
  shade: $<SVGGElement>('#pt-shade'), clip: $<SVGPathElement>('#pt-clip-path'),
  guides: $<SVGGElement>('#pt-guides'), image: $<SVGImageElement>('#pt-image'),
  seams: $<SVGGElement>('#pt-seams'), over: $<SVGGElement>('#pt-over'),
  ui: $<SVGGElement>('#pt-ui'),
};

const garment = () => GARMENTS.find((g) => g.id === state.garment)!;
const size = (): ShirtSize => garment().sizes.find((s) => s.id === state.size) ?? garment().sizes.find((s) => s.id === 'M')!;
const aspect = () => (state.art ? state.art.px.h / state.art.px.w : 1);
const height = () => state.w * aspect();
let drawing = draw('tee', size(), 'front');

function el(tag: string, attrs: Record<string, string | number>, parent?: Element) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.appendChild(e);
  return e;
}
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))));
  return `rgb(${c.join(',')})`;
}

// ---- The garment ----------------------------------------------------------
function drawGarment() {
  drawing = draw(state.garment, size(), state.side);
  svg.setAttribute('viewBox', drawing.view.join(' '));
  const fill = state.fabric.fill, dark = state.fabric.dark;
  const line = dark ? shade(fill, 0.22) : shade(fill, -0.22);
  for (const g of [layers.behind, layers.shade, layers.seams, layers.over]) g.replaceChildren();
  drawing.behind.forEach((d) => el('path', { d, fill: shade(fill, dark ? 0.06 : -0.05), stroke: line, 'stroke-width': 0.09, 'stroke-linejoin': 'round' }, layers.behind));
  layers.body.setAttribute('d', drawing.body);
  layers.body.setAttribute('fill', fill);
  layers.body.setAttribute('stroke', line);
  layers.clip.setAttribute('d', drawing.body);
  drawing.shade.forEach((d) => el('path', { d, fill: shade(fill, dark ? -0.3 : -0.09), stroke: line, 'stroke-width': 0.09 }, layers.shade));
  drawing.seams.forEach((d) => el('path', { d, fill: 'none', stroke: line, 'stroke-width': 0.07, 'stroke-dasharray': '0.25 0.18', 'stroke-linecap': 'round' }, layers.seams));
  drawing.over.forEach((d) => el('path', { d, fill, stroke: line, 'stroke-width': 0.09, opacity: 0.94 }, layers.over));
  if (state.art?.sample) layers.image.setAttribute('href', dark ? state.art.sample.dark : state.art.sample.light);
  drawGuides();
}

function spots() {
  const t = SIZES[state.garment][size().fit] ?? {};
  return SPOTS[state.side].filter((s) => t[s.id]).map((s) => {
    const z = t[s.id]!;
    const w = z.w, h = z.h ?? z.w;
    const W = size().w;
    const cx = s.x ? s.x * Math.min(4, W * 0.21) : 0;
    let top = drawing.collar + s.top;
    if (state.garment === 'hoodie' && state.side === 'front' && s.id === 'front') top = drawing.collar + 2;
    return { ...s, w, h, cx, cy: top + h / 2, z };
  });
}

function drawGuides() {
  layers.guides.replaceChildren();
  const ink = state.fabric.dark ? '#F5F1EA' : '#12100E';
  for (const s of spots()) {
    el('rect', { x: s.cx - s.w / 2, y: s.cy - s.h / 2, width: s.w, height: s.h, rx: 0.15, fill: 'none', stroke: ink, 'stroke-opacity': 0.28, 'stroke-width': 0.06, 'stroke-dasharray': '0.3 0.22', 'data-spot': s.id }, layers.guides);
  }
  // The placement chips follow the side and size.
  const box = $('#pt-spots');
  box.replaceChildren(...spots().map((s) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pt-chip'; b.textContent = s.name; b.dataset.spot = s.id;
    return b;
  }));
}

// ---- The design -----------------------------------------------------------
function place(spot: ReturnType<typeof spots>[number]) {
  const a = aspect();
  state.w = Math.min(spot.w, spot.h / a);
  state.x = spot.cx;
  state.y = spot.cy - spot.h / 2 + (state.w * a) / 2;
  render();
}

function render() {
  const h = height(), x0 = state.x - state.w / 2, y0 = state.y - h / 2;
  layers.image.setAttribute('x', String(x0));
  layers.image.setAttribute('y', String(y0));
  layers.image.setAttribute('width', String(state.w));
  layers.image.setAttribute('height', String(h));

  // Selection box, corner handles, size badge.
  layers.ui.replaceChildren();
  if (!state.art) return;
  const ink = '#12100E';
  const v = drawing.view, unit = v[2] / 38;   // keeps the chrome the same size on every shirt
  el('rect', { x: x0, y: y0, width: state.w, height: h, fill: 'none', stroke: ink, 'stroke-width': 0.05 * unit * 1.4, 'stroke-dasharray': `${0.35 * unit} ${0.25 * unit}`, 'pointer-events': 'none' }, layers.ui);
  el('rect', { x: x0, y: y0, width: state.w, height: h, fill: 'transparent', class: 'pt-hit', 'data-drag': 'move' }, layers.ui);
  for (const [cx, cy] of [[x0, y0], [x0 + state.w, y0], [x0, y0 + h], [x0 + state.w, y0 + h]]) {
    el('circle', { cx, cy, r: 1.2 * unit, fill: 'transparent', class: 'pt-handle', 'data-drag': 'scale' }, layers.ui);
    el('circle', { cx, cy, r: 0.42 * unit, fill: '#fff', stroke: ink, 'stroke-width': 0.09 * unit, 'pointer-events': 'none' }, layers.ui);
  }
  if (Math.abs(state.x) < 0.01 && dragging) el('line', { x1: 0, x2: 0, y1: v[1], y2: v[1] + v[3], stroke: '#12100E', 'stroke-opacity': 0.5, 'stroke-width': 0.05 * unit, 'pointer-events': 'none' }, layers.ui);

  const q = quality();
  const label = `${fmt(state.w)} x ${fmt(h)} in`;
  const fs = 1.05 * unit, padX = 0.55 * unit, bh = 1.75 * unit;
  const bw = label.length * fs * 0.56 + padX * 2 + 1.1 * unit;
  let bx = x0 + state.w - bw, by = y0 - bh - 0.45 * unit;
  if (by < v[1] + 0.2) by = y0 + h + 0.45 * unit;
  bx = Math.max(v[0] + 0.2, Math.min(bx, v[0] + v[2] - bw - 0.2));
  const g = el('g', { 'pointer-events': 'none' }, layers.ui);
  el('rect', { x: bx, y: by, width: bw, height: bh, rx: bh / 2, fill: '#12100E' }, g);
  el('circle', { cx: bx + padX + 0.35 * unit, cy: by + bh / 2, r: 0.35 * unit, fill: q.colour }, g);
  const t = el('text', { x: bx + padX + 1.0 * unit, y: by + bh / 2 + fs * 0.36, 'font-size': fs, fill: '#F5F1EA', 'font-family': 'Satoshi, -apple-system, sans-serif', 'font-weight': 700 }, g);
  t.textContent = label;

  readout(q);
}

function quality() {
  const dpi = state.art ? state.art.px.w / state.w : 0;
  if (dpi >= 300) return { dpi, colour: '#3FA466', cls: 'good', word: 'Sharp' };
  if (dpi >= 200) return { dpi, colour: '#3FA466', cls: 'good', word: 'Fine for most printers' };
  if (dpi >= 150) return { dpi, colour: '#E0A63A', cls: 'ok', word: 'Soft: the lowest most printers accept' };
  return { dpi, colour: '#D9473A', cls: 'bad', word: 'Too small for this size: it will print blurry' };
}

function readout(q: ReturnType<typeof quality>) {
  const a = state.art!, h = height();
  $('#pt-size').textContent = `${fmt(state.w)} x ${fmt(h)} in`;
  $('#pt-cm').textContent = `${cm(state.w)} x ${cm(h)} cm`;
  const v = $('#pt-quality');
  v.className = `pt-quality ${q.cls}`;
  v.textContent = `${q.word}. ${Math.round(q.dpi)} dpi at this size.`;
  $('#pt-pixels').textContent = `${a.px.w} x ${a.px.h} px`;
  $('#pt-sharp').textContent = `${fmt(a.px.w / 300)} x ${fmt(a.px.h / 300)} in`;

  // Where it sits, in the words a printer's order form uses.
  const below = state.y - h / 2 - drawing.collar;
  const off = state.x;
  const sideWord = state.side === 'front' ? (off > 0 ? "toward the wearer's left" : "toward the wearer's right") : off > 0 ? "toward the wearer's right" : "toward the wearer's left";
  $('#pt-where').textContent = `${below >= 0 ? `${fmt(below)} in below the collar` : `${fmt(-below)} in above the collar`}, ${Math.abs(off) < 0.05 ? 'centered' : `${fmt(Math.abs(off))} in ${sideWord}`}`;

  const notes: string[] = [];
  const p = drawing.pocket;
  if (p && state.y + h / 2 > p.top + 0.05 && Math.abs(state.x) - state.w / 2 < p.topHalf) notes.push('It runs onto the kangaroo pocket, so the pocket seam crosses it. Keep it about 2 in above the pocket, or make the design for it.');
  if (drawing.hoodBottom && state.y - h / 2 < drawing.hoodBottom) notes.push(`When the hood is down it covers about the top ${fmt(drawing.hoodBottom - Math.max(0, state.y - h / 2))} in of the print.`);
  if (state.w > size().w - 2) notes.push(`It is almost as wide as the shirt (${size().w} in flat), so it will wrap round the sides.`);
  const n = $('#pt-notes');
  n.replaceChildren(...notes.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
  n.hidden = !notes.length;

  const dl = $('#pt-download');
  dl.textContent = q.dpi >= 300 ? 'Download 300 dpi print file' : 'Download, enlarged to 300 dpi';
  $('#pt-download-note').textContent = q.dpi >= 300
    ? `A transparent PNG, ${fmt(state.w)} x ${fmt(h)} in at 300 dpi.`
    : `Your image has fewer pixels than ${fmt(state.w)} in at 300 dpi needs. The file will be enlarged to 300 dpi, which printers accept, but enlarging adds no detail: it prints like ${Math.round(q.dpi)} dpi.`;

  const slider = $<HTMLInputElement>('#pt-width');
  slider.value = String(state.w);
}

// ---- Moving and sizing ----------------------------------------------------
let dragging = false;
const pointers = new Map<number, { x: number; y: number }>();
let start: { x: number; y: number; w: number; px: number; py: number; dist: number; mode: string } | null = null;

function toInches(e: { clientX: number; clientY: number }) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const r = pt.matrixTransform(svg.getScreenCTM()!.inverse());
  return { x: r.x, y: r.y };
}

svg.addEventListener('pointerdown', (e) => {
  const t = e.target as Element;
  const mode = t.getAttribute('data-drag');
  if (!mode && pointers.size === 0) return;
  e.preventDefault();
  svg.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, toInches(e));
  const pts = [...pointers.values()];
  const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
  start = { x: state.x, y: state.y, w: state.w, px: pts[0].x, py: pts[0].y, dist, mode: pts.length > 1 ? 'pinch' : mode! };
  dragging = true;
});

svg.addEventListener('pointermove', (e) => {
  if (!start || !pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, toInches(e));
  const pts = [...pointers.values()];
  if (start.mode === 'pinch' && pts.length > 1) {
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    setWidth(start.w * (d / start.dist));
  } else if (start.mode === 'scale') {
    const p = pts[0];
    setWidth(Math.max(Math.abs(p.x - state.x) * 2, (Math.abs(p.y - state.y) * 2) / aspect()));
  } else if (start.mode === 'move') {
    let x = start.x + pts[0].x - start.px, y = start.y + pts[0].y - start.py;
    if (Math.abs(x) < 0.35) x = 0;   // snap to the centre line
    for (const s of spots()) {        // and to a standard spot's centre
      if (Math.hypot(x - s.cx, y - s.cy) < 0.5 && Math.abs(state.w - Math.min(s.w, s.h / aspect())) < 1.5) { x = s.cx; y = s.cy; }
    }
    state.x = x; state.y = y;
  }
  render();
});

const end = (e: PointerEvent) => {
  pointers.delete(e.pointerId);
  if (pointers.size === 0) { start = null; dragging = false; render(); }
};
svg.addEventListener('pointerup', end);
svg.addEventListener('pointercancel', end);

function setWidth(w: number) { state.w = Math.max(0.5, Math.min(w, size().w + 6)); }
$<HTMLInputElement>('#pt-width').addEventListener('input', (e) => { setWidth(+(e.target as HTMLInputElement).value); render(); });

// ---- Loading a design -----------------------------------------------------
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}

async function useFile(file: File) {
  const status = $('#pt-status');
  if (!file.type.startsWith('image/')) { status.textContent = 'That file is not an image. Try a PNG or JPEG.'; return; }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const old = state.art;
    state.art = { name: file.name.replace(/\.[^.]+$/, ''), px: { w: img.naturalWidth, h: img.naturalHeight }, source: img, href: url };
    layers.image.setAttribute('href', url);
    status.textContent = '';
    const first = spots()[0];
    if (first) place(first); else render();
    if (old && !old.sample) URL.revokeObjectURL(old.href);
    $('#pt-tool').classList.add('has-own');
  } catch {
    URL.revokeObjectURL(url);
    status.textContent = 'This image could not be read. Try a PNG or JPEG.';
  }
}

// The sample: the app's tiger, in ink on light cloth and wool on dark.
async function loadSample() {
  const img = await loadImage('/assets/tool/sample-tiger.png');
  const tint = (colour: string) => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d')!;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height);
    return c;
  };
  const light = tint('#12100E'), dark = tint('#F5F1EA');
  state.art = {
    name: 'tiger', px: { w: img.naturalWidth, h: img.naturalHeight }, source: light,
    href: light.toDataURL(), sample: { light: light.toDataURL(), dark: dark.toDataURL(), lightC: light, darkC: dark },
  };
  layers.image.setAttribute('href', state.fabric.dark ? state.art.sample!.dark : state.art.sample!.light);
  place(spots()[0]);
}

const file = $<HTMLInputElement>('#pt-file');
file.addEventListener('change', () => { if (file.files?.[0]) useFile(file.files[0]); file.value = ''; });
const stage = $('#pt-stage');
for (const ev of ['dragenter', 'dragover']) stage.addEventListener(ev, (e) => { e.preventDefault(); stage.classList.add('drop'); });
for (const ev of ['dragleave', 'drop']) stage.addEventListener(ev, () => stage.classList.remove('drop'));
stage.addEventListener('drop', (e) => { e.preventDefault(); const f = (e as DragEvent).dataTransfer?.files?.[0]; if (f) useFile(f); });
window.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) useFile(f); });

// ---- Choices ---------------------------------------------------------------
function chips(id: string, items: { id: string; name: string }[], current: () => string, pick: (v: string) => void) {
  const box = $(id);
  const paint = () => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === current())));
  box.replaceChildren(...items.map((i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pt-chip'; b.textContent = i.name; b.dataset.v = i.id;
    b.addEventListener('click', () => { pick(i.id); paint(); });
    return b;
  }));
  paint();
  return paint;
}

let paintSizes = () => {};
function sizeChips() {
  paintSizes = chips('#pt-sizes', garment().sizes, () => size().id, (v) => { state.size = v; refresh(); });
}
chips('#pt-garments', GARMENTS, () => state.garment, (v) => {
  state.garment = v as GarmentId;
  if (!garment().sizes.some((s) => s.id === state.size)) state.size = 'M';
  sizeChips(); refresh();
  const first = spots()[0];
  if (first) place(first);
});
sizeChips();
chips('#pt-sides', [{ id: 'front', name: 'Front' }, { id: 'back', name: 'Back' }], () => state.side, (v) => {
  state.side = v as Side;
  refresh();
  const first = spots()[0];
  if (first) place(first);
});

const swatches = $('#pt-fabrics');
swatches.replaceChildren(...FABRICS.map((fab) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pt-swatch'; b.style.background = fab.fill; b.title = fab.name;
  b.setAttribute('aria-label', fab.name);
  b.addEventListener('click', () => {
    state.fabric = fab;
    swatches.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    refresh();
  });
  b.setAttribute('aria-pressed', String(fab === state.fabric));
  return b;
}));

$('#pt-spots').addEventListener('click', (e) => {
  const id = (e.target as HTMLElement).dataset.spot;
  const s = spots().find((x) => x.id === id);
  if (s) place(s);
});

function refresh() { drawGarment(); paintSizes(); render(); }

// ---- The print file --------------------------------------------------------
// The design alone at its printed size, 300 dpi, with the dpi written into
// the PNG (pHYs), or design programs and print shops read it as 72.
const MAX_PIXELS = 16_000_000;   // iPhone Safari refuses canvases much bigger

$('#pt-download').addEventListener('click', async () => {
  const a = state.art; if (!a) return;
  const h = height();
  let dpi = 300;
  if (state.w * dpi * h * dpi > MAX_PIXELS) dpi = Math.floor(Math.sqrt(MAX_PIXELS / (state.w * h)));
  const c = document.createElement('canvas');
  c.width = Math.round(state.w * dpi); c.height = Math.round(h * dpi);
  const x = c.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(a.sample ? (state.fabric.dark ? a.sample.darkC : a.sample.lightC) : a.source, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  if (!blob) return;
  const png = withDPI(new Uint8Array(await blob.arrayBuffer()), dpi);
  const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${a.name}-${fmt(state.w)}x${fmt(h)}in-${dpi}dpi.png` });
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  $('#pt-status').textContent = dpi < 300 ? `Saved at ${dpi} dpi: a phone browser can't make a bigger file at this size.` : '';
});

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b: Uint8Array) { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

function withDPI(png: Uint8Array, dpi: number) {
  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const v = new DataView(chunk.buffer);
  v.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4);   // "pHYs"
  v.setUint32(8, ppm); v.setUint32(12, ppm); chunk[16] = 1;
  v.setUint32(17, crc32(chunk.subarray(4, 17)));
  // After the signature (8 bytes) and IHDR (25 bytes); drop any pHYs already there.
  const parts: Uint8Array[] = [png.subarray(0, 33), chunk];
  let i = 33;
  const dv = new DataView(png.buffer, png.byteOffset);
  while (i < png.length) {
    const len = dv.getUint32(i), type = String.fromCharCode(...png.subarray(i + 4, i + 8));
    if (type !== 'pHYs') parts.push(png.subarray(i, i + 12 + len));
    i += 12 + len;
  }
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

drawGarment();
loadSample();
