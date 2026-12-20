// The numbers behind /print-size-calculator. Every size is a print shop's
// own published figure, and each row names its source, so a reader can
// check it. Where no shop we read publishes a size (toddler sleeves, say),
// the row is left out rather than guessed. Widths and heights in inches.
// To change a size, change it here; the calculator and the tables on the
// page both read this file.

export const SOURCES = {
  rot: { name: 'Rush Order Tees', url: 'https://rushordertees.com/blog/logo-placement-guide' },
  rotHoodie: { name: 'Rush Order Tees', url: 'https://www.rushordertees.com/blog/how-to-choose-best-custom-hoodie' },
  vista: { name: 'Vistaprint', url: 'https://www.vistaprint.com/hub/t-shirt-design-sizes' },
  ninja: { name: 'Ninja Transfers', url: 'https://ninjatransfers.com/pages/dtf-transfer-placement-guide' },
  tk: { name: 'Transfer Kingdom', url: 'https://transferkingdom.com/blogs/articles/ultimate-dtf-transfer-size-chart-for-t-shirts-sweatshirts-hoodies' },
  sticker: { name: 'Sticker Mule', url: 'https://www.stickermule.com/support/faq/hoodies' },
  printful: { name: 'Printful', url: 'https://printful.com/blog/hoodie-logo-placement-guide' },
  spc: { name: 'ScreenPrinting.com', url: 'https://screenprinting.com/blogs/news/4-hoodie-print-placements-to-make-your-designs-stand-out' },
} as const;
export type SourceKey = keyof typeof SOURCES;

export const GARMENTS = [
  { id: 'tee', name: 'T-shirt' },
  { id: 'longsleeve', name: 'Long sleeve tee' },
  { id: 'hoodie', name: 'Hoodie' },
  { id: 'crewneck', name: 'Sweatshirt' },
] as const;
export type GarmentId = (typeof GARMENTS)[number]['id'];

export const FITS = [
  { id: 'adult', name: 'Adult S to XL' },
  { id: 'plus', name: 'Adult 2XL and up' },
  { id: 'youth', name: 'Youth' },
  { id: 'toddler', name: 'Toddler' },
] as const;
export type FitId = (typeof FITS)[number]['id'];

export const PLACEMENTS = [
  { id: 'front', name: 'Full front' },
  { id: 'chest', name: 'Center chest' },
  { id: 'left', name: 'Left chest' },
  { id: 'pocket', name: 'Pocket' },
  { id: 'back', name: 'Full back' },
  { id: 'upper', name: 'Upper back' },
  { id: 'neck', name: 'Back neck' },
  { id: 'sleeve', name: 'Sleeve' },
  { id: 'downsleeve', name: 'Down the sleeve' },
] as const;
export type PlacementId = (typeof PLACEMENTS)[number]['id'];

export interface Size {
  w: number;              // recommended width
  h: number | null;       // recommended height; null when shops give a width only
  range?: string;         // the range shops quote, in words
  from?: string;          // where it goes
  note?: string;
  src: SourceKey[];
}

type Table = Partial<Record<PlacementId, Size>>;

// Adult tee sizes: Rush Order Tees' standards and ranges.
const adultTee: Table = {
  front: { w: 12, h: 14, range: '10 x 12 to 13 x 15 in', from: 'About 3 in below the collar', src: ['rot'] },
  chest: { w: 8, h: 8, range: '6 x 6 to 10 x 10 in', from: '4 to 5 in below the collar', src: ['rot'] },
  left: { w: 3.5, h: 3.5, range: '2.5 to 4.5 in wide; 4 x 4 in is the usual most', from: '3 to 4 in below the collar, over the left chest', src: ['rot', 'vista'] },
  back: { w: 12, h: 14, range: '10 x 12 to 14.5 x 16.5 in', from: '3 to 4 in below the collar', src: ['rot'] },
  upper: { w: 12, h: 5, range: '10 x 4 to 14 x 6 in', from: '3 to 4 in below the collar', src: ['rot'] },
  neck: { w: 2.5, h: null, range: '1 to 3 in wide', from: 'About 1 in below the back collar', src: ['rot'] },
  sleeve: { w: 3.5, h: 3.5, range: 'up to 3.5 x 3.5 in, centered on the sleeve', from: 'About 1 in above the sleeve hem', src: ['vista', 'rot'] },
};

