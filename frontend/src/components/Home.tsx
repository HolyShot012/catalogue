import React from 'react';
import { Link } from 'react-router-dom';
import showcase from '../assets/parts-showcase.webp';
import inoxPhoto from '../assets/product-xi-lanh-inox.webp';
import { coverOf, hasPhoto, parseDescription, shortDescription, useCatalog } from '../catalog';
import { categoryPath, CONTACT, productPath } from '../config';
import Seo from './Seo';
import { LoadError, Loading, Photo } from './ui';

const STATS = [
  ['31', 'năm kinh nghiệm'],
  ['1000+', 'mặt hàng phụ tùng'],
  ['3', 'xuất xứ: Trung · Nhật · Hàn'],
  ['2 năm', 'bảo hành xi lanh inox'],
];

const STEPS = [
  ['Gửi dòng xe hoặc ảnh phụ tùng', 'Nhắn Zalo tên xe, mã máy, số đo hoặc ảnh mẫu. Nhận làm xi lanh theo kích thước riêng.'],
  ['Nhận báo giá sỉ hoặc lẻ', 'Garage và cửa hàng được báo giá theo số lượng. Nhiều mặt hàng có sẵn để giao ngay.'],
  ['Giao hàng toàn quốc', 'Từ Bắc vào Nam. Có vấn đề khi nhận hàng, báo ngay để được hỗ trợ.'],
];

const Home: React.FC = () => {
  const { catalog, failed, retry } = useCatalog();
  const items = catalog?.items ?? [];
  const featured = items.filter((item) => item.featured).slice(0, 4);
  const inox = items.find((item) => item.name.includes('SUS304'));

  return (
    <main>
      <Seo
        title="Phụ tùng xe tải Đại Lộc Phát – Xi lanh, piston, séc măng | Bình Chánh, TP.HCM"
        description="Đại Lộc Phát – hơn 31 năm sản xuất và phân phối phụ tùng động cơ xe tải Trung Quốc, Nhật Bản, Hàn Quốc: xi lanh, piston, séc măng, miểng, trục cam, ron bộ. Giá tận gốc, bảo hành đến 2 năm. Gọi 0903 902 070."
      />
      <section className="dark hero">
        <div className="wrap">
          <div>
            <span className="eyebrow">Sản xuất &amp; phân phối · 31 năm</span>
            <h1>Phụ tùng động cơ xe tải. Lấy tận gốc, giá tận xưởng.</h1>
            <p className="lead">
              Xi lanh, piston, séc măng, miểng, trục cam, ron bộ… cho xe tải Trung Quốc, Nhật Bản, Hàn Quốc. Bán sỉ cho
              garage, thợ máy và cửa hàng phụ tùng trên toàn quốc.
            </p>
            <div className="actions">
              <Link className="btn btn-lg btn-accent" to="/san-pham">Xem danh mục sản phẩm</Link>
              <a className="btn btn-lg btn-ghost-dark" href={CONTACT.phoneHref}>Gọi {CONTACT.phone}</a>
            </div>
            <div className="stats">
              {STATS.map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
            </div>
          </div>
          <div className="hero-media">
            <img src={showcase} alt="Xi lanh, piston, séc măng và ron bộ của Đại Lộc Phát" width={1200} height={900} />
            <Link className="hero-chip" to={inox ? productPath(inox) : '/san-pham?q=SUS304'} state={inox && { product: inox }}>
              <img src={inoxPhoto} alt="" />
              <span><small>Độc quyền tại Việt Nam</small><strong>Xi lanh kết hợp inox SUS304 — chống thủng lưng 2 năm</strong></span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div><span className="eyebrow">Danh mục</span><h2>Tìm theo loại phụ tùng</h2></div>
            <Link className="link-more" to="/san-pham">Xem tất cả sản phẩm →</Link>
          </div>
          {failed ? <LoadError onRetry={retry} /> : !catalog ? <Loading /> : (
            <div className="grid grid-cats">
              {catalog.categories.map((category) => {
                const inCategory = items.filter((item) => item.category === category);
                const pictured = inCategory.find((item) => !item.featured && hasPhoto(item)) ?? inCategory.find(hasPhoto);
                return (
                  <Link className="card cat-card" key={category} to={categoryPath(category)}>
                    <div className="thumb"><Photo src={pictured && coverOf(pictured)} alt="" /></div>
                    <div className="meta"><b>{category}</b><span>{inCategory.length} sản phẩm</span></div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section section-tight">
          <div className="wrap">
            <div className="section-head"><div><span className="eyebrow">Sản phẩm đặc biệt</span><h2>Nổi bật tại Đại Lộc Phát</h2></div></div>
            <div className="grid grid-features">
              {featured.map((item) => {
                const warranty = parseDescription(item.description).benefits.find((b) => /bảo hành/i.test(b.normalize('NFC')));
                return (
                  <article className="card feature" key={item.id}>
                    <div className="thumb"><Photo src={coverOf(item)} alt={item.name} /></div>
                    <div>
                      <span className="badge">Sản phẩm đặc biệt</span>
                      <h3>{item.name}</h3>
                      <p className="clamp">{shortDescription(item).replace(/^Sản phẩm đặc biệt\s*[–-]\s*/, '').replace(/^./, (c) => c.toUpperCase())}</p>
                      {warranty && <span className="check">✓ {warranty}</span>}
                      <Link className="link-more" to={productPath(item)} state={{ product: item }}>Xem chi tiết →</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section section-white">
        <div className="wrap">
          <div className="section-head"><div><span className="eyebrow">Đặt hàng</span><h2>Báo giá trong 3 bước</h2></div></div>
          <div className="steps">
            {STEPS.map(([title, text], i) => (
              <div className="step" key={title}><span className="num">0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
