// /print-size-calculator: your design on MerchForm's own 3D garments.
// It works the way the app does: each printable side is a known rectangle
// of the garment's UV square (from the app's Garment.swift), and the design
// is drawn into a canvas that the cloth wears. A touch on the cloth becomes
// a point on that canvas, so moving the print is 2D maths, not guesswork.
// Everything runs in the browser: no image is ever uploaded.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SIZES, type PlacementId } from '../printSizes';

type GarmentId = 'tee' | 'hoodie' | 'crewneck';
type Side = 'front' | 'back';
type Fit = 'adult' | 'plus' | 'youth';
interface Rect { x: number; y: number; w: number; h: number }
interface ShirtSize { id: string; name: string; w: number; l: number; fit: Fit }

const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const fmt = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
const cm = (n: number) => fmt(n * 2.54);

// ---- The garments ---------------------------------------------------------
// Sides: the app's PrintSurface bounds and printArea (12 x 16 in) for each
// model. Sizes: Gildan's published flat width and length; the model is
// shown as an M and scaled from it for the others.
const adult = (ws: number[], ls: number[]): ShirtSize[] =>
  ['S', 'M', 'L', 'XL', '2XL', '3XL'].map((id, i) => ({ id, name: id, w: ws[i], l: ls[i], fit: i >= 4 ? 'plus' : 'adult' }));

const GARMENTS: { id: GarmentId; name: string; file: string; sides: Record<Side, { bounds: Rect; print: Rect }>; sizes: ShirtSize[] }[] = [
  {
    id: 'tee', name: 'T-shirt', file: '/assets/garments/tee-designer.glb',
    sides: {
      front: { bounds: { x: 0.026, y: 0.3636, w: 0.4649, h: 0.6197 }, print: { x: 0.1333, y: 0.502, w: 0.2504, h: 0.3429 } },
      back: { bounds: { x: 0.5378, y: 0.374, w: 0.4285, h: 0.6069 }, print: { x: 0.6389, y: 0.5108, w: 0.2264, h: 0.3334 } },
    },
    sizes: [
      { id: 'YS', name: 'Youth S', w: 17, l: 22, fit: 'youth' },
      { id: 'YM', name: 'Youth M', w: 18, l: 23.5, fit: 'youth' },
      { id: 'YL', name: 'Youth L', w: 19, l: 25, fit: 'youth' },
      ...adult([18, 20, 22, 24, 26, 28], [28, 29, 30, 31, 32, 33]),
    ],
  },
  {
    id: 'hoodie', name: 'Hoodie', file: '/assets/garments/hoodie.glb',
    sides: {
      front: { bounds: { x: 0, y: 0.4936, w: 0.2858, h: 0.4877 }, print: { x: 0.0436, y: 0.566, w: 0.1986, h: 0.2649 } },
      back: { bounds: { x: 0.2889, y: 0.4898, w: 0.2829, h: 0.4914 }, print: { x: 0.331, y: 0.5637, w: 0.1987, h: 0.2649 } },
    },
    sizes: adult([20, 22, 24, 26, 28, 30], [27, 28, 29, 30, 31, 32]),
  },
  {
    id: 'crewneck', name: 'Sweatshirt', file: '/assets/garments/crew-panel.glb',
    sides: {
      front: { bounds: { x: 0.0202, y: 0.1584, w: 0.4596, h: 0.6832 }, print: { x: 0.1051, y: 0.2521, w: 0.2898, h: 0.3864 } },
      back: { bounds: { x: 0.52, y: 0.1478, w: 0.46, h: 0.7044 }, print: { x: 0.6071, y: 0.2531, w: 0.2859, h: 0.3811 } },
    },
    sizes: adult([20, 22, 24, 26, 28, 30], [27, 28, 29, 30, 31, 32]),
  },
];

