import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import node from '@astrojs/node';

// Netlify in production. `NK_ADAPTER=node` builds a standalone Node server (used for local tests and any VPS).
const useNode = process.env.NK_ADAPTER === 'node';
// On a VPS the app sits behind Nginx: trust its X-Forwarded-Host/Proto only for our own domain(s), so form
// origin checks see https://<domain> and not http://127.0.0.1.
const siteHost = (() => { try { return new URL(process.env.SITE_URL || '').hostname; } catch { return ''; } })();
const allowedDomains = useNode && siteHost ? [{ hostname: siteHost }, ...(siteHost.startsWith('www.') ? [] : [{ hostname: 'www.' + siteHost }])] : undefined;

export default defineConfig({
  site: process.env.SITE_URL || 'https://naikurana.com',
  output: 'server',
  adapter: useNode ? node({ mode: 'standalone' }) : netlify({ imageCDN: false, cacheOnDemandPages: false }),
  build: { inlineStylesheets: 'always' },
  security: { checkOrigin: true, ...(allowedDomains ? { allowedDomains } : {}) },
  compressHTML: true,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
