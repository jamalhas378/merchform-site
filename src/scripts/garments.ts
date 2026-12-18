// Flat drawings of a tee, hoodie and sweatshirt, to scale, in inches.
// Origin: x = 0 is the centre line, y = 0 the top of the shoulder at the
// neck. Body widths and lengths are Gildan's published measurements for
// its most common blanks (5000 tee, 5000B youth tee, 18500 hoodie, 18000
// sweatshirt); the rest of the shape (neck, sleeves, pocket, hood) is
// drawn in proportion to them, so only width and length are exact.

export type GarmentId = 'tee' | 'hoodie' | 'crewneck';
export type Side = 'front' | 'back';
export type Fit = 'adult' | 'plus' | 'youth';

export interface ShirtSize { id: string; name: string; w: number; l: number; fit: Fit }

const adult = (ws: number[], ls: number[]): ShirtSize[] =>
  ['S', 'M', 'L', 'XL', '2XL', '3XL'].map((id, i) => ({ id, name: id, w: ws[i], l: ls[i], fit: i >= 4 ? 'plus' : 'adult' }));

export const GARMENTS: { id: GarmentId; name: string; blank: string; sizes: ShirtSize[] }[] = [
  {
    id: 'tee', name: 'T-shirt', blank: 'Gildan 5000 and 5000B',
    sizes: [
      { id: 'YS', name: 'Youth S', w: 17, l: 22, fit: 'youth' },
      { id: 'YM', name: 'Youth M', w: 18, l: 23.5, fit: 'youth' },
      { id: 'YL', name: 'Youth L', w: 19, l: 25, fit: 'youth' },
      ...adult([18, 20, 22, 24, 26, 28], [28, 29, 30, 31, 32, 33]),
    ],
  },
  { id: 'hoodie', name: 'Hoodie', blank: 'Gildan 18500', sizes: adult([20, 22, 24, 26, 28, 30], [27, 28, 29, 30, 31, 32]) },
  { id: 'crewneck', name: 'Sweatshirt', blank: 'Gildan 18000', sizes: adult([20, 22, 24, 26, 28, 30], [27, 28, 29, 30, 31, 32]) },
];

export interface Drawing {
  body: string;            // the whole outline, sleeves included; prints are clipped to it
  behind: string[];        // drawn under the body (the hood seen from the front)
  shade: string[];         // darker fabric areas on top of the body (neck lining)
  seams: string[];         // stitch lines, drawn over the print
  over: string[];          // fabric drawn over the print (the hood lying on the back)
  collar: number;          // y of the bottom of the neckline at the centre
  pocket?: { top: number; bottom: number; topHalf: number; bottomHalf: number };
  hoodBottom?: number;     // y the hood reaches on the back, when it is down
  view: [number, number, number, number];
}

const f = (n: number) => +n.toFixed(2);
const P = (x: number, y: number) => `${f(x)} ${f(y)}`;
const mirror = (pts: [number, number][]) => pts.map(([x, y]) => [-x, y] as [number, number]);

