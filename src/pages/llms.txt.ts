import { posts } from '../posts';
import { SITE, FACTS, GARMENTS, FINISHES, VIDEO_STYLES, SUPPORT_EMAIL, count, list } from '../site';

// llms.txt: a plain description of MerchForm for AI assistants and their
// crawlers (llmstxt.org). Built from the same facts as the pages, so it
// can't drift from them. Only what is true of the live app.
export async function GET() {
  const articles = await posts();
  const body = `# MerchForm

> MerchForm is an ${FACTS.platform} app (${FACTS.requirement}) that puts your artwork on a 3D garment and exports what you need to sell it: 4K product photos, 300 dpi print-ready files and vertical videos. It is made for small streetwear brands, print-on-demand sellers and people starting a clothing line.

- Garments (${GARMENTS.length}): ${list(GARMENTS.map((g) => g.name))}. Front, back and both sleeves print separately; the cap prints on its sides and brim.
- Finishes (${FINISHES.length}), rendered on the fabric: ${list(FINISHES)}.
- Artwork: your own images from Photos, text in ${count(FACTS.fonts)} fonts, or a built-in library of ${FACTS.artworks} recolourable pieces.
- Fabric: ${count(FACTS.fabricShades)} preset shades or any colour; parts such as the body, sleeves, hood and pocket can be coloured separately.
- Placement shows the real print size in inches. Front and back print areas are 12 x 16 in, sleeves 4 x 4 in.
- Exports: 4096 x 4096 still images (with backdrop or transparent), a listing kit of ${count(FACTS.listingKitShots)} shots, 9:16 videos at 1080 x 1920 (${list(VIDEO_STYLES)}), and a transparent 300 dpi PNG print file for every printed side.
- No account and no cloud: designs stay on the phone.
- Pricing: free to download; setup lets you put your own design on a garment in 3D before paying. After that the app needs Pro, billed weekly, yearly or as a one-time purchase.
- Made for ${FACTS.platform}. No Android or computer version.

## Pages

- [T-shirt mockups](${SITE}/t-shirt-mockup): the tees, how a mockup is made, print sizes
- [Hoodie mockups](${SITE}/hoodie-mockup): part colours, the pocket, finishes
- [Print size calculator](${SITE}/print-size-calculator): recommended print sizes for tees, hoodies and sweatshirts by shirt size and placement, with pixels at 300 dpi and an image check that runs in the browser
- [About](${SITE}/about): who makes MerchForm and why
- [Support](${SITE}/support): restore, cancel, print files, exports
- [Privacy Policy](${SITE}/privacy)
${articles.length ? `
## Articles

${articles.map((p) => `- [${p.data.title}](${SITE}/blog/${p.id}): ${p.data.description}`).join('\n')}
` : ''}
## Contact

${SUPPORT_EMAIL}, answered by a person. App Store: https://apps.apple.com/app/id6827104519
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