const FABRICS = [
  { id: 'white', name: 'White', fill: '#F4F2EC', dark: false },
  { id: 'heather', name: 'Heather grey', fill: '#B8B4AD', dark: false },
  { id: 'sand', name: 'Sand', fill: '#D6C6AA', dark: false },
  { id: 'black', name: 'Black', fill: '#1E1C1A', dark: true },
  { id: 'navy', name: 'Navy', fill: '#1F2A44', dark: true },
  { id: 'forest', name: 'Forest', fill: '#2C4838', dark: true },
  { id: 'red', name: 'Red', fill: '#9A2A2B', dark: true },
];

// Standard spots, measured from the collar (the bottom of the neckline at
// the centre, found on the mesh). Sizes come from printSizes.ts.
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
  source: CanvasImageSource;
  sample?: { light: HTMLCanvasElement; dark: HTMLCanvasElement };
}

const state = {
  garment: 'tee' as GarmentId,
  size: 'M',
  side: 'front' as Side,
  fabric: FABRICS[0],
  art: null as Art | null,
  u: 0.25, v: 0.6,   // design centre on the canvas (0 to 1, y down)
  w: 10,             // design width, inches
  spot: null as PlacementId | null,   // the standard spot it was last put on
};

const garment = () => GARMENTS.find((g) => g.id === state.garment)!;
const size = () => garment().sizes.find((s) => s.id === state.size) ?? garment().sizes.find((s) => s.id === 'M')!;
const base = () => garment().sizes.find((s) => s.id === 'M')!;
const sideRect = () => garment().sides[state.side];
const aspect = () => (state.art ? state.art.px.h / state.art.px.w : 1);
const heightIn = () => state.w * aspect();
// How much canvas an inch takes on this side, at this shirt size.
const scale = () => ({ x: size().w / base().w, y: size().l / base().l });
const perInch = () => { const p = sideRect().print, s = scale(); return { x: p.w / 12 / s.x, y: p.h / 16 / s.y }; };
const designRect = (): Rect => { const k = perInch(); const w = state.w * k.x, h = heightIn() * k.y; return { x: state.u - w / 2, y: state.v - h / 2, w, h }; };

// ---- Three.js -------------------------------------------------------------
const host = $('#pt-canvas');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 20);

// The app's light rig: four soft directional lights and an ambient fill.
const k = 0.0034;
for (const [i, p] of [[700, [-0.8, 1.2, 1.4]], [260, [1.3, 0.3, 1.0]], [520, [0.9, 0.9, -1.3]], [380, [-1.1, 0.4, -1.2]]] as const) {
  const l = new THREE.DirectionalLight(0xffffff, i * k);
  l.position.set(p[0], p[1], p[2]);
  scene.add(l);
}
scene.add(new THREE.AmbientLight(0xffffff, 260 * k));

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d')!;
const texture = new THREE.CanvasTexture(canvas);
texture.flipY = false;
texture.colorSpace = THREE.SRGBColorSpace;
texture.anisotropy = 8;

const weave = new THREE.TextureLoader().load('/assets/garments/weave-normal.jpg');
weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
weave.repeat.set(26, 26);
const cloth = (map?: THREE.Texture) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: map ?? null, roughness: 0.92, metalness: 0, normalMap: weave, normalScale: new THREE.Vector2(0.35, 0.35) });
const mats = { body: cloth(texture), plain: cloth(), inside: new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.BackSide }) };

const group = new THREE.Group();
scene.add(group);
let outside: THREE.Mesh[] = [];
let model: { collar: Record<Side, { u: number; v: number }>; pocket?: Rect; hoodV?: number; height: number; width: number; centre: THREE.Vector3 } | null = null;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.rotateSpeed = 0.55;
controls.minPolarAngle = Math.PI * 0.2;
controls.maxPolarAngle = Math.PI * 0.75;

const draco = new DRACOLoader().setDecoderPath('/draco/');
const loader = new GLTFLoader().setDRACOLoader(draco);
const cache = new Map<string, Promise<THREE.Group>>();

