import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import node from '@astrojs/node';

// Netlify in production. `NK_ADAPTER=node` builds a standalone Node server (used for local tests and any VPS).
const useNode = process.env.NK_ADAPTER === 'node';

export default defineConfig({
  site: process.env.SITE_URL || 'https://naikurana.com',
  output: 'server',
  adapter: useNode ? node({ mode: 'standalone' }) : netlify({ imageCDN: false, cacheOnDemandPages: false }),
  build: { inlineStylesheets: 'always' },
  security: { checkOrigin: true },
  compressHTML: true,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
