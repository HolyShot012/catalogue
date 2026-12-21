import { defineConfig, loadEnv, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { STATIC_PAGES, productPath } from './src/seoPaths';

const BACKEND = 'http://localhost:3000';

// Reads every product from the API so the sitemap can list product pages.
// The wait is long because a sleeping free-tier backend takes ~1 minute to wake.
// Returns [] (with a warning) when the API can't be reached at build time.
async function fetchProducts(apiBase: string): Promise<{ id: number; name: string }[]> {
  const items: { id: number; name: string }[] = [];
  try {
    for (let offset = 0; ; offset += 100) {
      const res = await fetch(`${apiBase}/api/items?offset=${offset}&limit=100`, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) break;
      const body = (await res.json()) as { data: { id: number; name: string }[]; total: number };
      items.push(...body.data);
      if (body.data.length === 0 || items.length >= body.total) break;
    }
  } catch {
    console.warn(`[seo] Could not load products from ${apiBase}; the sitemap lists only the main pages.`);
  }
  return items;
}

// Fills %SITE_URL% in index.html and writes robots.txt and sitemap.xml into
// the build. Both need the public address of the site in VITE_SITE_URL.
function seo(siteUrl: string, apiBase: string): Plugin {
  return {
    name: 'seo',
    transformIndexHtml(html) {
      const canonical = siteUrl ? `<link rel="canonical" href="${siteUrl}/" />` : '';
      return html.replaceAll('%SITE_URL%', siteUrl).replace('<!--seo:canonical-->', canonical);
    },
    async generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : [])];
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' });

      if (!siteUrl) {
        console.warn('[seo] VITE_SITE_URL is not set: no sitemap.xml, and links in index.html stay relative.');
        return;
      }
      const products = await fetchProducts(apiBase);
      const today = new Date().toISOString().slice(0, 10);
      const urls = [
        ...STATIC_PAGES.map((p) => ({ loc: `${siteUrl}${p.path}`, changefreq: p.changefreq, priority: p.priority })),
        ...products.map((p) => ({ loc: `${siteUrl}${productPath(p)}`, changefreq: 'weekly', priority: '0.6' })),
      ];
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls
          .map(
            (u) =>
              `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
          )
          .join('\n') +
        '\n</urlset>\n';
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
  const apiBase = (env.VITE_API_URL || BACKEND).replace(/\/+$/, '');

  return {
    plugins: [react(), tailwindcss(), seo(siteUrl, apiBase)],
    server: {
      // Forward API calls and uploaded images to the Express backend.
      proxy: {
        '/api': { target: BACKEND, changeOrigin: true },
        '/upload': { target: BACKEND, changeOrigin: true },
      },
    },
  };
});