async function loadGarment() {
  const g = garment();
  $('#pt-loading').hidden = false;
  if (!cache.has(g.file)) cache.set(g.file, loader.loadAsync(g.file).then((x) => x.scene));
  const root = (await cache.get(g.file)!).clone(true);
  if (g.id !== state.garment) return;
  group.clear();
  outside = [];
  const named: Record<string, THREE.Mesh> = {};
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  meshes.forEach((m) => {
    named[m.name] = m;
    const part = (Array.isArray(m.material) ? m.material[0] : m.material).name;
    // Body and the hoodie pocket wear the printed canvas (the pocket's UVs
    // lie over the front panel, as in the app); everything else is plain.
    m.material = part === 'Body' || part === 'Pocket' ? mats.body : mats.plain;
    m.userData.part = part;
    outside.push(m);
    // The inside of the cloth is plain fabric, never the print.
    const inner = new THREE.Mesh(m.geometry, mats.inside);
    m.add(inner);
  });
  root.updateMatrixWorld(true);
  // Face the front to the camera.
  const zOf = (n: string) => new THREE.Box3().setFromObject(named[n]).getCenter(new THREE.Vector3()).z;
  if (named.Body_Front && named.Body_Back && zOf('Body_Front') < zOf('Body_Back')) root.rotation.y = Math.PI;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const centre = box.getCenter(new THREE.Vector3());
  root.position.sub(centre);
  group.add(root);
  root.updateMatrixWorld(true);

  model = {
    collar: { front: collarOf(named.Body_Front), back: collarOf(named.Body_Back) },
    pocket: named.Pocket ? uvBox(named.Pocket) : undefined,
    height: box.max.y - box.min.y,
    width: box.max.x - box.min.x,
    centre,
  };
  if (named.Hood) model.hoodV = hoodEdge(box);
  $('#pt-loading').hidden = true;
  applySize();
  view(state.side);
  placeFirst();
}

// The collar: the highest point of a body panel near the centre line.
function collarOf(m?: THREE.Mesh) {
  if (!m) return { u: 0.25, v: 0.5 };
  const pos = m.geometry.getAttribute('position'), uv = m.geometry.getAttribute('uv');
  const p = new THREE.Vector3(), box = new THREE.Box3().setFromObject(m), cx = (box.min.x + box.max.x) / 2;
  let best = -Infinity, bu = 0.25, bv = 0.5;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
    if (Math.abs(p.x - cx) < 0.012 && p.y > best) { best = p.y; bu = uv.getX(i); bv = uv.getY(i); }
  }
  return { u: bu, v: bv };
}
// Where the hood stops covering the back: look at the centre line from
// behind and find the first height where the ray meets the body, not the hood.
function hoodEdge(box: THREE.Box3) {
  const r = new THREE.Raycaster();
  const h = box.max.y - box.min.y;
  group.updateMatrixWorld(true);
  for (let y = h * 0.7; y > -h * 0.7; y -= h / 250) {
    r.set(new THREE.Vector3(0, y, -5), new THREE.Vector3(0, 0, 1));
    const hit = r.intersectObjects(outside, false)[0];
    if (hit && hit.object.userData.part === 'Body' && hit.uv) return hit.uv.y;
  }
  return undefined;
}
function uvBox(m: THREE.Mesh): Rect {
  const uv = m.geometry.getAttribute('uv');
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function applySize() {
  const s = scale();
  group.scale.set(s.x, s.y, s.x);
}

// Head-on to a side, framed with room round the garment.
function view(side: Side) {
  if (!model) return;
  // Fit the garment's height or its width, whichever the frame is short of.
  const fit = Math.max(model.height * 1.24, (model.width * 1.02) / camera.aspect);
  const d = fit / (2 * Math.tan((camera.fov * Math.PI) / 360));
  // Aim a little above centre, so the garment sits below the badge.
  const lift = model.height * 0.06;
  controls.target.set(0, lift, 0);
  camera.position.set(0, lift, side === 'front' ? d : -d);
  controls.minDistance = d * 0.45;
  controls.maxDistance = d * 1.6;
  controls.update();
}

function resize() {
  const r = host.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
  if (model && Math.abs(r.width - lastWidth) > 1) view(state.side);
  lastWidth = r.width;
}
let lastWidth = 0;
new ResizeObserver(resize).observe(host);
resize();
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

// ---- The canvas the cloth wears -------------------------------------------
function compose(res = 2048) {
  if (canvas.width !== res) { canvas.width = canvas.height = res; texture.dispose(); }
  const fill = state.fabric.fill;
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, res, res);
  const a = state.art;
  if (a) {
    const b = sideRect().bounds, r = designRect();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x * res, b.y * res, b.w * res, b.h * res);
    ctx.clip();
    ctx.drawImage(artSource(a), r.x * res, r.y * res, r.w * res, r.h * res);
    ctx.restore();
  }
  texture.needsUpdate = true;
  mats.plain.color.set(fill);           // THREE.Color reads hex as sRGB already
  mats.inside.color.set(fill).multiplyScalar(0.8);
}
const artSource = (a: Art) => (a.sample ? (state.fabric.dark ? a.sample.dark : a.sample.light) : a.source);

