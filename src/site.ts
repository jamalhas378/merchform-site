// One place for the facts every page uses.

export const SITE = 'https://merchform.app';
export const APP_ID = '6827104519';

// The App Store link, tagged so App Store Connect can count downloads that
// came from the website (Analytics > Acquisition > Campaigns). `pt` is the
// provider token from App Store Connect's campaign link generator; until it
// is filled in, the link still works but is not counted.
const PROVIDER_TOKEN = '';
export function appStoreURL(campaign = 'site') {
  const pt = PROVIDER_TOKEN ? `&pt=${PROVIDER_TOKEN}` : '';
  return `https://apps.apple.com/app/id${APP_ID}?ct=${campaign}${pt}&mt=8`;
}

export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const SUPPORT_EMAIL = 'support@merchform.app';
