import { defineConfig } from 'astro/config';

// Pages are written as privacy.html etc. so /privacy keeps working exactly
// as before: the 1.0 app links there, and Cloudflare serves /privacy from
// privacy.html without a redirect.
export default defineConfig({
  site: 'https://merchform.app',
  trailingSlash: 'never',
  build: { format: 'file' },
});
