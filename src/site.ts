// One place for the facts every page uses.

export const SITE = 'https://merchform.app';
export const APP_ID = '6827104519';

// The App Store link, tagged so App Store Connect can count downloads that
// came from the website (Analytics > Acquisition > Campaigns). `pt` is the
// provider token from App Store Connect's campaign link generator; until it
// is filled in, the link still works but is not counted.
const PROVIDER_TOKEN = '128233430';
export function appStoreURL(campaign = 'site') {
  const pt = PROVIDER_TOKEN ? `&pt=${PROVIDER_TOKEN}` : '';
  return `https://apps.apple.com/app/id${APP_ID}?ct=${campaign}${pt}&mt=8`;
}

export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const SUPPORT_EMAIL = 'support@merchform.app';

// ---------------------------------------------------------------------------
// Facts about the app that change as it grows. Every page reads them from
// here, so adding a garment or a batch of artwork is one edit. Each comes
// from the app repo; the source is beside it. Blog articles never quote
// these counts (see BLOG-SYSTEM.md): an article is a dated snapshot.

// Garment.all, in picker order. `short` is how a sentence lists it.
export const GARMENTS = [
  { name: 'Oversized Tee', short: 'an oversized tee' },
  { name: 'Hoodie', short: 'a hoodie' },
  { name: 'Crewneck', short: 'a crewneck' },
  { name: 'Long Sleeve Tee', short: 'a long sleeve tee' },
  { name: 'Henley Tee', short: 'a henley' },
  { name: 'Baseball Cap', short: 'a baseball cap' },
];

// PrintFinish, in the Finish panel's order.
export const FINISHES = ['Print', 'Distressed', 'Puff', 'Embroidery', 'Chenille', 'Foil', 'Glitter', 'Emboss'];

// VideoStyle.swift, the social video styles, in the export sheet's order.
export const VIDEO_STYLES = ['Spin', 'Close-up', 'Showcase', 'Flip'];

export const FACTS = {
  garments: GARMENTS.length,
  finishes: FINISHES.length,
  artworks: 89,          // Resources/Artwork/artwork.json
  fonts: 8,              // Resources/Fonts/fonts.json
  fabricShades: 10,      // FabricColor.presets
  layersPerSide: 6,      // the per-face layer cap
  listingKitShots: 7,    // ListingKit.swift
  // Where the app runs. Titles and FAQs say "for iPhone" from these; an
  // Android release changes these and adds a store button, nothing else.
  platform: 'iPhone',
  requirement: 'iOS 17 or later',
  minOS: 'iOS 17.0',
};

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty'];

/** A count as a reader expects it in prose: words up to twenty, digits after. */
export function count(n: number, capital = false) {
  const w = n <= 20 ? WORDS[n] : String(n);
  return capital ? w[0].toUpperCase() + w.slice(1) : w;
}

/** "a, b and c" */
export function list(items: string[]) {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