export function draw(g: GarmentId, s: ShirtSize, side: Side): Drawing {
  const W = s.w, L = s.l, hw = W / 2;
  const long = g !== 'tee';
  const rib = long ? 2.5 : 0;

  // Neckline: half width and how far it dips at the centre.
  const nh = g === 'hoodie' ? 4 + 0.08 * (W - 20) : 3.3 + 0.1 * (W - 18);
  const drop = side === 'back' ? (g === 'hoodie' ? 1.2 : 0.9) : g === 'hoodie' ? 4.6 : g === 'crewneck' ? 3.2 : 3.4;

  // One side, from the neck outward and down to the hem, then mirrored.
  let right: [number, number][];
  let seams: string[] = [];
  let maxX: number, maxY = L;
  if (!long) {
    const shoulder: [number, number] = [hw + 1.7, 1.8];
    const outer: [number, number] = [hw + 7.6, 7.0];
    const inner: [number, number] = [hw + 3.8, 11.8];
    const pit: [number, number] = [hw, 9 + 0.25 * (W - 18)];
    right = [[nh, 0], shoulder, outer, inner, pit, [hw, L]];
    // Sleeve hem stitch, an inch in from the opening; the armhole seam.
    const k = 1 / Math.hypot(outer[0] - inner[0], outer[1] - inner[1]);
    const ix = -(inner[1] - outer[1]) * k, iy = (inner[0] - outer[0]) * k;
    for (const m of [1, -1]) {
      seams.push(`M${P(m * (outer[0] + ix), outer[1] + iy)} L${P(m * (inner[0] + ix), inner[1] + iy)}`);
      seams.push(`M${P(m * shoulder[0], shoulder[1])} Q${P(m * (hw + 0.6), 6)} ${P(m * pit[0], pit[1])}`);
    }
    maxX = outer[0];
  } else {
    const a = (70 * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    const len = 0.85 * L, cuffW = 4.4;
    const shoulder: [number, number] = [hw + 2, 2.2];
    const outer: [number, number] = [shoulder[0] + c * len, shoulder[1] + sn * len];
    const inner: [number, number] = [outer[0] - cuffW * sn, outer[1] + cuffW * c];
    const pit: [number, number] = [hw, 10.8 + 0.25 * (W - 20)];
    right = [[nh, 0], shoulder, outer, inner, pit, [hw, L - rib], [hw - 0.7, L]];
    for (const m of [1, -1]) {
      // Cuff rib, the hem rib line, the armhole seam.
      seams.push(`M${P(m * (outer[0] - rib * c), outer[1] - rib * sn)} L${P(m * (inner[0] - rib * c), inner[1] - rib * sn)}`);
      seams.push(`M${P(m * shoulder[0], shoulder[1])} Q${P(m * (hw + 0.9), 7)} ${P(m * pit[0], pit[1])}`);
    }
    seams.push(`M${P(-hw, L - rib)} L${P(hw, L - rib)}`);
    maxX = outer[0];
    maxY = Math.max(L, inner[1]);
  }
  if (!long) seams.push(`M${P(-hw, L - 1)} Q${P(0, L - 0.7)} ${P(hw, L - 1)}`);

  // Outline: left half (mirrored), the hem, right half back up, the neckline.
  const left = mirror(right);
  const neck = `C${P(nh * 0.95, drop * 0.75)} ${P(nh * 0.5, drop)} ${P(0, drop)} C${P(-nh * 0.5, drop)} ${P(-nh * 0.95, drop * 0.75)} ${P(-nh, 0)}`;
  const pts = left.map(([x, y], i) => `${i ? 'L' : 'M'}${P(x, y)}`).join(' ');
  const back = [...right].reverse().map(([x, y], i) => (i === 0 && !long ? `Q${P(0, L + 0.25)} ${P(x, y)}` : `L${P(x, y)}`)).join(' ');
  const body = `${pts} ${back} ${neck} Z`;

  const behind: string[] = [], shade: string[] = [], over: string[] = [];
  let pocket: Drawing['pocket'], hoodBottom: number | undefined, minY = -1.2;

  // Neck rib: a band an inch wide inside the neckline (not on a hoodie front).
  if (!(g === 'hoodie' && side === 'front')) {
    const d2 = drop + 0.9, n2 = nh + 0.15;
    seams.push(`M${P(n2, 0.35)} C${P(n2 * 0.95, d2 * 0.75)} ${P(n2 * 0.5, d2)} ${P(0, d2)} C${P(-n2 * 0.5, d2)} ${P(-n2 * 0.95, d2 * 0.75)} ${P(-n2, 0.35)}`);
  }

  if (g === 'hoodie' && side === 'front') {
    // The hood stands up behind the neck; its lining shows in the opening.
    behind.push(`M${P(-nh - 1.6, 1.2)} C${P(-nh - 3.4, -5)} ${P(-5.4, -10.6)} ${P(0, -10.9)} C${P(5.4, -10.6)} ${P(nh + 3.4, -5)} ${P(nh + 1.6, 1.2)} Z`);
    shade.push(`M${P(-nh, 0)} C${P(-nh - 0.2, -4.5)} ${P(-3.6, -8.4)} ${P(0, -8.6)} C${P(3.6, -8.4)} ${P(nh + 0.2, -4.5)} ${P(nh, 0)} C${P(nh * 0.95, drop * 0.75)} ${P(nh * 0.5, drop)} ${P(0, drop)} C${P(-nh * 0.5, drop)} ${P(-nh * 0.95, drop * 0.75)} ${P(-nh, 0)} Z`);
    minY = -11.6;
    for (const m of [1, -1]) seams.push(`M${P(m * 1.5, drop - 0.6)} L${P(m * 1.7, drop + 7)}`);
    const top = L - rib - 8.5, bottom = L - rib, topHalf = 0.28 * W + 0.5, bottomHalf = 0.4 * W;
    pocket = { top, bottom, topHalf, bottomHalf };
    seams.push(`M${P(-topHalf, top)} L${P(topHalf, top)} Q${P(bottomHalf - 0.4, top + 2.2)} ${P(bottomHalf, bottom)} M${P(-topHalf, top)} Q${P(-bottomHalf + 0.4, top + 2.2)} ${P(-bottomHalf, bottom)}`);
  }
  if (g === 'hoodie' && side === 'back') {
    // Down, the hood lies over the top of the back.
    hoodBottom = 10.6;
    over.push(`M${P(-nh - 1.3, -0.4)} C${P(-nh - 2.8, 4)} ${P(-5.4, hoodBottom - 0.6)} ${P(0, hoodBottom)} C${P(5.4, hoodBottom - 0.6)} ${P(nh + 2.8, 4)} ${P(nh + 1.3, -0.4)} C${P(nh, -1.4)} ${P(-nh, -1.4)} ${P(-nh - 1.3, -0.4)} Z`);
    seams.push(`M${P(0, -1.1)} L${P(0, hoodBottom - 0.2)}`);
  }

  const pad = 1.2;
  const view: Drawing['view'] = [-maxX - pad, minY - pad, 2 * (maxX + pad), maxY + 0.5 + pad - (minY - pad)];
  return { body, behind, shade, seams, over, collar: drop, pocket, hoodBottom, view };
}
