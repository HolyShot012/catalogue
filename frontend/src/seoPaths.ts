// Pure helpers shared by the app and vite.config.ts (sitemap). Keep this file
// free of browser/Vite-only code such as import.meta.env.

// Pages listed in the sitemap, with how often they change and their weight.
export const STATIC_PAGES: { path: string; changefreq: string; priority: string }[] = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/san-pham', changefreq: 'daily', priority: '0.9' },
  { path: '/gioi-thieu', changefreq: 'monthly', priority: '0.7' },
  { path: '/lien-he', changefreq: 'monthly', priority: '0.7' },
  { path: '/csbh', changefreq: 'monthly', priority: '0.5' },
  { path: '/faq', changefreq: 'monthly', priority: '0.5' },
];

// "Piston Hino 500" -> "piston-hino-500" (Vietnamese accents removed, đ -> d).
export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Product pages: /san-pham/<name>-<id>, so the URL carries the product's name.
export const productPath = (item: { id: number; name: string }) => {
  const slug = slugify(item.name);
  return `/san-pham/${slug ? `${slug}-` : ''}${item.id}`;
};

// The id is the last number in the slug: "piston-hino-500-7" -> 7.
export const idFromSlug = (slug: string | undefined) => {
  const match = /(\d+)$/.exec(slug ?? '');
  return match ? match[1] : '';
};