// ---- Placing --------------------------------------------------------------
function spots() {
  const t = SIZES[state.garment][size().fit] ?? {};
  if (!model) return [];
  const c = model.collar[state.side], k = perInch();
  return SPOTS[state.side].filter((s) => t[s.id]).map((s) => {
    const z = t[s.id]!;
    const w = z.w, h = z.h ?? z.w;
    const top = state.garment === 'hoodie' && state.side === 'front' && s.id === 'front' ? 2 : s.top;
    const xIn = s.x ? s.x * Math.min(4, size().w * 0.21) : 0;
    return { ...s, w, h, xIn, topIn: top, u: c.u + xIn * k.x, v: c.v + (top + h / 2) * k.y };
  });
}

function place(s: ReturnType<typeof spots>[number]) {
  state.spot = s.id;
  const a = aspect(), k = perInch(), c = model!.collar[state.side];
  state.w = Math.min(s.w, s.h / a);
  state.u = c.u + s.xIn * k.x;
  state.v = c.v + (s.topIn + (state.w * a) / 2) * k.y;
  update();
}
// Back on the spot the user picked, if this side has it, else the first one.
function placeFirst() {
  const list = spots(), s = list.find((x) => x.id === state.spot) ?? list[0];
  if (s) place(s); else update();
}

function update(res = 2048) {
  compose(res);
  readout();
  paintSpots();
}

function quality() {
  const dpi = state.art ? state.art.px.w / state.w : 0;
  if (dpi >= 300) return { dpi, cls: 'good', word: 'Sharp' };
  if (dpi >= 200) return { dpi, cls: 'good', word: 'Fine for most printers' };
  if (dpi >= 150) return { dpi, cls: 'ok', word: 'Soft: the lowest most printers accept' };
  return { dpi, cls: 'bad', word: 'Too small for this size: it will print blurry' };
}

