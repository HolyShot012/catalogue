import React from 'react';
import { Link } from 'react-router-dom';
import { categoryPath, CONTACT } from '../config';
import { ZaloLink } from './ui';

const web = { target: '_blank', rel: 'noopener noreferrer' };

const Footer: React.FC = () => (
  <>
    <section className="cta-band">
      <div className="wrap">
        <div>
          <h2>Cần phụ tùng gấp? Gọi ngay.</h2>
          <p>Mr. Phong {CONTACT.phone} · Mr. Vũ {CONTACT.phone2} · Bàn {CONTACT.phone3}</p>
        </div>
        <div className="actions">
          <a className="btn btn-lg btn-dark" href={CONTACT.phoneHref}>Gọi điện</a>
          <ZaloLink className="btn btn-lg btn-light">Nhắn Zalo</ZaloLink>
        </div>
      </div>
    </section>

    <footer className="footer">
      <div className="wrap cols">
        <div className="brand-txt">
          <b>ĐẠI LỘC PHÁT</b>
          Công Ty Sản Xuất Thương Mại Đại Lộc Phát. Hơn 31 năm sản xuất và phân phối phụ tùng động cơ xe tải.
          <br />
          <a href={CONTACT.mapsUrl} {...web}>{CONTACT.address}</a>
        </div>
        <div>
          <h4>Sản phẩm</h4>
          <ul>
            {['Xi lanh', 'Piston', 'Séc măng', 'Bộ hơi'].map((c) => <li key={c}><Link to={categoryPath(c)}>{c}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4>Hỗ trợ</h4>
          <ul>
            <li><Link to="/csbh">Chính sách bảo hành</Link></li>
            <li><Link to="/faq">Câu hỏi thường gặp</Link></li>
            <li><Link to="/lien-he">Liên hệ</Link></li>
            <li><Link to="/gioi-thieu">Giới thiệu</Link></li>
          </ul>
        </div>
        <div>
          <h4>Liên hệ</h4>
          <ul>
            <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><a href={CONTACT.phone3Href}>{CONTACT.phone3}</a></li>
            <li><a href={CONTACT.facebook} {...web}>Facebook</a></li>
            <li><a href={CONTACT.zalo} {...web}>Zalo</a></li>
            {CONTACT.wechat && <li><a href={CONTACT.wechat} {...web}>WeChat</a></li>}
          </ul>
        </div>
      </div>
      <div className="wrap legal">© Đại Lộc Phát</div>
    </footer>

    {/* Phones only: always-visible contact buttons */}
    <nav className="quickbar" aria-label="Liên hệ nhanh">
      <a className="btn btn-accent" href={CONTACT.phoneHref}>Gọi ngay</a>
      <ZaloLink className="btn btn-dark">Zalo</ZaloLink>
      <a className="btn btn-outline" href={CONTACT.mapsUrl} {...web}>Chỉ đường</a>
    </nav>
  </>
);

export default Footer;
