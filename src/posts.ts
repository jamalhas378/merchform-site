import { getCollection } from 'astro:content';

/** Published articles, newest first. Drafts only in `npm run dev`. */
export async function posts() {
  const all = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