function readout() {
  const a = state.art; if (!a || !model) return;
  const q = quality(), h = heightIn(), k = perInch(), c = model.collar[state.side];
  $('#pt-size').textContent = `${fmt(state.w)} x ${fmt(h)} in`;
  $('#pt-cm').textContent = `${cm(state.w)} x ${cm(h)} cm`;
  $('#pt-badge').textContent = `${fmt(state.w)} x ${fmt(h)} in`;
  $('#pt-badge').className = `pt-badge ${q.cls}`;
  const v = $('#pt-quality');
  v.className = `pt-quality ${q.cls}`;
  v.textContent = `${q.word}. ${Math.round(q.dpi)} dpi at this size.`;
  $('#pt-pixels').textContent = `${a.px.w} x ${a.px.h} px`;
  $('#pt-sharp').textContent = `${fmt(a.px.w / 300)} x ${fmt(a.px.h / 300)} in`;

  // Where it sits, in the words a printer's order form uses.
  const below = (state.v - designRect().h / 2 - c.v) / k.y;
  const off = (state.u - c.u) / k.x;
  const toward = (off > 0) === (state.side === 'front') ? "toward the wearer's left" : "toward the wearer's right";
  $('#pt-where').textContent = `${below >= 0 ? `${fmt(below)} in below the collar` : `${fmt(-below)} in above the collar`}, ${Math.abs(off) < 0.1 ? 'centered' : `${fmt(Math.abs(off))} in ${toward}`}`;

  const notes: string[] = [];
  const p = model.pocket, r = designRect();
  if (p && state.side === 'front' && r.y + r.h > p.y - 0.5 * k.y && r.x < p.x + p.w && r.x + r.w > p.x) notes.push('It reaches the kangaroo pocket, where the pocket seam crosses the print. Most printers keep a front print about 2 in above the pocket.');
  if (model.hoodV && state.side === 'back' && r.y < model.hoodV) {
    const covered = Math.min(r.h, model.hoodV - r.y) / k.y;
    if (covered > 0.2) notes.push(`When the hood is down it hangs over about the top ${fmt(covered)} in of the print. Turn the hoodie to see it.`);
  }
  const b = sideRect().bounds;
  if (r.x < b.x || r.x + r.w > b.x + b.w || r.y < b.y || r.y + r.h > b.y + b.h) notes.push('Part of it is off the panel, so that part will not print.');
  const n = $('#pt-notes');
  n.replaceChildren(...notes.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
  n.hidden = !notes.length;

  // The file is always 300 dpi. Say "enlarged" only when that costs
  // sharpness a printer would notice (the amber and red dots).
  const fileSize = `${fmt(state.w)} x ${fmt(h)} in at 300 dpi`;
  $('#pt-download').textContent = 'Download 300 dpi print file';
  $('#pt-download-note').textContent = q.dpi >= 300
    ? `A PNG, ${fileSize}.`
    : q.dpi >= 200
      ? `A PNG, ${fileSize}. Your image is a little smaller than that, so it is scaled up slightly; at ${Math.round(q.dpi)} dpi it still prints well.`
      : `A PNG, ${fileSize}. Your image only has enough pixels for ${Math.round(q.dpi)} dpi at this size, so it is scaled up, and that adds no detail: it will print ${q.cls === 'bad' ? 'blurry' : 'soft'}. Use a bigger image, or make the print smaller.`;
  $<HTMLInputElement>('#pt-width').value = String(state.w);
}

function paintSpots() {
  const box = $('#pt-spots');
  const list = spots();
  if (box.childElementCount !== list.length || [...box.children].some((c, i) => (c as HTMLElement).dataset.spot !== list[i].id)) {
    box.replaceChildren(...list.map((s) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pt-chip'; b.textContent = s.name; b.dataset.spot = s.id;
      return b;
    }));
  }
  box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.spot === state.spot)));
}
$('#pt-spots').addEventListener('click', (e) => {
  const s = spots().find((x) => x.id === (e.target as HTMLElement).dataset.spot);
  if (s) place(s);
});

// ---- Touch: a press on the print moves it; anywhere else turns the shirt ----
const ray = new THREE.Raycaster();
// The canvas point under a screen point, or null off the cloth.
function rawUV(x: number, y: number) {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(outside, false)[0];
  if (!hit || !hit.uv || (hit.object as THREE.Mesh).material !== mats.body) return null;
  return { u: hit.uv.x, v: hit.uv.y };
}
// Only the side being edited counts: front and back share one canvas.
function uvAt(e: { clientX: number; clientY: number }) {
  const p = rawUV(e.clientX, e.clientY);
  const b = sideRect().bounds;
  if (!p || p.u < b.x || p.u > b.x + b.w || p.v < b.y || p.v > b.y + b.h) return null;
  return p;
}
const onPrint = (p: { u: number; v: number } | null) => {
  const r = designRect();
  return !!p && !!state.art && p.u >= r.x && p.u <= r.x + r.w && p.v >= r.y && p.v <= r.y + r.h;
};

