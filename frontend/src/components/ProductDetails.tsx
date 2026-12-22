import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { hasPhoto, parseDescription, useCatalog } from '../catalog';
import { absoluteUrl, apiUrl, categoryPath, CONTACT, idFromSlug, imageUrl, Item, productPath } from '../config';
import Seo from './Seo';
import { Crumbs, LoadError, Loading, Photo, ProductCard, ZaloLink } from './ui';

const ProductDetails: React.FC = () => {
  // New URLs are /san-pham/<name>-<id>; old /chi-tiet/<id> links still work.
  const { id: oldId, slug } = useParams<{ id?: string; slug?: string }>();
  const id = oldId ?? idFromSlug(slug);
  // A new key per product starts each one fresh (photo, loading state).
  return <ProductPage key={id} id={id} />;
};

const ProductPage: React.FC<{ id: string }> = ({ id }) => {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const { catalog } = useCatalog();
  // Show the product passed from the list right away, if there is one...
  const passed = state?.product as Item | undefined;
  const [product, setProduct] = useState<Item | null>(passed && String(passed.id) === id ? passed : null);
  const [problem, setProblem] = useState<'missing' | 'failed' | null>(id ? null : 'missing');
  const [selected, setSelected] = useState<string | null>(null);

  // ...and always load it from the API, so direct links and refreshes work too.
  const load = useCallback(() => {
    if (!id) return;
    setProblem(null);
    axios
      .get(apiUrl(`/api/items/${id}`))
      .then((res) => setProduct(res.data.item))
      .catch((err) => {
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        setProblem(status === 404 || status === 400 ? 'missing' : 'failed');
      });
  }, [id]);
  useEffect(load, [load]);

  // Keep one address per product: move old or misspelled URLs to the current one.
  useEffect(() => {
    if (!product) return;
    const canonical = productPath(product);
    if (pathname !== canonical) navigate(canonical, { replace: true, state });
  }, [product, pathname, navigate, state]);

  if (problem === 'missing') {
    return (
      <main className="message-page">
        <Seo title="Không tìm thấy sản phẩm | Đại Lộc Phát" description="Sản phẩm không tồn tại hoặc đã ngừng kinh doanh." noindex />
        <h1>Không tìm thấy sản phẩm</h1>
        <Link className="link-more" to="/san-pham">← Quay lại danh sách sản phẩm</Link>
      </main>
    );
  }
  if (!product) return <main className="message-page">{problem ? <LoadError onRetry={load} /> : <Loading />}</main>;

  const label = product.category ?? '';
  const image = imageUrl(product.image);
  const gallery = hasPhoto(product) ? [...new Set([product.image, ...(product.images ?? [])])].map(imageUrl) : [];
  const shown = selected && gallery.includes(selected) ? selected : gallery[0];
  const { intro, specs, benefits } = parseDescription(product.description);
  const hasQr = /mã QR/i.test(product.description.normalize('NFC'));
  const text = product.description.trim().replace(/([^.!?])$/, '$1.');
  const others = (catalog?.items ?? []).filter((item) => item.id !== product.id);
  const related = [...others.filter((i) => i.category === product.category), ...others.filter((i) => i.category !== product.category)].slice(0, 4);

  return (
    <main className="wrap">
      <Seo
        title={`${product.name}${label ? ` – ${label}` : ''} | Đại Lộc Phát`}
        description={`${product.name}${label ? ` – ${label}` : ''}. ${text} Phụ tùng xe tải chính hãng tại Đại Lộc Phát, Bình Chánh, TP.HCM. Gọi ${CONTACT.phone}.`}
        image={image}
        type="product"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            image: (gallery.length ? gallery : [image]).map(absoluteUrl),
            sku: String(product.id),
            category: label || undefined,
            brand: { '@type': 'Brand', name: CONTACT.companyName },
            url: absoluteUrl(productPath(product)),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: absoluteUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'Sản phẩm', item: absoluteUrl('/san-pham') },
              { '@type': 'ListItem', position: 3, name: product.name, item: absoluteUrl(productPath(product)) },
            ],
          },
        ]}
      />
      <div className="page-head">
        <Crumbs
          trail={[{ title: 'Sản phẩm', to: '/san-pham' }, ...(label ? [{ title: label, to: categoryPath(label) }] : [])]}
          current={product.name}
        />
      </div>

      <section className="pd">
        <div>
          <div className="card gallery-main pd-photo"><Photo src={shown} alt={label ? `${product.name} – ${label}` : product.name} eager /></div>
          {gallery.length > 1 && (
            <div className="gallery-thumbs" role="group" aria-label="Ảnh sản phẩm">
              {gallery.map((src, i) => (
                <button key={src} type="button" onClick={() => setSelected(src)} aria-label={`Xem ảnh ${i + 1}`} aria-pressed={src === shown}>
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pd-info">
          {product.featured && <div className="badges"><span className="badge badge-solid">Sản phẩm đặc biệt</span></div>}
          <h1>{product.name}</h1>
          {intro.length > 0 && <p className="lead pre">{intro.join('\n')}</p>}
          {(label || specs.length > 0) && (
            <table className="specs">
              <tbody>
                {label && <tr><th scope="row">Phân loại</th><td>{label}</td></tr>}
                {specs.map((s, i) => <tr key={i}><th scope="row">{s.label}</th><td className="pre">{s.value}</td></tr>)}
              </tbody>
            </table>
          )}
          <div className="quote-box">
            <div><h2>Liên hệ báo giá</h2><small>Giá sỉ theo số lượng cho garage và cửa hàng.</small></div>
            <div className="two">
              <a className="btn btn-lg btn-accent" href={CONTACT.phoneHref}>Gọi {CONTACT.phone}</a>
              <ZaloLink className="btn btn-lg btn-light">Nhắn Zalo</ZaloLink>
            </div>
            <small>Hoặc Mr. Vũ {CONTACT.phone2} · Bàn {CONTACT.phone3} · <Link to="/lien-he">Gửi lời nhắn</Link></small>
          </div>
        </div>
      </section>

      {(benefits.length > 0 || hasQr) && (
        <section className="info-cards">
          {benefits.length > 0 && (
            <div className="card info-card">
              <h2>Ưu điểm</h2>
              <ul className="ticks">{benefits.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          )}
          {hasQr && (
            <div className="card info-card qr-card">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#16181B" strokeWidth="1.5" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v7M14 20h3" />
              </svg>
              <div>
                <h2>Bảo hành bằng mã QR</h2>
                <p>Không cần giữ phiếu giấy. Khi cần bảo hành, chụp mã QR trên sản phẩm và gửi qua Zalo để được kiểm tra nhanh.</p>
                <Link className="link-more" to="/csbh">Chính sách bảo hành →</Link>
              </div>
            </div>
          )}
        </section>
      )}

      {related.length > 0 && (
        <section className="related">
          <div className="section-head"><h2>Phụ tùng khác</h2><Link className="link-more" to="/san-pham">Tất cả sản phẩm →</Link></div>
          <div className="grid grid-products">{related.map((item) => <ProductCard key={item.id} item={item} />)}</div>
        </section>
      )}
    </main>
  );
};

export default ProductDetails;
