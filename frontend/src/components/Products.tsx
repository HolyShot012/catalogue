import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { matches, useCatalog } from '../catalog';
import { CONTACT } from '../config';
import Seo from './Seo';
import { Crumbs, LoadError, Loading, ProductCard, SearchIcon } from './ui';

const ALL = 'Tất cả';

const Products: React.FC = () => {
  const { catalog, failed, retry } = useCatalog();
  // The filter lives in the address (?c=Piston&q=hino), so it can be shared and "back" works.
  const [params, setParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(params.get('q') ?? '');

  // Follow the address when it changes from elsewhere (header search, back button), not while typing here.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setQuery(params.get('q') ?? '');
  }, [params]);

  const items = catalog?.items ?? [];
  const categories = catalog?.categories ?? [];
  const wanted = params.get('c') ?? '';
  const picked = categories.includes(wanted) ? wanted : ALL;
  const search = query.trim();
  const found = items.filter((item) => !search || matches(item, search));
  const shown = found.filter((item) => picked === ALL || item.category === picked);
  const count = (category: string) => (category === ALL ? found : found.filter((item) => item.category === category)).length;

  const setParam = (key: 'c' | 'q', value: string, replace: boolean) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace, preventScrollReset: true });

  return (
    <main className="wrap">
      <Seo
        title="Xi lanh, piston, séc măng xe tải – Sản phẩm | Đại Lộc Phát"
        description="Danh mục phụ tùng động cơ xe tải tại Đại Lộc Phát: xi lanh (sơ mi), bộ hơi, piston, séc măng, miểng dên, trục cam, trục cơ, ron bộ, sinh hàn, valve và git cho xe tải Trung Quốc, Nhật Bản, Hàn Quốc. Giá tận gốc, giao hàng toàn quốc."
      />
      <div className="page-head">
        <Crumbs current="Sản phẩm" />
        <div className="section-head catalog-head">
          <div>
            <h1>Phụ tùng động cơ xe tải</h1>
            <p>Cho xe tải nặng và nhẹ Trung Quốc, Nhật Bản, Hàn Quốc. Không thấy mã cần tìm? Nhắn Zalo, chúng tôi tìm giúp.</p>
          </div>
          <label className="search search-page">
            <SearchIcon />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setParam('q', e.target.value.trim(), true);
              }}
              aria-label="Tìm trong danh mục"
              placeholder="Tên phụ tùng, mã máy…"
            />
          </label>
        </div>
      </div>

      {failed ? <LoadError onRetry={retry} /> : !catalog ? <Loading /> : (
        <div className="catalog">
          <aside className="card filters">
            <h2>PHÂN LOẠI</h2>
            <div className="filter-list">
              {[ALL, ...categories].map((category) => (
                <button
                  key={category}
                  type="button"
                  className={category === picked ? 'filter-btn active' : 'filter-btn'}
                  aria-pressed={category === picked}
                  onClick={() => setParam('c', category === ALL ? '' : category, false)}
                >
                  {category}<small>{count(category)}</small>
                </button>
              ))}
            </div>
            <div className="promo">
              <strong>Làm xi lanh theo số đo</strong>
              <small>Gửi số đo hoặc mẫu, nhận tư vấn và báo giá.</small>
              <a href={CONTACT.phoneHref}>Gọi {CONTACT.phone} →</a>
            </div>
          </aside>
          <div>
            <div className="toolbar" aria-live="polite">
              <span><strong>{shown.length}</strong> sản phẩm · {picked}{search && ` · “${search}”`}</span>
            </div>
            {shown.length > 0 ? (
              <div className="grid grid-products">{shown.map((item) => <ProductCard key={item.id} item={item} />)}</div>
            ) : (
              <div className="card empty">Không tìm thấy. Gọi hoặc nhắn Zalo {CONTACT.phone}, chúng tôi tìm giúp.</div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default Products;
