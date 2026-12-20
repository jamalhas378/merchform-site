import { posts } from '../posts';
import { SITE } from '../site';

// Every page Google should know about. Drafts and the 404 stay out; the
// blog index joins once it has an article.
export async function GET() {
  const list = await posts();
  const urls = ['/', '/t-shirt-mockup', '/hoodie-mockup', '/tools', '/print-size-calculator', '/about', '/privacy', '/support'];
  if (list.length) urls.push('/blog', ...list.map((p) => `/blog/${p.id}`));
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