// How far the canvas moves per screen pixel where the press began, read once.
// Reading the cloth under the finger on every move made the print jump:
// a fold, a seam or the camera still easing from a turn changes the answer
// from one frame to the next. One rate for the whole drag is steady.
function rateAt(x: number, y: number, p: { u: number; v: number }) {
  const d = 6;
  const sx = rawUV(x + d, y) ?? rawUV(x - d, y), sy = rawUV(x, y + d) ?? rawUV(x, y - d);
  const fx = rawUV(x + d, y) ? 1 : -1, fy = rawUV(x, y + d) ? 1 : -1;
  if (!sx || !sy) return null;
  return {
    ux: ((sx.u - p.u) / d) * fx, vx: ((sx.v - p.v) / d) * fx,
    uy: ((sy.u - p.u) / d) * fy, vy: ((sy.v - p.v) / d) * fy,
  };
}

const touches = new Map<number, { x: number; y: number }>();
let drag: { x: number; y: number; u: number; v: number; rate: NonNullable<ReturnType<typeof rateAt>>; w: number; dist: number } | null = null;
const el = renderer.domElement;
el.addEventListener('pointerdown', (e) => {
  if (drag) {
    // A second finger on the print: pinch to resize.
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const t = [...touches.values()];
    if (t.length === 2) { drag.dist = Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y); drag.w = state.w; }
    e.stopImmediatePropagation();
    return;
  }
  const p = uvAt(e);
  if (!onPrint(p)) return;
  const rate = rateAt(e.clientX, e.clientY, p!);
  if (!rate) return;
  e.stopImmediatePropagation();          // OrbitControls never sees it
  e.preventDefault();
  controls.enabled = false;              // and stops easing the camera
  el.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drag = { x: e.clientX, y: e.clientY, u: state.u, v: state.v, rate, w: state.w, dist: 0 };
  el.style.cursor = 'grabbing';
}, { capture: true });

let frame = 0;
const redraw = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };

el.addEventListener('pointermove', (e) => {
  if (!drag) { if (e.pointerType === 'mouse') el.style.cursor = onPrint(uvAt(e)) ? 'grab' : ''; return; }
  e.stopImmediatePropagation();
  if (!touches.has(e.pointerId)) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const t = [...touches.values()];
  if (t.length >= 2 && drag.dist) {
    setWidth(drag.w * (Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) / drag.dist));
  } else if (t.length === 1) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, r = drag.rate;
    let u = drag.u + r.ux * dx + r.uy * dy;
    const v = drag.v + r.vx * dx + r.vy * dy;
    const c = model!.collar[state.side], k = perInch();
    if (Math.abs((u - c.u) / k.x) < 0.3) u = c.u;   // snap to the centre line
    state.u = u; state.v = v;
    state.spot = null;
  }
  redraw();                                // at most once a frame
}, { capture: true });

const release = (e: PointerEvent) => {
  if (!drag) return;
  touches.delete(e.pointerId);
  if (touches.size === 1) {
    // Back to one finger after a pinch: carry on moving from here.
    const [id, p] = [...touches.entries()][0];
    void id;
    drag.x = p.x; drag.y = p.y; drag.u = state.u; drag.v = state.v; drag.dist = 0;
  }
  if (touches.size === 0) { drag = null; controls.enabled = true; el.style.cursor = ''; update(); }
};
el.addEventListener('pointerup', release, { capture: true });
el.addEventListener('pointercancel', release, { capture: true });

// Resizing keeps the top edge where it is: printers measure down from the collar.
function setWidth(w: number) {
  const k = perInch(), top = state.v - (heightIn() * k.y) / 2;
  state.w = Math.max(0.5, Math.min(w, size().w + 4));
  state.v = top + (heightIn() * k.y) / 2;
}
$<HTMLInputElement>('#pt-width').addEventListener('input', (e) => { setWidth(+(e.target as HTMLInputElement).value); redraw(); });
$<HTMLInputElement>('#pt-width').addEventListener('change', () => update());

