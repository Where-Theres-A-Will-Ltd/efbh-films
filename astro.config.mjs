// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The live domain. Set SITE_URL in Cloudflare (or change the fallback here)
// once the domain move is done. It drives canonical URLs, og:url and the sitemap.
const SITE_URL = process.env.SITE_URL || undefined;

export default defineConfig({
  site: SITE_URL,
  integrations: SITE_URL ? [sitemap()] : [],
  build: {
    // Keep the original Webflow asset names out of the HTML; Astro hashes them.
    inlineStylesheets: 'never',
  },
});
