import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { coverOf, shortDescription } from '../catalog';
import { CONTACT, Item, productPath } from '../config';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export const ZaloLink: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => (
  <a className={className} href={CONTACT.zalo} {...external}>{children}</a>
);

export const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5E5A53" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
  </svg>
);

// A product photo, or a quiet placeholder when there is none (or it fails to load).
export const Photo: React.FC<{ src?: string; alt: string; eager?: boolean }> = ({ src, alt, eager }) => {
  const [broken, setBroken] = useState<string>();
  if (!src || broken === src) {
    return (
      <span className="no-photo">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9C978E" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" />
        </svg>
        Ảnh đang cập nhật
      </span>
    );
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBroken(src)} />;
};

export const Crumbs: React.FC<{ trail?: { title: string; to: string }[]; current: string }> = ({ trail = [], current }) => (
  <nav className="crumbs" aria-label="Breadcrumb">
    <Link to="/">Trang chủ</Link> / {trail.map((t) => <React.Fragment key={t.to}><Link to={t.to}>{t.title}</Link> / </React.Fragment>)}
    <span aria-current="page">{current}</span>
  </nav>
);

export const ProductCard: React.FC<{ item: Item }> = ({ item }) => (
  <article className="card product">
    <Link className="thumb" to={productPath(item)} state={{ product: item }} aria-label={item.name}>
      <Photo src={coverOf(item)} alt={item.category ? `${item.name} – ${item.category}` : item.name} />
      {item.featured && <span className="badge badge-solid">Đặc biệt</span>}
    </Link>
    <div className="body">
      {item.category && <span className="cat">{item.category}</span>}
      <h3><Link to={productPath(item)} state={{ product: item }}>{item.name}</Link></h3>
      <p><span className="clamp">{shortDescription(item)}</span></p>
      <div className="btns">
        <Link className="btn btn-outline" to={productPath(item)} state={{ product: item }}>Chi tiết</Link>
        <ZaloLink className="btn btn-dark">Hỏi giá</ZaloLink>
      </div>
    </div>
  </article>
);

export const Loading: React.FC = () => {
  // The server may be asleep; say so instead of leaving people guessing.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="state" role="status">
      <div className="spinner" />
      {slow ? 'Máy chủ đang khởi động, có thể mất khoảng một phút…' : 'Đang tải…'}
    </div>
  );
};

export const LoadError: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <div className="state" role="alert">
    <span>Chưa tải được sản phẩm. Vui lòng thử lại, hoặc gọi {CONTACT.phone}.</span>
    <button className="btn btn-dark" type="button" onClick={onRetry}>Thử lại</button>
  </div>
);

export const Accordion: React.FC<{ sections: { title: string; body: string[] }[] }> = ({ sections }) => (
  <div className="acc">
    {sections.map((section, i) => (
      <details key={section.title} open={i === 0}>
        <summary>{section.title}</summary>
        <div className="ans">{section.body.map((text) => <p key={text}>{text}</p>)}</div>
      </details>
    ))}
  </div>
);