// ---- Loading a design ------------------------------------------------------
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}
let ownURL = '';
async function useFile(file: File) {
  const status = $('#pt-status');
  if (!file.type.startsWith('image/')) { status.textContent = 'That file is not an image. Try a PNG or JPEG.'; return; }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (ownURL) URL.revokeObjectURL(ownURL);
    ownURL = url;
    state.art = { name: file.name.replace(/\.[^.]+$/, ''), px: { w: img.naturalWidth, h: img.naturalHeight }, source: img };
    status.textContent = '';
    $('#pt-tool').classList.add('has-own');
    if (state.spot) placeFirst(); else update();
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
  if (!state.art) state.art = { name: 'tiger', px: { w: img.naturalWidth, h: img.naturalHeight }, source: light, sample: { light, dark } };
}

const file = $<HTMLInputElement>('#pt-file');
file.addEventListener('change', () => { if (file.files?.[0]) useFile(file.files[0]); file.value = ''; });
const stage = $('#pt-stage');
for (const ev of ['dragenter', 'dragover']) stage.addEventListener(ev, (e) => { e.preventDefault(); stage.classList.add('drop'); });
for (const ev of ['dragleave', 'drop']) stage.addEventListener(ev, () => stage.classList.remove('drop'));
stage.addEventListener('drop', (e) => { e.preventDefault(); const f = (e as DragEvent).dataTransfer?.files?.[0]; if (f) useFile(f); });
window.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) useFile(f); });

// ---- Choices ----------------------------------------------------------------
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
}
const sizeChips = () => chips('#pt-sizes', garment().sizes, () => size().id, (v) => { state.size = v; applySize(); placeFirst(); });
chips('#pt-garments', GARMENTS, () => state.garment, (v) => {
  state.garment = v as GarmentId;
  if (!garment().sizes.some((s) => s.id === state.size)) state.size = 'M';
  sizeChips();
  loadGarment();
});
sizeChips();
chips('#pt-sides', [{ id: 'front', name: 'Front' }, { id: 'back', name: 'Back' }], () => state.side, (v) => { state.side = v as Side; view(state.side); placeFirst(); });
$('#pt-turn').addEventListener('click', () => view(state.side));

const swatches = $('#pt-fabrics');
swatches.replaceChildren(...FABRICS.map((fab) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'pt-swatch'; b.style.background = fab.fill; b.title = fab.name;
  b.setAttribute('aria-label', fab.name);
  b.setAttribute('aria-pressed', String(fab === state.fabric));
  b.addEventListener('click', () => {
    state.fabric = fab;
    swatches.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    update();
  });
  return b;
}));

// ---- The print file -----------------------------------------------------------
// The design alone at its printed size, 300 dpi, with the dpi written into
// the PNG (pHYs), or design programs and print shops read it as 72.
const MAX_PIXELS = 16_000_000;   // iPhone Safari refuses canvases much bigger

$('#pt-download').addEventListener('click', async () => {
  const a = state.art; if (!a) return;
  const h = heightIn();
  let dpi = 300;
  if (state.w * dpi * h * dpi > MAX_PIXELS) dpi = Math.floor(Math.sqrt(MAX_PIXELS / (state.w * h)));
  const c = document.createElement('canvas');
  c.width = Math.round(state.w * dpi); c.height = Math.round(h * dpi);
  const x = c.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(artSource(a), 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  if (!blob) return;
  const png = withDPI(new Uint8Array(await blob.arrayBuffer()), dpi);
  const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${a.name}-${fmt(state.w)}x${fmt(h)}in-${dpi}dpi.png` });
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  $('#pt-status').textContent = dpi < 300 ? `Saved at ${dpi} dpi: a phone browser can't make a bigger file at this size.` : '';
});

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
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

loadSample().then(loadGarment);