const youthTee: Table = {
  front: { w: 9, h: 12, range: '8 x 8 to 9 x 12 in', from: 'About 3 in below the collar', note: 'An adult 12 in print will run off a small youth shirt.', src: ['vista', 'tk'] },
  chest: { w: 6, h: null, range: 'about 6 in wide', src: ['ninja'] },
  left: { w: 2.5, h: null, range: 'about 2.5 in wide', from: 'Over the left chest', src: ['ninja'] },
  back: { w: 10, h: 12, range: 'about 10 x 12 in', src: ['ninja'] },
  upper: { w: 10, h: 2.5, range: 'about 10 x 2.5 in', src: ['ninja'] },
  neck: { w: 1.5, h: 1.5, range: 'about 1.5 x 1.5 in', src: ['ninja'] },
  sleeve: { w: 1.5, h: 1, range: 'about 1.5 x 1 in', src: ['ninja'] },
};

const toddlerTee: Table = {
  front: { w: 6, h: 8, range: 'about 6 x 8 in', from: 'A little below the collar', src: ['vista'] },
};

const plusTee: Table = {
  ...adultTee,
  front: { w: 13, h: 15, range: 'up to 14 x 16 in on the largest sizes', from: 'About 3 in below the collar', note: 'A 10 x 10 in design can look undersized on an XL or 2XL. If one print goes on every size, size it for the smallest.', src: ['rot', 'vista'] },
  back: { w: 14, h: 16, range: 'up to 14.5 x 16.5 in', from: '3 to 4 in below the collar', src: ['rot'] },
};

const pocket: Size = { w: 3, h: 3, range: 'smaller than 3 x 3 in', from: 'On the pocket, or where a pocket would sit on the left chest', src: ['ninja'] };
const downSleeve: Size = { w: 2.5, h: 10, range: 'up to 2.5 x 10 in, running down the sleeve', from: 'Along the outside of the sleeve', src: ['vista'] };

// Hoodies: the kangaroo pocket limits the front's height.
const hoodieNote = 'On a pullover, end the print about 2 in above the pocket.';
const adultHoodie: Table = {
  front: { w: 12, h: 10, range: '10 to 12 in wide, about 10 in tall at most', from: 'About 3 in below the neck, ending above the pocket', note: hoodieNote, src: ['rotHoodie', 'spc'] },
  left: { w: 3.5, h: 3.5, range: 'up to 4 x 4 in', from: 'Over the left chest', src: ['printful', 'rot'] },
  back: { w: 12, h: 14, range: 'up to 12 x 16 in', from: 'A little lower than on a tee, so the hood does not cover the top', src: ['rot'] },
  upper: adultTee.upper,
  neck: adultTee.neck,
  downsleeve: downSleeve,
};
const plusHoodie: Table = {
  ...adultHoodie,
  front: { w: 13, h: 11, range: 'up to 15 x 11 in on an XL or 2XL', from: 'About 3 in below the neck, ending above the pocket', note: hoodieNote, src: ['sticker', 'spc'] },
  back: plusTee.back,
};
const youthHoodie: Table = {
  front: { w: 9, h: 6, range: 'about 9 in wide, as little as 6 in tall on the smallest sizes', from: 'Ending above the pocket', note: hoodieNote, src: ['vista', 'rotHoodie'] },
  left: youthTee.left,
  back: youthTee.back,
};

// A sweatshirt has no pocket, so its front is a tee's.
const sweat = (t: Table): Table => ({ ...t, pocket: undefined, sleeve: undefined, downsleeve: downSleeve });

export const SIZES: Record<GarmentId, Partial<Record<FitId, Table>>> = {
  tee: { adult: { ...adultTee, pocket }, plus: { ...plusTee, pocket }, youth: youthTee, toddler: toddlerTee },
  longsleeve: {
    adult: { ...adultTee, sleeve: undefined, downsleeve: downSleeve },
    plus: { ...plusTee, sleeve: undefined, downsleeve: downSleeve },
    youth: { ...youthTee, sleeve: undefined },
    toddler: toddlerTee,
  },
  hoodie: { adult: adultHoodie, plus: plusHoodie, youth: youthHoodie },
  crewneck: { adult: sweat(adultTee), plus: sweat(plusTee), youth: { ...youthTee, sleeve: undefined }, toddler: toddlerTee },
};

/** The placements a garment and fit have sizes for, in PLACEMENTS order. */
export function placementsFor(g: GarmentId, f: FitId) {
  const t = SIZES[g][f] ?? {};
  return PLACEMENTS.filter((p) => t[p.id]);
}

export const fmtIn = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
export const cm = (n: number) => (n * 2.54).toFixed(1).replace(/\.0$/, '');
