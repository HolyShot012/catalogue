import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { absoluteUrl, CONTACT, SITE_URL } from '../config';

// Default share image (public/og-image.jpg, 1200x630).
export const DEFAULT_OG_IMAGE = '/og-image.jpg';

interface SeoProps {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'product' | 'article';
  // Structured data (schema.org) for this page, added as JSON-LD.
  jsonLd?: object | object[];
  noindex?: boolean;
}

const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertLink = (rel: string, href: string | null) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
};

// Sets the page's <title>, description, canonical link, Open Graph / Twitter
// tags (link previews on Zalo, Facebook...) and per-page JSON-LD.
// index.html holds the same tags for the home page, for crawlers that don't run JS.
const Seo: React.FC<SeoProps> = ({ title, description, image = DEFAULT_OG_IMAGE, type = 'website', jsonLd, noindex }) => {
  const { pathname } = useLocation();
  const json = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const url = absoluteUrl(pathname);
    const img = absoluteUrl(image);

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    upsertLink('canonical', SITE_URL ? url : null);

    upsertMeta('property', 'og:site_name', CONTACT.companyName);
    upsertMeta('property', 'og:locale', 'vi_VN');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', img);

    document.getElementById('page-jsonld')?.remove();
    if (json) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'page-jsonld';
      script.textContent = json;
      document.head.appendChild(script);
    }
  }, [pathname, title, description, image, type, json, noindex]);

  return null;
};

export default Seo;
