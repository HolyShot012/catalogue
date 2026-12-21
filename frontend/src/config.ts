// Base URL of the backend. Empty = same origin: in development the Vite proxy
// (vite.config.ts) forwards /api and /upload to the backend on port 3000.
// For a separate API host in production, set VITE_API_URL at build time.
export const API_BASE: string = import.meta.env.VITE_API_URL ?? '';

export const apiUrl = (path: string) => `${API_BASE}${path}`;

// Image paths from the API are relative (/upload/...); make them absolute when
// the API lives on another host.
export const imageUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${API_BASE}${path}`);

// One place for the company's contact details, used by the header, footer,
// contact page and floating buttons.
export const CONTACT = {
  companyName: 'Đại Lộc Phát',
  email: 'dailocphat1991@gmail.com',
  phone: '0903 902 070',
  phoneHref: 'tel:0903902070',
  phone2: '0918 727 816',
  phone2Href: 'tel:0918727816',
  // Company landline
  phone3: '028 3760 0348',
  phone3Href: 'tel:02837600348',
  zalo: 'https://zalo.me/0903902070',
  facebook: 'https://facebook.com/phutungdailocphat',
  // Leave empty to hide WeChat links until there is a real WeChat ID/link.
  wechat: '',
  address: '149 Bùi Thanh Khiết, Tân Túc, Bình Chánh, TP. Hồ Chí Minh',
  mapsUrl: 'https://www.google.com/maps/place/149+B%C3%B9i+Thanh+Khi%E1%BA%BFt,+TT.+T%C3%A2n+T%C3%BAc,+B%C3%ACnh+Ch%C3%A1nh,+H%E1%BB%93+Ch%C3%AD+Minh,+Vietnam/@10.6851609,106.5757972,18.69z',
};

export const NAV_LINKS = [
  { title: 'Trang chủ', to: '/' },
  { title: 'Giới thiệu', to: '/gioi-thieu' },
  { title: 'Sản phẩm', to: '/san-pham' },
  { title: 'Chính sách bảo hành', to: '/csbh' },
  { title: 'Câu hỏi thường gặp', to: '/faq' },
  { title: 'Liên hệ', to: '/lien-he' },
];

// Product categories come from the API (/api/categories, backend/model/products.ts).
export const ALL_CATEGORIES = 'All';
export const categoryLabel = (category?: string) => (category === ALL_CATEGORIES ? 'Tất cả' : category ?? '');

// Public address of the website, e.g. https://dailocphat.vn (no trailing slash).
// Set VITE_SITE_URL at build time; it is used for canonical links, social
// previews and the sitemap. Empty = links stay relative (fine for local dev).
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`);

export { slugify, productPath, idFromSlug } from './seoPaths';

export interface Item {
  id: number;
  name: string;
  description: string;
  image: string;
  category?: string;
  // Gallery photos for the product page.
  images?: string[];
  // "Sản phẩm đặc biệt"
  featured?: boolean;
}
